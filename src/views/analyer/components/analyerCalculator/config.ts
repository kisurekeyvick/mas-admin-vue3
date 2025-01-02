import type { IMetricInfo } from '@/stores/app.ts';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import { useLanguage } from '@/utils/i18/index.ts';
import type { IFormulaItem } from '@/views/calculator/config';
import { evaluate } from 'mathjs';

export const enum IndicatorOptionEnum {
    'classify' = 'classify',
    'indicator' = 'indicator'
}

export interface IClassifyIndicatorItem {
    label: string
    value: string
    info: {
        metricCode: string
        metricName: string
    };
    tag: 'indicator'
    [key: string]: any
}

export interface ISecondClassifyItem {
    label: string
    value: string
    info: any;
    children: Array<IClassifyIndicatorItem>
    tag: IndicatorOptionEnum.indicator
    [key: string]: any
}

export interface IClassifyItem {
    label: string
    value: string
    info: any;
    children: Array<ISecondClassifyItem>
    tag: IndicatorOptionEnum.classify
    [key: string]: any
}

export interface IIndicator {
    label: string; 
    value: any;
    [key: string]: any
}

export interface IOnInsertParams {
    label: string
    value: any
    info: any
    [key: string]: any
}

export interface IExpressLogItem {
    formula: string[]
    operation: string[]
    createTime: string
    id: string
    statusInfo: {
        tagType: string
        title: string
        [key: string]: any
    }
    [key: string]: any
}

export interface IRemoteMetricsIndicator {
    id: string
    metricList: Array<{
        id: string
        metricCode: string
        metricName: string
        [key: string]: any
    }>
    name: string
    parentId: null | string
    sortOrder: number
    source: string
    [key: string]: any
}

export interface ICalculatorRefValue {
    onClear: () => void
    onInsert: (params: IOnInsertParams) => void
    onInsertExpressList: (params: IOnInsertParams[]) => void
    updateCalPrecision: (precision: number) => void
    reRender: Function
    getExperssionInfo: () => any;
    [key: string]: any
}

export interface IIndicatorOption {
    label: string
    value: string
    info: IMetricInfo
    tag?: IndicatorOptionEnum.indicator | IndicatorOptionEnum.classify
    children: IIndicatorOption[]
    [key: string]: any
}

export const sourceOptions = [
    { label: useLanguage(['analyer', 'COMET']), value: topMenuEnum.COMET },
    { label: useLanguage(['analyer', 'CAMET']), value: topMenuEnum.CAMET },
    { label: useLanguage(['analyer', 'SHARE']), value: topMenuEnum.SHARE },
]

/**
 * @function
 * @desc 校验表达式是否有效
 */
export const judgeExpressIsValid = ({
    formula,
    testValue = 0
}: {
    formula: string[]
    testValue: number
}) => {
    const expression = formula.map(item => {
        if (typeof item === 'string' && item.startsWith("Metric:")) {
            return testValue;
        } else {
            return item;
        }
    }).join('');

    try {
        const result = evaluate(expression);
        return false;
    } catch (error) {
        return true;   
    }
}

/**
 * @function
 * @desc format指标选择数据
 * @param list 
 * @returns 
 */
export const formatIndicatorOptions = (list: any[]) => {
    const loopList = (item: IIndicatorOption) => {
        const { value } = item;
        const otherChildren = list.filter(item => item.parentId === value).map(item => {
            return {
                label: item['name'],
                value: item['id'],
                info: item,
                type: IndicatorOptionEnum.classify,
                children: []
            };
        });

        otherChildren.forEach(child => {
            const { metricList } = child.info;
            child.children = formatMetricList(metricList || []);

            return child;
        });

        if (Array.isArray(item.children)) {
            item.children = item.children.concat(otherChildren);
        } else {
            item.children = []
        }

        if (item.children.length === 0) {
            // item.disabled = true;
        }

        return item;
    };

    const formatMetricList = (sourceList: any) => {
        return (sourceList || []).map((metricItem: any) => {
            const children = list.filter(item => item.parentId === metricItem.id);

            return {
                label: `[${metricItem['metricCode']}] ${metricItem['metricName']}`,
                value: metricItem['metricCode'],
                info: metricItem,
                tag: IndicatorOptionEnum.indicator,
                children: Array.isArray(children) ? children.map(child => loopList(child)) : []
            }
        });
    };

    let rootList: IIndicatorOption[] = list.filter(item => !item.parentId).map(item => {
        const { metricList } = item;
        const children = formatMetricList(metricList || []);

        return {
            label: item['name'],
            value: item['id'],
            info: item,
            children,
            type: IndicatorOptionEnum.classify,
        };
    });

    rootList = rootList.map(item => loopList(item));
    return rootList;
}

/**
 * @function
 * @desc 去除重复的指标数据
 * @param list 
 * @returns 
 */
export const uniqueResDataList = (list: IRemoteMetricsIndicator[]) => {
    return list.map(item => {
        const { metricList } = item;
        const codeList: string[] = [];
        const newMetricList = metricList.map(metric => {
            if (!codeList.includes(metric.metricCode)) {
                codeList.push(metric.metricCode);
                return metric;
            }

            return null;
        }).filter(i => i);

        //@ts-ignore
        item.metricList = newMetricList;
        return item;
    });
}

/**
 * @function
 * @desc 在数据加载完成之后，需要更新缓存的指标信息
 * @param param0 
 * @returns 
 */
export const initIndicatorListAfterDataLoad = ({
    metricList,
    formulaKeyword,
    errorIndicatorTagName,
    indicatorErrorTxt,
    options
}: {
    metricList: string[]
    formulaKeyword: string
    errorIndicatorTagName: string
    indicatorErrorTxt: string
    options: IRemoteMetricsIndicator[]
}) => {
    const indicatorList = metricList.map((item) => {
        let result: any = null
        options.forEach((option) => {
            if (!result) {
                const target = option.metricList.find((metric) => metric.metricCode === item);
                target && (result = target);
            }
        });

        if (!result) {
            return {
                children: [],
                info: {
                    metricCode: item,
                    statusName: errorIndicatorTagName
                },
                label: indicatorErrorTxt,
                tag: 'error',
                value: item,
            }
        }
        
        return {
            children: [],
            info: result,
            label: `[${result?.metricCode}] ${result?.metricName}` ,
            tag: IndicatorOptionEnum.indicator,
            value: result?.metricCode
        }
    });
    
    return indicatorList;
}

/**
 * @function
 * @desc 在修改状态下，初始化的计算器中选择过的指标数据
 * @param param0 
 * @returns 
 */
export const initMetricCodeListAfterDataLoad = ({
    metricList,
    options
}: { metricList: string[]; options: IRemoteMetricsIndicator[] }) => {
    const result = metricList.map(metricCode  => {
        let metricTarget: IRemoteMetricsIndicator['metricList'][0] | null = null
        const target = options.find(item => item.metricList.find(metric => {
            if (metric.metricCode === metricCode) {
                metricTarget = {...metric};
                return true;
            }

            return false;
        }));

        if (target) {
            const { parentId, id } = target;
            if (!parentId) {
                /** 选择的是一级分类下的指标 */
                return [id, metricCode];
            } else {
                /** 选择额的是二级分类下的指标 */
                return [parentId, id, metricCode];
            }
        } else {
            return null;
        }
    }).filter(i => i);

    return result;
}