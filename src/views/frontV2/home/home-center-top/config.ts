import type { IWikiItem, IWikiDetail, IWikiProperty, IRelation } from '@/views/frontV2/home/config.ts';
import type { IWikiTreeItem } from '@/stores/app.ts';

export interface IWiki {
    catalog: IWikiTreeItem
    detail: IWikiDetail
    relationList: IRelation[]
}