import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { chatViewTypeEnum } from '@/views/analyer/components/analyerSetting/config.ts';
import { cloneDeep } from 'lodash-es';
import type { IMetricsData } from '@/views/analyer/components/analyerChart/config';
import type { IMetricInfo } from '@/stores/app.ts';
import type { ISearchItem } from '@/views/analyer/components/analyerHead/config';
import type { IYearList } from '@/views/analyer/config';
import { localStorage } from '@/utils/storage/index';
import { StorageListEnum } from '@/utils/enums/storage';

export interface ICalculatorConfig {
    calModalShow: boolean
    searchCategory: ISearchItem | null
    appMetricInfo: IMetricInfo | null
    yearList: IYearList | null
    [key: string]: any
}

const getCalModalRecord = (): ICalculatorConfig => {
    const historySetting = localStorage.get(StorageListEnum.CHARTSETTING);
    if (historySetting && historySetting.value) {
        return historySetting.value
    }

    return {
        calModalShow: false,
        searchCategory: null,
        appMetricInfo: null,
        yearList: null
    };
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
    const calculatorConfig = ref<ICalculatorConfig>(getCalModalRecord())
    function updateCalModalConfig(config: ICalculatorConfig) {
        calculatorConfig.value = {
            ...calculatorConfig.value,
            ...config
        };

        /** 直接缓存 */
        localStorage.set(StorageListEnum.CHARTSETTING, cloneDeep(calculatorConfig.value));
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