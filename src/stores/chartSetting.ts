import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { StorageListEnum } from '@/utils/enums/storage';
import { localStorage } from '@/utils/storage/index';
import { chatViewTypeEnum, getDefaultSetting, getChartLineOption } from '@/views/analyer/components/analyerSetting/config';
import type { IChartSetting } from '@/views/analyer/components/analyerSetting/config';

/**
 * @function
 * @desc 获取设置的数据
 * @returns 
 */
const getRecordSetting = (): IChartSetting => {
    const historySetting = localStorage.get(StorageListEnum.CHARTSETTING) as IChartSetting;
    if (historySetting && historySetting.value) {
        return historySetting.value;
    }

    /**
     * @desc 默认设置
     */
    const defaultSetting: IChartSetting = getDefaultSetting();
    localStorage.set(StorageListEnum.CHARTSETTING, defaultSetting);

    return defaultSetting
};

export const useChartSettingStore = defineStore('chartSetting', () => {
    const chartSetting = ref<IChartSetting>(getRecordSetting());
    function updateAllSetting(setting: IChartSetting) {
        chartSetting.value = setting;
        localStorage.set(StorageListEnum.CHARTSETTING, setting);
    }

    function updateAllSettingByLocalStorage(setting: IChartSetting) {
        localStorage.set(StorageListEnum.CHARTSETTING, setting);
    }

    return { 
        chartSetting,
        updateAllSetting,
        updateAllSettingByLocalStorage
    }
})
