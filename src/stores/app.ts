import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { TreeNode, ICategoryItem,
    IOriginMetricItem
} from '@/views/analyer/components/analyerTree/config';
import { topMenuEnum, themeConfigList } from '@/views/analyer/components/analyerHead/config';
import { chatViewTypeEnum } from '@/views/analyer/components/analyerSetting/config.ts';
import type { IMetricsData } from '@/views/analyer/components/analyerChart/config';
import { StorageListEnum } from '@/utils/enums/storage';
import { localStorage } from '@/utils/storage/index';
import { cloneDeep } from 'lodash-es';
import { getUrlQuerys } from '@/utils/common/index';

export interface IWikiInfo {
    directoryInfo: IWikiTreeItem | null
    wikiId: string
    [key: string]: any
}

export interface IWikiTreeItem {
    color: string
    id: string
    key: string
    name: string
    type: string
    value: string
    children: IWikiTreeItem[]
    show?: boolean
    select?: boolean
    [key: string]: any
}

export interface IDictTreeItem {
    id: string
    paraphrase: string
    en: string,
    termId: string
    termName: string
    desc: string
}

export interface IAppDictInfo {
    dict: IDictTreeItem | null
    [key: string]: any
}

export interface IRightTreeNode {
    source: IWikiTreeItem | IDictTreeItem | null
    keywords: string
    [key: string]: any
}

export interface IAppNavitageQueryInfo {
    topMenu?: string
    query?: string
    [key: string]: any
}

export interface IThemeInfo {
    theme: topMenuEnum
    rgbValue: string
    color: string; 
    rgbaColor: string
    [key: string]: any
}

export interface IMetricInfo {
    categoryId: string
    categoryName: string
    defaultDecimalPlaces: any
    id: string
    isDerived: boolean
    isFinancial: boolean
    isLine: boolean
    metricCode: string
    metricName: string
    relatedTermId: string
    relatedTermName: string
    sortOrder: number
    source: 'CAMET' | 'COMET' | 'SHARE'
    unit: string
    appChartTitle: string
    [key: string]: any
}

export interface ISelectedTreeNodeInfo {
    firstCategoryNode: TreeNode | null
    secondCategoryNode: TreeNode | null
    indicator: ICategoryItem | null
    action?: 'TREESELECT' | 'HEADSEARCH' | 'URLSEARCH' | ''
}

const getIsAppAdmin = (): boolean => {
    const userInfo = localStorage.get(StorageListEnum.USERINFO);
    if (userInfo && userInfo.value) {
        return userInfo.value?.isAdmin;
    }

    return false;
}

const getThemeByUrl = () => {
    const { theme } = getUrlQuerys(window.location.href) as any;
    if (theme) {
        return themeConfigList[theme];
    }
    return themeConfigList[topMenuEnum.COMET];
}

