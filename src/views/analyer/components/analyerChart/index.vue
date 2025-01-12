<template>
  <div 
    class="analyer-ChartControl"
    :class="[treeVisible ? 'shrink' : 'expand', props.theme]"
    ref="tourChartOperationRef"
  >
    <template v-if="spinning">
      <a-skeleton active />
      <a-skeleton active />
      <a-skeleton active />
    </template>

    <template v-if="useStore().appChatViewType === chatViewTypeEnum.CHART && !spinning">
      <div class="chart-legend">
        <template v-for="(legend, index) in chartDataYearLegend" :key="index">
          <!-- <span 
              class="chart-legend_item"
              :class="[isYearLegendSelect(legend) ? 'select' : '']"
              @click="toggleChangeYearLegend(legend)"
            >
              {{ legend.year }}
          </span> -->
          <div class="chart-legend_item">
            <span class="legend-item_block" 
              :style="{'background': legend.color}"
            />
            <span class="legend-item_title">{{ legend.year }}</span>
          </div>
        </template>
      </div>

      <div id="analyerChart" 
          :style="{
              height: 'calc(100vh - 220px)',
              width: '100%'
          }"
      />

      <template v-if="chartDataRef.length === 0">
        <div class="chart-noData">
          <el-empty :image-size="200" />
        </div>
      </template>
    </template>
    <template v-else-if="useStore().appChatViewType === chatViewTypeEnum.TABLE && !spinning">
      <el-table
        :data="elTableDataRef"
        style="width: 100%" 
        :height="'calc(100vh - 270px)'"
        :pagination="false"
      > 
        <template v-for="col in elTableColumnsRef" :key="col.prop">
          <template v-if="col.fixed">
            <el-table-column
              :prop="col.prop"
              :label="col.label"
              :fixed="col.fixed"
            />
          </template>
          <template v-else>
            <el-table-column
              :prop="col.prop"
              :label="col.label"
            />
          </template>
        </template>
      </el-table>
    </template>
  </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch, h,
  markRaw,
  onUnmounted
} from 'vue';
import { debounce } from 'lodash';
import * as echarts from 'echarts';
import type { ECharts } from 'echarts';
import { hexToRgb } from '@/utils/common';
import apis from '@/api';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import type { ISearchItem } from '@/views/analyer/components/analyerHead/config';
import { chatViewTypeEnum } from '@/views/analyer/components/analyerSetting/config.ts';
import type { IChartLineConfig } from '@/views/analyer/components/analyerSetting/config.ts';
import { useAppStore } from '@/stores/app.ts';
import { useChartSettingStore } from '@/stores/chartSetting.ts';
import { useCalculatorStore } from '@/stores/calculator.ts';
import { useTourStore, tourRefKeyEnum } from '@/stores/tour.ts';
import { LoadingOutlined } from '@ant-design/icons-vue';
import { ElMessage } from 'element-plus';
import { getAnalyerChartOption, formatMetricsData, buildYearList, filerChartDataByHideYear,
  IReferenceMarkLine, DataConvertPipe
} from './config';
import { getLocalReferenceLineData } from './locMath';
import type { IYearList } from '@/views/analyer/config.ts';
import type { ITableColumn, IChartDataItem, IMetricsData, IYearLegendItem, ILocalCityInfo } from './config';
import dayjs from 'dayjs';
import { cloneDeep } from 'lodash-es';
import type { IMetricInfo } from '@/stores/app.ts';

/** emit事件 */
const emit = defineEmits(['needTime', 'loadDataComplete']);

const defaultYearsCount: number = 10;

/** 传递的参数 */
const props = defineProps<{
  rangeTime: number[]
  category: ISearchItem | null
  treeVisible: boolean
  theme: topMenuEnum
  useStoreName: 'app' | 'calculator'
}>();

/** Store数据 */
const appStore = useAppStore();
const calculatorStore = useCalculatorStore();
const chartSettingStore = useChartSettingStore();
const tourStore = useTourStore();

/** 漫游 */
const tourChartOperationRef = ref();

/**
 * @desc 使用状态库
 */
