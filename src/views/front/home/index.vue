<template>
    <div class="home">
        <div class="home-video">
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
            :class="{ 'focus': searchFocus }"
        />
        <div class="home-top">
            <div class="home-top__logo">
                <img :src="usePicture('companyLogo')" />
                <span>{{ useLanguage(['front', 'home', 'title']) }}</span>
            </div>
            <div class="home-top__linkMenu">
                <span 
                    @click="navigatePage('/front')"
                    :class="{'select': isMenuSelect('/front')}"
                >
                    首页
                </span>
                <span 
                    @click="navigatePage('/dict')"
                    :class="{'select': isMenuSelect('/dict')}"
                >
                    缩略语
                </span>
                <span 
                    @click="navigatePage('/front/wiki')"
                    :class="{'select': isMenuSelect('/front/wiki')}"
                >
                    词条
                </span>
            </div>
            <div class="home-top__right">
                <FrontTopRightMenu />
            </div>
        </div>
        <div class="home-center">
            <div class="home-center__search">
                <a-input
                    class="search-control"
                    size="large"
                    v-model:value="searchInfo.keywords" 
                    placeholder=""
                    @focus="handleInputFocus"
                    @blur="handleInputBlur"
                    @keydown.enter="handleInputKeyDownEnter"
                    :bordered="false"
                    :loading="searchInfo.loading" >
                    <template #suffix>
                        <span class="search-control__icon" @click="handleInputKeyDownEnter">
                            <search-outlined />
                        </span>
                    </template>
                </a-input>
            </div>

            <div class="home-center__list">
                <template 
                    v-for="hotItem in hotWikiList"
                    :key="hotItem.id"
                >
                    <div 
                        class="list-item"
                        @click="navigateToWikiDetail(hotItem)"
                    >
                        <p class="list-item__title">{{ hotItem.name }}</p>
                        <p class="list-item__subTitle">{{ hotItem.directory.name }}</p>
                    </div>
                </template>
            </div>
        </div>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted
} from 'vue';
import { useRouter } from 'vue-router';
import type { RouteContextProps } from '@ant-design-vue/pro-layout';
import { MenuFoldOutlined, MenuUnfoldOutlined, 
    ExclamationCircleOutlined, UserOutlined, SearchOutlined } from '@ant-design/icons-vue';
import { Modal } from 'ant-design-vue';
import { localStorage } from '@/utils/storage/index';
import { StorageListEnum, PageTypeEnum } from '@/utils/enums/storage';
// import metroLogo from '@/assets/images/common/logo.png';
import apis from '@/api';
import FrontTopRightMenu from '@/components/frontTopRightMenu/index.vue';
import { useLanguage, usePicture } from '@/utils/i18/index.ts';
import type { IWikiItem } from './config';

const router = useRouter();

const userInfo = localStorage.get(StorageListEnum.USERINFO)!;
const { username, isAdmin } = userInfo.value;


const videoUrL = computed(() => {
  const currentUrl = window.location.origin;
  return `${currentUrl}/smres/wiki/bgv.mp4`;
});


const videoRef = ref<HTMLVideoElement>()


/** 控件是否失去焦点 */
const searchFocus = ref<boolean>(false);

/**
 * @desc 查询参数
 */
const searchInfo = reactive<{
    loading: boolean
    keywords: string
}>({
    loading: false,
    keywords: ''
});

/** 热词列表 */
const hotWikiList = ref<Array<IWikiItem>>([]);

/**
 * @function
 * @desc 加载热词
 */
const loadHomeTopList = () => {
    Object.assign(searchInfo, { loading: true })

    apis.getHomeTopList({
        num: 9
    }).then((res: any) => {
        if (res.code === 0) {
            const { data } = res;
            hotWikiList.value = data;
        }
    });
}

/**
 * @function
 * @desc 搜索框选中
 */
const handleInputFocus = () => {
    searchFocus.value = true;
}

/**
 * @function
 * @desc 搜索框失去焦点
 */
const handleInputBlur = () => {
    searchFocus.value = false;
}

/**
 * @function
 * @desc 点击enter查询
 * @param event 
 */
const handleInputKeyDownEnter = () => {
    if (!searchInfo.keywords) {
        return;
    }

    /** 【埋点】【检索次数】【用户检索词条次数】 */
    try { apis.recordBurialPoint({ searchCount: 1 }); } catch (error) {};
    router.push({ path: `/front/search`, query: {
        keywords: searchInfo.keywords
    } });
}

/**
 * @function
 * @desc 页面跳转
 */
const link = (paneName: string) => {
  router.push({ path: `${paneName}` });
};

/**
 * @function
 * @desc 界面跳转
 * @param pageName 
 */
const navigatePage = (path: string) => {
    router.push({ path });
}

const isMenuSelect = (menuPath: string): boolean => {
    const { path } = router.currentRoute.value;
    return path === menuPath;
}

/**
 * @function
 * @desc 点击跳转到词条详情
 * @param hotItem 
 */
const navigateToWikiDetail = (hotItem: IWikiItem) => {
    /** 【埋点】【阅览次数】【用户阅览词条详情次数】 */
    try { apis.recordBurialPoint({ readCount: 1 }); } catch (error) {};
    router.push({ path: `/front/wikiDetail`, query: {
        wikiId: hotItem.id
    } });
}

onMounted(() => {
    loadHomeTopList();
});
</script>
<script lang="ts">
export default { name: 'FrontHome' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>