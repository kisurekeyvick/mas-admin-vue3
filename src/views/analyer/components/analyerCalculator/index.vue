<template>
    <el-dialog 
        v-model="dialogFormVisible"
        :width="width || '1100px'" 
        title="计算器" 
        @cancel="cancel"
        :show-close="false"
        :close-on-click-modal="false"
        :close-on-press-escape="false"
    >
        <div class="calculator-steps">
            <el-steps style="max-width: 100%" :active="setpActive" align-center>
                <el-step title="选择指标" description="" />
                <el-step title="配置公式" description="" />
            </el-steps>
        </div>

        <div class="calculator-select stepOne" v-if="setpActive === 0">
            <span>指标：</span>
            <el-select
                v-model="indicatorProps.value"
                placeholder="请选择指标"
                style="width: 400px"
                clearable
                multiple
                filterable
                :disabled="indicatorProps.isComplete"
            >
                <el-option
                    v-for="indicator in indicatorProps.options"
                    :key="indicator.value"
                    :label="indicator.label"
                    :value="indicator.value"
                />
            </el-select>
            <el-button type="primary" :disabled="indicatorProps.value.length === 0" @click="handleCompleteSelectIndicator()">完成选择</el-button>
            <el-button @click="handleReSelect()">重选</el-button>
        </div>

        <div class="calculator-control stepTwo" v-if="setpActive === 1"
            :class="[props.theme]"
        >
            <div id="calculatorRef" />

            <template v-if="calculatorRef.isRendering">
                <el-skeleton
                    :loading="calculatorRef.isRendering"
                    animated
                    :rows="5"
                >
                </el-skeleton>
            </template>

            <div class="calculator-indicator" v-if="indicatorProps.isComplete">
                <el-divider>指标选择</el-divider>

                <div class="indicatorList">
                    <template v-for="(indicator, index) in indicatorList" :key="index">
                        <div 
                            class="indicatorList-item" 
                            @click="selectIndicatorToCalculator(indicator)">
                            {{ indicator.label }}
                        </div> 
                    </template>
                </div>
            </div>
        </div>

        <template #footer>
            <div class="dialog-footer">
                <el-button @click="cancel()">取消</el-button>
                <template v-if="setpActive !== 0">
                    <el-button @click="preStep(0)">上一步</el-button>
                    <el-button type="primary" @click="submit()">提交</el-button>
                </template>
            </div>
        </template>
    </el-dialog>
</template>
<script lang="ts" setup>
import {
  computed, defineComponent, onMounted, reactive, ref,
  onBeforeMount, watch
} from 'vue';
import { useAppStore } from '@/stores/app.ts';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import Calculator from "@/components/calculator/index.js";
import '@/components/calculator/style.css';
import apis from '@/api';
import { buildYearsValue } from '@/views/analyer/config.ts';
import type { IIndicator, ICalculatorRefValue, IIndicatorOption } from './config.ts';
import dayjs from 'dayjs';
import { FieldStringOutlinedIconType } from '@ant-design/icons-vue/lib/icons/FieldStringOutlined';
import { cloneDeep } from 'lodash-es';
const appStore = useAppStore();

/** 传递的参数 */
const props = defineProps<{
    theme: topMenuEnum
    id?: string
    width?: string
    yearList: FieldStringOutlinedIconType
    indicatorOptions: Array<IIndicatorOption>
}>();

const dialogFormVisible = ref<boolean>(true);

/** 步骤值 */
const setpActive = ref<number>(0);

/** 指标数据属性 */
const loading = ref<boolean>(true);
const indicatorProps = ref<{
    isComplete: boolean
    value: string[]
    options: Array<IIndicatorOption>
}>({
    isComplete: false,
    value: [],
    options: []
});
const indicatorList = ref<Array<IIndicatorOption>>([])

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
const preStep = (num: number) => {
    if (num === 0) {
        handleReSelectIndicator();
    }

    setpActive.value = num;
}

/**
 * @function
 * @desc 提交
 */
const submit = () => {
    const refValue = calculatorRef.value.refValue as ICalculatorRefValue;
    const expressionInfo = refValue.getExperssionInfo();
    console.log('expressionInfo', expressionInfo)

    let formula = [...expressionInfo.formula];  // 展开成普通数组

    console.log('formula', formula)

      // 开始处理公式，先提取出公式中用到哪些指标ID
let metricIds:any = [];

formula.forEach(item => {
    if (typeof item === 'string' && item.startsWith("Metric:")) {
        let metricId = item.split(":")[1];  // 获取 Metric: 后面的部分
        metricIds.push(metricId);           // 将 MetricId 添加到列表中
    }
});

console.log(metricIds);  // 输出 ["1837925009937448967"]


      // 调用 loadListMultiMetricsData 并传入 metricIds
      loadListMultiMetricsData(metricIds);
}

/**
 * @function
 * @desc 加载计算器所需要的指标
 * @param {Array} metricIds - 提取到的指标ID数组
 */
const loadListMultiMetricsData = (metricIds:Array<String>) => {
    loading.value = true;

    const yearList = Array.isArray(props.yearList) && props.yearList.length > 0 ? props.yearList : buildYearsValue(5).map(item => Number(dayjs(item).format('YYYY')));
    console.log('yearList', yearList);
    console.log('appStore.appChartData', appStore.appChartData);
    
    apis.getListMultiMetricsData({
        yearList,
        metricIdList:metricIds
    }).then(res => {
        console.log('查询多个指标数据(用于计算器)', res);
    }).finally(() => {
        loading.value = false;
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
        value: []
    };
}

/**
 * @function
 * @desc 完成选择指标
 */
const handleCompleteSelectIndicator = () => {
    indicatorList.value = indicatorProps.value.options.filter(item => indicatorProps.value.value.includes(item.value)); 
    indicatorProps.value.isComplete = true;

    /** 下一步 */
    setpActive.value = 1;

    /** 开始渲染计算器 */
    renderCalculator();
}

/**
 * @function
 * @desc 将指标塞入计算机表达式中
 */
const selectIndicatorToCalculator = (indicator: IIndicator) => {
    const refValue = calculatorRef.value.refValue as ICalculatorRefValue;
    if (refValue?.onInsert) {
        refValue.onInsert(indicator);
    }
}



const handleIndicatorSearch = () => {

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
            calculatorRef.value = {
                refValue,
                lastRender: true,
                isRendering: false,
            };

            console.log('calculatorRef.value.refValue', calculatorRef.value.refValue);
            resolve('');
        }, 1000);
    });
}

watch(() => props.indicatorOptions, (options = []) => {
    indicatorProps.value.options = cloneDeep(options);
}, { immediate: true })

onMounted(() => {
    // loadListMultiMetricsData();
});
</script>
<script lang="ts">
export default { name: 'Calculator' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>