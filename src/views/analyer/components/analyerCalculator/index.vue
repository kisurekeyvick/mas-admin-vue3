<template>
    <el-dialog 
        v-model="dialogFormVisible"
        :width="1300"
        :title="title" 
        @cancel="cancel"
        :show-close="false"
        :close-on-click-modal="false"
        :close-on-press-escape="false"
        modal-class="ANALYER_CALCULATOR_DIALOG"
    >
        <div class="calculator-control"
            :class="[props.theme]"
            v-loading="saveLoading"
        >
            <el-form
                class="calculatorForm"
                ref="calFormRef"
                :model="calFormData"
                :rules="calFormRules"
            >
                <div class="row">
                    <div class="row-item">
                        <el-form-item label="公式名称:" prop="formulaName">
                            <el-input 
                                v-model="calFormData.formulaName"
                                placeholder="请定义名称"
                                clearable
                                style="width: 100%"
                                maxlength="100"
                                show-word-limit
                            />
                        </el-form-item>
                    </div>
                    <div class="row-item">
                        <el-form-item label="来源:" prop="source">
                            <el-select
                                v-model="calFormData.source"
                                placeholder="请选择来源"
                                style="width: 100%"
                                clearable
                            >
                                <el-option
                                    v-for="source in sourceOptions"
                                    :key="source.value"
                                    :label="source.label"
                                    :value="source.value"
                                />
                            </el-select>
                        </el-form-item>
                    </div>
                    <div class="row-item ">
                        <el-form-item label="指标单位:" prop="unit">
                            <el-input 
                                v-model="calFormData.unit"
                                placeholder="请输入"
                                clearable
                                style="width: 100%"
                                maxlength="30"
                                show-word-limit
                            />
                        </el-form-item>
                    </div>
                    <div class="row-item ">
                        <el-form-item label="结果精度:" prop="defaultDecimalPlaces">
                            <div class="precision-control">
                                <el-slider 
                                    v-model="calFormData.defaultDecimalPlaces" 
                                    :step="1" 
                                    show-stops 
                                    :min="0"
                                    :max="12"
                                    @change="handlePrecisionChange"
                                />

                                <el-tag type="info">
                                    <span class="precision-control_value">
                                        精确到小数位后
                                        <span class="weight">{{ calFormData.defaultDecimalPlaces }}</span>
                                        位
                                    </span>
                                </el-tag>
                            </div>
                        </el-form-item>
                    </div>
                    <div class="row-doubleItem">
                        <el-form-item label="预选指标:">
                            <div class="indicatorChoose">
                                <!-- <el-tree-select
                                    v-model="indicatorProps.value"
                                    :data="indicatorProps.options"
                                    :render-after-expand="false"
                                    show-checkbox
                                    multiple
                                    filterable
                                    :disabled="indicatorProps.isComplete"
                                    style="width: 500px"
                                >
                                    <template #default="{ data: { label } }">
                                        <span>{{ label }}</span>
                                    </template>
                                </el-tree-select> -->
                                <el-cascader 
                                    v-model="templateCascaderValue"
                                    style="width: 500px"
                                    :options="indicatorProps.options" 
                                    :props="{multiple: false}" 
                                    clearable 
                                    filterable
                                    :show-all-levels="false"
                                />
                                <el-button type="primary" @click="handleCompleteSelectIndicator()">加入</el-button>
                            </div>
                        </el-form-item>
                    </div>
                </div>
            </el-form>

            <el-divider content-position="left">公式配置</el-divider>
            <div class="content">
                <div class="contentLeft">
                    <div class="batch-delete" v-if="indicatorProps.selectedIndicatorList.length > 0">
                        <el-button type="warning" size="small" :icon="Delete"  @click="handleBatchDeleteIndicator()" >批量删除</el-button>
                    </div>
                    <div class="indicatorScrollList">
                        <template v-for="(indicator, index) in indicatorProps.selectedIndicatorList" :key="index">
                            <div 
                                class="indicatorList-item"
                                :class="[indicator.tag]" >
                                <el-checkbox class="indicatorList-item_ckeckbox" v-model="indicator.checked" />
                                <span class="indicatorList-item_content" @click="selectIndicatorToCalculator(indicator)">
                                    <template v-if="indicator.tag === 'error'">
                                        <el-icon><WarnTriangleFilled /></el-icon>
                                    </template>
                                    {{ indicator.label }}
                                </span>
                                <span class="indicatorList-item_delete">
                                    <el-button 
                                        type="warning" 
                                        :icon="Delete" 
                                        size="small"
                                        circle 
                                        @click="handleDeleteIndicator(indicator, index)" />
                                </span>
                            </div> 
                        </template>

                        <template v-if="indicatorProps.selectedIndicatorList.length === 0">
                            <el-empty description="请预选指标" />
                        </template>
                    </div>
                </div>
                <div class="contentRight">
                    <div id="calculatorRef" />

                    <template v-if="calculatorRef.isRendering">
                        <el-skeleton
                            :loading="calculatorRef.isRendering"
                            animated
                            :rows="5"
                        >
                        </el-skeleton>
                    </template>
                </div>
            </div>

            <template v-if="expressLogList.length > 0">
                <el-divider content-position="left">历史记录</el-divider>
                <div class="history-alert">
                    <el-alert 
                        show-icon
                        type="warning"
                        :description="'提示：最多不超过'+maxExpressLogCount+'条记录,仅当前页面有效'"
                        :closable="false"
                    />

                    <div class="history-search">
                        <el-form 
                            ref="historyFormRef"
                            :inline="true"
                            :model="historyForm">
                            <el-form-item label="表达式:">
                                <el-input clearable v-model="historyForm.keywords" placeholder="请输入表达式关键词" />
                            </el-form-item>
                            <el-form-item label="状态:">
                                <el-select 
                                    :style="{'width': '200px'}"
                                    clearable v-model="historyForm.status" placeholder="请选择">
                                    <template v-for="(option, index) in experssStatusOptions" :key="index">
                                        <el-option :label="option.label" :value="option.value" />
                                    </template>
                                </el-select>
                            </el-form-item>
                        </el-form>
                    </div>
                </div>
                <div class="history-log">
                    <el-table 
                        :data="filterExpressLogList" 
                        style="width: 100%"
                        height="270"
                        :pagination="false"
                        border
                        size="small"
                    >
                        <el-table-column prop="formula" label="表达式">
                            <template #default="scope">
                                {{ formatFormulaExpress(scope.row.formula) }}
                            </template>
                        </el-table-column>
                        <el-table-column prop="statusInfo" label="状态">
                            <template #default="scope">
                                <el-tag :type="scope.row.statusInfo.tagType">{{ scope.row.statusInfo.title }}</el-tag>
                            </template>
                        </el-table-column>
                        <el-table-column prop="createTime" label="创建时间" />
                        <el-table-column fixed="right" width="100" prop="opration" label="操作">
                            <template #default="scope">
                                <el-button :icon="Edit" class="btn-reload" type="primary" size="small" @click="handleReCalculatorExpress(scope.row)">
                                    加载
                                </el-button>
                            </template>
                        </el-table-column>
                    </el-table>
                </div>
            </template>
        </div>

        <template #footer>
            <div class="dialog-footer">
                <el-button @click="cancel()">取消</el-button>
                <el-button type="primary" @click="addNewFormular()">另存</el-button>
                <el-button type="primary" @click="submit()">提交</el-button>
                <!-- <template v-if="setpActive <= 1">
                    <el-button 
                        type="primary" 
                        :disabled="indicatorProps.value.length === 0 || !calFormData.source" 
                        @click="handleCompleteSelectIndicator()">
                        下一步
                    </el-button>
                </template> -->
                
                <!-- <template v-if="setpActive > 1">
                    <el-button @click="preStep(1)">上一步</el-button>
                    <el-button type="primary" @click="submit()">提交</el-button>
                </template> -->
            </div>
        </template>
    </el-dialog>
