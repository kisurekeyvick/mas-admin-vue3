import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { Router } from 'vue-router';
import { paramsToQuery } from '@/utils/common';

export interface IViewUrlsLogItem {
    title: string
    searchParams: {
        [key: string]: any
    }
    [key: string]: any
}



const buidUrl = (searchParams: IViewUrlsLogItem['searchParams'], pathName: string ) => {
    const { origin, pathname } = window.location;
    return `${origin}${pathname}${pathName}?${paramsToQuery(searchParams)}`;
}

export const useLogHistoryStore = defineStore('logHistory', () => {
    /** 浏览的历史记录 */
    const viewUrlsLog = ref<IViewUrlsLogItem[]>([])
    function insertViewUrlsLog(payload: IViewUrlsLogItem, config: {
        pathName: string
    }) {
        viewUrlsLog.value.push(payload);
        // const url = buidUrl(payload.searchParams, config.pathName);

        console.log('viewUrlsLog.value', viewUrlsLog.value)
    }

  return { viewUrlsLog, insertViewUrlsLog }
})