const useStore = () => {
  if (props.useStoreName === 'app') {
    return appStore;
  } else {
    return calculatorStore;
  }
}

/** spin数据 */
const indicator = h(LoadingOutlined, {
  style: {
    fontSize: '24px',
  },
});
const spinning = ref<boolean>(false);

/** table数据 */
const elTableColumnsRef = ref<ITableColumn[]>([]);
const elTableDataRef = ref<any>([]);

/** chat数据 */
const chrtRef = ref<ECharts | null>(null)
const chartDataRef = ref<Array<IChartDataItem>>([]);
const chartDataYearLegend = ref<Array<IYearLegendItem>>([]);
const hiddenYearList = ref<number[]>([]);
const chartLineSettingConfigRef = ref<{
  configList: IChartLineConfig[]
  canLoad: boolean
}>({
  configList: [],
  canLoad: false
});
const PPPMetricsDataList = ref<IMetricsData[]>([])

/** 与我关联的公司 */
const localCityList = ref<ILocalCityInfo[]>([])

const listenWhenWindowSizeChange = debounce(() => {
  chrtRef?.value && chrtRef!.value!.resize();
}, 500);

const debounceRenderChart = debounce(() => {
  chrtRef?.value && chrtRef!.value!.clear();
  renderChart();
}, 500);


/** @desc 判断年份图例是否选中 */
const isYearLegendSelect = (yearLegend: IYearLegendItem) => {
  return !hiddenYearList.value.includes(yearLegend.year);
}

/**
 * @function
 * @desc toggle选择年份图例
 */
const toggleChangeYearLegend = (yearLegend: IYearLegendItem) => {
  const year = Number(yearLegend.year);
  const index = hiddenYearList.value.findIndex(i => i === year);
  if (index > -1) {
    /** 存在 */
    hiddenYearList.value.splice(index, 1);
  } else {
    /** 不存在 */
    hiddenYearList.value.push(year);
  }

  debounceRenderChart();
}

/**
 * @function
 * @desc 绘制图表
 */
const renderChart = async () => {
  if (chartDataRef.value.length === 0) {
    return;
  }

  spinning.value = false;
  const canvasDom = document.querySelector('#analyerChart') as HTMLElement;

  let markLineData: IReferenceMarkLine[] = [];
  if (chartLineSettingConfigRef.value.canLoad) {
    chartLineSettingConfigRef.value.canLoad = false;
    markLineData = await loadReferenceLineData();
  }

  const { chartOption, yearLegendList } = getAnalyerChartOption({
    dataList: filerChartDataByHideYear({
      data: chartDataRef.value,
      hideYearList: hiddenYearList.value
    }),
    themeInfo: appStore.themeInfo,
    localCityName: 'SH',
    unit: useStore()?.appMetricInfo?.unit || '',
    markLineData
  });

  /** 更新年份图例 */
  chartDataYearLegend.value = chartDataRef.value[0]['yearList'].map(year => {
    const target = yearLegendList.find(item => item.year === Number(year.label));
    return {
      year: Number(year.label), color: target.color || '#fff'
    };
  });

  if (canvasDom) {
      chrtRef.value = markRaw(echarts.init(canvasDom));
      chrtRef.value.setOption(chartOption); 
  }
}

/**
 * @function
 * @desc 更新图表或者table列表
 */
const viewTypeChangeForChartOrTable = () => {
  spinning.value = true;
  const val = useStore().appChatViewType;

  if (useStore().appChatViewType === chatViewTypeEnum.CHART) {
    window.addEventListener('resize', listenWhenWindowSizeChange);
    setTimeout(() => { renderChart(); }, 500);
  } else {
    window.removeEventListener('resize', listenWhenWindowSizeChange)
  }

  setTimeout(() => {
    spinning.value = false;
  }, 300);
}

/**
 * @function
 * @desc 构建MarkLine
 */