</template>
<script lang="ts" setup>
import {
  computed, defineComponent, onMounted, reactive, ref,
  onBeforeMount, watch
} from 'vue';
import { Edit, Delete } from '@element-plus/icons-vue';
import { useAppStore } from '@/stores/app.ts';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import Calculator from "@/components/calculator/index.js";
import '@/components/calculator/style.css';
import apis from '@/api';
import { getUUId } from '@/utils/common';
import { sourceOptions, formatIndicatorOptions, initMetricCodeListAfterDataLoad,
    uniqueResDataList, initIndicatorListAfterDataLoad, IndicatorOptionEnum
} from './config';
import type { IIndicator, ICalculatorRefValue, IIndicatorOption, 
    IExpressLogItem, IRemoteMetricsIndicator, IOnInsertParams } from './config.ts';
import dayjs from 'dayjs';
import { FieldStringOutlinedIconType } from '@ant-design/icons-vue/lib/icons/FieldStringOutlined';
import { cloneDeep } from 'lodash-es';
import { ElMessage, ElNotification, ElMessageBox } from 'element-plus';
import type { ComponentSize, FormInstance, FormRules } from 'element-plus';
import type { IFormulaItem } from '@/views/calculator/config';
import { formulaKeyword } from '@/views/calculator/config';

