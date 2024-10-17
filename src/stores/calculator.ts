import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { chatViewTypeEnum } from '@/views/analyer/components/analyerSetting/config.ts';
import { cloneDeep } from 'lodash-es';
import type { IMetricsData } from '@/views/analyer/components/analyerChart/config';
import type { IMetricInfo } from '@/stores/app.ts';

export interface ICalculatorModalConfig {
    show: boolean
    [key: string]: any
}

export const useCalculatorStore = defineStore('calculator', () => {
    /** 图表的title名称 */
    const calChartTitle = ref<string>('');
    function updateChartTitle(title: string) {
        calChartTitle.value = title;
    }

    /** 图表的展示类型 */
    const calChatViewType = ref<string>(chatViewTypeEnum.CHART);
    function updateChatViewType(viewType: string) {
        calChatViewType.value = viewType;
    }

    /** 图表数据 */
    const calChartData = ref<IMetricsData[]>([])
    function updatecalChartData(chartData: IMetricsData[]) {
        calChartData.value = cloneDeep(chartData);
    }

    /** Metric信息 */
    const calMetricInfo = ref<IMetricInfo | null>(null)
    function updatecalMetricInfo(metricInfo: IMetricInfo | null) {
        if (!metricInfo) {
            calMetricInfo.value = metricInfo;
            return;
        }

        const { metricName, unit } = metricInfo || {};
        calMetricInfo.value = {
            ...metricInfo,
            calChartTitle: `${metricName}(${unit})指标对比图`
        };
    }

    const calculatorModalConfig = ref<ICalculatorModalConfig>({
        show: false
    })
    function updateCalModalConfig(config: ICalculatorModalConfig) {
        calculatorModalConfig.value = {
            ...calculatorModalConfig.value,
            ...config
        };
    }

    return {
        calChartTitle,
        updateChartTitle,
        calChatViewType,
        updateChatViewType,
        calChartData,
        updatecalChartData,
        calMetricInfo,
        updatecalMetricInfo,
        calculatorModalConfig,
        updateCalModalConfig
    }
})