const buildMarkLine = ({
  index,
  yAxisValue,
  record
}: {
  index: number; yAxisValue: number; record: IChartLineConfig
}): IReferenceMarkLine => {
  const distanceList = {
    '0': [10, 10, 10, 10],
    '1': [50, -30, 50, -30]
  };

  const { yearList, isAllYears, label, color, lineStyle } = record;
  const [r, g, b] = hexToRgb(color);
  const markLine: IReferenceMarkLine = {
    name: label,
    yAxis: yAxisValue,
    label: {
        formatter: (params: any) => {
          return `${label}：${yAxisValue}`
        },
        position: 'insideStartTop',
        backgroundColor: `rgba(${r}, ${g}, ${b}, 0.6)`,
        color: '#fff',
        borderColor: '#fff',
        borderWidth: 1,
        borderRadius: [4, 4, 4, 4],
        padding: [4, 8, 4, 8],
        lineHeight: 15,
        distance: distanceList[index % 2], //index === 0 ? [10, 10, 10, 10] : [50, -30, 50, -30],
    },
    lineStyle: {
        /** 线条色系 */
        color,
        /** 线条宽度 */
        width: 2,
        /** solid、dashed、dotted */
        type: lineStyle,
    },
  };

  return markLine;
}

/**
 * @function
 * @desc 加载辅助线数据
 */
const loadReferenceLineData = (): Promise<IReferenceMarkLine[]> => {
  return new Promise((resolve, reject) => {
    const metricId = props?.category?.id;
    const promiseAll = chartLineSettingConfigRef.value.configList.map((item: IChartLineConfig, index: number) => {
      const { yearList, isAllYears, label, color, lineStyle } = item;

      if (props.useStoreName === 'calculator') {
        return new Promise((_resolve) => {
          const resData = getLocalReferenceLineData({
            chartData: cloneDeep(chartDataRef.value),
            chartLineConfig: cloneDeep(item)
          });
          const markLine = buildMarkLine({ index, record: item, yAxisValue: resData });
          _resolve(markLine);
        });
      } else {
        return new Promise((_resolve) => {
            apis.getReferenceLine({
              metricId,
              referenceType: item.value,
              yearList: isAllYears ? [] : yearList
          }).then(res => {
            if (res.code === 0) {
              // const distanceList = {
              //   '0': [10, 10, 10, 10],
              //   '1': [50, -30, 50, -30]
              // };

              const markLine = buildMarkLine({
                index, record: item, yAxisValue: res.data
              })

              _resolve(markLine);

              // const [r, g, b] = hexToRgb(color);
              // const markLine: IReferenceMarkLine = {
              //   name: label,
              //   yAxis: res.data,
              //   label: {
              //       formatter: (params: any) => {
              //         return `${label}：${res.data}`
              //       },
              //       position: 'insideStartTop',
              //       backgroundColor: `rgba(${r}, ${g}, ${b}, 0.6)`,
              //       color: '#fff',
              //       borderColor: '#fff',
              //       borderWidth: 1,
              //       borderRadius: [4, 4, 4, 4],
              //       padding: [4, 8, 4, 8],
              //       lineHeight: 15,
              //       distance: distanceList[index % 2], //index === 0 ? [10, 10, 10, 10] : [50, -30, 50, -30],
              //   },
              //   lineStyle: {
              //       /** 线条色系 */
              //       color,
              //       /** 线条宽度 */
              //       width: 2,
              //       /** solid、dashed、dotted */
              //       type: lineStyle,
              //   },
              // };
            }
          });
        });
      }
    });

    Promise.all(promiseAll).then((res: IReferenceMarkLine[]) => {
      resolve(res);
    });
  });  
}

/**
 * @function
 * @desc 基于PPP加载对应的图表数据
 */
const loadPPPListMultiMetricsData = (PPPMetric: string): Promise<IMetricsData[]> => {
  
  return new Promise((resolve) => {
    const metricId = props?.category?.id;
    loadlistMetricsYears(metricId);
    apis.getMscTableListData({
        metricId,
        yearList: buildYearList({
          rangeTime: props?.rangeTime,
          defaultYearsCount
        }),
        ...(PPPMetric !== 'default' || !PPPMetric) && {
          pppId: PPPMetric
        }
    }).then(res => {
      if (res.code === 0) {
        /** 将图表数据存储到全局 */
        (res.data || []).sort((x, y) => x.sortOrder - y.sortOrder);
        useStore().updateAppChartData(res.data);
        resolve(cloneDeep(res.data));
      }
    });
  });
}

