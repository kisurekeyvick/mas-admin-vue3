<template>
    <div class="calculator" :class="[themeInfo.theme]">
        <div class="calculator-search">
            <AnalyerHead 
                :reRirecturl="'/analyer'"
                :hideMenu="true"
            >
                <p class="calculator-search_title">
                    <IconFont class="icon-font" type="icon-indicator" />
                    指标计算器
                </p>
            </AnalyerHead>
        </div>
        <div 
          class="calculator-center"
          :class="[calculatorTreeVisible ? 'tree-show' : 'tree-hide']"
        >
            <div class="calculator-center_content" @click="handleHideAnalyerTree">
                <div class="content-config">
                    <AnalyerYearSelect 
                        ref="AnalyerYearSelectRef"
                        :data="yearList.source"
                        :theme="themeInfo.theme"
                        @change="handleAnalyerYearSelectChange"
                    />

                    <div class="appChartTitle">
                        <el-tooltip effect="dark" placement="top">
                            <template #content>
                                <span>{{ calMetricInfo?.appChartTitle || '' }}</span>
                            </template>
                            
                            <span class="appChartTitle-txt">
                                {{ calMetricInfo?.appChartTitle || '' }}
                            </span>
                        </el-tooltip>
                    </div>

                    <AnalyerSetting 
                        useStoreName="calculator"
                        :rangeTime="yearList.actualValue"
                        :theme="themeInfo.theme"
                        :PPPMetricList="[]"
                        @change="handleSettingChange"
                        @needTime="handleAskSelectTime('只有选择了时间，才能前往设置')"
                    />
                </div>
                <AnalyerChart
                    ref="AnalyerChartRef"
                    useStoreName="calculator" 
                    :theme="themeInfo.theme"
                    :category="searchCategory"
                    :rangeTime="yearList.actualValue"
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

                        <!-- <div class="circle-add">
                            <el-tooltip effect="dark" placement="top">
                                <template #content>
                                    <span>配置公式</span>
                                </template>
                                <el-button type="primary" :icon="Plus" circle @click="handleShowCalculator" />
                            </el-tooltip>
                        </div> -->
                    </div>
                    
                    <div class="formulaList">
                        <template v-for="(formula) in formulaProps.filterFormulaList" :key="formula.id">
                            <div 
                                class="formulaList-item" 
                                :class="[
                                    formula.formulaValid ? '': 'invalid',
                                    selectedFormula?.id === formula.id ? 'select' : ''
                                ]"
                                @click="handleBeforeSelectFormular(formula, true)"
                            >
                                <div class="formulaList-item_text">
                                    <template v-if="!formula.formulaValid">
                                        <!-- <el-tooltip effect="dark" placement="left">
                                            <template #content>
                                                <span>当前公式无效，请点击编辑重新配置</span>
                                            </template>

                                            <el-icon><WarnTriangleFilled /></el-icon>
                                        </el-tooltip> -->
                                        <el-tag class="formula-invalid" type="danger" size="small">已失效</el-tag>
                                    </template>

                                    {{ formula.formulaName }}
                                </div>

                                <div class="formulaList-item_operation">
                                    <IconFont type="icon-edit" @click.stop="handleEditFormula(formula)"/>
                                    <el-divider direction="vertical" />
                                    <IconFont type="icon-delete" @click.stop="handleDeleteFormula(formula)"/>
                                </div>
                            </div>
                        </template>
                    </div>
                </template>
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

        <!-- <DragBox
          :position="{ 
            right: '24px',
            bottom: '100px'
          }"
          :zIndex="1000"
          id="ANALYER-CALCULATOR"
          @moveing="handleMoving"
          @moveend="handleMoveend"
        > -->
          <div class="fix-btn">
            <div class="calculatorBox addExpress"
                @click="handleShowCalculator"
            >
                <el-tooltip effect="dark" placement="top">
                    <template #content>
                        <span>配置公式</span>
                    </template>
                    <!-- <el-icon :size="20">
                        <Plus />
                    </el-icon> -->
                    <el-icon :size="45"><CirclePlusFilled /></el-icon>
                    <!-- <el-button type="primary" :icon="Plus" circle /> -->
                </el-tooltip>
            </div>

            <div class="calculatorBox"
                @click="handleBackHomePage"
            >
                <el-tooltip effect="dark" placement="left">
                <template #content>
                    <span>返回主页</span>
                </template>
                <IconFont type="icon-home" />
                </el-tooltip>
            </div>
          </div>

        <!-- </DragBox> -->

        <template v-if="calculatorProps.show">
          <AnalyerCalculator 
            :title="calculatorProps.title"
            :action="calculatorProps.action"
            :willEditFormula="calculatorProps.willEditFormula"
            :theme="themeInfo.theme"
            :yearList="yearList.actualValue"
            @close="handleCloseCalculator"
            @submit="handleFormulaSubmit"
          />
        </template>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch, nextTick
} from 'vue';
import { Search, Plus, CirclePlusFilled } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router';
import DragBox from '@/components/dragBox/index.vue';
import AnalyerHead from '@/views/analyer/components/analyerHead/index.vue';
import type { ISearchItem } from '@/views/analyer/components/analyerHead/config';
import AnalyerYearSelect from '@/views/analyer/components/analyerYearSelect/index.vue';
import AnalyerChart from '@/views/analyer/components/analyerChart/index.vue';
import AnalyerTree from '@/views/analyer/components/analyerTree/index.vue';
import AnalyerCalculator from '@/views/analyer/components/analyerCalculator/index.vue';
import AnalyerSetting from '@/views/analyer/components/analyerSetting/index.vue';
import { useAppStore } from '@/stores/app.ts';
import { useChartSettingStore } from '@/stores/chartSetting.ts';
import { useLogHistoryStore } from '@/stores/logHistory.ts';
import type { IThemeInfo, IMetricInfo } from '@/stores/app.ts';
import type { IDateTimeItem } from '@/views/analyer/components/analyerYearSelect/config.ts';
import { useCalculatorStore } from '@/stores/calculator.ts';
import { getDefaultYearList } from '@/views/analyer/config';
import type { IYearList } from '@/views/analyer/config';
import { loginAfterSkpi } from '@/utils/common';
import type { IIndicatorOption } from '@/views/analyer/components/analyerCalculator/config.ts';
import { judgeExpressIsValid } from '@/views/analyer/components/analyerCalculator/config.ts';
import apis from '@/api';
import dayjs from 'dayjs';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import { ElMessageBox, ElMessage } from 'element-plus';
import { useLanguage } from '@/utils/i18/index.ts';
import { calculateMetricsFormula, getFormulaYearList } from './config'; 
import type { IFormulaItem } from './config';
import { cloneDeep, debounce } from 'lodash-es';

