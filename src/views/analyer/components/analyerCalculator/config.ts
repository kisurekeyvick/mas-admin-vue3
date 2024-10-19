import type { IMetricInfo } from '@/stores/app.ts';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import { useLanguage } from '@/utils/i18/index.ts';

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

export interface ICalculatorRefValue {
    onInsert: (params: IOnInsertParams) => void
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