/**
 * @function
 * @desc 根据设置，更新chat图表或者table
 */
 const settingChangeForChartOrTable = async () => {
    const { 
      citySort, citySortByYear, tofixNum, PPPMetric, useOriginFixNum,
      chartLineValue, chartLineConfigList, cityList } = chartSettingStore.chartSetting;

    chartLineSettingConfigRef.value = {
      canLoad: true,
      configList: cloneDeep(chartLineConfigList)
    };

    const dataConvertPipe: DataConvertPipe = new DataConvertPipe(useStore().appChartData);
    if (
      PPPMetric && 
      PPPMetric !== 'default' &&
      props.category.isFinancial
    ) {
      /** 如果PPP存在 */
      await dataConvertPipe.pipe(async (nextRenderData) => {
        const PPPData = await loadPPPListMultiMetricsData(PPPMetric);
        console.log('PPPData', PPPData)
        return PPPData;
        // return nextRenderData.map(item => {
        //   const pppTarget = PPPData.find(ppp => ppp.entityName === item.entityName);
        //   if (pppTarget) {
        //     item.yearDataList = item.yearDataList.map((yearDataItem) => {
        //       const pppYearDataTarget = pppTarget.yearDataList.find(ppp => ppp.year === yearDataItem.year);
        //       if (pppYearDataTarget) {
        //         yearDataItem.decimal_value = yearDataItem.decimal_value * pppYearDataTarget.decimal_value;
        //       }
        //       return yearDataItem;
        //     });

        //     return item;
        //   } else {
        //     return item;
        //   }
        // });
      });
    } else {
      /** 如果没有PPP，则重置缓存的PPP图表数据 */
      PPPMetricsDataList.value = [];
    }

    if (Array.isArray(cityList)) {
      await dataConvertPipe.pipe((nextRenderData) => {
        return nextRenderData.filter(item => cityList.includes(item.entityName))
      })
    }

    if (typeof tofixNum === 'number' && !useOriginFixNum) {
      /** 启用自定义精度 */
      await dataConvertPipe.pipe((nextRenderData) => {
        return nextRenderData.map(item => {
          return {
            ...item,
            yearDataList: item.yearDataList.map(year => ({
              ...year, useValue: Number(year['decimal_value']).toFixed(tofixNum)
            }))
          }
        });
      });
    }

    if (citySort === 'default') {
      
    } else if (citySort === 'highToLow') {
      await dataConvertPipe.pipe((nextRenderData) => {
        return nextRenderData.sort((pre, cur) => {
          const preYearInfo = pre.yearDataList.find(item => Number(item.year) === Number(citySortByYear));
          const curYearInfo = cur.yearDataList.find(item => Number(item.year) === Number(citySortByYear));

          return curYearInfo.decimal_value - preYearInfo.decimal_value;
        })
      });
    }

    if (useStore().appChatViewType === chatViewTypeEnum.CHART) {
      /**
       * @desc 如果是echart视图，每次重新需渲染，需要调用clear
       */
      chrtRef?.value && chrtRef?.value?.clear();
    }

    const nextRenderData = dataConvertPipe.getData();
    const { elTableColumns, chartData, elTableData } = formatMetricsData(nextRenderData);        
    /** table数据结构 */
    elTableColumnsRef.value = elTableColumns;
    elTableDataRef.value = elTableData;

    /** 图表数据结构 */
    chartDataRef.value = chartData;

    /** 更新图表 */
    viewTypeChangeForChartOrTable();
 }

/**
 * @function
 * @desc 根据设置，更新chat图表或者table
 */
// const settingChangeForChartOrTable = async () => {
//   console.log('【chartSetting】', 'chartSetting发生变化')
//   const { 
//     citySort, citySortByYear, tofixNum, PPPMetric,
//     chartLineValue, chartLineConfigList, cityList } = chartSettingStore.chartSetting;
  
//   chartLineSettingConfigRef.value = {
//     canLoad: true,
//     configList: cloneDeep(chartLineConfigList)
//   };
    
