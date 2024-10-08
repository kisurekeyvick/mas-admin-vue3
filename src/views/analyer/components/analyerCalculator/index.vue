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
        <div class="calculator" :class="[props.theme]" v-loading="loading">
            <div id="calculatorRef" />

            <template v-if="calculatorRendering">
                <el-skeleton
                    :loading="calculatorRendering"
                    animated
                    :rows="5"
                >
                </el-skeleton>
            </template>

            <div class="calculator-indicator" v-if="!loading">
                <el-divider>指标选择</el-divider>

                <div class="indicatorList">
                    <template v-for="(indicator, index) in indicatorList" :key="index">
                        <div class="indicatorList-item">
                            {{ indicator.label }}
                        </div> 
                    </template>
                </div>
                
                <template v-if="indicatorList.length === 0">
                    <el-empty :image-size="100" />
                </template>
            </div>
        </div>

        <template #footer>
            <div class="dialog-footer">
                <el-button @click="cancel()">取消</el-button>
                <el-button type="primary" @click="submit()">提交</el-button>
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

const appStore = useAppStore();

/** 传递的参数 */
const props = defineProps<{
    theme: topMenuEnum
    id?: string
    width?: string
    yearList: string
}>();

const dialogFormVisible = ref<boolean>(true);

const loading = ref<boolean>(true);
const indicatorList = ref<Array<{
    label: string; value: any;
    [key: string]: any
}>>([
    { label: '指标1', value: '1' },
    { label: '指标2', value: '2' },
])

/** emit事件 */
const emit = defineEmits(['close', 'submit']);

const calculatorRef = ref<any>(null)
const calculatorRendering = ref<boolean>(false);

/**
 * @function
 * @desc 关闭弹窗
 */
const cancel = () => {
    emit('close');
}

/**
 * @function
 * @desc 提交
 */
const submit = () => {

}

/**
 * @function
 * @desc 加载计算器所需要的指标
 */
const loadListMultiMetricsData = () => {
    loading.value = true;
    const yearList= props.yearList.length === 0 ? buildYearsValue(5) : props.yearList;
    console.log('yearList', yearList)
    console.log('appStore.appChartData', appStore.appChartData)
    const metricIdList = appStore.appChartData.map(item => item.metricId);
    apis.getListMultiMetricsData({
        yearList, metricIdList
    }).then(res => {
        console.log('数据信息', res)
        debugger
    }).finally(() => {
        loading.value = false;
    });
}

watch(() => appStore.appChartData, () => {
    loadListMultiMetricsData()
}, { immediate: true })

/**
 * @function
 * @desc 渲染计算器
 */
const renderCalculator = () => {
    calculatorRendering.value = true;
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (!calculatorRef.value) {
                calculatorRef.value = new Calculator("#calculatorRef");
            }
            
            calculatorRendering.value = false;
            console.log('calculatorRef', calculatorRef.value);
            resolve('');
        }, 1000);
    });
}

onMounted(() => {
    renderCalculator();
});
</script>
<script lang="ts">
export default { name: 'Calculator' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>