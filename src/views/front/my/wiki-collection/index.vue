<template>
    <div 
        class="wikiCollection"
        :id="backTopTargetDomID"
    >
        <div class="wikiCollection-top">
            <FrontV2Search 
                searchType="pageSearchNavigate"
            />

            <div class="wikiCollection-subMenu">
                <div class="wikiCollection-subMenu_list">
                    <IconFont type="icon-star-full" />
                    <span class="menu-item select">我的收藏</span>
                </div>
            </div>
        </div>

        <template v-if="searchInfo.loading">
            <div class="wikiCollection-skeleton">
                <a-skeleton active />
                <a-skeleton active />
                <a-skeleton active />
                <a-skeleton active />
                <a-skeleton active />
            </div>
        </template>
        <template v-else>
            <div class="wikiCollection-result">
                <div class="wikiCollection-info">
                    共<span>{{ pageInfo.total }}</span>个结果
                </div>
                <div class="wikiCollection-list">
                    <template 
                        v-for="listItem in searchList" 
                        :key="listItem.termId"
                    >
                        <div 
                            class="list-item"
                            @click="() => navigateWikiDetail(listItem)"
                        >
                            <div class="item-common">
                                <span>所属目录：</span>
                                <span class="weight">{{ listItem.directoryName }}</span>
                            </div>
                            <div class="item-common">
                                <span>词条：</span>
                                <span class="weight">{{ listItem.termName }}</span>
                            </div>
                            <div class="item-common">
                                <span>创建时间：</span>
                                <span class="weight">{{ listItem.createTimeFormat }}</span>
                            </div>
                        </div>
                    </template>
                </div>

                <div class="wikiCollection-pagination">
                    <a-pagination 
                        size="small" 
                        :total="pageInfo.total"
                        :showSizeChanger="false"
                        @change="handlePageChange"
                    />
                </div>
            </div>
            
        </template>

        <a-back-top :target="backTopTargetDom" />
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted
} from 'vue';
import { useRouter } from 'vue-router';
import { useAppStore } from '@/stores/app.ts';
import apis from '@/api';
import { topMenuEnum } from '@/components/frontV2Search/config.ts';
import type { ISearchChangeParmas } from '@/components/frontV2Search/config.ts';
import FrontTopLayout from '@/components/frontTopLayout/index.vue';
import type { ISearchResultConfig, IPageInfo, 
    ISearchInfo, ISearchListItem } from './config';
import dayjs from 'dayjs';
import IconFont from '@/components/routerIcon/index';
import FrontV2Search from '@/components/frontV2Search/index.vue';
import { cloneDeep } from 'lodash';

/** app Store */
const appStore = useAppStore();

const router = useRouter();
const { keywords } = router.currentRoute.value.query;
const queryKeyWords = keywords as string

/**
 * @function
 * @desc backup所监听的元素
 */
const backTopTargetDomID = 'FRONTSEARCH';
const backTopTargetDom = () => {
    return document.querySelector(`#${backTopTargetDomID}`);
};

/**
 * @desc 查询参数
 */
const searchInfo = reactive<ISearchInfo>({
    loading: false,
    keywords: queryKeyWords
});

/** 分页 */
const pageInfo = reactive<IPageInfo>({
    from: 0,
    size: 15,
    total: 0
})

const searchConfig = reactive<ISearchResultConfig>({
    /** 是否加载过数据 */
    hasLoadedData: false,
    /** 是否加载了所有数据 */
    hasLoadAllData: false,
    /** 是否展示返回顶部 */
    showGoTop: false,
})

/** 搜索结果列表 */
const searchList = ref<Array<ISearchListItem>>([]);
const storeSearchListRef = ref<Array<ISearchListItem>>([]);

/**
 * @function
 * @desc 构建简单的描述
 * @param termProperties 
 */
const buildSimpleDesc = (termProperties: ISearchListItem['termProperties']) => {
    if (Array.isArray(termProperties) && termProperties.length > 0) {
        const [firstProperty] = termProperties;
        const { propertyValue, readableName } = firstProperty;
        return {
            simpleDescTitle: readableName,
            simpleDesc: propertyValue + '....'
        }
    }

    return {
        simpleDescTitle: '', simpleDesc: ''
    };
}

