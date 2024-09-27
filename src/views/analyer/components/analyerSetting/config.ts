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
    chartLineValue: string[]
    chartLineConfigList: Array<{
        color: string
        lineStyle: 'solid' | 'dash'
        value: string
        name: string
        [key: string]: any
    }>
    cityList: string[]
    [key: string]: any
}

/**
 * @desc 路线配置
 */
export const getChartLineOption = (): IChartLine[] => ([
    { label: '平均线', value: 'average', color: undefined },
    { label: '中位线', value: 'median', color: undefined },
])

/**
 * @desc 获取默认配置
 * @returns 
 */
export const getDefaultSetting = ():IChartSetting => {
    return {
        citySort: 'highToLow',
        chartLineValue: [],
        chartLineConfigList: [],
        cityList: []
    }
};