const indicatorTagName = 'INDICATOR_BOX';
const errorIndicatorTagName = 'ERROR_INDICATOR_BOX';
const indicatorErrorTxt = '注意：未找到对应的指标';

const appStore = useAppStore();

/** 传递的参数 */
const props = defineProps<{
    theme: topMenuEnum
    id?: string
    width?: string
    yearList: FieldStringOutlinedIconType
    willEditFormula: IFormulaItem | null
    title: string
    action?: 'add' | 'edit'
}>();

const dialogFormVisible = ref<boolean>(true);

/** 步骤值 */
const setpActive = ref<number>(1);

/** 表达式历史记录 */
const historyFormRef = ref();
const maxExpressLogCount = 100;
const expressLogList = ref<Array<IExpressLogItem>>([])
const experssStatusOptions = ref<Array<{ label: string; value: string }>>([])
const historyForm = reactive({
    keywords: '',
    status: ''
});


/** 指标数据属性 */
const loading = ref<boolean>(true);
const remoteMetricsIndicatorList = ref<IRemoteMetricsIndicator[]>([]);
const templateCascaderValue = ref<Array<string[]>>([]);
const indicatorProps = ref<{
    isComplete: boolean
    selectedMetricCodeList: Array<string[]>
    selectedIndicatorList: Array<IIndicatorOption>
    options: Array<IIndicatorOption>
}>({
    isComplete: false,
    selectedMetricCodeList: [],
    selectedIndicatorList: [],
    options: []
});

/** 保存公式中 */
const saveLoading = ref<boolean>(false);

/** 计算公式表单 */
const calFormRef = ref<FormInstance>();

const calFormData = reactive<{ 
  formulaName: string, 
  source: string, 
  unit: string, 
  defaultDecimalPlaces: number 
}>({
  formulaName: '',  // 公式名称
  source: topMenuEnum.COMET,    //来源
  unit: '',         // 数学单位
  defaultDecimalPlaces: 2      // 精度，默认 2
});

const calFormRules = reactive<FormRules<any>>({
  formulaName: [{ required: true, message: '请定义公式名称', trigger: 'blur' }],
  source: [{ required: true, message: '请选择来源', trigger: 'blur' }],
  unit: [{ required: true, message: '请输入指标单位', trigger: 'blur' }],
});


/** emit事件 */
const emit = defineEmits(['close', 'submit']);
/** 计算器的属性 */
const calculatorRef = ref<{
    lastRender: boolean
    refValue: ICalculatorRefValue | null
    isRendering: boolean
}>({
    lastRender: false,
    refValue: null,
    isRendering: false
});

/**
 * @function
 * @desc 关闭弹窗
 */
const cancel = () => {
    emit('close');
}

/**
 * @function
 * @desc 上一步
 */
// const preStep = (num: number) => {
//     if (num === 1) {
//         handleReSelectIndicator();
//     }

//     setpActive.value = num;
// }

/**
 * @function
 * @desc 另存
 */
const addNewFormular = () => {
    submit('add');
}

/**
 * @function
 * @desc 提交
 */
