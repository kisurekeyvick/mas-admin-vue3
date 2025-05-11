<template>
    <div class="analyer" :class="[themeInfo.theme]">
        <div class="analyer-search">
          <AnalyerHead 
            @change="handleSearchChange"
          />
        </div>
        <div 
          class="analyer-center"
          :class="[analyerTreeVisible ? 'tree-show' : 'tree-hide']"
        >
          <div class="analyer-center_content" @click="handleHideAnalyerTree">
            <div class="content-config">
              <AnalyerYearSelect
                ref="AnalyerYearSelectRef"
                :hadDataYearsList="appStore.metricsHadDataYearsList"
                :data="yearList.source"
                :theme="themeInfo.theme"
                @change="handleAnalyerYearSelectChange"
              />
              <!-- <el-date-picker
                v-model="yearList.source"
                type="years"
                placeholder="请选择年份"
                @change="handleYearListChange"
              /> -->

              <!-- <el-date-picker
                v-model="yearList.source"
                type="yearrange"
                start-placeholder="起始年份"
                end-placeholder="结束年份"
                :shortcuts="shortcuts"
                @change="handleYearListChange"
              /> -->

              <div class="appChartTitle">
                <!-- <el-tooltip effect="dark" placement="top">
                  <template #content>
                      <span>{{ appStore?.appMetricInfo?.appChartTitle || '' }}</span>
                  </template>

                  <span class="appChartTitle-txt">
                    {{ appStore?.appMetricInfo?.appChartTitle || '' }}

                    <template v-if="appStore?.appMetricInfo?.appChartTitle">
                      <el-tooltip effect="dark" placement="top">
                        <template #content>
                          <span>词条查询</span>
                        </template>
                        <span class="appChartTitle-txt_link" @click="handleWikiSearch">
                          <el-icon><Connection /></el-icon>
                        </span>
                      </el-tooltip>
                    </template>
                  </span>
                </el-tooltip> -->

                <span class="appChartTitle-txt">
                    {{ appStore?.appMetricInfo?.appChartTitle || '' }}
                    <span v-if="chartSettingStore?.chartSetting?.PPPMetricName" class="appChartTitle-txt_PPP">
                      ({{ chartSettingStore?.chartSetting?.PPPMetricName || '' }})
                    </span>
                    
                    <template v-if="appStore?.appMetricInfo?.appChartTitle && appStore?.appMetricInfo?.relatedTermName">
                      <el-tooltip effect="dark" placement="top">
                        <template #content>
                          <span>关联词条查询{{ '：' + appStore?.appMetricInfo?.relatedTermName }}</span>
                        </template>
                        <span class="appChartTitle-txt_link" @click="handleWikiSearch">
                          <el-icon><Connection /></el-icon>
                        </span>
                      </el-tooltip>
                    </template>
                  </span>
              </div>
              <AnalyerSetting
                useStoreName="app"
                :rangeTime="yearList.actualValue"
                :hadDataYearsList="appStore.metricsHadDataYearsList"
                :theme="themeInfo.theme"
                :PPPMetricList="PPPMetricList"
                @change="handleSettingChange"
                @needTime="handleAskSelectTime('只有选择了时间，才能前往设置')"
              />
            </div>
            <AnalyerChart 
              ref="AnalyerChartRef"
              useStoreName="app"
              :theme="themeInfo.theme"
              :category="searchCategory"
              :rangeTime="yearList.actualValue"
              :treeVisible="analyerTreeVisible"
              @needTime="handleAskSelectTime('只有选择了时间，才能加载相关图表数据')"
              @loadDataComplete="analyerChartLoadDataComplete"
            />
          </div>

          <div class="analyer-center_tree">
            <AnalyerTree
              ref="AnalyerTreeRef"
              :theme="themeInfo.theme"
              @change="handleTreeSelect"
            />
          </div>

          <div 
            class="fixed-expand"
            @click="toggleExpandTree"
          >
            <div class="fixed-expand_icon" :class="[analyerTreeVisible ? 'flod' : 'expand']">
              <!-- <template v-if="analyerTreeVisible">
                <el-icon><Fold /></el-icon>
              </template>
              <template v-else>
                <el-icon><Expand /></el-icon>
              </template> -->
              <el-icon><Fold /></el-icon>
            </div>
            
            <p class="fixed-expand_title">指标目录</p>
          </div>
        </div>

        <!-- <DragBox
          :position="{ 
            right: '24px',
            bottom: '100px'
          }"
          :zIndex="1000"
          id="ANALYER-CALCULATOR"
          @moveing="handleMoving"
          @moveend="handleMoveend"
        >
          <div class="calculatorBox"
            @click="handleShowCalculator"
          >
            <el-tooltip effect="dark" placement="left">
              <template #content>
                <span>配置公式</span>
              </template>
              <IconFont type="icon-calculator" />
            </el-tooltip>
          </div>
        </DragBox> -->
        <div class="fix-btn">
          <div class="calculatorBox"
            @click="handleShowCalculator"
          >
            <el-tooltip effect="dark" placement="left">
              <template #content>
                <span>配置公式</span>
              </template>
              <IconFont type="icon-calculator" />
            </el-tooltip>
          </div>
        </div>

        <template v-if="calculatorProps.show">
          <AnalyerCalculator 
            :theme="themeInfo.theme"
            :yearList="yearList.actualValue"
            @close="handleCloseCalculator"
          />
        </template>
        
        <AnalyerTour />
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch,
  nextTick
} from 'vue';
import { localStorage } from '@/utils/storage/index';
import { StorageListEnum, PageTypeEnum } from '@/utils/enums/storage';
import { getLoginUserInfo } from '@/views/login/config';
import { useRouter } from 'vue-router';
import { topMenuEnum, themeConfigList, getTopMenuByTitle } from '@/views/analyer/components/analyerHead/config';
import DragBox from '@/components/dragBox/index.vue';
import AnalyerHead from '@/views/analyer/components/analyerHead/index.vue';
import type { ISearchItem } from '@/views/analyer/components/analyerHead/config';
import AnalyerYearSelect from '@/views/analyer/components/analyerYearSelect/index.vue';
import AnalyerSetting from '@/views/analyer/components/analyerSetting/index.vue';
import AnalyerChart from '@/views/analyer/components/analyerChart/index.vue';
import AnalyerTree from '@/views/analyer/components/analyerTree/index.vue';
import AnalyerCalculator from '@/views/analyer/components/analyerCalculator/index.vue';
import AnalyerTour from '@/views/analyer/components/analyerTour/index.vue';
import { useAppStore } from '@/stores/app.ts';
import { useCalculatorStore } from '@/stores/calculator.ts';
import { useChartSettingStore, isMasInternalInRoles } from '@/stores/chartSetting.ts';
import { useLogHistoryStore } from '@/stores/logHistory.ts';
import type { IThemeInfo } from '@/stores/app.ts';
import apis from '@/api';
import { ElMessageBox, ElMessage } from 'element-plus'
import type { IDateTimeItem } from '@/views/analyer/components/analyerYearSelect/config.ts';
import type { IPPPMetricListItem } from '@/views/analyer/components/analyerSetting/config.ts';
import dayjs from 'dayjs';
import { usePicture, useLanguage } from '@/utils/i18/index.ts';
import { buildYearsValue, getDefaultYearList, buildYearsStr, skipToWikiById } from './config';
import type { IYearList } from './config';
import { cloneDeep, debounce } from 'lodash-es';

