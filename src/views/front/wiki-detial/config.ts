export interface IWikiProperty {
    order: number | string
    propertyValue: string
    color: string
    createTime: string
    id: string
    identityName: string
    readableName: string
    termId: string
    hash: string
    icon: string
    [key: string]: any
}

export interface IWikiDetail {
    id: string,
    /** 词条的名称 */
    name: string,
    properties: IWikiProperty[],
    /** 喜欢数量 */
    likesCnt: number,
    /** 观看数量 */
    viewCnt: number
    /** 是否收藏了 */
    isStar: boolean,
    /** 是否点赞了 */
    isLike: boolean,
    /** 创建时间 */
    createTime: string,
    color: string
    [key: string]: any
}

export interface IIconList {
    feedBack: string
    starWiki: 'icon-star' | 'icon-star-full'
    likeWiki: 'icon-like' | 'icon-like-full'
    downloadWiki: string
}

export interface IAnchor  {
    title: string
    key: string
}

export interface IRelation {
    createTime: string
    id: string
    name: string
    [key: string]: any
}