export const useAppStore = defineStore('app', () => {
    // return { count, doubleCount, increment }
    const wikiToken = ref('')
    function updateWikiToken(token: string) {
        wikiToken.value = token;
    }

    /** 图表的title名称 */
    const appChartTitle = ref<string>('');
    function updateChartTitle(title: string) {
        appChartTitle.value = title;
    }

    /** 图表的展示类型 */
    const appChatViewType = ref<string>(chatViewTypeEnum.CHART);
    function updateChatViewType(viewType: string) {
        appChatViewType.value = viewType;
    }

    /** 是否为管理员账号 */
    const isAppAdmin = ref<boolean>(getIsAppAdmin());
    function updateIsAppAdmin(bool: boolean) {
        isAppAdmin.value = bool;
    }

    /** 主题配置信息 */
    const themeInfo = ref<IThemeInfo>(getThemeByUrl())
    function updateThemeInfo(theme: topMenuEnum) {
        const colorList = themeConfigList[theme] || topMenuEnum.COMET;
        themeInfo.value = colorList;
    }

    /** 当前选中的tree节点信息 */
    const selectedTreeNodeInfo = ref<ISelectedTreeNodeInfo>({
        firstCategoryNode: null,
        secondCategoryNode: null,
        indicator: null,
        action: ''
    });
    function updateSelectedTreeNodeInfo({
        firstCategoryNode, secondCategoryNode, indicator,
        action = ''
    }: ISelectedTreeNodeInfo) {
        selectedTreeNodeInfo.value = {
            firstCategoryNode, secondCategoryNode, indicator, action
        };

        if (indicator) {
            updateChartTitle(indicator.metricName)
        }
    }

    /** 图表数据 */
    const appChartData = ref<IMetricsData[]>([])
    function updateAppChartData(chartData: IMetricsData[]) {
        appChartData.value = cloneDeep(chartData);
    }

    /** 记录点击的right tree节点 */
    const appRightTreeSelectNode = ref<IRightTreeNode>({
        source: null, keywords: ''
    })
    /** 更新点击的right tree节点 */
    function appUpdateRightTreeSelectNode(rightTreeNode: IRightTreeNode) {
        appRightTreeSelectNode.value = rightTreeNode;
    }

    /** Metric信息 */
    const appMetricInfo = ref<IMetricInfo | null>(null)
    function updateAppMetricInfo(metricInfo: IMetricInfo | null) {
        if (!metricInfo) {
            appMetricInfo.value = metricInfo;
            return;
        }

        const { metricName, unit } = metricInfo || {};
        appMetricInfo.value = {
            ...metricInfo,
            appChartTitle: `${metricName}(${unit})`
        };
    }

    /** 指标对应有年代的数据集合(集合是years) */
    const metricsHadDataYearsList = ref<number[]>([])
    function updateMetricsHadDataYearsList(list: number[]) {
        metricsHadDataYearsList.value = list;
    }

    /** 缓存指标树 */
    const appOriginMetricsList = ref<IOriginMetricItem[]>([])
    function updateAppOriginMetricsList(list: IOriginMetricItem[]) {
        appOriginMetricsList.value = list;
    }

    /**
     * @desc 点击"退出登录"时候，调用的
     */
    function appLogOut(){
        wikiToken.value = '';
        appChartTitle.value = '';
        appChatViewType.value = chatViewTypeEnum.CHART;
        themeInfo.value = themeConfigList[topMenuEnum.COMET];
        selectedTreeNodeInfo.value = {
            firstCategoryNode: null,
            secondCategoryNode: null,
            indicator: null,
            action: ''
        };
        appChartData.value = [];
        /** 清除缓存 */
        localStorage.remove(StorageListEnum.TOKEN);
        localStorage.remove(StorageListEnum.USERINFO);
        localStorage.remove(StorageListEnum.LOGININFO);
        localStorage.remove(StorageListEnum.WIKIRIGHTTREELIST);
        localStorage.remove(StorageListEnum.CALCULATORCONFIG);
        localStorage.remove(StorageListEnum.CHARTSETTING);
    }

    /**
     * @desc 从其他页面跳转到首页，预加载一些选中的配置
     */
    const appNavitageQueryInfo = ref<IAppNavitageQueryInfo | null>(null)
    function appUpdateNavitageQueryInfo(queryInfo: IAppNavitageQueryInfo | null) {
        appNavitageQueryInfo.value = queryInfo;
    }

    const chartLoadingByIndicatorTree = ref<{ loading: boolean }>({
        loading: false
    });
    function updateChartLoadingByIndicatorTree(nextState: { loading: boolean }) {
        chartLoadingByIndicatorTree.value = nextState
    }

    return {
        wikiToken,
        updateWikiToken,
        appChartTitle,
        updateChartTitle,
        appChatViewType,
        updateChatViewType,
        isAppAdmin,
        updateIsAppAdmin,
        themeInfo,
        updateThemeInfo,
        selectedTreeNodeInfo,
        updateSelectedTreeNodeInfo,
        appChartData,
        updateAppChartData,
        appMetricInfo,
        updateAppMetricInfo,
        metricsHadDataYearsList,
        updateMetricsHadDataYearsList,
        appOriginMetricsList,
        updateAppOriginMetricsList,

        appLogOut,
        appRightTreeSelectNode,
        appUpdateRightTreeSelectNode,
        appNavitageQueryInfo,
        appUpdateNavitageQueryInfo,
        chartLoadingByIndicatorTree,
        updateChartLoadingByIndicatorTree
    }
})
