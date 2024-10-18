<template>
    <div class="calculator" :class="[themeInfo.theme]">
        <div class="calculator-search">
            <AnalyerHead 
                :reRirecturl="'/analyer'"
                :hideMenu="true"
                @change="handleSearchChange"
            >
                <p class="calculator-search_title">计算器</p>
            </AnalyerHead>
        </div>
        <div 
          class="calculator-center"
          :class="[calculatorTreeVisible ? 'tree-show' : 'tree-hide']"
        >
            <div class="calculator-center_content" @click="handleHideAnalyerTree">
                <div class="content-config">
                    <AnalyerYearSelect 
                        :data="yearList.source"
                        :theme="themeInfo.theme"
                        @change="handleAnalyerYearSelectChange"
                    />

                    <div class="appChartTitle">
                        <span class="appChartTitle-txt">
                            {{ calMetricInfo?.appChartTitle || '' }}
                        </span>
                    </div>
                </div>
                <AnalyerChart
                    useStoreName="calculator" 
                    :theme="themeInfo.theme"
                    :category="searchCategory"
                    :rangeTime="yearList.actualValue"
                    :yearList="yearList.actualValue"
                    :treeVisible="calculatorTreeVisible"
                />
            </div>

            <div class="calculator-center_tree">
                <template v-if="formulaLoading">
                    <a-skeleton active />
                    <a-skeleton active />
                    <a-skeleton active />
                </template>
                <template v-else>
                    <div class="formula-search">
                        <el-input 
                            v-model="formulaProps.formulaKeywords"
                            placeholder="请输入关键词"
                            clearable
                            @input="handleDebounceFormulaKeywordChange"
                            :prefix-icon="Search"
                            size="large"
                        />
                    </div>
                    
                    <div class="formulaList">
                        <template v-for="(formula) in formulaProps.filterFormulaList" :key="formula.id">
                            <div 
                                class="formulaList-item" 
                                :class="[selectedFormula?.id === formula.id ? 'select' : '']"
                                @click="handleSelectFormular(formula)"
                            >
                                {{ formula.formula_name }}
                            </div>
                        </template>
                    </div>
                </template>

                <div class="calculator-hide">
                    <AnalyerTree 
                        :theme="themeInfo.theme"
                        @indicatorLoaded="handleIndicatorLoaded"
                    />
                </div>
            </div>

            <div 
                class="fixed-expand"
                @click="toggleExpandTree"
            >
                <div class="fixed-expand_icon" :class="[calculatorTreeVisible ? 'flod' : 'expand']">
                    <el-icon><Fold /></el-icon>
                </div>
                
                <p class="fixed-expand_title">计算公式</p>
            </div>
        </div>

        <DragBox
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
        </DragBox>

        <template v-if="calculatorProps.show">
          <AnalyerCalculator 
            :theme="themeInfo.theme"
            :indicatorOptions="indicatorOptions"
            :yearList="yearList.actualValue"
            @close="handleCloseCalculator"
            @submit="handleFormulaSubmit"
          />
        </template>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import { Search } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router';
import DragBox from '@/components/dragBox/index.vue';
import AnalyerHead from '@/views/analyer/components/analyerHead/index.vue';
import type { ISearchItem } from '@/views/analyer/components/analyerHead/config';
import AnalyerYearSelect from '@/views/analyer/components/analyerYearSelect/index.vue';
import AnalyerChart from '@/views/analyer/components/analyerChart/index.vue';
import AnalyerTree from '@/views/analyer/components/analyerTree/index.vue';
import AnalyerCalculator from '@/views/analyer/components/analyerCalculator/index.vue';
import { useAppStore } from '@/stores/app.ts';
import type { IThemeInfo, IMetricInfo } from '@/stores/app.ts';
import { defaultYearsCount } from '@/views/analyer/components/analyerChart/config';
import type { IDateTimeItem } from '@/views/analyer/components/analyerYearSelect/config';
import { useCalculatorStore } from '@/stores/calculator.ts';
import { buildYearsValue, getDefaultYearList } from '@/views/analyer/config';
import type { IYearList } from '@/views/analyer/config';
import type { IIndicatorOption } from '@/views/analyer/components/analyerCalculator/config.ts';
import apis from '@/api';
import dayjs from 'dayjs';
import type { IFormulaItem } from './config';
import { cloneDeep, debounce } from 'lodash-es';

/** app Store */
const appStore = useAppStore();
const themeInfo = ref<IThemeInfo>(appStore.themeInfo);
const calculatorStore = useCalculatorStore();

const router = useRouter();
/** 获取查询参数 */
const { query } = router.currentRoute.value;
console.log('query', query)

/** Metric信息 */
const calMetricInfo = ref<IMetricInfo | null>(null);

/** 时间范围 */
const yearList = ref<IYearList>(getDefaultYearList());

