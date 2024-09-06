<template>
    <div 
        class="fontV2Search"
        :class="{
            'wiki': activeMenuKey === topMenuEnum.WIKI,
            'dict': activeMenuKey === topMenuEnum.DICT,
        }"
    >
        <div class="fontV2Search-menu">
            <template
                v-for="menu in topMenuList"
                :key="menu.key"
            >
                <p 
                    class="fontV2Search-menu_item"
                    :class="[
                        menu.key,
                        menu.key === activeMenuKey ? 'active' : '',
                    ]"
                    @click="handleSwitchTopMenu(menu)"
                >
                    <IconFont class="icon-font" :type="menu.icon" />
                    {{ menu.title }}
                </p>
            </template>
        </div>

        <div class="fix-bar">
            <div class="fix-bar_left">
                <img v-if="proEnv" class="baseImg" :src="usePicture('companyLogo')" />
            </div>
            <div class="fix-bar_right">
                <FrontTopRightMenu />
            </div>
        </div>
        
        <div 
            class="fontV2Search-control"
        >
            <div class="left">
                <div 
                    class="inline-search"
                    :class="[
                        canShowSearchResultList ? 'showList' : 'noList'
                    ]"
                    id="FRONTV2_SEARCH_CONTROL"
                >
                    <a-input
                        class="search-control"
                        size="large"
                        v-model:value="searchInfo.keywords" 
                        placeholder="请输入"
                        @focus="handleInputFocus"
                        @blur="handleInputBlur"
                        @change="handleInputChange"
                        :bordered="false"
                        :loading="searchInfo.loading" >
                        <template #suffix>
                            <span 
                                class="search-control__icon" 
                            >
                                <search-outlined />
                            </span>
                        </template>
                    </a-input>

                    <div class="inline-search_border" />

                    <div 
                        class="fixSearchList"
                        :class="[
                            canShowSearchResultList ? 'show' : 'hide'
                        ]"
                    >
                        <template v-if="searchInfo.loading">
                            <div class="searchItem">
                                <a-skeleton active />
                            </div>
                        </template>
                        <template v-else>
                            <template
                                v-for="searchItem in searchResultList"
                                :key="searchItem.id"
                            >
                                <div 
                                    class="searchItem"
                                    @click="handleSelectSearchItem(searchItem)"
                                >
                                    <span class="searchItem-icon">
                                        <search-outlined />
                                    </span>

                                    <span class="searchItem-keyword">
                                        {{ searchItem.termName }}
                                    </span>
                                    
                                    <span class="searchItem-brief">
                                        {{ searchItem.brief || '' }}
                                    </span>
                                </div>
                            </template>

                            <template v-if="searchResultList.length === 0">
                                <a-empty :image="Empty.PRESENTED_IMAGE_SIMPLE" />
                            </template>
                        </template>
                    </div>
                </div>
            </div>
            <div class="right" :key="searchMenuKey">
                <template
                    v-for="menu in searchMenuList"
                    :key="menu.key"
                >
                    <span 
                        class="right-searchTypeMenu" 
                        :class="{
                            'select': searchMenuKey === menu.key
                        }"
                        @click="handleSwitchSearchType(menu)"
                    >
                        {{ menu.title }}
                    </span>
                </template>
            </div>
        </div>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import { SearchOutlined } from '@ant-design/icons-vue';
import IconFont from '@/components/routerIcon/index';
import { useAppStore } from '@/stores/app.ts';
import { Empty } from 'ant-design-vue';
import { useRouter } from 'vue-router';
// import metroLogo from '@/assets/images/common/logo.png';
import { usePicture } from '@/utils/i18/index.ts';
import FrontTopRightMenu from '@/components/frontTopRightMenu/index.vue';
import apis from '@/api';
import { isProEnv } from '@/utils/common'
import { topMenuEnum } from './config';
import type { IMenu, ISearchItem } from './config';
import { cloneDeep } from 'lodash';

/** app Store */
const appStore = useAppStore();
const router = useRouter();

const proEnv = ref<boolean>(isProEnv());

/** emit事件 */
const emit = defineEmits(['change']);

/** 传递的参数 */
const props = defineProps<{
    searchType: string
}>();

/** 顶部菜单 */
const topMenuList = ref<Array<IMenu>>([
    { title: '词条', key: topMenuEnum.WIKI, icon: 'icon-lib' },
    { title: '缩略语', key: topMenuEnum.DICT, icon: 'icon-answer-exame' },
])
const activeMenuKey = ref<string>(topMenuEnum.WIKI);
/** 搜索类型菜单 */
const searchMenuList = ref<Array<IMenu>>([
    { title: '精准检索', key: 'exact' },
    { title: '模糊检索', key: 'fuzzy' },
]);
const appNavitageQueryInfo = appStore.appNavitageQueryInfo;
const searchMenuKey = ref<string>(appNavitageQueryInfo?.query || 'exact');
/** 搜索查询结果选项 */
const searchResultList = ref<Array<ISearchItem>>([]);
/** 是否展示查询结果 */
const canShowSearchResultList = ref<boolean>(false);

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

/**
 * @function
 * @desc 每次切换topMenu的时候，都需要更新searchMenuList
 * @param menu 
 */
