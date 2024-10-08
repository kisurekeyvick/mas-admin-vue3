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