<template>
  <div 
    class="analyer-ChartControl"
    :class="[treeVisible ? 'shrink' : 'expand']"
  >
    <template v-if="spinning">
      <a-skeleton active />
      <a-skeleton active />
      <a-skeleton active />
    </template>

    <template v-if="appStore.appChatViewType === chatViewTypeEnum.CHART && !spinning">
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
    <template v-else-if="appStore.appChatViewType === chatViewTypeEnum.TABLE && !spinning">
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
  markRaw
} from 'vue';
import { debounce } from 'lodash';
import * as echarts from 'echarts';
import type { ECharts } from 'echarts';
import apis from '@/api';
import type { ISearchItem } from '@/views/analyer/components/analyerHead/config';
import { chatViewTypeEnum } from '@/views/analyer/components/analyerSetting/config.ts';
import { useAppStore } from '@/stores/app.ts';
import { useChartSettingStore } from '@/stores/chartSetting.ts';
import { LoadingOutlined } from '@ant-design/icons-vue';
import { getAnalyerChartOption, formatMetricsData, buildYearList } from './config';
import type { ITableColumn, IChartDataItem, IMetricsData } from './config';
import dayjs from 'dayjs';

const defaultYearsCount: number = 10;

/** 传递的参数 */
const props = defineProps<{
  rangeTime: number[]
  category: ISearchItem | null
  treeVisible: boolean
}>();

/** Store数据 */
const appStore = useAppStore();
const chartSettingStore = useChartSettingStore();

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

const listenWhenWindowSizeChange = debounce(() => {
  chrtRef && chrtRef!.value!.resize();
}, 500);

/**
 * @function
 * @desc 绘制图表
 */
const renderChart = () => {
  if (chartDataRef.value.length === 0) {
    return;
  }

  const canvasDom = document.querySelector('#analyerChart') as HTMLElement;
  const option = getAnalyerChartOption({
    dataList: chartDataRef.value,
    themeInfo: appStore.themeInfo,
    localCityName: 'SH',
    unit: appStore?.appMetricInfo?.unit || ''
  });

  console.log('option', option)

  if (canvasDom) {
      chrtRef.value = markRaw(echarts.init(canvasDom));
      chrtRef.value.setOption(option);
  }
}

/**
 * @function
 * @desc 更新图表或者table列表
 */
const viewTypeChangeForChartOrTable = () => {
  spinning.value = true;

  if (appStore.appChatViewType === chatViewTypeEnum.CHART) {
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
 * @desc 根据设置，更新chat图表或者table
 */
const settingChangeForChartOrTable = () => {
  const { citySort, chartLineValue, chartLineConfigList, cityList } = chartSettingStore.chartSetting;

  const nextRenderData = appStore.appChartData.filter(item => cityList.includes(item.entityName));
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
 * @desc 监听图表视图展示类型发生变化
 */
watch(() => appStore.appChatViewType, (value) => {
  viewTypeChangeForChartOrTable();
});

watch(() => appStore.themeInfo, (value) => {
  if (appStore.appChatViewType === chatViewTypeEnum.CHART) {
    setTimeout(() => { renderChart(); }, 500);
  }
})

watch(() => props.treeVisible, () => {
  if (appStore.appChatViewType === chatViewTypeEnum.CHART) {
    setTimeout(() => {
      chrtRef && chrtRef!.value!.resize();
    }, 50)
  }
})

watch(() => chartSettingStore.chartSetting, () => {
  settingChangeForChartOrTable();
});

const debounceReloadData = debounce(() => {
  loadData();
  /** 如果是图表类型，则重新渲染图表 */
  appStore.appChatViewType === chatViewTypeEnum.CHART && renderChart();
}, 300)

watch(() => [props.rangeTime, props.category], () => {
  debounceReloadData();
});



/**
 * @function
 * @desc 加载数据
 */
const loadData = async () => {
  return new Promise((resolve, reject) => {
    spinning.value = true;
    const metricId = props?.category?.id;

    metricId && apis.getMetricInfoById({
      id: metricId
    }).then(res => {
      if (res.code === 0) {
        /** 更新记录metric信息 */
        appStore.updateAppMetricInfo(res.data);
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
          console.log('接口获取的值数据', res.data)

          /** 将图表数据存储到全局 */
          appStore.updateAppChartData(res.data);
          const resData = res.data as IMetricsData[];
          const { elTableColumns, chartData, elTableData } = formatMetricsData(resData);
          
          /** table数据结构 */
          elTableColumnsRef.value = elTableColumns;
          elTableDataRef.value = elTableData;

          /** 图表数据结构 */
          chartDataRef.value = chartData;

          /** 更新图表 */
          viewTypeChangeForChartOrTable();
        }
    }).finally(() => {
      spinning.value = false;
    });
  });
}

onMounted(() => {
  loadData();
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