/** app Store */
const appStore = useAppStore();
const chartSettingStore = useChartSettingStore();
const logHistoryStore = useLogHistoryStore();
const themeInfo = ref<IThemeInfo>(appStore.themeInfo);
const calculatorStore = useCalculatorStore();

const router = useRouter();
/** 获取查询参数 */
const { query } = router.currentRoute.value;

/** Metric信息 */
const calMetricInfo = ref<IMetricInfo | null>({});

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
    formulaKeywords: '',
})
const selectedFormula = ref<IFormulaItem | null>(null);
const formulaLoading = ref<boolean>(false);

/** 快速查询，选择的category  */
const searchCategory = ref<ISearchItem | null>(null);

const AnalyerChartRef = ref(null);
const AnalyerYearSelectRef = ref(null);

/** 计算器弹窗信息 */
const calculatorProps = reactive<{
  show: boolean
  isMoving: boolean
  willEditFormula: IFormulaItem | null
  title: string
  action: 'add' | 'edit'
  [key: string]: any
}>({
  show: false,
  isMoving: false,
  willEditFormula: null,
  title: '新增计算公式',
  action: 'add'
});

/**
 * @function
 * @desc 年份选择发生变化
 */
const handleAnalyerYearSelectChange = async (event) => {
  const { action, payload } = event;
  if (action === 'yearChange') {
    yearList.value = {
      source: payload.source,
      actualValue: payload.actualValue
    };

    const selectedFormulaValue = selectedFormula.value || backUpformulaList.value[0] || null;
    if (selectedFormulaValue && Array.isArray(payload.actualValue) && payload.actualValue.length > 0) {
        await handleSelectFormular(selectedFormulaValue, false);
    }
    
    if (yearList.value.actualValue.length > 0) {
      changeRoute();
    }
  }
}

/**
 * @function
 * @desc 切换路由，并记录历史记录
 */
