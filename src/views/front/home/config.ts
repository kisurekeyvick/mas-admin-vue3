export interface IWikiItem {
    color: string
    id: string
    name: string
    directory: {
        color: string
        icon: string
        id: string
        name: string
    }
    [key: string]: any
}
