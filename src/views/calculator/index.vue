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
import { evaluate } from 'mathjs';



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

// 存储指标数据
let metricsDataMap = {};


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
 * @returns {Promise} 返回一个 Promise，表示数据加载完成
 */
 const loadListMultiMetricsData = (metricIds:Array<String>) => {
    console.log('appStore.appChartData', appStore.appChartData);
    
    return new Promise((resolve, reject) => {
        apis.getListMultiMetricsData({
            yearList: yearList.value.actualValue,
            metricIdList: metricIds
        }).then(res => {

            // 将 res.data 保存到全局变量 metricsDataMap
            metricsDataMap = res.data;
            console.log('查询多个指标数据(用于计算器)', res);

            resolve(); // 数据加载完成后调用 resolve
        }).catch(error => {
            console.error('加载指标数据出错:', error);
            reject(error); // 如果出现错误，调用 reject
        }).finally(() => {
            // 可在此处处理任何最终操作，比如停止加载动画
        });
    });
}






/**
 * 计算每个指标的 decimal_value 按照 formula 进行操作
 * @param {String} formula_name - 计算指标名称
 * @param {Array} formula - 计算公式数组
 * @param {Object} metricsDataMap - 保存各个 metricId 的数据对象
 * @returns {Array} 计算后的结果数组，每个元素对应一个实体的数据
 */
 const calculateMetricsFormula = (formula_name,formula,precision, metricsDataMap) => {
    // 初始化结果数组
    let results = [];

    // 获取公式中涉及的所有 metricIds
    const metricIdsInFormula = formula
        .filter(item => item.startsWith("Metric:"))
        .map(item => item.split(":")[1]);

    // 获取所有的实体列表，例如公司列表
    // 所有 metricId 的实体列表是相同的，以第一个 metricId 的实体列表为基准
    const firstMetricId = metricIdsInFormula[0];
    const entities = metricsDataMap[firstMetricId];

    if (!entities || !Array.isArray(entities)) {
        return [];
    }

    // 遍历实体
    entities.forEach((entity, entityIndex) => {
        // 保存计算结果的对象
        let resultEntity = {
            entityType: entity.entityType,
            entityName: entity.entityName,
            sortOrder: entity.sortOrder,
            metricId: "user_calculated_metric",//TODO:是否应该定义为null?
            metricName: formula_name,
            source: "CALCULATED",
            yearDataList: []
        };

        // 获取年份列表长度
        const yearDataLength = entity.yearDataList.length;

        // 对每个年份的数据进行计算
        for (let i = 0; i < yearDataLength; i++) {
            // 对于当前实体和年份，构建表达式
            let expression = formula.map(item => {
                if (item.startsWith("Metric:")) {
                    const metricId = item.split(":")[1]; // 提取 metricId
                    const metricEntities = metricsDataMap[metricId];
                    if (metricEntities && metricEntities[entityIndex]) {
                        const decimalValue = metricEntities[entityIndex].yearDataList[i]?.decimal_value;
                        return decimalValue !== null && decimalValue !== undefined ? decimalValue : 0;
                    } else {
                        return 0;
                    }
                } else {
                    return item;
                }
            }).join(' ');

            console.log(`实体: ${entity.entityName}, 年份索引: ${i}, 生成的表达式: ${expression}`);

            // 计算表达式
            try {
              const calculatedValue = evaluate(expression);
                // 将结果加入 yearDataList
                resultEntity.yearDataList.push({
                    year: entity.yearDataList[i].year,
                    decimal_value: calculatedValue,
                    decimal_precision: precision // 用户指定一个计算后的精度
                });
            } catch (error) {
                console.error('公式计算错误:', error);
                resultEntity.yearDataList.push({
                    year: entity.yearDataList[i].year,
                    decimal_value: null,
                    decimal_precision: null
                });
            }
        }

        // 保存结果
        results.push(resultEntity);
    });

    return results;
}




/**
 * @function
 * @desc 完成公式配置
 */
 const handleFormulaSubmit = async (expressionInfo:any) => {

  const {formula_name}  = expressionInfo;

console.log("用户定义的指标名称:"+formula_name);

handleCloseCalculator();
loadFormulaList();

const formula = [...expressionInfo.formula];  // 展开成普通数组
console.log('用户定义的formula:', formula);

let precision = 2;//TODO:用户精度在此处被强行指定了
console.log('用户定义的精度:', precision);


// 开始处理公式，先提取出公式中用到哪些指标ID
let metricIds:any = [];

formula.forEach(item => {
    if (typeof item === 'string' && item.startsWith("Metric:")) {
        let metricId = item.split(":")[1];  // 获取 Metric: 后面的部分
        metricIds.push(metricId);           // 将 MetricId 添加到列表中
    }
});
console.log(metricIds);

// 使用 await 等待指标数据加载完成
await loadListMultiMetricsData(metricIds);

const calculatedResults = calculateMetricsFormula(formula_name,formula,precision,metricsDataMap);
console.log('计算结果TODO:(刷新图表和表格）', calculatedResults);

/**
 *  calculatedResults 例子！！
 * [
    {
        "entityType": "company",
        "entityName": "莫斯科地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 860.8,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "纽约地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 561.78,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "巴黎地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 260.74,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "伦敦地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 595.76,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "巴黎RER",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 115.73,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "墨西哥城地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 374.69,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "圣地亚哥地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 148.3,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "首尔地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 359.34,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "新加坡SMRT",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 144.18,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "上海地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 560.06,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "圣保罗地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 112.08,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "深圳地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 250.32,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "北京地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 531.53,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "东京地下铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 291.69,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "台北捷运",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 127.23,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "广州地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 336.34,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "香港地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 309.74,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "柏林",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 125.32,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "德里地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 292.99,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "马德里地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 190.02,
                "decimal_precision": 2
            }
        ]
    }
]
 * 
 */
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