const submit = (action: string = props.action) => {
    calFormRef.value.validate((valid, fields) => {
        if (!valid) {
            return;
        }

        const refValue = calculatorRef.value.refValue as ICalculatorRefValue;
        const expressionInfo = refValue.getExperssionInfo();
        console.log('expressionInfo', expressionInfo)

        const { formula, operation } = expressionInfo;
        // 如果并没有试算成功
        if (formula.length == 0) {
            ElMessage({
                message: '请先完成试算,如有错误,请检查',
                type: 'error',
            })
            return;
        }

        // 如果公式里没有至少包括1个指标，就不让提交！
        const hasMetric = formula.some(item => typeof item === 'string' && item.startsWith("Metric:"));
        if (!hasMetric) {
            ElMessage({
                message: '公式中至少需要包含1个指标,请检查。',
                type: 'error',
            });
            return;
        }

        saveLoading.value = true;

        const payload = {
            source: calFormData.source,
            formulaName: calFormData.formulaName,
            unit: calFormData.unit,
            defaultDecimalPlaces: calFormData.defaultDecimalPlaces,
            formula: formula.join(','),
            operation: operation.join(',')
        };
        
        // props.willEditFormula
        const useApiFunc = action === 'edit' ? apis.updateFormula({
            ...payload,
            id: props.willEditFormula?.id
        }) : apis.saveFormula(payload);

        useApiFunc.then(res => {
            if (res.code === 0) {
                ElMessage({
                    message: '保存成功',
                    type: 'success',
                });

                emit('submit', { ...calFormData, formula });
            }
        }).finally(() => {
            saveLoading.value = false;
        });
    });
}

/**
 * @function
 * @desc 重置，重新选择指标
 */
const handleReSelectIndicator = () => {
    indicatorProps.value = {
        ...indicatorProps.value,
        isComplete: false,
        selectedMetricCodeList: [],
        selectedIndicatorList: []
    };
}

/**
 * @function
 * @desc 删除某个指标
 */
const handleDeleteIndicator = (indicator, index: number) => {
    const { tag, label } = indicator;
    ElMessageBox.confirm(`是否确认删除${tag === 'error' ? '' : label}？`, '警告', {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning',
    }).then(() => {
        const { selectedIndicatorList, selectedMetricCodeList } = indicatorProps.value;
        indicatorProps.value.selectedMetricCodeList = selectedMetricCodeList.filter(list => !list.includes(indicator.value));
        indicatorProps.value.selectedIndicatorList = selectedIndicatorList.filter(i => i.value !== indicator.value);

        /** 更新指标选项的disable属性值 */
        updateIndicatorPropsOption();

        ElMessage({
            message: '删除成功',
            type: 'success',
        });
    });
}

/**
 * @function
 * @desc 批量删除
 */
const handleBatchDeleteIndicator = () => {
    const exitChecked = indicatorProps.value.selectedIndicatorList.some(i => i.checked);
    if (!exitChecked) {
        ElMessage({
            message: '请勾选需要删除的指标',
            type: 'warning',
        });
        return;
    }

    ElMessageBox.confirm(`是否确认批量删除？`, '警告', {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning',
    }).then(() => {
        /** 留下没有勾选的指标 */
        const { selectedIndicatorList, selectedMetricCodeList } = indicatorProps.value;
        indicatorProps.value.selectedMetricCodeList = selectedMetricCodeList.map(item => {
            const [firstClassifyId, secondClassifyId, indicatorId] = item;
            const target = selectedIndicatorList.find(i => i.value === indicatorId && i.checked);
            if (target) {
                return null;
            }

            return item;
        }).filter(i => i);
        indicatorProps.value.selectedIndicatorList = selectedIndicatorList.filter(i => !i.checked).map(i => {
            return {
                ...i,
                checked: false
            }
        });

        /** 更新指标选项的disable属性值 */
        updateIndicatorPropsOption();

        console.log('indicatorProps.value.selectedIndicatorList', indicatorProps.value.selectedIndicatorList)

        ElMessage({
            message: '删除成功',
            type: 'success',
        });
    });
}

/**
 * @function
 * @desc 更新计算器精度
 */
const handlePrecisionChange = (value: number) => {
    const refValue = calculatorRef.value.refValue as ICalculatorRefValue;
    if (refValue?.updateCalPrecision) {
        refValue.updateCalPrecision(value);
    }
}

/**
 * @function
 * @desc 更新指标props的option中的disable属性
 * TODO: 更新option的禁用
 */