//   let nextRenderData: IMetricsData[] = cloneDeep(appStore.appChartData).filter(item => cityList.includes(item.entityName));
//   if (typeof tofixNum === 'number') {
//     /** 存在小数位 */
//     nextRenderData = nextRenderData.map(item => {
//       return {
//         ...item,
//         yearDataList: item.yearDataList.map(year => ({
//           ...year, useValue: Number(year['decimal_value']).toFixed(tofixNum)
//         }))
//       }
//     });
//   }

//   if (citySort === 'default') {
    
//   } else if (citySort === 'highToLow') {
//     nextRenderData = nextRenderData.sort((pre, cur) => {
//       const preYearInfo = pre.yearDataList.find(item => Number(item.year) === Number(citySortByYear));
//       const curYearInfo = cur.yearDataList.find(item => Number(item.year) === Number(citySortByYear));

//       return curYearInfo.decimal_value - preYearInfo.decimal_value;
//     });
//   }

//   if (appStore.appChatViewType === chatViewTypeEnum.CHART) {
//     /**
//      * @desc 如果是echart视图，每次重新需渲染，需要调用clear
//      */
//     chrtRef?.value && chrtRef?.value?.clear();
//   }

//   const { elTableColumns, chartData, elTableData } = formatMetricsData(nextRenderData);        
//   /** table数据结构 */
//   elTableColumnsRef.value = elTableColumns;
//   elTableDataRef.value = elTableData;

//   /** 图表数据结构 */
//   chartDataRef.value = chartData;

//   /** 更新图表 */
//   viewTypeChangeForChartOrTable();
// }


const debounceReloadData = debounce(() => {
  loadData().then(() => {
    emit('loadDataComplete');
  }).catch(() => {
    spinning.value = false;
  });
  /** 如果是图表类型，则重新渲染图表 */
  useStore().appChatViewType === chatViewTypeEnum.CHART && renderChart();
}, 300)

/**
 * @function
 * @desc 初始化图表配置信息
 */
const initChartConfigData = () => {
  /** 【重置】年份图例 */
  chartDataYearLegend.value = [];
  /** 【重置】指标标题信息(unit、appChartTitle等参数信息) */
  useStore().updateAppMetricInfo(null);
  /** 【重置】缓存的设置项 */
  chartLineSettingConfigRef.value = {
    configList: [], canLoad: false
  };
  /** 【重置】【设置组件】辅助线、辅助线配置 */
  chartSettingStore.updateAllSettingByLocalStorage({
    ...chartSettingStore.chartSetting,
    chartLineValue: [],
    chartLineConfigList: [],
  });

  elTableColumnsRef.value = [];
  elTableDataRef.value = [];
  chartDataRef.value = [];
}

/**
 * @function
 * @desc 强制更新界面
 */
const forceReRender = (nextRenderData: IMetricsData[], metricInfo: IMetricInfo | null = null) => {
  if (useStore().appChatViewType === chatViewTypeEnum.CHART) {
    /**
     * @desc 如果是echart视图，每次重新需渲染，需要调用clear
     */
    chrtRef?.value && chrtRef?.value?.clear();
  }

  if (metricInfo) {
    useStore().updateAppMetricInfo(metricInfo);
  }

  const { elTableColumns, chartData, elTableData } = formatMetricsData(nextRenderData);        
  /** table数据结构 */
  elTableColumnsRef.value = elTableColumns;
  elTableDataRef.value = elTableData;

  /** 图表数据结构 */
  chartDataRef.value = chartData;

  /** 更新图表 */
  viewTypeChangeForChartOrTable();
}

defineExpose({
  'forceReRender': forceReRender
})

/**
 * @desc 监听图表视图展示类型发生变化
 */
 watch(() => useStore().appChatViewType, (value) => {
  viewTypeChangeForChartOrTable();
});

// watch(() => appStore.themeInfo, (value) => {
//   if (appStore.appChatViewType === chatViewTypeEnum.CHART) {
//     setTimeout(() => { renderChart(); }, 500);
//   }
// })

watch(() => props.treeVisible, () => {
  if (useStore().appChatViewType === chatViewTypeEnum.CHART) {
    setTimeout(() => {
      chrtRef?.value && chrtRef!.value!.resize();
    }, 50)
  }
})

