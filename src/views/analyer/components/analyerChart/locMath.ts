import type { IChartLineConfig } from '@/views/analyer/components/analyerSetting/config.ts';
import { chartLineValueEnum } from '@/views/analyer/components/analyerSetting/config.ts';
import type { IChartDataItem } from './config';


interface ILocalReferenceLineDataParams {
    chartData: IChartDataItem[]
    chartLineConfig: IChartLineConfig
}

/**
 * @function
 * @desc TODO: 本地计算辅助线
 */
export const getLocalReferenceLineData = ({
    chartData, chartLineConfig
}: ILocalReferenceLineDataParams): number => {
    console.log('chartData图表数据', chartData)
    console.log('辅助线配置信息', chartLineConfig)
    console.log('TODO 本地计算辅助线')

    const { value, label } = chartLineConfig;
    if (value === chartLineValueEnum.mean) {
        /** 均值 */
    } else if (value === chartLineValueEnum.median) {
        /** 中位数 */
    } else if (value === chartLineValueEnum.variance) {
        /** 方差 */
    } else if (value === chartLineValueEnum.maximum) {
        /** 最大值 */
    } else if (value === chartLineValueEnum.minimum) {
        /** 最小值 */
    }

    return 0;
}