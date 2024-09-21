export interface IMenu {
    title: string;  
    key: topMenuEnum;
    icon?: string
    [key: string]: any
}

export interface ISearchChangeParmas {
    action: string
    payload: any
}

export interface ISearchItem {
    id: string
    brief: any
    termName: string
    [key: string]: any
}

export const enum topMenuEnum {
    COMET = 'COMET',
    CAMET = 'CAMET',
    SHARE = 'SHARE'
}
