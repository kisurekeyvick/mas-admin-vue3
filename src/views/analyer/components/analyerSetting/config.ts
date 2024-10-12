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

export interface IChartSetting {
    citySort: 'default' | 'highToLow'
    citySortByYear?: string
    chartLineValue: string[]
    chartLineConfigList: Array<{
        color: string
        lineStyle: 'solid' | 'dash'
        value: string
        name: string
        [key: string]: any
    }>
    cityList: string[]
    tofixNum?: number
    [key: string]: any
}

export interface IChartSettingRule {
    citySortByYear: string
}

/**
 * @desc 路线配置
 */
export const getChartLineOption = (): IChartLine[] => ([
    { label: '平均线', value: 'average', color: undefined },
    { label: '中位线', value: 'median', color: undefined },
    { label: '全局', value: 'global', color: undefined },
    { label: '最新年份', value: 'latest', color: undefined },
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
    }
};