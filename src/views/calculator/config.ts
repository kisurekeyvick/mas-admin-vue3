import apis from '@/api';
import { evaluate } from 'mathjs';
import type { IMetricsData } from '@/views/analyer/components/analyerChart/config';
import { getDefaultYearList } from '@/views/analyer/config';

export interface IFormulaItem {
    source: 'COMET' | 'CAMET' | 'SHARE'
    formulaName: string
    formula: string
    operation: string
    id: string
    username: string
    unit: string
    defaultDecimalPlaces?: number
    formulaValid: boolean
}


interface ICalculateMetricsFormulaParams {
    expressionInfo: {
        formulaName: string
        formula: string[]
        defaultDecimalPlaces: number
        [key: string]: any
    }
    // precision?: number
    source: 'CAMET' | 'COMET' | 'SHARE'
    yearList: number[]
    [key: string]: any
}

/**
 * @function
 * @desc 查询多个指标数据(用于计算器)
 * @param param0 
 * @returns 
 */
const loadListMultiMetricsData = ({ metricCodeList, yearList, source }: {
    metricCodeList: string[]
    yearList: number[]
    source: ICalculateMetricsFormulaParams['source']
}) => {
    return new Promise((resolve, reject) => {
        // apis.getListMultiMetricsData({
        //     yearList,
        //     metricIdList: metricCodeList
        // }).then(res => {
        //     console.log('查询多个指标数据(用于计算器)', res);
        //     resolve(res.data); // 数据加载完成后调用 resolve
        // });

        apis.getListMultiMetricsDataByCode({
            yearList,
            metricCodeList,
            source,
        }).then(res => {
            console.log('查询多个指标数据(用于计算器)', res);
            resolve(res.data); // 数据加载完成后调用 resolve
        });
    });
}

const reFormatNum = (num: number): number => {
    if (Math.floor(num) === num) {
        return Number(`${num}.0`)
    }

    return num;
}

export const formulaKeyword = 'Metric:';

const calculateCore = ({
    formulaName,
    formula,
    defaultDecimalPlaces,
    metricsDataMap
}: {
    formulaName: string
    formula: string[]
    defaultDecimalPlaces: number
    metricsDataMap: any
}): IMetricsData[] => {
    // 初始化结果数组
    let results: IMetricsData[] = [];

    // 获取公式中涉及的所有 metricIds
    const metricIdsInFormula = formula
        .filter(item => item.startsWith("Metric:"))
        .map(item => item.split(":")[1]);

    // 获取所有的实体列表，例如公司列表
    // 所有 metricCode 的实体列表是相同的，以第一个 metricCode 的实体列表为基准
    const firstMetricCode = metricIdsInFormula[0];
    const entities = metricsDataMap[firstMetricCode];

    if (!entities || !Array.isArray(entities)) {
        return [];
    }

    entities.forEach((entity, entityIndex) => {
        let resultEntity: any = {
            entityType: entity.entityType,
            entityName: entity.entityName,
            sortOrder: entity.sortOrder,
            metricId: "user_calculated_metric", // TODO:是否应该定义为null?
            metricName: formulaName,
            source: "CALCULATED",
            yearDataList: []
        };
    
        const yearDataLength = entity.yearDataList.length;
    
        for (let i = 0; i < yearDataLength; i++) {
            let hasNullValue = false; // 标记是否存在null值
            let expression = formula.map(item => {
                if (item.startsWith("Metric:")) {
                    const metricCode = item.split(":")[1];
                    const metricEntities = metricsDataMap[metricCode];
                    if (metricEntities && metricEntities[entityIndex]) {
                        const decimalValue = metricEntities[entityIndex].yearDataList[i]?.decimal_value;
                        if (decimalValue === null || decimalValue === undefined) {
                            hasNullValue = true; // 如果有null或undefined，标记
                            return null;
                        } else {
                            return decimalValue;
                        }
                    } else {
                        hasNullValue = true; // 如果找不到metricEntities，标记为null
                        return null;
                    }
                } else {
                    return item;
                }
            }).join('');
    
            if (hasNullValue) {
                // console.log(`实体: ${entity.entityName}, 年份索引: ${i}, 存在null值，跳过计算`);
                resultEntity.yearDataList.push({
                    year: entity.yearDataList[i].year,
                    decimal_value: null,
                    decimal_precision: null
                });
            } else {
                try {
                    let result = evaluate(expression);
                    const plusNum = result > 0 ? 1 : -1;
    
                    // 修正精度
                    result = parseFloat(Math.abs(result).toFixed(defaultDecimalPlaces)) * plusNum; // TODO:此处也要从calFormData获得结果精度
                    resultEntity.yearDataList.push({
                        year: entity.yearDataList[i].year,
                        decimal_value: result,
                        decimal_precision: defaultDecimalPlaces // 用户指定一个计算后的精度
                    });
                } catch (error) {
                    console.error('公式计算错误:', error);
                    resultEntity.yearDataList.push({
                        year: entity.yearDataList[i].year,
                        decimal_value: null,
                        decimal_precision: null
                    });
                }
            }
        }
    
        results.push(resultEntity);
    });

    return results;
}

export const calculateMetricsFormula = async ({
    expressionInfo,
    /** 年份 */
    yearList,
    /** 来源 */
    source,
}: ICalculateMetricsFormulaParams): Promise<IMetricsData[]> => {
    const { formulaName, formula, defaultDecimalPlaces } = expressionInfo;
    const metricCodeList: string[] = [];
    (formula || []).forEach((item: any) => {
        if (typeof item === 'string' && item.startsWith("Metric:")) {
            let metricCode = item.split(":")[1];  // 获取 Metric: 后面的部分
            metricCodeList.push(metricCode);           // 将 MetricId 添加到列表中
        }
    });

    const metricsDataMap = await loadListMultiMetricsData({
        metricCodeList, yearList, source
    });

    const finalDecimalPlaces = typeof defaultDecimalPlaces === 'number' ? defaultDecimalPlaces : 2;
    const calculatedResults = calculateCore({
        formulaName,
        formula,
        defaultDecimalPlaces: finalDecimalPlaces,
        metricsDataMap
    });
    
    (calculatedResults || []).sort((x, y) => x.sortOrder - y.sortOrder);

    return Promise.resolve(calculatedResults);
}

export const getFormulaYearList = async({
    expressionInfo,
    /** 年份 */
    yearList,
    /** 来源 */
    source,
}: ICalculateMetricsFormulaParams) => {
    const { formulaName, formula, defaultDecimalPlaces } = expressionInfo;
    const metricCodeList: string[] = [];
    (formula || []).forEach((item: any) => {
        if (typeof item === 'string' && item.startsWith("Metric:")) {
            let metricCode = item.split(":")[1];  // 获取 Metric: 后面的部分
            metricCodeList.push(metricCode);           // 将 MetricId 添加到列表中
        }
    });

    return new Promise((resolve, reject) => {
        apis.getlistMetricsYearsForCalculator({
            metricCodeList,
            source,
            yearList: [],
        }).then((res) => {
            if (res.data && Array.isArray(res.data) && res.data.length > 0) {
                const metricsYears = res.data
                const metricsYearList = (metricsYears || []).sort((x, y) => y - x).slice(0, 5);
                resolve(getDefaultYearList(metricsYearList.join(',')));
            } else {
                resolve(getDefaultYearList());
            }
        }).catch(() => {
            resolve(getDefaultYearList());
        })
    })
}
