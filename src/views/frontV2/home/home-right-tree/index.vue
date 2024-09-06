<template>
    <div class="home-right">
        <!-- 缩略语anchor -->
        <template 
            v-if="appStore.appTopMenu === topMenuEnum.DICT"
        >
            <div class="dict-anchor">
                <div class="dict-anchor_list">
                    <template
                        v-for="anchorItem in showedAnchorDictList"
                        :key="anchorItem.letter"
                    >
                        <div 
                            class="dict-anchor_item"
                            :id="anchorItem.archorId"
                            :class="{
                                'select': curSelectAnchorLetter === anchorItem.letter
                            }"
                            @click="handleClickDictAnchor(anchorItem)"
                        >
                            {{ anchorItem.letter }}
                        </div>
                    </template>
                </div>
            </div>
        </template>

        <div class="home-right-tree">
            <div class="tree-root">
                <!-- 词条导航 -->
                <template v-if="appStore.appTopMenu === topMenuEnum.WIKI">
                    <template 
                        v-for="treeRoot in treeList"
                        :key="treeRoot.key"
                    >   
                        <div class="tree-root_itemBox">
                            <div 
                                class="tree-root_item"
                                :class="{
                                    'childSelect': treeChildIsSelect(treeRoot)
                                }"
                                @click="toggleExpand(treeRoot)"
                            >
                                <!-- <IconFont class="icon-font" type="icon-simple-book" /> -->
                                <span class="tree-root_item-title">{{ treeRoot.title }}</span>
                                <span 
                                    class="tree-root_item-expandIcon"
                                    :class="{
                                        'expand': treeRoot.show,
                                    }"
                                >
                                    <IconFont class="icon-font" type="icon-right" />
                                </span>
                            </div>

                            <div 
                                class="tree-root_children"
                                :class="{
                                    'show': treeRoot.show,
                                    'hide': !treeRoot.show
                                }"
                                v-if="treeRoot.show"
                            >
                                <template 
                                    v-for="treeChild in treeRoot.children"
                                    :key="treeChild.key"
                                >
                                    <div class="children-itemBox">
                                        <div 
                                            class="tree-root_children-item"
                                            :class="{
                                                'select': treeChild.select
                                            }"
                                            @click="handleSelect(treeRoot, treeChild)"
                                        >
                                            <!-- <IconFont class="icon-font" type="icon-wiki" /> -->
                                            <span class="child-title">{{ treeChild.title }}</span>
                                        </div>

                                        <!-- <div class="children-itemBox_bar" /> -->
                                    </div>
                                </template>
                            </div>
                        </div>
                    </template>
                </template>
                <!-- 缩略语导航 -->
                <template v-else-if="appStore.appTopMenu === topMenuEnum.DICT">
                    <div class="dict-list">
                        <template
                            v-for="anchorItem in anchorDictList"
                            :key="anchorItem.letter"
                        >
                            <div class="DICT_TITLE" :letter="anchorItem.letter">
                                <div 
                                    class="dict-sortTitle "
                                    :id="anchorItem.id"
                                >
                                    {{ anchorItem.letter }}
                                </div>
                                <div class="dict-sortList">
                                    <template
                                        v-for="dict in anchorItem.list"
                                        :key="dict.id"
                                    >
                                        <div 
                                            class="dict-list_item"
                                            :class="{
                                                'select': currentDictItemInfo?.id === dict.id
                                            }"
                                            @click="handleDictSelect(dict)"
                                        >
                                            <div class="dict-title">
                                                <span>{{ dict.en }}</span>
                                                <!-- <span
                                                    class="dict-title_expandIcon"
                                                    :class="{
                                                        'expand': updateDictItemExpand(dict)
                                                    }"
                                                >
                                                    <IconFont class="icon-font" type="icon-right" />
                                                </span> -->
                                            </div>

                                            <!-- <div 
                                                class="dict-info"
                                                v-show="updateDictItemExpand(dict)"
                                            >
                                                <div class="dict-info_item first">
                                                    <span>关联词条:</span>
                                                    <span>{{ dict.termName }}</span>
                                                </div>
                                                <div class="dict-info_item second">
                                                    <span>释义:</span>
                                                    <span>{{ dict.paraphrase }}</span>
                                                </div>
                                            </div> -->
                                        </div>
                                    </template>
                                </div>
                            </div>
                        </template>
                    </div>
                </template>

                <template v-if="treeList.length === 0">
                    <a-skeleton-avatar active />
                    <a-skeleton active />
                    <a-skeleton-avatar active />
                    <a-skeleton active />
                    <a-skeleton-avatar active />
                    <a-skeleton active />
                    <a-skeleton-avatar active />
                    <a-skeleton active />
                </template>
            </div>
        </div>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch,
  onUnmounted
} from 'vue';
import { DownOutlined, LinkOutlined, FrownOutlined, FrownFilled } from '@ant-design/icons-vue';
import { useRouter } from 'vue-router';
import IconFont from '@/components/routerIcon/index';
import apis from '@/api';
import type { TreeProps } from 'ant-design-vue';
import { clone, cloneDeep, debounce } from 'lodash';
import dayjs from 'dayjs';
import { topMenuEnum } from '@/components/frontV2Search/config.ts';
import { useAppStore } from '@/stores/app.ts';
import type { IWikiTreeItem, IDictTreeItem } from '@/stores/app.ts';
import { buildLetterSortedList, buildLetterEnumList, IAnchorDictItem, 
    anchorIDPrefix, dictTitleIDPrefix } from './config';