const updateIndicatorPropsOption = () => {
    indicatorProps.value.options.forEach(firstLayer => {
        const { children: firstLayerChildren } = firstLayer;
        let secondLayerSelectCount = 0;

        firstLayerChildren.forEach(secondLayer => {
            const { children: secondLayerChildren } = secondLayer;
            let thirdLayerSelectCount = 0;

            secondLayerChildren.forEach(thirdLayer => {
                const isSelected = indicatorProps.value.selectedIndicatorList.some(indicator => indicator.value === thirdLayer.value);
                if (isSelected) {
                    thirdLayerSelectCount ++;
                    thirdLayer.disabled = true;
                } else {
                    thirdLayer.disabled = false;
                }
            });

            if (thirdLayerSelectCount > 0 && secondLayerChildren.length === thirdLayerSelectCount) {
                secondLayer.disabled = true;
                secondLayerSelectCount ++;
            } else {
                secondLayer.disabled = false;
            }
        });

        if (secondLayerSelectCount > 0 && firstLayerChildren.length === secondLayerSelectCount) {
            firstLayer.disabled = true;
        } else {
            firstLayer.disabled = false;
        }
    })
}

/**
 * @function
 * @desc 加入选择的指标
 */
const handleCompleteSelectIndicator = () => {
    const { selectedMetricCodeList } = indicatorProps.value;
    const templateList = Object.keys(templateCascaderValue.value).map(key => templateCascaderValue.value[key]);
    console.log('templateList', templateList)
    let curTarget = null;
    templateList.forEach(id => {
        if (curTarget) {
            curTarget = curTarget.children.find(option => option.value === id);
        } else {
            curTarget = indicatorProps.value.options.find(option => option.value === id);
        }
    });
    if (curTarget && curTarget.type === IndicatorOptionEnum.classify) {
        ElMessage({
            message: '您选择的是非指标数据',
            type: 'warning',
            duration: 5 * 1000
        });
        templateCascaderValue.value = [];
        indicatorProps.value.isComplete = true;
        return;
    }

    selectedMetricCodeList.unshift(...[templateList]);
    indicatorProps.value.selectedMetricCodeList = cloneDeep(selectedMetricCodeList);
    indicatorProps.value.selectedIndicatorList = indicatorProps.value.selectedMetricCodeList.map(item => {
        const [firstClassifyId, secondClassifyId, indicatorId] = item;
        const firstTarget = indicatorProps.value.options.find(option => option.value === firstClassifyId);
        const secondTarget = firstTarget.children.find(child => child.value === secondClassifyId);
        const target = secondTarget.children.find(child => child.value === indicatorId);
        if (!target) {
            return null;
        }
        
        target.checked = false;
        return target;
    }).filter(i => i);

    templateCascaderValue.value = [];
    indicatorProps.value.isComplete = true;

    /** 更新指标选项的disable属性值 */
    updateIndicatorPropsOption();
}

/**
 * @function
 * @desc 将指标塞入计算机表达式中
 */
const selectIndicatorToCalculator = (indicator: IIndicator) => {
    const refValue = calculatorRef.value.refValue as ICalculatorRefValue;
    if (refValue?.onInsert) {
        refValue.onInsert(cloneDeep(indicator), indicatorTagName);
    }
}

/**
 * @function
 * @desc 从历史记录中选择一个带入计算器试算
 * TODO: 带入的时候，需要查询好表达式，并且更新相关选择的指标
 */
const handleReCalculatorExpress = (record: IExpressLogItem) => {
    const { formula } = cloneDeep(record);
    const metricIdList = formula.filter(i => String(i).includes(formulaKeyword)).map(i => i.replace(formulaKeyword, ''));
    const { insertIndicatorList, indicatorSelectValueList } = metricIdList.reduce((pre, curMetricCode: string) => {
        let result = null;

        remoteMetricsIndicatorList.value.find(item => {
            const targetMetric = item.metricList.find(metric => metric.metricCode === curMetricCode);
            if (targetMetric) {
                result = {
                    indicatorSelectValue: [item.parentId, item.id, targetMetric.metricCode].filter(id => id),
                    insertIndicatorListItem: {
                        children: [],
                        info: cloneDeep(targetMetric),
                        label: targetMetric.metricName,
                        tag: IndicatorOptionEnum.classify,
                        value: targetMetric.metricCode,
                    }
                };
            }
        });

        if (result) {
            const { indicatorSelectValue, insertIndicatorListItem } = result;
            pre.insertIndicatorList.push(insertIndicatorListItem);
            pre.indicatorSelectValueList.push(indicatorSelectValue);
        }
        
        return pre;
    }, { insertIndicatorList: [], indicatorSelectValueList: [] });

    const indicatorValueList = cloneDeep(indicatorProps.value.selectedIndicatorList).map(item => item.value);
    const validInsertIndicatorList = insertIndicatorList.filter(item => !indicatorValueList.includes(item.value));
    indicatorProps.value.selectedIndicatorList.unshift(...validInsertIndicatorList);

    const selectValueList = indicatorProps.value.selectedMetricCodeList.map(item => item.join(''));
    const validSelectValueList = indicatorSelectValueList.filter(item => !selectValueList.includes(item.join('')));
    indicatorProps.value.selectedMetricCodeList.unshift(...validSelectValueList);

    /** 带入试算 */
    calculatorRef.value.refValue.onClear();
    const insertexpressList: IOnInsertParams[] = getInsertExpressList(formula.join(','));
    calculatorRef.value.refValue.onInsertExpressList(insertexpressList, indicatorTagName);
}