/** 是否展示tree */
const calculatorTreeVisible = ref<boolean>(true);

/** 计算公式列表 */
const backUpformulaList = ref<IFormulaItem[]>([]);
const formulaProps = ref<{
    filterFormulaList: IFormulaItem[]
    selectedFormula: IFormulaItem | null
    loading: boolean
    formulaKeywords: string
}>({
    filterFormulaList: [],
    selectedFormula: null,
    loading: false,
    formulaKeywords: ''
})
const selectedFormula = ref<IFormulaItem | null>(null);
const formulaLoading = ref<boolean>(false);
const indicatorOptions = ref<Array<IIndicatorOption>>([])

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
    // chartSettingStore.updateAllSetting({
    //   ...chartSettingStore.chartSetting,
    //   citySortByYear: undefined,
    //   citySort: 'default'
    // });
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

const toggleExpandTree = () => {
    calculatorTreeVisible.value = !calculatorTreeVisible.value
}

const handleHideAnalyerTree = () => {
    calculatorTreeVisible.value = false;
}

/**
 * @function
 * @desc 加载计算公式列表
 */
const loadFormulaList = () => {
    formulaLoading.value = true;
    const payload = { source: 'COMET' };
    apis.getFormulaList(payload).then((res) => {
        if (res.code === 0) {
            backUpformulaList.value = res.data;
            formulaProps.value.filterFormulaList = cloneDeep(res.data);
        }
    }).finally(() => {
        formulaLoading.value = false;
    });
}

/**
 * @function
 * @desc 输入关键词，过滤公式
 */
const handleDebounceFormulaKeywordChange = debounce((keywords: string) => {
    const value = keywords.trim();
    if (!value) {
        formulaProps.value.filterFormulaList = cloneDeep(backUpformulaList.value);
        return;
    }

    const validList = backUpformulaList.value.filter(item => item.formula_name.includes(value));
    formulaProps.value.filterFormulaList = cloneDeep(validList);
}, 200)

/**
 * @function
 * @desc 选择计算公式
 */
const handleSelectFormular = (formula: IFormulaItem) => {
    selectedFormula.value = cloneDeep(formula);
}

/**
 * @function
 * @desc 指标加载完成
 */
const handleIndicatorLoaded = (event) => {
    const { payload } = event;
    indicatorOptions.value = payload.reduce((pre, cur) => {
        const { data } = cur;
        if (Array.isArray(data) && data.length > 0) {
            const formatList = data.map(item => {
                return {
                    label: item.metricName,
                    value: item.id,
                    info: item
                }
            });

            pre = pre.concat(formatList);
        }

        return pre;
    }, []);
}

/**
 * @function
 * @desc 打开计算器弹窗
 */
const handleShowCalculator = (event) => {
  event.stopPropagation();

  if (!calculatorProps.isMoving) {
    console.log('设置为打开计算器');
    Object.assign(calculatorProps, { show: true });
  }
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
 * @desc 加载指标对应的数据
 * @param {Array} metricIds - 提取到的指标ID数组
 */
 const loadListMultiMetricsData = (metricIds:Array<String>) => {
    console.log('appStore.appChartData', appStore.appChartData);
    
    apis.getListMultiMetricsData({
        yearList: yearList.value.actualValue,
        metricIdList:metricIds
    }).then(res => {
        console.log('查询多个指标数据(用于计算器)', res);
    }).finally(() => {
    });
}

/**
 * @function
 * @desc 完成公式配置
 */
const handleFormulaSubmit = (expressionInfo) => {
    handleCloseCalculator();
    loadFormulaList();
    debugger
    const formula = [...expressionInfo.formula];  // 展开成普通数组
    console.log('formula', formula)

    // 开始处理公式，先提取出公式中用到哪些指标ID
    let metricIds:any = [];

    formula.forEach(item => {
        if (typeof item === 'string' && item.startsWith("Metric:")) {
            let metricId = item.split(":")[1];  // 获取 Metric: 后面的部分
            metricIds.push(metricId);           // 将 MetricId 添加到列表中
        }
    });
    console.log(metricIds);
    loadListMultiMetricsData(metricIds);
}

watch(() => calculatorStore.calculatorConfig, (config) => {
    const { 
        calModalShow, yearList: yearListVal, 
        searchCategory: searchCategoryVal, appMetricInfo: appMetricInfoVal 
    } = config;

    /** 更新 */
    calculatorProps.show = calModalShow;
    searchCategory.value = searchCategoryVal;
    calMetricInfo.value = appMetricInfoVal;
    yearListVal && (yearList.value = yearListVal);

    /** 更新计算器缓存 */
    calculatorStore.updateCalModalConfigByStorage({
        calModalShow: false
    });
}, { immediate: true })

onMounted(() => {
    loadFormulaList();
})
</script>
<script lang="ts">
export default { name: 'Calculator' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>