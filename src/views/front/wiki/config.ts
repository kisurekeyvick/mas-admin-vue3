export interface IDictMenuItem {
    color: string
    id: string
    key: string
    name: string
    type: string
    value: string
    [key: string]: any
}

export interface IIconList {
    feedBack: string
    starWiki: 'icon-star' | 'icon-star-full'
    likeWiki: 'icon-like' | 'icon-like-full'
    downloadWiki: string
}