const filterExpressLogList = computed<IExpressLogItem[]>(() => {
    const { keywords, status } = historyForm;
    const backUpLogList = cloneDeep(expressLogList.value);
    let result: IExpressLogItem[] = [];
    
    if (status) {
        result = backUpLogList.filter(item => {
            if (status === Calculator.eventEnum.EQUCL) {
                return item?.statusInfo?.value.includes(Calculator.eventEnum.EQUCL);
            } else {
                return item?.statusInfo?.value === status
            }
        });
    } else {
        result = backUpLogList;
    }

    if (keywords) {
        result = result.filter(item => {
            const formulaValue = item.formula.join('');
            return formulaValue.includes(keywords);
        });
    }

    console.log('result', result)
    return result;
});

const formatFormulaExpress = (formula: string[]) => {
    if (Array.isArray(formula) && formula.length > 0) {
        const list = formula.map(i => i.replace('Metric:', ''));
        return list.join('');
    }

    return '';
}

/**
 * @function
 * @desc 订阅计算器的一些事件
 */
const listenCalculatorEevent = (payload) => {
    const { result: data, statusInfo } = payload;
    console.log('监听到的数据', data)
    if (data.formula.length == 0) {
        // 不记录空的公式   
        return;
    }

    if (data.operation.some(item => typeof item === 'string' && item.includes(indicatorErrorTxt))) {
        ElNotification({
            customClass: 'Cal-Notification',
            title: '警告',
            message: '公式中存在未知的指标，本次AC操作将不会记录',
            type: 'warning',
            duration: 10 * 1000
        });
        return;
    }

    if (expressLogList.value.length === maxExpressLogCount) {
        expressLogList.value.pop();
    }
    
    expressLogList.value.unshift({
        ...data,
        id: getUUId(),
        statusInfo,
        createTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
    });
}

/**
 * @function
 * @desc 渲染计算器
 */
const renderCalculator = () => {
    calculatorRef.value.isRendering = true;
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const refValue = new Calculator("#calculatorRef");
            refValue.calSubscrible.subscribe(Calculator.eventEnum.EQUCL, listenCalculatorEevent);
            // refValue.calSubscrible.subscribe(Calculator.eventEnum.STEPLOG, listenCalculatorEevent);
            calculatorRef.value = {
                refValue,
                lastRender: true,
                isRendering: false,
            };

            experssStatusOptions.value = Object.keys(Calculator.eventEnumCN).map(item => {
                const target = Calculator.eventEnumCN[item];
                return {
                    label: target.title,
                    value: target.value
                };
            });
            
            console.log('experssStatusOptions.value', experssStatusOptions.value)
            console.log('calculatorRef.value.refValue', calculatorRef.value.refValue);
            resolve('');
        }, 1000);
    });
}

watch(() => [props.willEditFormula], (info: any) => {
    const [ willEditFormula ] = cloneDeep(info);

    if (willEditFormula) {
        const { source, formulaName, formula, operation, unit = '', defaultDecimalPlaces } = willEditFormula;
        const metricList = formula.split(',').filter(i => i.includes('Metric')).map(i => i.replace('Metric:', ''));
        indicatorProps.value.selectedMetricCodeList = metricList;
        const finalDecimalPlaces = typeof defaultDecimalPlaces === 'number' ? defaultDecimalPlaces : 2;
        Object.assign(calFormData, {
            source, formulaName: formulaName, defaultDecimalPlaces: finalDecimalPlaces, unit
        });
    }
}, { immediate: true })

/**
 * @function
 * @desc 加载全部分类和其指标
 */
