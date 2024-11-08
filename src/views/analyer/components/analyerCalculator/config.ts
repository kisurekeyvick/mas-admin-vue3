import type { IMetricInfo } from '@/stores/app.ts';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import { useLanguage } from '@/utils/i18/index.ts';
import { evaluate } from 'mathjs';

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
    tag: 'classify'
    [key: string]: any
}

export interface IClassifyItem {
    label: string
    value: string
    info: any;
    children: Array<ISecondClassifyItem>
    tag: 'classify'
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