const changeRoute = (shouldRecord: boolean = true) => {
    const query = {
        yearList: yearList.value.actualValue.join(','),
        formulaId: selectedFormula.value.id
    };

    router.push({
      query
    });

    if (shouldRecord) {
        const logItem = {
            title: calMetricInfo.value?.appChartTitle,
            theme: topMenuEnum.CALCULATORINDICATOR,
            searchParams: query,
            yearList: cloneDeep(yearList.value),
        };

        setTimeout(() => {
            logHistoryStore.insertViewUrlsLog({
                ...logItem,
                url: window.location.href
            });
        }, 20);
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
    // calculatorTreeVisible.value = false;
}

/**
 * @function
 * @desc 获取缓存在计算器中的source
 */
const getThemeSource = () => {
    const { appMetricInfo } = calculatorStore.calculatorConfig;
    if (appMetricInfo) {
        const { source } = appMetricInfo;
        return source || 'COMET';
    }

    return 'COMET';
}

/**
 * @function
 * @desc 加载计算公式列表
 */
const loadFormulaList = () => {
    return new Promise((resolve, reject) => {
        formulaLoading.value = true;
       
        const payload = { source: getThemeSource() };
        apis.getFormulaList(payload).then((res) => {
            if (res.code === 0) {
                backUpformulaList.value = res.data;
                formulaProps.value.filterFormulaList = cloneDeep(res.data);
                resolve('');
            }
        }).finally(() => {
            formulaLoading.value = false;
        });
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

    const validList = backUpformulaList.value.filter(item => item.formulaName.includes(value));
    formulaProps.value.filterFormulaList = cloneDeep(validList);
}, 200)

const askAwakenTimeSearchControl = () => {
    ElMessageBox.confirm('只有选择了时间，才能加载相关图表数据', '提示', {
        confirmButtonText: '去选择时间',
        cancelButtonText: '取消',
        type: 'warning',
    }).then(() => {
        AnalyerYearSelectRef?.value?.awakenTimeSearchControl();
    });
}

/**
 * @function
 * @desc 在点击选择计算公式之前，需要判断是否公式有效
 */
const handleBeforeSelectFormular = (expressionInfo: IFormulaItem, needRecord: boolean = false) => {
    if (!expressionInfo.formulaValid) {
        ElMessageBox.confirm('当前公式无效，可以点击 "编辑" 按钮，配置公式', '提示', {
            confirmButtonText: '编辑',
            cancelButtonText: '取消',
            type: 'warning',
        }).then(() => {
            handleEditFormula(expressionInfo);
        });
    } else {
        handleSelectFormular(expressionInfo, needRecord);
    }
}

/**
 * @function
 * @desc 选择计算公式
 */
const handleSelectFormular = async (expressionInfo: IFormulaItem, needRecord: boolean = false) => {
    if (yearList?.value?.actualValue?.length === 0) {
        askAwakenTimeSearchControl();
        return;
    }

    selectedFormula.value = cloneDeep(expressionInfo);
    // const isExpressValid = judgeExpressIsValid({
    //     formula: expressionInfo.formula.split(',')
    // });
    
    // if (!isExpressValid) {
    //     ElMessageBox.confirm(`“${expressionInfo.formulaName}” 公式错误，是否前往重新编辑公式`, '警告', {
    //         confirmButtonText: '确认',
    //         cancelButtonText: '取消',
    //         type: 'warning',
    //     }).then(res => {
    //         handleEditFormula(expressionInfo);
    //     });

    //     return;
    // }

    const unit = expressionInfo.unit || '';
    calMetricInfo.value.appChartTitle = `${expressionInfo.formulaName}${unit ? `(${unit})`: ''}`;
    const { formula, formulaName, defaultDecimalPlaces } = expressionInfo;

    const nextYearList = await getFormulaYearList({
        expressionInfo: {
            formulaName: formulaName,
            defaultDecimalPlaces,
            formula: formula.split(',')
        },
        source: getThemeSource(),
        yearList: []
    });

    yearList.value = nextYearList;
    nextTick(() => {
        changeRoute(false);
    });

    const metricsDataList = await calculateMetricsFormula({
        expressionInfo: {
            formulaName: formulaName,
            defaultDecimalPlaces,
            formula: formula.split(',')
        },
        source: getThemeSource(),
        yearList: yearList.value.actualValue
    });

    /** 直接缓存数据 */
    calculatorStore.updateAppChartData(metricsDataList);

    const { appMetricInfo } = calculatorStore.calculatorConfig;
    AnalyerChartRef?.value?.forceReRender(metricsDataList, {
        ...(appMetricInfo || {}),
        unit
    });

    needRecord && changeRoute();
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

}

/**
 * @function
 * @desc 编辑计算公式
 */
const handleEditFormula = (expressionInfo: IFormulaItem) => {
    Object.assign(calculatorProps, { 
        title: '编辑计算公式',
        action: 'edit',
        willEditFormula: cloneDeep(expressionInfo),
        show: true
    });
}

/**
 * @function
 * @desc 删除计算公式
 */
const handleDeleteFormula = (expressionInfo: IFormulaItem) => {
    ElMessageBox.confirm(`是否确认删除 “${expressionInfo.formulaName}” ？`, '警告', {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning',
    }).then(() => {
        if (selectedFormula?.value?.formulaName === expressionInfo.formulaName) {
            /** 如果删除的正好是选中的计算公式 */
            selectedFormula.value = null;
        }

        const payload = {
            id: expressionInfo.id
        };

        apis.deleteFormulaList(payload).then(res => {
            if (res.code === 0) {
                ElMessage({
                    type: 'success',
                    message: '删除成功',
                });

                loadFormulaList().then( async (res) => {
                    if (!selectedFormula.value && backUpformulaList.value.length > 0) {
                        /** 如果没有选中的计算公式，则加载第一个有效的指标 */
                        const firstValidFormula = backUpformulaList.value.find(item => item.formulaValid);
                        handleSelectFormular(firstValidFormula);
                    }
                });
            }
        });
    });
}

/**
 * @function
 * @desc 返回首页
 */
const handleBackHomePage = () => {
    if (calculatorProps.isMoving) {
        return;
    }

    chartSettingStore.initAllSetting();

    console.log('logHistoryStore.viewUrlsLogList', logHistoryStore.viewUrlsLogList)
    const historyLog = logHistoryStore.viewUrlsLogList.filter(item => item.theme !== topMenuEnum.CALCULATORINDICATOR);

    if (historyLog.length === 0) {
        router.push({ path: '/analyer', query: {
            theme: useLanguage(['analyer', 'COMET'])
        } });
    } else {
        const [first] = historyLog;
        logHistoryStore.launchUrlChange(first);
    }
}

/**
 * @function
 * @desc 打开计算器弹窗
 */
const handleShowCalculator = (event) => {
    event.stopPropagation();

    if (yearList?.value?.actualValue?.length === 0) {
        askAwakenTimeSearchControl();
        return;
    }

    if (!calculatorProps.isMoving) {
        console.log('设置为打开计算器');
        Object.assign(calculatorProps, { 
            show: true, willEditFormula: null,
            title: '新增计算公式',
            action: 'add'
        });
    }
}

/**
 * @function
 * @desc 关闭计算器弹窗
 */
const handleCloseCalculator = () => {
  Object.assign(calculatorProps, { show: false, willEditFormula: null });
}

/**
 * @function
 * @desc 完成公式配置
 */
 const handleFormulaSubmit = async (expressionInfo: IFormulaItem) => {
    handleCloseCalculator();
    loadFormulaList().then(res => {
        /** 重新加载表达式列表，并选中 */
        const target = backUpformulaList.value.find(item => item.formulaName === expressionInfo.formulaName);
        formulaProps.value.selectedFormula = target || null;
        console.log('expressionInfo', expressionInfo)
        console.log('backUpformulaList.value', backUpformulaList.value)
    });

    const metricsDataList = await calculateMetricsFormula({
        //@ts-ignore
        expressionInfo,
        yearList: yearList.value.actualValue,
        source: getThemeSource()
    });

    AnalyerChartRef?.value?.forceReRender(metricsDataList, {
        unit: expressionInfo.unit
    });
    console.log('metricsDataList', metricsDataList);
}

watch(() => logHistoryStore.activeViewUrlInfo, (activeViewUrlInfo) => {
    if (activeViewUrlInfo) {
        const { yearList: yearListValue, searchParams, title } = activeViewUrlInfo;
        const { formulaId } = searchParams;
        yearList.value = yearListValue;
        debugger
        const targetFormular = backUpformulaList.value.find(item => item.id === (formulaId || ''));
        
        if (targetFormular) {
            handleSelectFormular(targetFormular);
        } else {
            ElMessageBox.confirm(`${title}已经删除，无法加载数据`, '提示', {
                confirmButtonText: '确定',
                showCancelButton: false,
                type: 'warning',
            })
        }
    }
})

watch(() => calculatorStore.calculatorConfig, (config) => {
    const { 
        calModalShow, yearList: yearListVal, 
        searchCategory: searchCategoryVal, appMetricInfo: appMetricInfoVal 
    } = config;

    /** 更新 */
    Object.assign(calculatorProps, { 
        title: '新增计算公式',
        show: false,
        action: 'add'
    });
    searchCategory.value = searchCategoryVal;
    calMetricInfo.value = appMetricInfoVal || {};
    // yearList.value = getDefaultYearList();
    // debugger
    /** 更新计算器缓存 */
    calculatorStore.updateCalModalConfigByStorage({
        calModalShow: false
    });
}, { immediate: true })

onMounted(() => {
    if (query.yearList) {
        yearList.value = getDefaultYearList(query.yearList as string);
    }

    loadFormulaList().then(() => {
        const targetFormular = backUpformulaList.value.find(item => item.id === (query.formulaId || ''));
        if (targetFormular) {
            handleSelectFormular(targetFormular);
        } else if (!selectedFormula.value && backUpformulaList.value.length > 0) {
            /** 如果没有选中的计算公式，则加载第一个有效的指标 */
            const firstValidFormula = backUpformulaList.value.find(item => item.formulaValid);
            handleSelectFormular(firstValidFormula);
        }
    });
})
</script>
<script lang="ts">
export default { name: 'Calculator' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>