const updateSearchMenuList = (menu: topMenuEnum, query?: string) => {
    if (menu === topMenuEnum.DICT) {
        /** 如果是缩略语，则不展示模糊搜索 */
        searchMenuList.value = [
            { title: '精准检索', key: 'exact' },
        ];
        searchMenuKey.value = 'exact';
    } else {
        /** 如果是词条，则展示所有类型检索 */
        searchMenuList.value = [
            { title: '精准检索', key: 'exact' },
            { title: '模糊检索', key: 'fuzzy' },
        ];
    }
}

/**
 * @function
 * @desc 切换顶部菜单
 */
const handleSwitchTopMenu = (menu: IMenu) => {
    if (props.searchType === 'pageSearchNavigate') {
        /** @desc 导航门头跳转前配置的查询信息 */
        appStore.appUpdateNavitageQueryInfo({ 
            topMenu: menu.key,
            query: 'exact'
        });
        setTimeout(() => { router.push({ path: `/frontV2` }); });
        return;
    }

    if (menu.key === activeMenuKey.value) {
        /**
         * @desc 优化，重复点击，就没必要再执行如下操作
         */
        return;
    }

    activeMenuKey.value = menu.key;
    Object.assign(searchInfo, { keywords: '' });
    searchResultList.value = [];
    canShowSearchResultList.value = false;

    /** 每次切换topMenu的时候，都需要更新searchMenuList */
    updateSearchMenuList(menu.key as topMenuEnum);

    /**
     * @desc 向外部推送change事件
     */
    emit('change', {
        action: 'topMenu',
        payload: {
            menu: menu.key
        }
    });
}

/**
 * @function
 * @desc 切换精准/模糊 搜索
 * @param menu 
 */
const handleSwitchSearchType = (menu: IMenu) => {
    if (props.searchType === 'pageSearchNavigate') {
        /** @desc 导航门头跳转前配置的查询信息 */
        appStore.appUpdateNavitageQueryInfo({ 
            topMenu: topMenuEnum.WIKI,
            query: menu.key 
        });
        setTimeout(() => { router.push({ path: `/frontV2` }); });
        return;
    }

    searchMenuKey.value = menu.key;
    appStore.appUpdateSearchTypeMenu(menu.key as any);

    handleInputChange({
        target: { value: searchInfo.keywords }
    });
}

/**
 * @function
 * @desc 聚集焦点
 */
const handleInputFocus = () => {
    if (props.searchType === 'pageSearchNavigate') {
        /** @desc 导航门头跳转前配置的查询信息 */
        router.push({ path: `/frontV2` });
        setTimeout(() => {
            appStore.appUpdateNavitageQueryInfo({ 
                topMenu: topMenuEnum.WIKI,
                query: 'exact'
            });
        }, 20);
        return;
    }

    if (!searchInfo.keywords) {
        searchResultList.value = [];
        canShowSearchResultList.value = false;
    } else {
        canShowSearchResultList.value = true;
    }
}

/**
 * @function
 * @desc 失去焦点
 */
const handleInputBlur = () => {
    setTimeout(() => {
        canShowSearchResultList.value = false;
    }, 100);
}

/**
 * @function
 * @desc 输入内容发生变化
 * @param event 
 */
const handleInputChange = (event: any) => {
    const value = event.target.value.trim();
    if (!value) {
        searchResultList.value = [];
        canShowSearchResultList.value = false;
        return;
    } else {
        canShowSearchResultList.value = true;
    }

    Object.assign(searchInfo, { loading: true });

    apis.fastSearch({
        size: 5,
        keyword: value,
        query: searchMenuKey.value,
        type: activeMenuKey.value
    }).then((res: any) => {
        if (res.code === 0) {
            searchResultList.value = res.data;
        }
    }).finally(() => {
        Object.assign(searchInfo, { loading: false });
    });
}

/**
 * @function
 * @desc 选择查询结果项
 * @param searchItem 
 */
const handleSelectSearchItem = (searchItem: ISearchItem) => {
    searchInfo.keywords = searchItem.termName;
    searchResultList.value = [cloneDeep(searchItem)];

    emit('change', {
        action: 'search',
        payload: {
            ...searchItem
        }
    });
}

/**
 * @function
 * @desc 监听鼠标点击事件
 */
const listenMouseClick = (event: MouseEvent) => {
    const searchDom = document.querySelector('#FRONTV2_SEARCH_CONTROL');
    const clickDom = event.target as HTMLElement;
    if (!(searchDom && searchDom.contains(clickDom))) {
        canShowSearchResultList.value = false;
    }
}

watch(() => appStore.appTopMenu, (appTopMenu) => {
    if (appTopMenu) {
        activeMenuKey.value = appTopMenu;
        updateSearchMenuList(appTopMenu as topMenuEnum);
    }
}, { immediate: true })

watch(() => appStore.appRightTreeSelectNode, (appRightTreeSelectNode) => {
    const { keywords } = appRightTreeSelectNode;
    if (searchInfo.keywords !== keywords && keywords) {
        searchInfo.keywords = '';
    }
})

onMounted(() => {
    document.addEventListener('click', listenMouseClick)
})

</script>
<script lang="ts">
export default { name: 'FrontV2Search' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>