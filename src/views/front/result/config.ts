export interface ISearchResultConfig {
    /** 是否加载过数据 */
    hasLoadedData: boolean,
    /** 是否加载了所有数据 */
    hasLoadAllData: boolean,
    /** 是否展示返回顶部 */
    showGoTop: boolean,
}

export interface IPageInfo {
    from: number; 
    size: number;
    total: number
}

export interface ISearchInfo {
    loading: boolean
    keywords: string
}

export interface ITermProperty {
    desc: string
    identityName: string
    order: number
    propertyValue: string
    readableName: string
}

export interface ISearchListItem {
    highlight: string
    id: string
    termName: string
    termProperties: Array<ITermProperty>
    termTitle: string
    [key: string]: any
}