watch(() => chartSettingStore.chartSetting, () => {
  console.log('chartSetting发生变化')
  settingChangeForChartOrTable();
});

watch(() => appStore.themeInfo, (value) => {
  spinning.value = true;
  initChartConfigData();
});

watch(() => [props.rangeTime, props.category], () => {
  if (props.rangeTime.length === 0) {
    emit('needTime')
    // ElMessage({
    //     message: '只有选择了时间，才能加载相关图表数据',
    //     type: 'warning',
    // });
    return;
  }

  if (props.useStoreName === 'app') {
    initChartConfigData();
    debounceReloadData();
  }
});

/**
 * @function
 * @desc 加载与我关联的公司
 */
const loadMyUserCompany = () => {
  apis.getAllCompanyBySource({
    source: props.theme
  }).then(res => {
    if (res.code === 0) {
      localCityList.value = res.data || [];
    }
  });
}

/**
 * @function
 * @desc 加载metricId对应有年份的数据
 */
const loadlistMetricsYears = (metricId: string) => {
  apis.getlistMetricsYears({ metricId }).then(res => {
    if (res.code === 0) {
      useStore().updateMetricsHadDataYearsList(res.data || []);
    }
  })
}

/**
 * @function
 * @desc 加载数据
 */
const loadData = async () => {
  if (props?.rangeTime.length == 0) {
    Promise.resolve('');
    return;
  }

  /** 【重置】要隐藏的年 */
  hiddenYearList.value = [];
  /** 【重置】【设置组件】排序年份、默认接口排序 */
  chartSettingStore.updateAllSettingByLocalStorage({
    ...chartSettingStore.chartSetting,
    citySortByYear: undefined,
    citySort: 'default'
  });
  
  return new Promise((resolve, reject) => {
    spinning.value = true;
    const metricId = props?.category?.id;

    if (!metricId) {
      reject('');
      return;
    }

    metricId && loadlistMetricsYears(metricId);

    metricId && apis.getMetricInfoById({
      id: metricId
    }).then(res => {
      if (res.code === 0) {
        /** 每一次加载msc数据，都需要询问是否初始化图表设置 */
        const { defaultDecimalPlaces } = res.data;
        chartSettingStore.initSettingByMasDataLoaded(metricId, {
          useOriginFixNum: true,
          tofixNum: defaultDecimalPlaces === null ? 2 : defaultDecimalPlaces
        });
        /** 更新记录metric信息 */
        useStore().updateAppMetricInfo(res.data);
      }
    });

    apis.getMscTableListData({
        metricId,
        yearList: buildYearList({
          rangeTime: props?.rangeTime, 
          defaultYearsCount
        })
    }).then(res => {
        if (res.code === 0) {
          /** 将图表数据存储到全局 */
          (res.data || []).sort((x, y) => x.sortOrder - y.sortOrder);
          useStore().updateAppChartData(res.data);
          const resData = res.data as IMetricsData[];
          const { elTableColumns, chartData, elTableData } = formatMetricsData(resData);
          
          /** table数据结构 */
          elTableColumnsRef.value = elTableColumns;
          elTableDataRef.value = elTableData;

          /** 图表数据结构 */
          chartDataRef.value = chartData;

          /** 更新图表 */
          viewTypeChangeForChartOrTable();

          resolve('');
        }
    }).finally(() => {
      spinning.value = false;
    });
  });
}

onMounted(() => {
  loadMyUserCompany();
  spinning.value = true;
  loadData().finally(() => {
    spinning.value = false;

    tourStore.collectTourDomRef([
      {
          key: tourRefKeyEnum.CHARTOPERATION,
          title: '图表操作',
          content: '使用鼠标滚轮缩放纵轴 按住 Ctrl+鼠标滚轮可同时缩放横轴和纵轴',
          el: tourChartOperationRef.value,
          sortOrder: 1
      }
    ]);
  });
})
</script>
<script lang="ts">
export default { name: 'AnalyerChart' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
<style lang="scss">
@import './echart.scss';
</style>