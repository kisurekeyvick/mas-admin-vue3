import type { IChartLineConfig } from '@/views/analyer/components/analyerSetting/config.ts';
import { chartLineValueEnum } from '@/views/analyer/components/analyerSetting/config.ts';
import type { IChartDataItem } from './config';
import Big from 'big.js';

interface ILocalReferenceLineDataParams {
    chartData: IChartDataItem[]
    chartLineConfig: IChartLineConfig
}



export const getLocalReferenceLineData = ({
    chartData, chartLineConfig
}: ILocalReferenceLineDataParams): number | null => {
    console.log('chartData图表数据', chartData);
    console.log('辅助线配置信息', chartLineConfig);
    console.log('TODO 本地计算辅助线');

    const { value } = chartLineConfig;
    let allValues: Big[] = [];

    // 提取所有数值并转换为 Big 类型（避免浮点数精度问题）
    chartData.forEach(item => {
        Object.keys(item).forEach(key => {
            if (!isNaN(Number(key)) && item[key] !== null) {
                allValues.push(new Big(item[key]));
            }
        });
    });

    if (allValues.length === 0) {
        return null; // 保持和 Java 代码一致，如果没有数据则返回 null
    }

    let result: Big;

    if (value === chartLineValueEnum.mean) {
        result = calculateMean(allValues);
    } else if (value === chartLineValueEnum.median) {
        result = calculateMedian(allValues);
    } else if (value === chartLineValueEnum.variance) {
        result = calculateVariance(allValues);
    } else if (value === chartLineValueEnum.maximum) {
        result = calculateMaximum(allValues);
    } else if (value === chartLineValueEnum.minimum) {
        result = calculateMinimum(allValues);
    } else if (value === chartLineValueEnum.q3) {
        result = calculateQ3(allValues);
    } else {
        throw new Error(`Invalid referenceType: ${value}`);
    }

    console.log('计算结果:', result.toString());
    return parseFloat(result.toString());
};

// 计算均值
const calculateMean = (values: Big[]): Big => {
    return values.reduce((sum, v) => sum.plus(v), new Big(0)).div(values.length);
};

// 计算中位数
const calculateMedian = (values: Big[]): Big => {
    const sortedValues = [...values].sort((a, b) => a.cmp(b));
    const size = sortedValues.length;
    if (size % 2 === 1) {
        return sortedValues[Math.floor(size / 2)];
    } else {
        return sortedValues[size / 2 - 1].plus(sortedValues[size / 2]).div(2);
    }
};

// 计算方差（Java 代码用的是样本方差，n-1 作为分母）
const calculateVariance = (values: Big[]): Big => {
    const n = values.length;
    if (n <= 1) return new Big(0);
    const mean = calculateMean(values);
    const varianceSum = values
        .map(v => v.minus(mean).pow(2))
        .reduce((sum, v) => sum.plus(v), new Big(0));
    return varianceSum.div(n - 1);
};

// 计算最大值
const calculateMaximum = (values: Big[]): Big => {
    return values.reduce((max, v) => (v.gt(max) ? v : max), values[0]);
};

// 计算最小值
const calculateMinimum = (values: Big[]): Big => {
    return values.reduce((min, v) => (v.lt(min) ? v : min), values[0]);
};

// 计算 Q3 (第三四分位数)
const calculateQ3 = (values: Big[]): Big => {
    const sortedValues = [...values].sort((a, b) => a.cmp(b));
    const n = sortedValues.length;
    if (n === 0) return null;

    // 计算 Q3 位置
    const pos = 0.75 * (n + 1) - 1;
    const intPos = Math.floor(pos);
    const frac = pos - intPos;

    if (intPos >= n - 1) {
        return sortedValues[n - 1];
    } else {
        return sortedValues[intPos].plus(sortedValues[intPos + 1].minus(sortedValues[intPos]).times(frac));
    }
};
