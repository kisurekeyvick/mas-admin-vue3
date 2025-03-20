import type { IDateTimeItem } from '@/views/analyer/components/analyerYearSelect/config.ts';
import { StorageListEnum } from '@/utils/enums/storage';
import { localStorage } from '@/utils/storage/index';
import { isMasInternalInRoles } from '@/stores/chartSetting.ts';

export const enum chatViewTypeEnum {
    TABLE = 'TABLE',
    CHART = 'CHART',
} 

export interface IChartLine {
    label: string
    value: string
    color: string | undefined
    [key: string]: any
}

export interface IAssistConfig {
    value: string
    label: string
    defaultConfig: {
        color: string | undefined
        lineStyle: 'solid' | 'dashed' | 'dotted'
        yearList: number[]
        yearSource: IDateTimeItem[]
        isAllYears: boolean
    }
    [key: string]: any
}

export interface IChartLineConfig  {
    value: string
    label: string
    color: string | undefined
    lineStyle: 'solid' | 'dashed' | 'dotted'
    yearList: number[]
    yearSource: IDateTimeItem[]
    isAllYears: boolean
    [key: string]: any
}

export interface IChartSetting {
    citySort: 'default' | 'highToLow'
    citySortByYear?: string
    chartLineValue: string[]
    chartLineConfigList: Array<IChartLineConfig>
    cityList: string[]
    useOriginFixNum: boolean
    tofixNum?: number
    PPPMetric?: string
    shouldUpdateChartView: boolean
    [key: string]: any
}

export interface IChartSettingRule {
    citySortByYear: string
}

/** 辅助线枚举值 */
export enum chartLineValueEnum {
    mean = 'mean',
    median = 'median',
    variance = 'variance',
    maximum = 'maximum',
    minimum = 'minimum'
}

/**
 * @desc 辅助线配置
 */
export const getChartLineOption = (): IAssistConfig[] => ([
    { label: '均值', value: chartLineValueEnum.mean, defaultConfig: {
        color: undefined, lineStyle: 'solid', yearList: [], yearSource: [], isAllYears: true
    } },
    { label: '中位数', value: chartLineValueEnum.median, defaultConfig: {
        color: undefined, lineStyle: 'solid', yearList: [], yearSource: [], isAllYears: true
    } },
    { label: '方差', value: chartLineValueEnum.variance, defaultConfig: {
        color: undefined, lineStyle: 'solid', yearList: [], yearSource: [], isAllYears: true
    } },
    { label: '最大值', value: chartLineValueEnum.maximum, defaultConfig: {
        color: undefined, lineStyle: 'solid', yearList: [], yearSource: [], isAllYears: true
    } },
    { label: '最小值', value: chartLineValueEnum.minimum, defaultConfig: {
        color: undefined, lineStyle: 'solid', yearList: [], yearSource: [], isAllYears: true
    } },
])

/**
 * @desc 获取默认配置
 * @returns 
 */
export const getDefaultSetting = ():IChartSetting => {
    const citySort: 'default' | 'highToLow' = isMasInternalInRoles() ? 'default' : 'highToLow';

    return {
        citySort,
        chartLineValue: [],
        chartLineConfigList: [],
        cityList: [],
        useOriginFixNum: true,
        tofixNum: 2,
        PPPMetric: 'default',
        shouldUpdateChartView: false
    }
};

export interface IPPPMetricListItem {
    categoryId: string
    categoryName: any
    defaultDecimalPlaces: any
    id: string
    isDerived: boolean
    isFinancial: boolean
    isLine: string
    metricCode: string
    metricName: string
    relatedTermId: any
    relatedTermName: any
    sortOrder: number
    source: 'COMET' | 'CAMET' | 'SHARE'
    unit: string
    [key: string]: any
}