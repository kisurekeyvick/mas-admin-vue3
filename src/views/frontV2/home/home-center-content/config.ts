import type { IWikiItem, IWikiDetail, IWikiProperty, IRelation } from '@/views/frontV2/home/config.ts';

export interface IWiki {
    catalog: IWikiItem
    detail: IWikiDetail
    relationList: IRelation[]
}