/** app Store */
const chartSettingStore = useChartSettingStore();
const appStore = useAppStore();
const logHistoryStore = useLogHistoryStore();
const themeInfo = ref<IThemeInfo>(appStore.themeInfo);
const calculatorStore = useCalculatorStore();

/** 时间选择器【快捷选项】 */
const shortcuts = [
  {
    text: '今年',
    value: buildYearsValue(0),
  },
  {
    text: '过去5年',
    value: buildYearsValue(5),
  },
  {
    text: '过去10年',
    value: buildYearsValue(10),
  },
]

const router = useRouter();
/** 获取查询参数 */
const { query } = router.currentRoute.value;

const AnalyerYearSelectRef = ref(null);
const AnalyerTreeRef = ref(null);
const AnalyerChartRef = ref(null);

/** 时间范围 */
// const dateTimeList = ref<Array<IDateTimeItem>>([]);
const yearList = ref<IYearList>(getDefaultYearList());

/** ppp货币转换信息列表 */
const PPPMetricList = ref<Array<{
  label: string; value: string; info: IPPPMetricListItem
}>>([])

/** 快速查询，选择的category  */
const searchCategory = ref<ISearchItem | null>(null);

/** 计算器弹窗信息 */
const calculatorProps = reactive<{
  show: boolean
  isMoving: boolean
  [key: string]: any
}>({
  show: false,
  isMoving: false
});

/** 是否展示tree */
const canHistoryTreeNode = ref<boolean>(false);
const analyerTreeVisible = ref<boolean>(true);

/**
 * @function
 * @desc 搜索发生改变
 * @param resData 
 */
const canHistoryMenu = ref<boolean>(false);
const handleSearchChange = (resData: any) => {
  if (resData.action === 'search') {
    searchCategory.value = resData.payload;
  } else if (resData.action === 'topMenu') {
    const { menu } = resData.payload;
    /** 【重置】快速查询，选择的category */
    searchCategory.value = null;
    yearList.value = getDefaultYearList();
    canHistoryMenu.value = true;

    const { categoryId, metricId } = query;
    const nextQuery = {
      theme: useLanguage(['analyer', menu]),
      yearList: yearList.value.actualValue.join(','),
      metricId,
      categoryId
    };

    router.push({
      query: nextQuery
    });
  }
}

