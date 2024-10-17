import type { IDateTimeItem } from '@/views/analyer/components/analyerYearSelect/config';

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
    tofixNum?: number
    PPPMetric?: string
    [key: string]: any
}

export interface IChartSettingRule {
    citySortByYear: string
}

/**
 * @desc 路线配置
 */
export const getChartLineOption = (): IAssistConfig[] => ([
    { label: '均值', value: 'mean', defaultConfig: {
        color: undefined, lineStyle: 'solid', yearList: [], yearSource: [], isAllYears: true
    } },
    { label: '中位数', value: 'median', defaultConfig: {
        color: undefined, lineStyle: 'solid', yearList: [], yearSource: [], isAllYears: true
    } },
    { label: '方差', value: 'variance', defaultConfig: {
        color: undefined, lineStyle: 'solid', yearList: [], yearSource: [], isAllYears: true
    } },
    { label: '最大值', value: 'maximum', defaultConfig: {
        color: undefined, lineStyle: 'solid', yearList: [], yearSource: [], isAllYears: true
    } },
    { label: '最小值', value: 'minimum', defaultConfig: {
        color: undefined, lineStyle: 'solid', yearList: [], yearSource: [], isAllYears: true
    } },
])

/**
 * @desc 获取默认配置
 * @returns 
 */
export const getDefaultSetting = ():IChartSetting => {
    return {
        citySort: 'default',
        chartLineValue: [],
        chartLineConfigList: [],
        cityList: [],
        PPPMetric: 'default'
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