/** app Store */
const appStore = useAppStore();
/** wiki tree列表 */
const treeList = ref<IWikiTreeItem[]>([])
/** 缩略语列表 */
const dictList = ref<IDictTreeItem[]>([])
/** 按照字母排序 */
const anchorDictList = ref<IAnchorDictItem[]>([])
const showedAnchorDictList = ref<IAnchorDictItem[]>([])
const anchorEnumList = ref<any>({})
const curSelectAnchorLetter = ref<string>('')
/** 选中的字母排序项 */
const selectAnchorLetterValue = ref<string>('');
/** 缩略语详情展开、收缩 */
const currentDictItemInfo = reactive<{
    expand: boolean
    select: boolean
    id: string
}>({ expand: false, select: false, id: ''})

/** 传递的参数 */
const props = defineProps<{
    scrollId: string
}>();

const domObserRef = ref<{
    observer: IntersectionObserver | null
    viewDom: HTMLElement | null
}>({
    observer: null,
    viewDom: null
})


const menuTypeEnum = {
    MAINTITLE: 'MAINTITLE',
    SUBTITLE: 'SUBTITLE'
};

const inViewLetter = ref<string[]>([])

/**
 * @function
 * @desc 加载目录列表
 */
const loadWIKIDirectoryList = (): Promise<Array<{ id: string; color: any }>> => {
    return new Promise((resolve, reject) => {
        apis.getDirectoryList().then((res: any) => {
            if (res.code === 0) {
                const { data } = res;
                const list = data.map((item: any, index: number) => {
                    const { name, id, color } = item;
                    
                    return {
                        name,
                        value: name,
                        title: name,
                        type: menuTypeEnum.MAINTITLE,
                        key: id,
                        id,
                        color,
                        show: index === 0,
                        children: [],
                    };
                });

                treeList.value = list;
                const simpleList = list.map((item: any) => ({
                    id: item.id,
                    color: item.color
                }));
                resolve(simpleList);
            }
        });
    });
}

/**
 * @function
 * @desc 加载
 */
const loadDictDirectoryList = (): Promise<Array<{ id: string; color: any }>> => {
    return new Promise(() => {
        apis.getDictionaryList({
            pageNum: 1,
            pageSize: 9999
        }).then((res: any) => {
            if (res.code === 0) {
                const { rows } = res.data;
                dictList.value = rows;
                const sortedList = buildLetterSortedList(cloneDeep(rows));
                const letterEnum = buildLetterEnumList(cloneDeep(rows));
                // const { sortedList, letterEnum } = result;
                anchorDictList.value = sortedList;
                anchorEnumList.value = letterEnum;
                showedAnchorDictList.value = cloneDeep(sortedList);
            }
        });
    });
}

/**
 * @function
 * @desc 加载副目录
 */
