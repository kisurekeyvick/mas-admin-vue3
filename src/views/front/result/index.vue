<template>
    <div 
        class="search"
        :id="backTopTargetDomID"
    >
        <div class="search-top">
            <FrontTopLayout 
                @inputKeyDown="handleInputKeyDownEnter"
            />
        </div>

        <template v-if="searchInfo.loading">
            <div class="search-skeleton">
                <a-skeleton active />
                <a-skeleton active />
                <a-skeleton active />
                <a-skeleton active />
                <a-skeleton active />
            </div>
        </template>
        <template v-else>
            <div class="search-result">
                <div class="search-info">
                    约<span>{{ pageInfo.total }}</span>个结果
                </div>
                <div class="search-list">
                    <template 
                        v-for="searchItem in searchList" 
                        :key="searchItem.id"
                    >
                        <div 
                            class="search-list__item"
                            @click="navigateWikiDetail(searchItem)"
                        >
                            <!-- <div>
                                <span>{{ searchItem.termName }}</span>
                            </div> -->
                            <div class="list-item__title">
                                <!-- <span class="list-item__title-content" v-html="searchItem.highlight"></span> -->
                                <span class="list-item__title-content" v-html="searchItem.termNameHightLight"></span>
                            </div>
                            <div class="list-item__simpleDesc">
                                <!-- <span>{{ searchItem.simpleDescTitle }}</span> -->
                                <!-- <span class="list-item__title-simpleDescTitle" v-html="searchItem.simpleDescTitle"></span> -->
                                <span class="list-item__title-simpleDesc" v-html="searchItem.highlight"></span>
                            </div>
                        </div>
                    </template>
                </div>

                <!-- <div class="highContentColor" v-html="highContentColor(`
                    --秦桥局房--地铁九号线金吉路站--桥局房--地铁九号线金吉路站--秦桥局房王勇黄斐颖YU202005210173网页-程妮妮2020-05-2110:41网络运行管理中心/综合部/综合部程妮妮15821700194
                `)"></div> -->

                <div class="search-pagination">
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
import apis from '@/api';
import FrontTopLayout from '@/components/frontTopLayout/index.vue';
import type { ISearchResultConfig, IPageInfo, 
    ISearchInfo, ISearchListItem } from './config';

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
    size: 10,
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

/**
 * @function
 * @desc 高亮内容
 * @param content 
 */
const highContentColor = (content: string) => {
    let hightContent = content;
    searchInfo.keywords.split('').forEach(field => {
        const reg = new RegExp(field, "ig");
        const replaceString = `<em style="color: #D42517;font-weight: 600;">${field}</em>`;
        hightContent = hightContent.replace(reg, replaceString);
    })

    return hightContent
}

/**
 * @function
 * @desc 构建简单的描述
 * @param termProperties 
 */
const buildSimpleDesc = (termProperties: ISearchListItem['termProperties']) => {
    if (Array.isArray(termProperties) && termProperties.length > 0) {
        const defination = termProperties.find(i => i.identityName === 'defination');
        const { propertyValue, readableName } = defination!;
        return {
            simpleDescTitle: highContentColor(readableName),
            simpleDesc: propertyValue + '....',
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
    
    apis.globalSearch({
        from,
        keyword: searchInfo.keywords,
        size
    }).then((res: any) => {
        if (res.code === 0) {
            const { rows, total } = res.data;
            searchList.value = rows.map((item: ISearchListItem) => {
                const { termProperties, termName, highlightTitle } = item;
                const { simpleDesc, simpleDescTitle } = buildSimpleDesc(termProperties);
                Object.assign(item, {
                    simpleDesc,
                    simpleDescTitle,
                    termNameHightLight: highlightTitle ? highlightTitle : highContentColor(termName)
                });
                return item;
            });
            console.log('searchList.value', searchList.value)
            Object.assign(pageInfo, { total })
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
    loadSearchList();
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
    router.push({ path: `/front/wikiDetail`, query: {
        wikiId: searchItem.id
    } });
}

onMounted(() => {
    loadSearchList();
});
</script>
<script lang="ts">
export default { name: 'FrontSearchResult' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>