<template>
    <div class="home" id="FRONTV2_HOME">
        <!-- <div class="home-video">
            <video
                :ref="videoRef"
                muted
                :autoplay="true"
                loop 
                :playsinline="true" 
                disablepictureinpicture  
                >
                <source :src="videoUrL" type="video/mp4" />
            </video>
        </div> 
        <div 
            class="home-mask"
        /> -->

        <div 
            class="home-search-sticky"
            id="HOME_SEARCH_STICKR"
        >
            <FrontV2Search 
                @change="handleSearchChange"
            />
        </div>

        <div class="home-center">
            <div 
                class="home-innerContent"
                :class="{
                    'wiki': appStore.appTopMenu === topMenuEnum.WIKI,
                    'dict': appStore.appTopMenu === topMenuEnum.DICT
                }"
            >
                <div 
                    class="home-innerContent_left"
                    v-show="appStore.appTopMenu === topMenuEnum.WIKI"
                >
                    <!-- 词条导航 -->
                    <FrontV2HomeLeftAnchor 
                        :wikiDetail="wikiDetail" 
                        :loading="appStore.appWikiLoading"
                    />

                    <FrontV2HomeLeftPicList 
                        :wikiDetail="wikiDetail" 
                        :loading="appStore.appWikiLoading"
                    />
                </div>
                <div class="home-innerContent_center" >
                    <template v-if="appStore.appTopMenu === topMenuEnum.DICT">
                        <FrontV2HomeCenterDictTop 
                            :loading="appStore.appWikiLoading"
                        />
                    </template>
                    <template v-else>
                        <FrontV2HomeCenterTop 
                            :wikiDetail="wikiDetail" 
                            :loading="appStore.appWikiLoading"
                        />

                        <div class="bar-line" />

                        <FrontV2HomeCenterContent 
                            :wikiDetail="wikiDetail" 
                            :loading="appStore.appWikiLoading"
                        />
                    </template>
                </div>
                <div class="home-innerContent_right" id="RIGHTTREE">
                    <FrontV2HomeRightTree 
                        scrollId="RIGHTTREE" 
                    />
                </div>
            </div>
        </div>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import { useRouter } from 'vue-router';
import { localStorage } from '@/utils/storage/index';
import { StorageListEnum, PageTypeEnum } from '@/utils/enums/storage';
import apis from '@/api';
import FrontV2Search from '@/components/frontV2Search/index.vue';
import FrontV2HomeRightTree from '@/views/frontV2/home/home-right-tree/index.vue';
import FrontV2HomeLeftAnchor from '@/views/frontV2/home/home-left-anchor/index.vue';
import FrontV2HomeLeftPicList from '@/views/frontV2/home/home-left-picList/index.vue';
import FrontV2HomeCenterTop from '@/views/frontV2/home/home-center-top/index.vue';
import FrontV2HomeCenterDictTop from '@/views/frontV2/home/home-center-dictTop/index.vue';
import FrontV2HomeCenterContent from '@/views/frontV2/home/home-center-content/index.vue';
import type { ISearchChangeParmas } from '@/components/frontV2Search/config.ts';
import { topMenuEnum } from '@/components/frontV2Search/config.ts';
import dayjs from 'dayjs';
import { useAppStore } from '@/stores/app.ts';
import type { IWikiTreeItem } from '@/stores/app.ts';
import type { IWikiItem, IWikiDetail, IWikiProperty, IRelation } from './config';
import { getInitWikiDetail } from './config';
import { cloneDeep } from 'lodash';

const router = useRouter();

const videoUrL = computed(() => {
  const currentUrl = window.location.origin;
  return `${currentUrl}/smres/wiki/bgv.mp4`;
});


const videoRef = ref<HTMLVideoElement>();

/** app Store */
const appStore = useAppStore();
const curWikiIdRef = ref<string>('');

/** 选中的顶部菜单 */
const topSearchMenu = ref<string>(topMenuEnum.WIKI);

/** wiki详情 */
const wikiDetail = ref<{
    catalog: IWikiTreeItem | null
    detail: IWikiDetail | null
    relationList: IRelation[]
}>({
    catalog: null,
    detail: getInitWikiDetail(),
    relationList: []
})

/**
 * @function
 * @desc 搜索发生改变
 */
const handleSearchChange = async (params: ISearchChangeParmas) => {
    if (params.action === 'search') {
        /** 【埋点】【检索次数】【用户检索词条次数】 */
        try { apis.recordBurialPoint({ searchCount: 1 }); } catch (error) {};
        const { id, brief, termName } = params.payload;

        if (appStore.appTopMenu === topMenuEnum.DICT) {
            /** 加载的是缩略语 */
            loadDefaultDictCatalog({
                termId: id,
                en: termName
            });
        } else {
            /** 加载的是wiki */
            await loadWikiDetail(id).then((info: any) => {
                appStore.appUpdateWikiInfo({
                    directoryInfo: info.catalog,
                    wikiId: id
                });
            });
        }
    } else if (params.action === 'topMenu') {
        /** 【埋点】【检索次数】【用户检索词条次数】 */
        try { apis.recordBurialPoint({ searchCount: 1 }); } catch (error) {};

        const { payload } = params;
        if (topSearchMenu === payload.menu) {
            /**
             * @desc 重复点击，就没必要加载相关数据了
             */
            return;
        }
        /** 更新topMenu的值 */
        appStore.appUpdateTopMenu(payload.menu);

        if (payload.menu === topMenuEnum.WIKI) {
            /** 加载词条的top one数据 */
            loadDefaultWikiCatalog();
        } else if (payload.menu === topMenuEnum.DICT) {
            /** 加载词条的缩略语 */
            loadDefaultDictCatalog();
        }
    }
}