watch(() => logHistoryStore.activeViewUrlInfo, (activeViewUrlInfo) => {
  if (activeViewUrlInfo) {
    const { metricInfo, yearList: yearListValue, searchCategory: searchCategoryValue } = activeViewUrlInfo;
    const theme = metricInfo.source || themeConfigList[topMenuEnum.COMET].theme;
    yearList.value = cloneDeep(yearListValue);
    searchCategory.value = cloneDeep(searchCategoryValue);

    if (theme !== appStore.themeInfo.theme) {
      /** 如果当前的主题和即将切换的主题不同，则改变主题，同时触发AnalyerTree的数据重新加载 */
      appStore.updateThemeInfo(theme);
      appStore.updateSelectedTreeNodeInfo({
        firstCategoryNode: null,
        secondCategoryNode:null,
        indicator: cloneDeep(searchCategoryValue),
        action: 'URLSEARCH'
      });
    } else {
      /** 主题一直，则设置选中的节点即可 */
      appStore.updateSelectedTreeNodeInfo({
        firstCategoryNode: null,
        secondCategoryNode:null,
        indicator: cloneDeep(searchCategoryValue),
        action: 'HEADSEARCH'
      });
    }
    
    logHistoryStore.clearActiveViewUrlInfo();
  }
});

/**
 * @function
 * @desc 点击tree节点
 */
const handleTreeSelect = async (resData: any) => {
  if (resData.action === 'search') {
    const metricId = resData.payload?.id as string;
    const yearListValue = await updateYearListByMetricId({
      metricId
    });

    searchCategory.value = resData.payload;
    yearList.value = yearListValue;

    // yearList.value = getDefaultYearList(buildYearsStr(5));
    canHistoryTreeNode.value = true;
  }
}

/**
 * @function
 * @desc 图表数据加载完成
 */
const analyerChartLoadDataComplete = () => {
  if (canHistoryMenu.value && appStore?.appMetricInfo?.id) {
    canHistoryMenu.value = false;
    changeRoute();
  } else if (canHistoryTreeNode.value && appStore?.appMetricInfo?.id) {
    canHistoryTreeNode.value = false;
    changeRoute();
  }
}

/**
 * @function
 * @desc 切换路由，并记录历史记录
 */
const changeRoute = () => {
  const indicator = cloneDeep(appStore?.selectedTreeNodeInfo?.indicator);

  const query = {
    theme: useLanguage(['analyer', themeInfo.value.theme]),
    yearList: yearList.value.actualValue.join(','),
    metricId: appStore?.appMetricInfo?.id,
    categoryId: indicator?.categoryId
  };

  router.push({
      query
  });

  const logItem = {
    title: `[${appStore?.appMetricInfo.metricCode}] ${appStore?.appMetricInfo?.appChartTitle}`,
    metricId: appStore?.appMetricInfo?.id,
    theme: query.theme,
    searchParams: query,
    metricInfo: cloneDeep(appStore?.appMetricInfo),
    yearList: cloneDeep(yearList.value),
    searchCategory: indicator
  };

  setTimeout(() => {
    logHistoryStore.insertViewUrlsLog({
      ...logItem,
      url: window.location.href
    });
  }, 20);
}

/**
 * @function
 * @desc 年份选择发生变化
 */
const handleAnalyerYearSelectChange = (event) => {
  const { action, payload } = event;
  if (action === 'yearChange') {
    yearList.value = {
      source: payload.source,
      actualValue: payload.actualValue
    };

    /** 【重置】排序年份、默认接口排序 */
    chartSettingStore.updateAllSetting({
      ...chartSettingStore.chartSetting,
      citySortByYear: undefined,
      citySort: isMasInternalInRoles() ? 'default' : 'highToLow'
    });

    if (yearList.value.actualValue.length > 0) {
      changeRoute();
    }
  }
}


const toggleExpandTree = () => {
  analyerTreeVisible.value = !analyerTreeVisible.value
}

/**
 * @desc 点击图表，收缩指标树
 * 此功能暂时注释
 */
const handleHideAnalyerTree = () => {
  // analyerTreeVisible.value = false;
}

const handleAskSelectTime = (msg = '只有选择了时间，才能前往设置') => {
  ElMessageBox.confirm(msg, '提示', {
      confirmButtonText: '去选择时间',
      cancelButtonText: '取消',
      type: 'warning',
  }).then(() => {
      AnalyerYearSelectRef?.value?.awakenTimeSearchControl();
  });
}

/**
 * @function
 * @desc 全局设置发生变化回调
 */
