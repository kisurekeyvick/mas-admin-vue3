import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { StorageListEnum } from '@/utils/enums/storage';
import { localStorage } from '@/utils/storage/index';

export enum tourRefKeyEnum {
    YEARSELECT = 'YEARSELECT',
    HISTORYLOG = 'HISTORYLOG',
    CHARTSET = 'CHARTSET',
    CHARTOPERATION = 'CHARTOPERATION',
    CHARTVIEWSWITCH = 'CHARTVIEWSWITCH',
    INDICATORSELECT = 'INDICATORSELECT'
}

export interface ITourRef {
    title: string
    content: string
    el: any
    key: tourRefKeyEnum
    sortOrder: number
    [key: string]: any
}

const tourCount = 6;

const getInitTourVisible = () => {
    const tourVisibleInfo = localStorage.get(StorageListEnum.TOURVISIBLE);
    if (tourVisibleInfo) {
        return tourVisibleInfo.value;
    }
    
    return false;
}

const canShowTourByStorage = () => {
    const tourVisibleInfo = localStorage.get(StorageListEnum.TOURVISIBLE);
    if (tourVisibleInfo) {
        return tourVisibleInfo.value;
    }

    return true;
}

export const useTourStore = defineStore('tour', () => {
    /** 是否开启漫游 */
    const isTourOpen = ref<boolean>(getInitTourVisible());
    const toggleTourView = (bool: boolean) => {
        isTourOpen.value = bool;
        localStorage.set(StorageListEnum.TOURVISIBLE, bool);
    }

    /** 需要展示的漫游节点 */
    const tourRefList = ref<ITourRef[]>([]);

    /** 收集漫游dom节点 */
    const collectTourDomRef = (tourRefItemList: ITourRef[]) => {
        const curKeyList = tourRefList.value.map(item => item.key);
        tourRefItemList.forEach(item => {
            if (!curKeyList.includes(item.key)) {
                tourRefList.value.push(item);
            }
        });

        if (tourRefList.value.length === tourCount) {
            tourRefList.value.sort((x, y) => x.sortOrder - y.sortOrder);

            const canShow = canShowTourByStorage();
            if (canShow) {
                isTourOpen.value = true;
            }
        }
    }
    
    return {
        isTourOpen,
        toggleTourView,
        tourRefList,
        collectTourDomRef,
    }
})