/**
 * @function
 * @desc 加载dict的所以
 */
const loadDefaultDictCatalog = (payload: any = {}) => {
    appStore.appUpdateWikiLoading(true);

    apis.getDictionaryList({
        pageNum: 1,
        pageSize: 1,
        ...payload
    }).then( async (res: any) => {
        if (res.code === 0) {
            const { rows } = res.data;
            if (Array.isArray(rows) && rows.length > 0) {
                appStore.appUpdateWikiDictInfo({
                    dict: rows[0]
                });
            }
        }
    }).catch(() => {
        appStore.appUpdateWikiLoading(false);
    });
}

/**
 * @function
 * @desc 加载默认(wiki)的索引
 */
const loadDefaultWikiCatalog = () => {
    appStore.appUpdateWikiLoading(true);
    
    apis.getHomeTopList({
        num: 1
    }).then( async (res: any) => {
        if (res.code === 0) {
            const { data } = res;
            const { id } = data[0];
            curWikiIdRef.value = id;

            await loadWikiDetail(id).then((info: any) => {
                wikiDetail.value = {
                    catalog: data[0],
                    detail: info.detail,
                    relationList: info.relationList
                };
            });

            appStore.appUpdateCurrentWikiId(id);
            appStore.appUpdateWikiLoading(false);
        } else {
            appStore.appUpdateWikiLoading(false);
        }
    }).catch(() => {
        appStore.appUpdateWikiLoading(false);
    });
}

/**
 * @function
 * @desc 加载wiki详情
 */
const loadWikiDetail = (wikiId: string) => {
    return new Promise((resolve, reject) => {
        apis.getWikiDetail({ id: wikiId }).then((detail: any) => {
            const {properties, createTime, relations } = detail.data;
            const sortedProperties = properties.filter(item => item.propertyValue).sort((x: IWikiProperty, y: IWikiProperty) => Number(x.order) - Number(y.order))
            const nextDetail = {
                ...detail.data,
                properties: sortedProperties.map((item: IWikiProperty) => {
                    item.hash = item.identityName
                    return item
                }),
                createTimeFormat: dayjs(createTime).format('YYYY-MM-DD HH:mm')
            };
            const relationList = relations;
            const catalog = cloneDeep(detail.data);

            resolve({
                detail: nextDetail,
                relationList,
                catalog
            });
        });
    });
}

/**
 * @function
 * @desc 加载其他的wiki信息
 * @param wikiId 
 */
const loadTargetWikiCatalog = (wikiId: string) => {
    appStore.appUpdateWikiLoading(true);
    loadWikiDetail(wikiId).then((info: any) => {
        curWikiIdRef.value = wikiId;
        const { directoryInfo } = appStore.appWikiInfo;
        wikiDetail.value = {
            catalog: cloneDeep(directoryInfo),
            detail: info.detail,
            relationList: info.relationList
        };

        /** 【埋点】【阅览次数】【用户阅览词条详情次数】 */
        try { apis.recordBurialPoint({ readCount: 1 }); } catch (error) {};
    }).finally(() => {
        appStore.appUpdateWikiLoading(false);
    });
}

watch(() => appStore.appWikiInfo, (appWikiInfo) => {
    const { wikiId } = appWikiInfo;

    if (wikiId !== curWikiIdRef.value && wikiId) {
        const targetEle = document.querySelector(`#FRONTV2_HOME`);
        targetEle && targetEle.scrollIntoView();

        wikiDetail.value = {
            catalog: null,
            detail: getInitWikiDetail(),
            relationList: []
        };
        
        loadTargetWikiCatalog(wikiId);
    }
}, { immediate: true })

watch(() => appStore.appWikiDictInfo, (appWikiDictInfo) => {
    if (appWikiDictInfo) {
        const { termId } = appWikiDictInfo.dict!;
        loadWikiDetail(termId).then((info: any) => {
            appStore.appUpdateWikiInfo({
                directoryInfo: info.catalog,
                wikiId: termId
            });
        }).finally(() => {
            appStore.appUpdateWikiLoading(false);
        });
    }
})

watch(() => appStore.appNavitageQueryInfo, (appNavitageQueryInfo) => {
    if (appNavitageQueryInfo) {
        const { topMenu, query } = appNavitageQueryInfo;
        handleSearchChange({
            action: 'topMenu',
            payload: {
                menu: topMenu
            }
        });
    }
}, {
    /** 如果需要在组件创建时立即执行，设置immediate为true */
    immediate: true
});

onMounted(() => {
    if (!appStore.appWikiInfo.wikiId) {
        loadDefaultWikiCatalog();
    }
});
</script>
<script lang="ts">
export default { name: 'FrontV2Home' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>