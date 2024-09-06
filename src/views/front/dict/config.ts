export interface IPageInfo {
    pageNum: number; 
    pageSize: number;
    total: number
}

export interface ISearchResultConfig {
    /** 是否加载过数据 */
    hasLoadedData: boolean,
    /** 是否加载了所有数据 */
    hasLoadAllData: boolean,
    /** 是否展示返回顶部 */
    showGoTop: boolean,
}

export interface ISearchListItem {
    createBy: string
    createTime: string
    desc: string | null
    en: string
    id: string
    paraphrase: string
    remark: string | null
    termId: string
    termName: string
    updateBy: string
    updateTime: string
    [key: string]: any
}