const loadSubDirectoryList = (list: Array<{ id: string; color: any }>) => {
    const promiseList = list.map(item => {
        const { id: directoryId, color } = item;
        return new Promise((resolve, reject) => {
            apis.getTermSubTerm({ 
                directoryId
            }).then((res: any) => {
                if (res.code === 0) {
                    const subList = res.data.map((item: any) => {
                        const { id } = item;

                        return {
                            ...item,
                            title: item.name,
                            value: id,
                            key: id,
                            color,
                            select: false
                        }
                    });

                    resolve({
                        subList,
                        directoryId
                    });
                }     
            });
        });
    });

    Promise.all(promiseList).then((resList: Array<{
        subList: any[]
        directoryId: string
    }>) => {
        const nextList = cloneDeep(treeList.value);
        nextList.forEach(listItem => {
            const { id } = listItem;
            const target = resList.find(resItem => resItem.directoryId === id);
            listItem.children = target!.subList;
        });

        treeList.value = cloneDeep(nextList);
        /** 存储至全局 */
        appStore.appUpdateWikiTreeList(nextList);
        console.log('treeList.value',treeList.value)

        if (appStore.appCurrentWikiId) {
            /** 
             * @desc 针对于其他页面点过来时候，会重新加载一次词典的tree，
             * 此时如果有需要展示的wikiId，那么就要执行tree的选中功能 
             * */
            updateSelectWikiNode(appStore.appCurrentWikiId);
        }
    });
}

/**
 * @function
 * @desc 是否展示子项
 */
const toggleExpand = (root: IWikiTreeItem) => {
    const nextShow = !root.show;
    treeList.value.forEach(item => {
        if (item.key === root.key) {
            root.show = nextShow;
        } else {
            item.show = false;
        }
    });
}

/**
 * @function
 * @desc 是否有子集选中了
 */
const treeChildIsSelect = (parent: IWikiTreeItem) => {
    const keyList: string[] = parent.children.map(child => child.key);
    return keyList.includes(appStore.appCurrentWikiId);
}

/**
 * @function
 * @desc 是否选中子项
 */
const handleSelect = (parent: IWikiTreeItem, child: IWikiTreeItem) => {
    parent.children.forEach(item => {
        if (item.key === child.key) {
            item.select = true;
            
            appStore.appUpdateRightTreeSelectNode({
                source: cloneDeep(child),
                keywords: child.name
            });

            appStore.appUpdateWikiInfo({
                directoryInfo: child,
                wikiId: child.key
            });
        } else {
            item.select = false;
        }
    });
}

/**
 * @function
 * @desc 【功能1】选中dict item项
 *       【功能2】toggle选中的dict item项的具体信息
 * @param dictItem 
 */
const handleDictSelect = async (dictItem: IDictTreeItem) => {
    const { id } = dictItem;
    const { dict } = appStore.appWikiDictInfo
    if (dict?.id !== id) {
        /** 选择的是不同的dict */
        appStore.appUpdateWikiDictInfo({ dict: dictItem });
        appStore.appUpdateRightTreeSelectNode({
            source: cloneDeep(dictItem),
            keywords: dictItem.en
        });
    } else {
        /** 选择的是相同的dict */
        const { expand } = currentDictItemInfo;
        const nextExpandValue = expand ? false : true;
        Object.assign(currentDictItemInfo, {
            expand: nextExpandValue
        });
    }
}

/**
 * @function
 * @desc 更新选中wikiId
 */
const updateSelectWikiNode = (wikiId: string) => {
    const nextTreeList = cloneDeep(appStore.appWikiTreeList);
    const loopTreeNode = (parent: IWikiTreeItem, children: IWikiTreeItem[]) => {
        let parentShow = false;
        children.forEach(child => {
            const bool = child.id === wikiId;
            child.select = bool;

            if (bool) {
                parentShow = true;
            }
        });

        if (parentShow) {
            parent.select = true;
            parent.show = true
        } else {
            parent.select = false;
            parent.show = false
        }
    }

    nextTreeList.forEach(item => loopTreeNode(item, item.children));
    treeList.value = nextTreeList;
}

/**
 * @function
 * @desc 更新dict字母快速点击项
 */
// const updateDictAnchorItemSelect = (anchorItem: IAnchorDictItem) => {
//     const { dict } = appStore.appWikiDictInfo;
//     if (!dict) {
//         return false;
//     }

//     const letter = dict.en[0];
//     return anchorItem.letter === letter;
// }

/**
 * @function
 * @desc 展开、收缩dict项的详情信息
 */
const updateDictItemExpand = (dictItem: IDictTreeItem) => {
    if (currentDictItemInfo.id === dictItem.id) {
        return currentDictItemInfo.expand;
    }

    return false;
}

/**
 * @function
 * @desc 点击dict的anchor，展示到对应的视野中
 */
