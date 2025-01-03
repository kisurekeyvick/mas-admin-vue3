import { usePicture, useLanguage } from '@/utils/i18/index.ts';

export interface IMenu {
    title: string;  
    key: topMenuEnum;
    icon?: string
    [key: string]: any
}

export interface ISearchChangeParmas {
    action: string
    payload: any
}

export interface ISearchItem {
    id: string
    categoryId: string
    metricCode: string
    metricName: string
    sortOrder: number
    source: topMenuEnum
    highLightMetricName: string
    [key: string]: any
}

export const enum topMenuEnum {
    COMET = 'COMET',
    CAMET = 'CAMET',
    SHARE = 'SHARE',
    CALCULATORINDICATOR = 'CALCULATORINDICATOR'
}

/**
 * @desc 3种主题色系
 */
export const themeConfigList: any = {
    'COMET': {
        theme: topMenuEnum.COMET,
        rgbValue: '245, 173, 85',
        color: 'rgba(245, 173, 85, 1)',
        rgbaColor: 'rgba(245, 173, 85, 0.3)',
        title: useLanguage(['analyer', 'COMET'])
    },
    'CAMET': {
        theme: topMenuEnum.CAMET,
        rgbValue: '89, 95, 237',
        color: 'rgba(89, 95, 237, 1)',
        rgbaColor: 'rgba(89, 95, 237, 0.3)',
        title: useLanguage(['analyer', 'CAMET']),
    },
    'SHARE': {
        theme: topMenuEnum.SHARE,
        rgbValue: '179, 93, 237',
        color: 'rgba(179, 93, 237, 1)',
        rgbaColor: 'rgba(179, 93, 237, 0.3)',
        title: useLanguage(['analyer', 'SHARE']),
    }
};

/** 顶部菜单 */
export const getTopMenuList = ():Array<IMenu> =>([
    { title: useLanguage(['analyer', 'COMET']), key: topMenuEnum.COMET, icon: 'icon-lib' },
    { title: useLanguage(['analyer', 'CAMET']), key: topMenuEnum.CAMET, icon: 'icon-lib' },
    { title: useLanguage(['analyer', 'SHARE']), key: topMenuEnum.SHARE, icon: 'icon-answer-exame' },
]);

export const getTopMenuByTitle = (title: string): IMenu | null => {
    const list = getTopMenuList();
    const target = list.find(item => item.title === title);
    return target || list[0];
}