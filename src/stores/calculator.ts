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
    appChatViewType: string
    [key: string]: any
}

const getCalModalRecord = (): ICalculatorConfig => {
    const historySetting = localStorage.get(StorageListEnum.CALCULATORCONFIG);
    if (historySetting && historySetting.value) {
        return historySetting.value
    }

    return {
        calModalShow: false,
        searchCategory: null,
        appMetricInfo: null,
        yearList: null,
        appChatViewType: chatViewTypeEnum.CHART
    };
}

export const useCalculatorStore = defineStore('calculator', () => {
    /** 图表的title名称 */
    const calChartTitle = ref<string>('');
    function updateChartTitle(title: string) {
        calChartTitle.value = title;
    }

    /** 指标对应有年代的数据集合(集合是years) */
    const metricsHadDataYearsList = ref<number[]>([])
    function updateMetricsHadDataYearsList(list: number[]) {
        metricsHadDataYearsList.value = list;
    }

    /** 图表的展示类型 */
    const __DONT__USE__appChatViewType = ref<string>(chatViewTypeEnum.CHART);
    function __DONT__USE__updateChatViewType(viewType: string) {
        __DONT__USE__appChatViewType.value = viewType;
    }

    /** 图表数据 */
    const __DONT__USE__appChartData = ref<IMetricsData[]>([])
    function __DONT__USE__updateAppChartData(chartData: IMetricsData[]) {
        __DONT__USE__appChartData.value = cloneDeep(chartData);
    }

    /** Metric信息 */
    const __DONT__USE__appMetricInfo = ref<IMetricInfo | null>(null)
    function __DONT__USE__updateAppMetricInfo(metricInfo: IMetricInfo | null) {
        if (!metricInfo) {
            __DONT__USE__appMetricInfo.value = metricInfo;
            return;
        }

        const { metricName, unit } = metricInfo || {};
        __DONT__USE__appMetricInfo.value = {
            ...metricInfo,
            appChartTitle: `${metricName}(${unit})`
        };
    }

    /** 计算器弹窗配置信息 */
    const calculatorConfig = ref<ICalculatorConfig>(getCalModalRecord())
    function updateCalModalConfig(config: ICalculatorConfig) {
        calculatorConfig.value = {
            ...calculatorConfig.value,
            ...config
        };

        __DONT__USE__appChatViewType.value = config.appChatViewType;

        /** 直接缓存 */
        localStorage.set(StorageListEnum.CALCULATORCONFIG, cloneDeep(calculatorConfig.value));
    }
    function updateCalModalConfigByStorage(config: ICalculatorConfig) {
        const nextData = {
            ...calculatorConfig.value,
            ...config
        };
        
        /** 直接缓存 */
        localStorage.set(StorageListEnum.CALCULATORCONFIG, cloneDeep(nextData));
    }

    return {
        calChartTitle,
        updateChartTitle,
        calculatorConfig,
        updateCalModalConfig,
        updateCalModalConfigByStorage,
        metricsHadDataYearsList,
        updateMetricsHadDataYearsList,


        /** 此部分的计算器store，不要使用！！！！！ */
        appChatViewType: __DONT__USE__appChatViewType,
        updateChatViewType: __DONT__USE__updateChatViewType,
        appChartData: __DONT__USE__appChartData,
        updateAppChartData: __DONT__USE__updateAppChartData,
        appMetricInfo: __DONT__USE__appMetricInfo,
        updateAppMetricInfo: __DONT__USE__updateAppMetricInfo,
    }
})