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
    let yearValues: Record<string, number[]> = {};
    let result: Record<string, number> = {};

    chartData.forEach(item => {
        Object.keys(item).forEach(key => {
            if (!isNaN(Number(key))) {
                if (!yearValues[key]) {
                    yearValues[key] = [];
                }
                if (item[key] !== null) {
                    yearValues[key].push(item[key]);
                }
            }
        });
    });

    Object.keys(yearValues).forEach(year => {
        let values = yearValues[year];
        if (value === chartLineValueEnum.mean) {
            /** 计算均值 */
            result[year] = values.reduce((sum, v) => sum + v, 0) / values.length;
        } else if (value === chartLineValueEnum.median) {
            /** 计算中位数 */
            values.sort((a, b) => a - b);
            const mid = Math.floor(values.length / 2);
            result[year] = values.length % 2 !== 0 ? values[mid] : (values[mid - 1] + values[mid]) / 2;
        } else if (value === chartLineValueEnum.variance) {
            /** 计算方差 */
            const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
            result[year] = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
        } else if (value === chartLineValueEnum.maximum) {
            /** 计算最大值 */
            result[year] = Math.max(...values);
        } else if (value === chartLineValueEnum.minimum) {
            /** 计算最小值 */
            result[year] = Math.min(...values);
        }
    });
    console.log(result);
    return result;
}