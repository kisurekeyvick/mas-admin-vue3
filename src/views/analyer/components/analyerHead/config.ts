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
    SHARE = 'SHARE'
}

/**
 * @desc 3种主题色系
 */
export const themeConfigList: any = {
    'COMET': {
        theme: topMenuEnum.COMET,
        rgbValue: '245, 173, 85',
        color: 'rgba(245, 173, 85, 1)',
        rgbaColor: 'rgba(245, 173, 85, 0.3)'
    },
    'CAMET': {
        theme: topMenuEnum.CAMET,
        rgbValue: '89, 95, 237',
        color: 'rgba(89, 95, 237, 1)',
        rgbaColor: 'rgba(89, 95, 237, 0.3)',
    },
    'SHARE': {
        theme: topMenuEnum.SHARE,
        rgbValue: '179, 93, 237',
        color: 'rgba(179, 93, 237, 1)',
        rgbaColor: 'rgba(179, 93, 237, 0.3)',
    }
};