const handleSettingChange = (data: any) => {
  const { action, payload } = data;
  // if (action === 'chartViewChange') {
  //   /** 图表视图发生变化 */
  //   console.log('payload', payload)
  // } else   
  if (action === 'submit') {
    console.log('payload', payload)
    // const { PPPMetric } = payload;
    // selectedPPPMetric.value = PPPMetric;
  }
}

const handleMoving= () => {
  calculatorProps.isMoving = true;
}

const handleMoveend = () => {
  setTimeout(() => {
    calculatorProps.isMoving = false;
  }, 100);
}

/**
 * @function
 * @desc 打开计算器弹窗
 */
const handleShowCalculator = (event) => {
  event.stopPropagation();
  if (calculatorProps.isMoving) {
    return;
  }
  
  /** 进入计算器之前，需要缓存记录 */
  calculatorStore.updateCalModalConfig({
    calModalShow: true,
    searchCategory: cloneDeep(searchCategory),
    appMetricInfo: cloneDeep(appStore.appMetricInfo),
    yearList: cloneDeep(yearList.value),
    appChatViewType: cloneDeep(appStore.appChatViewType)
  });

  setTimeout(() => {
    nextTick().then(() => {
      chartSettingStore.initAllSetting();

      const historyLog = logHistoryStore.viewUrlsLogList.filter(item => item.theme === topMenuEnum.CALCULATORINDICATOR);
      if (historyLog.length > 0) {
        const [first] = historyLog;
        logHistoryStore.launchUrlChange(first);
      } else {
        router.push('/calculator');
      }
    });
  }, 20);

  /** 直接弹窗功能，暂时注释，改为跳转url */
  // if (!calculatorProps.isMoving) {
  //   console.log('设置为打开计算器');
  //   Object.assign(calculatorProps, { show: true });
  // }
}

/**
 * @function
 * @desc 关闭计算器弹窗
 */
const handleCloseCalculator = () => {
  Object.assign(calculatorProps, { show: false });
}

/**
 * @function
 * @desc 词条查询
 */
const handleWikiSearch = () => {
  const { relatedTermId } = appStore?.appMetricInfo;
  skipToWikiById(relatedTermId);
}

/**
 * @function
 * 查出所有货币购买力平价参数指标信息(COMET ONLY!)
 * @desc 加载PPP数据
 */
const loadPPPMetrics = () => {
  apis.getListPPPMetrics().then(res => {
    if (res.code === 0) {
      PPPMetricList.value = res.data.map(item => {
        return {
          label: item.metricName,
          value: item.id,
          info: item
        };
      });

      PPPMetricList.value.unshift({
        label: '本地货币',
        value: 'default', 
        info: null
      });
    }
  });
}

watch(() =>appStore.themeInfo, (info) => {
  themeInfo.value = info;
});

/**
 * @function
 * @desc 基于metricID 更新出数据的年份
 */
const updateYearListByMetricId = async ({
  metricId, yearList
}: { metricId?: string; yearList?: string }) => {

  if (metricId) {
    const metricsYears = await apis.getlistMetricsYears({ metricId });
    const metricsYearList = (metricsYears.data || []).sort((x, y) => y - x).slice(0, 5);
    return getDefaultYearList(metricsYearList.join(','));
  } else if (yearList) {
    return getDefaultYearList(yearList as string);
  } else {
    return getDefaultYearList(buildYearsStr(5));
  }
}

/**
 * @function
 * @desc 初始化页面状态
 */
const initPageStatus = async () => {
  // const { categoryId, metricId, theme, yearList: yearListValue } = query;
  // const searchCategoryValue = { categoryId, metricId, id: metricId };
  // yearList.value = await updateYearListByMetricId({
  //   metricId: metricId as string,
  //   yearList: yearListValue as string
  // });

  const { theme, token } = query;
  const theTheme = getTopMenuByTitle(theme);

  if (token) {
    localStorage.set(StorageListEnum.TOKEN, token);
    await getLoginUserInfo(appStore);
    return new Promise((resolve) => {
      appStore.updateThemeInfo(theTheme.key);
      resolve('')
    })
  } else {
    return new Promise((resolve) => {
      appStore.updateThemeInfo(theTheme.key);
      resolve('')
    })
  }


  // localStorage.set(StorageListEnum.TOKEN, token);
  // await getLoginUserInfo(appStore);
  // // searchCategory.value = { ...searchCategoryValue };
  // appStore.updateThemeInfo(theTheme.key);

  
  // appStore.updateSelectedTreeNodeInfo({
  //   firstCategoryNode: null,
  //   secondCategoryNode:null,
  //   indicator: cloneDeep(searchCategoryValue),
  //   action: 'URLSEARCH'
  // });
}

onMounted(() => {
  initPageStatus().then(() => {
    AnalyerChartRef?.value?.initChartData();
    // initPageStatus();
    loadPPPMetrics();
  });
});
</script>
<script lang="ts">
export default { name: 'Analyer' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>