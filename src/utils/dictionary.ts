export enum localDictEnum {
    PROCESSFLAG = 'PROCESSFLAG'
}

export const localDict = new Map<localDictEnum, Array<{
    name: string
    value: number | string
    select?: boolean
    tag?: string
    [key: string]: any
}>>([
    [localDictEnum.PROCESSFLAG, [
        { value: 0, name: '待处理', tag: 'info', },
        { value: 1, name: '通过', tag: 'success', },
        { value: 2, name: '不通过', tag: 'error', },
    ]],
]);