<template>
    <div
        class="frontDict-home"
        :id="backTopTargetDomID"
    >
        <div class="dict-top">
            <FrontTopLayout 
                @inputKeyDown="handleInputKeyDownEnter"
            />
        </div>

        <a-spin
            tip="Loading..."
            :spinning="loading"
        >
            <div class="search-result">
                <div class="search-control">
                    <div class="search-control_box">
                        <a-input-search 
                            v-model:value="keywords" 
                            placeholder="请输入内容" 
                            :loading="loading"
                            enter-button
                            @search="handleSearch" 
                            :size="'large'"
                        />
                    </div>
                </div>
                
                <div class="search-list">
                    <a-row :gutter="48">
                        <template 
                            v-for="searchItem in searchList" 
                            :key="searchItem.id"
                        >   
                            <a-col
                                :xs="24">
                                <div 
                                    class="search-list__item"
                                >
                                    <div class="item-common">
                                        <span class="item-common__label">英文名称：</span>
                                        <span class="item-common__value weight">{{ searchItem.en }}</span>
                                    </div>
                                    <div class="item-common shadow">
                                        <span class="item-common__label">释义：</span>
                                        <span class="item-common__value weight">{{ searchItem.paraphrase }}</span>
                                    </div>
                                    <div class="item-common tagItem">
                                        <span class="item-common__label">关联词条：</span>
                                        <span class="item-common__value weight">{{ searchItem.termName }}</span>
                                    </div>
                                    <div class="item-common">
                                        <span class="item-common__label">更新时间：</span>
                                        <span class="item-common__value weight">{{ searchItem.updateTimeFormat }}</span>
                                    </div>
                                    <div class="item-operation">
                                        <!-- <span class="item-operation__item cancel" @click="() => handleView(searchItem)">查看详情</span> -->
                                        <span class="item-operation__item start" @click="() => handleViewWiki(searchItem)">查看关联词条</span>
                                    </div>
                                </div>
                            </a-col>
                        </template>
                    </a-row>
                </div>
            </div>

            <div class="search-pagination">
                <a-pagination 
                    size="small" 
                    :total="pageInfo.total"
                    :showSizeChanger="false"
                    @change="handlePageChange"
                />
            </div>
        </a-spin>

        <a-back-top :target="backTopTargetDom" />
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch,
  onUnmounted
} from 'vue';
import { RollbackOutlined } from '@ant-design/icons-vue';
import { useRouter } from 'vue-router';
import FrontTopLayout from '@/components/frontTopLayout/index.vue';
import apis from '@/api';
import { localStorage } from '@/utils/storage/index';
import { StorageListEnum } from '@/utils/enums/storage';
import { IPageInfo, ISearchResultConfig } from './config';
import type { ISearchListItem } from './config';
import dayjs from 'dayjs';

const maxParaphraseLength = 40;
const userInfo = localStorage.get(StorageListEnum.USERINFO)!;
const router = useRouter();

/**
 * @function
 * @desc backup所监听的元素
 */
const backTopTargetDomID = 'FRONTDICTSEARCH';
const backTopTargetDom = () => {
    return document.querySelector(`#${backTopTargetDomID}`);
};

/** 遮罩层 */
const loading = ref<boolean>(false);

/** 查询内容 */
const keywords = ref<string>('');

/** 分页 */
const pageInfo = reactive<IPageInfo>({
    pageNum: 1,
    pageSize: 15,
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
 * @desc 跳转值wiki详情
 * @param searchItem 
 */
const handleViewWiki = (searchItem: ISearchListItem) => {
    /** 【埋点】【阅览次数】【用户阅览缩略语详情次数】 */
    try { apis.recordBurialPoint({ readCount: 1 }); } catch (error) {};
    router.push({ path: `/front/wikiDetail`, query: {
        wikiId: searchItem.termId
    } });
}

/**
 * @function
 * @desc 跳转值dict详情
 * @param searchItem 
 */
// const handleView = (searchItem: ISearchListItem) => {
//     /** 【埋点】【阅览次数】【用户阅览词条详情次数】 */
//     try { apis.recordBurialPoint({ readCount: 1 }); } catch (error) {};
//     router.push({ path: `/front/dictDetail`, query: {
//         dictId: searchItem.id
//     } });
// }

/**
 * @function
 * @desc 加载缩略语列表
 */
const loadDictionaryList = () => {
    loading.value = true;
    const { pageNum, pageSize } = pageInfo;
    const payload = {
        pageNum, pageSize,
        ...keywords.value && {
            en: keywords.value
        }
    };

    apis.getDictionaryList({
        ...payload
    }).then((res: any) => {
        if (res.code === 0) {
            const { total, rows } = res.data;
            searchList.value = rows.map(item => {
                const { updateTime } = item;
                return {
                    ...item,
                    updateTimeFormat: updateTime ? dayjs(new Date(updateTime)).format('YYYY-MM-DD HH:mm:ss') : '',
                    simpleDesc: item.paraphrase.length > maxParaphraseLength ? 
                                                `${item.paraphrase.slice(0, maxParaphraseLength)}...` : 
                                                item.paraphrase,
                }
            });

            Object.assign(pageInfo, { total });
        }

        loading.value = false;
    }).catch(() => {
        loading.value = false;
    });
}

/**
 * @function
 * @desc 分页发生变化
 * @param pageNum 
 * @param pageSize 
 */
const handlePageChange = (pageNum: number, pageSize: number) => {
    // const from = (pageNum - 1) * pageInfo.size;
    Object.assign(pageInfo, { pageNum });
    loadDictionaryList();
}

/**
 * @function
 * @desc 输入查询
 */
const handleSearch = () => {
    /** 【埋点】【检索次数】【用户检索缩略语次数】 */
    try { apis.recordBurialPoint({ searchCount: 1 }); } catch (error) {};
    Object.assign(pageInfo, { pageNum: 1 });
    loadDictionaryList();
}

/**
 * @function
 * @desc 【全局查询】点击enter查询
 * @param event 
 */
const handleInputKeyDownEnter = (content: string) => {
    if (!content) {
        return;
    }

    router.push({ path: `/front/search`, query: {
        keywords: content
    } });
}

onMounted(() => {
    loadDictionaryList();
});
</script>
<script lang="ts">
export default { name: 'FrontDictHome' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>