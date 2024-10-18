import apis from '@/api';
import { evaluate } from 'mathjs';
import type { IMetricsData } from '@/views/analyer/components/analyerChart/config';

export interface IFormulaItem {
    source: 'COMET'
    formula_name: string
    formula: string
    operation: string
    id: string
    username: string
}


interface ICalculateMetricsFormulaParams {
    expressionInfo: {
        formula_name: string
        formula: string[]
        [key: string]: any
    }
    precision?: number
    yearList: number[]
    [key: string]: any
}

/**
 * @function
 * @desc 查询多个指标数据(用于计算器)
 * @param param0 
 * @returns 
 */
const loadListMultiMetricsData = ({ metricIds, yearList }: {
    metricIds: string[]
    yearList: number[]
}) => {
    return new Promise((resolve, reject) => {
        apis.getListMultiMetricsData({
            yearList,
            metricIdList: metricIds
        }).then(res => {
            console.log('查询多个指标数据(用于计算器)', res);
            resolve(res.data); // 数据加载完成后调用 resolve
        });
    });
}

/**
 *  calculatedResults 例子！！
 * [
    {
        "entityType": "company",
        "entityName": "莫斯科地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 860.8,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "纽约地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 561.78,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "巴黎地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 260.74,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "伦敦地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 595.76,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "巴黎RER",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 115.73,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "墨西哥城地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 374.69,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "圣地亚哥地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 148.3,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "首尔地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 359.34,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "新加坡SMRT",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 144.18,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "上海地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 560.06,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "圣保罗地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 112.08,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "深圳地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 250.32,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "北京地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 531.53,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "东京地下铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 291.69,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "台北捷运",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 127.23,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "广州地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 336.34,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "香港地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 309.74,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "柏林",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 125.32,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "德里地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 292.99,
                "decimal_precision": 2
            }
        ]
    },
    {
        "entityType": "company",
        "entityName": "马德里地铁",
        "sortOrder": 100,
        "metricId": "calculated_metric",
        "metricName": "计算结果",
        "source": "calculated",
        "yearDataList": [
            {
                "year": 2018,
                "decimal_value": 190.02,
                "decimal_precision": 2
            }
        ]
    }
]
 * 
 */

const calculateCore = ({
    formula_name,
    formula,
    precision,
    metricsDataMap
}: {
    formula_name: string
    formula: string[]
    precision: number
    metricsDataMap: any
}): IMetricsData[] => {
    // 初始化结果数组
    let results: IMetricsData[] = [];

    // 获取公式中涉及的所有 metricIds
    const metricIdsInFormula = formula
        .filter(item => item.startsWith("Metric:"))
        .map(item => item.split(":")[1]);

    // 获取所有的实体列表，例如公司列表
    // 所有 metricId 的实体列表是相同的，以第一个 metricId 的实体列表为基准
    const firstMetricId = metricIdsInFormula[0];
    const entities = metricsDataMap[firstMetricId];

    if (!entities || !Array.isArray(entities)) {
        return [];
    }

    // 遍历实体
    entities.forEach((entity, entityIndex) => {
        // 保存计算结果的对象
        let resultEntity: any = {
            entityType: entity.entityType,
            entityName: entity.entityName,
            sortOrder: entity.sortOrder,
            metricId: "user_calculated_metric",//TODO:是否应该定义为null?
            metricName: formula_name,
            source: "CALCULATED",
            yearDataList: []
        };

        // 获取年份列表长度
        const yearDataLength = entity.yearDataList.length;

        // 对每个年份的数据进行计算
        for (let i = 0; i < yearDataLength; i++) {
            // 对于当前实体和年份，构建表达式
            let expression = formula.map(item => {
                if (item.startsWith("Metric:")) {
                    const metricId = item.split(":")[1]; // 提取 metricId
                    const metricEntities = metricsDataMap[metricId];
                    if (metricEntities && metricEntities[entityIndex]) {
                        const decimalValue = metricEntities[entityIndex].yearDataList[i]?.decimal_value;
                        return decimalValue !== null && decimalValue !== undefined ? decimalValue : 0;
                    } else {
                        return 0;
                    }
                } else {
                    return item;
                }
            }).join(' ');

            console.log(`实体: ${entity.entityName}, 年份索引: ${i}, 生成的表达式: ${expression}`);

            // 计算表达式
            try {
              const calculatedValue = evaluate(expression);
                // 将结果加入 yearDataList
                resultEntity.yearDataList.push({
                    year: entity.yearDataList[i].year,
                    decimal_value: calculatedValue,
                    decimal_precision: precision // 用户指定一个计算后的精度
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

        // 保存结果
        results.push(resultEntity);
    });

    return results;
}

export const calculateMetricsFormula = async ({
    expressionInfo,
    /** 精度 */
    precision = 2,
    /** 年份 */
    yearList
}: ICalculateMetricsFormulaParams): Promise<IMetricsData[]> => {
    const { formula_name, formula } = expressionInfo;
    const metricIds: string[] = [];
    formula.forEach((item: any) => {
        if (typeof item === 'string' && item.startsWith("Metric:")) {
            let metricId = item.split(":")[1];  // 获取 Metric: 后面的部分
            metricIds.push(metricId);           // 将 MetricId 添加到列表中
        }
    });

    const metricsDataMap = await loadListMultiMetricsData({
        metricIds, yearList
    });

    const calculatedResults = calculateCore({
        formula_name,
        formula,
        precision,
        metricsDataMap
    });

    return Promise.resolve(calculatedResults);
}