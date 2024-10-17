import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { chatViewTypeEnum } from '@/views/analyer/components/analyerSetting/config.ts';
import { cloneDeep } from 'lodash-es';
import type { IMetricsData } from '@/views/analyer/components/analyerChart/config';
import type { IMetricInfo } from '@/stores/app.ts';
import type { ISearchItem } from '@/views/analyer/components/analyerHead/config';
import type { IYearList } from '@/views/analyer/config';

export interface ICalculatorConfig {
    calModalShow: boolean
    searchCategory: ISearchItem | null
    appMetricInfo: IMetricInfo | null
    yearList: IYearList | null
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

    /** 计算器弹窗配置信息 */
    const calculatorConfig = ref<ICalculatorConfig>({
        calModalShow: false,
        searchCategory: null,
        appMetricInfo: null,
        yearList: null
    })
    function updateCalModalConfig(config: ICalculatorConfig) {
        calculatorConfig.value = {
            ...calculatorConfig.value,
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
        calculatorConfig,
        updateCalModalConfig
    }
})