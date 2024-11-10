import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { IMetricInfo } from '@/stores/app.ts';
import type { ISearchItem } from '@/views/analyer/components/analyerHead/config';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import { paramsToQuery } from '@/utils/common';
import type { IYearList } from '@/views/analyer/config';
import dayjs from 'dayjs';
import { cloneDeep } from 'lodash-es';

export interface IViewUrlsLogItem {
    title: string
    metricId?: string
    theme: topMenuEnum
    createTime: string
    searchParams: {
        [key: string]: any
    }
    metricInfo?: IMetricInfo
    url: string
    yearList: IYearList
    searchCategory?: ISearchItem | null
    [key: string]: any
}

// const buidUrl = (searchParams: IViewUrlsLogItem['searchParams'], pathName: string ) => {
//     const { origin, pathname } = window.location;
//     return `${origin}${pathname}${pathName}?${paramsToQuery(searchParams)}`;
// }

export const useLogHistoryStore = defineStore('logHistory', () => {
    /** 浏览的历史记录 */
    const maxViewUrlsLength = ref<number>(50);
    const viewUrlsLogList = ref<IViewUrlsLogItem[]>([]);
    function insertViewUrlsLog(payload: IViewUrlsLogItem) {
        viewUrlsLogList.value.unshift({
            ...payload,
            createTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
        });

        if (viewUrlsLogList.value.length > maxViewUrlsLength.value) {
            viewUrlsLogList.value.pop();
        }
        // const url = buidUrl(payload.searchParams, config.pathName);

        console.log('viewUrlsLog.value', viewUrlsLogList.value)
    }

    /** 发起url的改变 */
    const activeViewUrlInfo = ref<IViewUrlsLogItem | null>(null);
    function launchUrlChange(record: IViewUrlsLogItem) {
        window.location.href = record.url;
        activeViewUrlInfo.value = cloneDeep(record);
    }
    function clearActiveViewUrlInfo() {
        activeViewUrlInfo.value = null;
    }

    return { 
        maxViewUrlsLength,
        viewUrlsLogList, 
        insertViewUrlsLog,
        activeViewUrlInfo,
        launchUrlChange,
        clearActiveViewUrlInfo
    }
})