const loadAllMetricsIndicatorList = () => {
    return new Promise((resolve) => {
        apis.getAllCategoryAndMetric({
            source: props.theme
        }).then(res => {
            if (res.code === 0) {
                const uniqueList = uniqueResDataList(res.data);

                /** 缓存远程数据 */
                remoteMetricsIndicatorList.value = cloneDeep(uniqueList);

                indicatorProps.value.options = formatIndicatorOptions(uniqueList);

                resolve(uniqueList);
            }
        });
    });
}

/**
 * @function
 * @desc 获取插入的表达式列表
 */
const getInsertExpressList = (formula: string) => {
    const list = formula.split(',').map(item => {
        if (item.includes(formulaKeyword)) {
            const metricId = item.replace(formulaKeyword, '');
            const metricTarget = indicatorProps.value.selectedIndicatorList.find(i => i.value === metricId);

            if (!metricTarget) {
                return null;
            }

            return {
                info: cloneDeep(metricTarget.info),
                label: metricTarget.label,
                value: metricId
            };
        } else {
            return {
                label: item,
                value: item,
            };
        }
    }).filter(i => i);

    return list;
}

onMounted(() => {
    const willEditFormula = cloneDeep(props.willEditFormula);

    loadAllMetricsIndicatorList().then((options: IRemoteMetricsIndicator[]) => {
        /** 更新左侧指标选择 */
        if (willEditFormula) {
            const { formula } = willEditFormula;
            const templateMetricList = formula.split(',').filter(i => i.includes(formulaKeyword)).map(i => i.replace(formulaKeyword, ''));
            const metricList = Array.from(new Set(templateMetricList)) as string[];

            /** 在修改状态下，初始化的计算器中选择过的指标数据 */
            Object.assign(indicatorProps.value, {
                selectedMetricCodeList: initMetricCodeListAfterDataLoad({
                    metricList, options
                }),
                selectedIndicatorList: initIndicatorListAfterDataLoad({
                    metricList,
                    formulaKeyword,
                    errorIndicatorTagName,
                    indicatorErrorTxt,
                    options
                }),
                isComplete: true
            });

            /** 重置级联选择器的值 */
            templateCascaderValue.value = [];
        }

        /** 开始渲染计算器 */
        renderCalculator().then(() => {
            if (props.action === 'edit' && willEditFormula) {
                const refValue = calculatorRef.value.refValue as ICalculatorRefValue;
                const list = getInsertExpressList(willEditFormula.formula);
                // const list = willEditFormula.formula.split(',').map(item => {
                //     if (item.includes('Metric:')) {
                //         const metricId = item.replace('Metric:', '');
                //         const metricTarget = indicatorList.value.find(i => i.value === metricId);

                //         if (!metricTarget) {
                //             return null;
                //         }

                //         return {
                //             info: cloneDeep(metricTarget.info),
                //             label: metricTarget.label,
                //             value: metricId
                //         };
                //     } else {
                //         return {
                //             label: item,
                //             value: item,
                //         };
                //     }
                // }).filter(i => i);
                refValue.onInsertExpressList(list, indicatorTagName);
            }
        }).finally(() => {
            updateIndicatorPropsOption();
        });
    });
    
});
</script>
<script lang="ts">
export default { name: 'Calculator' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
<style lang="scss">
@import '@/assets/style/analyerTheme.scss';
$minContentWidth: 1200px;

#calculatorRef {
    .INDICATOR_BOX {
        color: #4686f1 !important;
    }

    .ERROR_INDICATOR_BOX {
        color: $redColor !important;
    }
}

.Cal-Notification {
    .el-notification__closeBtn {
        top: 0;
        right: -12px;
    }
}

.CalRef-ExpressShowList {
    font-size: 30px;
    & > span:first-child {
        font-weight: 600;
        margin-top: 0;
        display: inline-block;
    }
}

.CalRef_MockNum_Active {
    background-color: #4686f1 !important;
    color: #fff;
}

.CalRef_Whitespace_Normal {
    padding-bottom: 3px;
    float: none;
    display: block;
    text-align: right;
    font-size: 20px;
}

.CalRef_WhiteDivider {
    height: 100% !important;
    top: 0 !important;
    border-color: #eee !important;
}

.ANALYER_CALCULATOR_DIALOG {
    min-width: $minContentWidth;

    .el-dialog__body {
        // min-height: 85vh;
    }

    .el-dialog__footer {
        min-width: 100%;
        // min-width: $minContentWidth;
    }
}
</style>