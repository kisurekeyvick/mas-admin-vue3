import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { cloneDeep } from 'lodash'
import type { TreeNode } from '@/views/analyer/components/analyerTree/config';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import { chatViewTypeEnum } from '@/views/analyer/components/analyerSetting/config.ts';
import { StorageListEnum } from '@/utils/enums/storage';
import { localStorage } from '@/utils/storage/index';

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

/**
 * @desc 3种主题色系
 */
export const themeConfigList: any = {
    'COMET': {
        theme: topMenuEnum.COMET,
        rgbValue: '245, 173, 85,',
        color: 'rgba(245, 173, 85, 1)',
        rgbaColor: 'rgba(245, 173, 85, 0.3)'
    },
    'CAMET': {
        theme: topMenuEnum.CAMET,
        rgbValue: '89, 95, 237,',
        color: 'rgba(89, 95, 237, 1)',
        rgbaColor: 'rgba(89, 95, 237, 0.3)',
    },
    'SHARE': {
        theme: topMenuEnum.SHARE,
        rgbValue: '136, 84, 171,',
        color: 'rgba(136, 84, 171, 1)',
        rgbaColor: 'rgba(136, 84, 171, 0.3)',
    }
};

export const useAppStore = defineStore('app', () => {
    // return { count, doubleCount, increment }
    const wikiToken = ref('')
    function updateWikiToken(token: string) {
        wikiToken.value = token;
    }

    /** 图表的title名称 */
    const appChartTitle = ref<string>('运营里程(公里)指标对比图【mock Data】');
    function updateChartTitle(title: string) {
        appChartTitle.value = title;
    }

    /** 图表的展示类型 */
    const appChatViewType = ref<string>(chatViewTypeEnum.TABLE);
    function updateChatViewType(viewType: string) {
        appChatViewType.value = viewType;
    }

    /** 是否为管理员账号 */
    const isAppAdmin = ref<boolean>(true);
    function updateIsAppAdmin(bool: boolean) {
        isAppAdmin.value = bool;
    }

    /** 主题配置信息 */
    const themeInfo = ref<IThemeInfo>(themeConfigList[topMenuEnum.SHARE])
    function updateThemeInfo(theme: topMenuEnum) {
        const colorList = themeConfigList[theme];
        themeInfo.value = colorList;
    }

    /** 当前选中的tree节点信息 */
    const selectedTreeNodeInfo = ref<{
        treeNode: TreeNode | null
        keywords: string
    }>({
        treeNode: null,
        keywords: ''
    });
    function updateSelectedTreeNodeInfo({
        treeNode, keywords
    }: { treeNode: TreeNode, keywords: string }) {
        selectedTreeNodeInfo.value = {
            treeNode, keywords
        };
    }







    // /** 当前的wikiId */
    // const appCurrentWikiId = ref<string>('')
    // function appUpdateCurrentWikiId(wikiId: string) {
    //     appCurrentWikiId.value = wikiId;
    // }

    // /** wiki信息 */
    // const appWikiInfo = ref<IWikiInfo>({
    //     directoryInfo: null,
    //     wikiId: ''
    // })
    // function appUpdateWikiInfo(info: IWikiInfo) {
    //     appWikiInfo.value = cloneDeep(info);
    //     appUpdateCurrentWikiId(info.wikiId);
    // }

    // const appTopMenu = ref<string>(topMenuEnum.WIKI)
    // function appUpdateTopMenu(topMenu: string) {
    //     appTopMenu.value = topMenu;
    // }

    // /** wiki tree */
    // const appWikiTreeList = ref<Array<IWikiTreeItem>>(localStorage.get(StorageListEnum.WIKIRIGHTTREELIST)?.value|| [])
    // function appUpdateWikiTreeList(list: IWikiTreeItem[]) {
    //     localStorage.set(StorageListEnum.WIKIRIGHTTREELIST, list);
    //     appWikiTreeList.value = cloneDeep(list);
    // }

    // /** wiki是否处于加载中 */
    // const appWikiLoading = ref<boolean>(false);
    // function appUpdateWikiLoading(bool: boolean) {
    //     appWikiLoading.value = bool;
    // }

    // /** 搜索模式：精准检索/模糊检索 */
    // const appSearchTypeMenu = ref<'accurate' | 'fuzzy'>('accurate')
    // function appUpdateSearchTypeMenu(searchType: 'accurate' | 'fuzzy') {
    //     appSearchTypeMenu.value = searchType
    // }

    // /** app wiki锚点 */
    // const appWikiAnchorMenu = ref<string>('')
    // function appUpdateWikiAnchorMenu(anchorMenu: string) {
    //     appWikiAnchorMenu.value = anchorMenu
    // }

    // const appWikiDictInfo = ref<IAppDictInfo>({
    //     dict: null
    // })
    // function appUpdateWikiDictInfo(dictInfo: IAppDictInfo) {
    //     appWikiDictInfo.value = dictInfo;
    // }

    /** 记录点击的right tree节点 */
    const appRightTreeSelectNode = ref<IRightTreeNode>({
        source: null, keywords: ''
    })
    /** 更新点击的right tree节点 */
    function appUpdateRightTreeSelectNode(rightTreeNode: IRightTreeNode) {
        appRightTreeSelectNode.value = rightTreeNode;
    }

    /**
     * @desc 点击"退出登录"时候，调用的
     */
    function appLogOut(){
        /** token */
        wikiToken.value = '';
        // /** wiki 词条/缩略语 */
        // appTopMenu.value = topMenuEnum.WIKI;
        // /** wiki信息 */
        // appWikiInfo.value = {
        //     directoryInfo: null,
        //     wikiId: ''
        // };
        // /** wiki tree */
        // appWikiTreeList.value = [];
        // /** wiki是否处于加载中 */
        // appWikiLoading.value = false;
        // /** 搜索模式：精准检索/模糊检索 */
        // appSearchTypeMenu.value = 'accurate';
        // /** app wiki锚点 */
        // appWikiAnchorMenu.value = '';
        // /** app 记录点击的right tree节点 */
        // appRightTreeSelectNode.value = {
        //     source: null, keywords: ''
        // }
    }

    /**
     * @desc 从其他页面跳转到首页，预加载一些选中的配置
     */
    const appNavitageQueryInfo = ref<IAppNavitageQueryInfo | null>(null)
    function appUpdateNavitageQueryInfo(queryInfo: IAppNavitageQueryInfo | null) {
        appNavitageQueryInfo.value = queryInfo;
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

        // appWikiInfo,
        // appUpdateWikiInfo,
        // appWikiTreeList,
        // appUpdateWikiTreeList,
        // appWikiLoading,
        // appUpdateWikiLoading,
        // appSearchTypeMenu,
        // appUpdateSearchTypeMenu,
        // appCurrentWikiId,
        // appUpdateCurrentWikiId,
        // appWikiAnchorMenu,
        // appUpdateWikiAnchorMenu,
        // appTopMenu,
        // appUpdateTopMenu,
        // appWikiDictInfo,
        // appUpdateWikiDictInfo,
        appLogOut,
        appRightTreeSelectNode,
        appUpdateRightTreeSelectNode,
        appNavitageQueryInfo,
        appUpdateNavitageQueryInfo
    }
})