const handleClickDictAnchor = (anchorItem: IAnchorDictItem) => {
    const { id } = anchorItem;
    const dictTitleDom = document.querySelector(`#${id}`);
    dictTitleDom && dictTitleDom.scrollIntoView();
    /** 更新选中的anchor的letter */
    curSelectAnchorLetter.value = anchorItem.letter;
}

/**
 * @function
 * @desc 观察dict_title元素滚动
 */
const observeDictTitleDomScroll = () => {
    domObserRef.value.observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const letter = (entry.target as HTMLElement).getAttribute('letter');
            if (entry.isIntersecting && !domObserRef.value.viewDom) {
                inViewLetter.value.push(letter)

                // let anchorDomID = `#${anchorIDPrefix}${letter}`;
                // if (['#', 'A', 'B', 'C', 'D'].includes(letter)) {
                //     /**
                //      * @desc 处于首字母包含'#', 'A', 'B', 'C', 'D'，就直接回到最顶部
                //      */
                //     anchorDomID = `#${anchorIDPrefix}Top`;
                // }

                // const anchorDom = document.querySelector(anchorDomID) as HTMLElement;
                // domObserRef.value.viewDom = anchorDom!;
                // anchorDom && anchorDom.scrollIntoView();
                // setTimeout(() => {
                //     domObserRef.value.viewDom = null;
                // }, 200);
            } else {
                const index = inViewLetter.value.findIndex(i => i === letter)
                const nextList = [...inViewLetter.value];
                if (index > -1) {
                    nextList.splice(index, 1)
                    inViewLetter.value = [...nextList]
                }
            }
        });

        // const sortInViewLetter = [...inViewLetter.value].sort();
        // const [firstLetter] = sortInViewLetter;
        // if (firstLetter) {
        //     const sliceIndex = anchorDictList.value.findIndex(item => item.letter === firstLetter);
        //     if (sliceIndex > -1) {
        //         showedAnchorDictList.value = anchorDictList.value.slice(sliceIndex);
        //     }
        // }
    });

    const dictTitleDomList = Array.from(document.querySelectorAll('.DICT_TITLE'));
    dictTitleDomList.forEach(dom => {
        dom && domObserRef.value.observer.observe(dom);
    });
}

/**
 * @function
 * @desc 取消观察dict_title元素滚动
 */
const unObserveDictTitleDomScroll = () => {
    if (domObserRef.value.observer) {
        const dictTitleDomList = Array.from(document.querySelectorAll('.DICT_TITLE'));
        dictTitleDomList.forEach(dom => {
            dom && domObserRef.value.observer.unobserve(dom);
        });
    }
}

watch(() => appStore.appCurrentWikiId, (appCurrentWikiId) => {
    if (appCurrentWikiId) {
        updateSelectWikiNode(appCurrentWikiId);
    }
})

watch(() => appStore.appWikiDictInfo, (appWikiDictInfo) => {
    if (appWikiDictInfo.dict) {
        Object.assign(currentDictItemInfo, {
            select: true,
            expand: true,
            id: appWikiDictInfo.dict.id
        });

        /** 更新选中的dict快捷字母 */
        const dictId = appWikiDictInfo.dict.id;
        const letter = anchorEnumList.value[dictId];
        curSelectAnchorLetter.value = letter;
        /** 选中之后，滚动右侧导航位置 */
        const domId = showedAnchorDictList.value.find(i => i.letter === letter).id
        if (domId) {
            const dictTitleDom = document.querySelector(`#${domId}`);
            dictTitleDom && dictTitleDom.scrollIntoView();
        }
    }
})

watch(() => appStore.appTopMenu, (appTopMenu) => {
    if (appTopMenu === topMenuEnum.DICT) {
        /**
         * @desc 处于缩略语状态下，需要观测dict_title元素滚动
         */
        setTimeout(() => { 
            observeDictTitleDomScroll();
        }, 1000);
    } else {
        /**
         * @desc 处于词条状态下，解除观测
         */
        unObserveDictTitleDomScroll();
    }
})

onMounted(() => {
    loadWIKIDirectoryList().then(res => {
        loadSubDirectoryList(res);
    });

    loadDictDirectoryList();
})

onUnmounted(() => {
    unObserveDictTitleDomScroll();
})
</script>
<script lang="ts">
export default { name: 'FrontV2HomeRightTree' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