/**
 * @function
 * @desc 加载列表数据
 */
const loadSearchList = () => {
    Object.assign(searchInfo, { loading: true });
    const { from, size } = pageInfo;
    
    apis.getMeyCollectionList({
        from,
        // keyword: searchInfo.keywords,
        size
    }).then((res: any) => {
        if (res.code === 0) {
            // const mockData = {"id":"4da04266-1b0c-4e3a-97a1-ca6a805239bf","createBy":"jishuadmin","createTime":"2024-04-19T03:18:04.000+00:00","updateBy":"jishuadmin","updateTime":"2024-04-19T03:18:04.000+00:00","remark":null,"userId":"jishuadmin","termId":"b1d9414b-398a-4c0f-9389-716586518ceb","term":{"id":"b1d9414b-398a-4c0f-9389-716586518ceb","createBy":"","createTime":"2023-04-12T01:28:16.000+00:00","updateBy":"","updateTime":"2024-04-19T03:16:38.000+00:00","remark":null,"name":"工作标准","title":null,"viewCnt":16,"likesCnt":1,"favoritesCnt":1,"popularity":16,"publishFlag":1,"order":"8.4","color":"","icon":null,"style":null,"version":"","directory":{"id":"913eaab8-c60a-11ed-9c53-00163e30fca1","createBy":"admin","createTime":"2023-03-19T04:00:20.000+00:00","updateBy":"admin","updateTime":"2023-04-17T04:49:33.000+00:00","remark":null,"name":"其他","desc":"","order":8,"parentId":null,"level":"1","color":"#5d35b0","icon":null,"style":null},"relations":null,"properties":null,"hideFlag":null},"version":"","likeFlag":1,"favoritesFlag":1}
            // const data: any[] = Array(200).fill('').map((i, index) => {
            //     return {
            //         ...mockData,
            //         termId: Math.random() + `__${index}`
            //     }
            // })

            const { data } = res;
            const total = data.length;
            const storeSearchList = data.filter(i => i.term).map(item => {
                const { term } = item;
                const { directory } = term;
                const { name: directoryName } = directory;
                Object.assign(item, {
                    directoryName,
                    termName: term.name,
                    createTimeFormat: dayjs(new Date(item.createTime)).format('YYYY-MM-DD HH:mm')
                });
                return item;
            })
            storeSearchListRef.value = cloneDeep(storeSearchList);
            searchList.value = storeSearchList.slice(0, size);
            Object.assign(pageInfo, { total });
        }

        Object.assign(searchInfo, { loading: false });
    }).catch(() => {
        Object.assign(searchInfo, { loading: false });
    });
}

/**
 * @function
 * @desc 分页发生变化
 * @param pageNum 
 * @param pageSize 
 */
const handlePageChange = (pageNum: number, pageSize: number) => {
    const from = (pageNum - 1) * pageInfo.size;
    Object.assign(pageInfo, { from });
    // loadSearchList();
    console.log(from, pageNum * pageInfo.size)
    searchList.value = storeSearchListRef.value.slice(from, pageNum * pageInfo.size);
}

/**
 * @function
 * @desc 点击enter查询
 * @param event 
 */
const handleInputKeyDownEnter = (content: string) => {
    Object.assign(searchInfo, { keywords: content })
    Object.assign(pageInfo, {
        from: 0,
        size: 10,
        total: 0
    });
    searchList.value = [];
    router.push({ path: `/front/search`, query: {
        keywords: content
    } });
    loadSearchList();
}

/**
 * @function
 * @desc 跳转值wiki详情
 * @param searchItem 
 */
const navigateWikiDetail = (searchItem: ISearchListItem) => {
    /** 【埋点】【阅览次数】【用户阅览词条详情次数】 */
    try { apis.recordBurialPoint({ readCount: 1 }); } catch (error) {};
    appStore.appUpdateWikiInfo({
        directoryInfo: searchItem?.term?.directory,
        wikiId: searchItem.termId
    });
    setTimeout(() => {
        router.push({ path: `/frontV2` });
    });
}

onMounted(() => {
    appStore.appUpdateTopMenu(topMenuEnum.WIKI);
    appStore.appUpdateNavitageQueryInfo(null);
    loadSearchList();
});
</script>
<script lang="ts">
export default { name: 'WikiCollection' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>