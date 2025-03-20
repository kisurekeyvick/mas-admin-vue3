import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { StorageListEnum } from '@/utils/enums/storage';
import { localStorage } from '@/utils/storage/index';
import { chatViewTypeEnum, getDefaultSetting, getChartLineOption } from '@/views/analyer/components/analyerSetting/config';
import type { IChartSetting } from '@/views/analyer/components/analyerSetting/config';

/**
 * @function
 * @desc 判断角色是否为 mas_internal
 * @returns 
 */
export const isMasInternalInRoles = () => {
    const useInfo = localStorage.get(StorageListEnum.USERINFO);
    if (useInfo?.value) {
        const { roles } = useInfo.value;
        if (Array.isArray(roles) && roles.includes('mas_internal')) {
            return true;
        } else {
            return false;
        }
    } else {
        return false;
    }
}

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

    /** 更新全局设置 */
    function updateAllSettingByLocalStorage(setting: IChartSetting) {
        localStorage.set(StorageListEnum.CHARTSETTING, setting);
    }

    /** 初始化所有设置 */
    function initAllSetting() {
        localStorage.set(StorageListEnum.CHARTSETTING, getDefaultSetting());
    }

    /** 每一次mas加载数据，是否需要更新图表设置 */
    function initSettingByMasDataLoaded(metricId: string, initData: any = {}) {
        const cacheSetting = localStorage.get(StorageListEnum.CHARTSETTING);
        if (cacheSetting?.value) {
            if (metricId !== cacheSetting?.value?.metricId) {
                chartSetting.value = {
                    ...getDefaultSetting(),
                    metricId,
                    ...initData
                };
                localStorage.set(StorageListEnum.CHARTSETTING, {
                    ...chartSetting.value
                });
            }
        } else {
            chartSetting.value = {
                ...getDefaultSetting(),
                metricId,
                ...initData
            };
            localStorage.set(StorageListEnum.CHARTSETTING, {
                ...chartSetting.value
            });
        }

        console.log('【初始化 chartSetting.value 数据】', chartSetting.value)
    }

    /** 控制设置完成，推动页面更新 */
    function closeUpdateChartView() {
        const historySetting = getRecordSetting();
        const nextValue = {
            ...historySetting,
            shouldUpdateChartView: false
        };
        localStorage.set(StorageListEnum.CHARTSETTING, {
            ...chartSetting.value
        });
        chartSetting.value = nextValue;
    }

    return { 
        chartSetting,
        updateAllSetting,
        updateAllSettingByLocalStorage,
        initAllSetting,
        initSettingByMasDataLoaded,
        closeUpdateChartView
    }
})
