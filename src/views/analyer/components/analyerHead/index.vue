<template>
    <div class="analyer-HeadControl">
        <!-- 
            暂时注释
            <div class="search-input" :class="[ appStore.themeInfo.theme ]" />
         -->
        <div class="search-input" @click="handleClickSearchControl">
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
                            :class="[appStore.themeInfo.theme]"
                            @click="selectFirstSearchResult"
                        >
                            <search-outlined />
                        </span>
                    </template>
                </a-input>

                <div class="inline-search_border" 
                    v-if="canShowSearchResultList"
                />

                <!-- v-if="canShowSearchResultList && !searchInfo.loading" -->
                <div 
                    class="fixSearchList"
                    :key="searchInfo.searchCount"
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
                            :key="searchItem.id + '_' + searchInfo.searchCount"
                        >
                            <el-tooltip effect="dark" placement="right-end">
                                <template #content>
                                    <div class="searchItem-tooltip">
                                        <span class="searchItem-keyword">
                                            {{ searchItem.metricName }}
                                        </span>
                                        
                                        <span class="searchItem-brief">
                                            {{ searchItem.categoryName || '' }}
                                        </span>
                                    </div>
                                </template>

                                <div 
                                    class="searchItem"
                                    @click.stop="handleSelectSearchItem(searchItem)"
                                >
                                    <span class="searchItem-icon">
                                        <search-outlined />
                                    </span>
                                    <span 
                                        class="searchItem-keyword"
                                        v-html="searchItem.highLightMetricName" 
                                    />

                                    <span class="searchItem-brief"
                                    >
                                        {{ searchItem.categoryName || '' }}
                                    </span>
                                    
                                    <!-- <span class="searchItem-keyword" v-html="searchItem.highLightMetricName">
                                        {{ searchItem.metricName }}
                                    </span> -->
                                </div>
                            </el-tooltip>
                        </template>

                        <template v-if="searchResultList.length === 0">
                            <a-empty :image="Empty.PRESENTED_IMAGE_SIMPLE" />
                        </template>
                    </template>
                </div>
            </div>
        </div>

        <div class="search-menu">
            <template v-if="!hideMenu">
                <template
                    v-for="menu in topMenuList"
                    :key="menu.key"
                >
                    <p 
                        class="search-menu_item"
                        :class="[
                            menu.key,
                            // menu.key === topMenuEnum.COMET && appStore.themeInfo.theme === topMenuEnum.CAMET ? 'CAMET_ACTIVE' : '',
                            menu.key === appStore.themeInfo.theme ? 'active' : '',
                        ]"
                        @click="handleSwitchTopMenu(menu)"
                    >
                        <IconFont class="icon-font" :type="menu.icon" />
                        {{ menu.title }}
                    </p>
                </template>
            </template>
            <template v-else>
                <slot></slot>
            </template>
        </div>

        <div class="switch-account">
            <div class="switch-account_left">
                <img  class="baseImg" :src="usePicture('companyLogo')" />
            </div>
            <div class="switch-account_right">
                <FrontTopRightMenu />
            </div>
        </div>
    </div>
</template>
<script lang="ts" setup>
import { ElMessage } from 'element-plus';
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch, onUnmounted
} from 'vue';
import { SearchOutlined } from '@ant-design/icons-vue';
import IconFont from '@/components/routerIcon/index';
import FrontTopRightMenu from '@/components/frontTopRightMenu/index.vue';
import { Empty } from 'ant-design-vue';
import { cloneDeep } from 'lodash';
import { useRouter } from 'vue-router';
import { isProEnv } from '@/utils/common';
import apis from '@/api';
import { useAppStore } from '@/stores/app.ts';
import { usePicture, useLanguage } from '@/utils/i18/index.ts';
import type { IMenu, ISearchItem } from './config';
import { topMenuEnum, getTopMenuList } from './config';
import { debounce, pick } from 'lodash-es';

/** app Store */
const appStore = useAppStore();
const router = useRouter();
/** 环境 */
const proEnv = ref<boolean>(isProEnv());

/** emit事件 */
const emit = defineEmits(['change']);

/** 传递的参数 */
const props = defineProps<{
    searchType?: string
    reRirecturl?: string
    hideMenu?: boolean
}>();

const appNavitageQueryInfo = appStore.appNavitageQueryInfo;
const searchMenuKey = ref<string>(appNavitageQueryInfo?.query || 'SHARE');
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
    searchCount: number
}>({
    loading: false,
    keywords: '',
    searchCount: 0
});

/** 顶部菜单 */
const topMenuList = ref<Array<IMenu>>(getTopMenuList());

/**
 * @function 
 * @desc 切换顶部菜单
 */
const handleSwitchTopMenu = (menu: IMenu) => {
    if (menu.key === topMenuEnum.SHARE) {
        ElMessage({
            message: '暂未开放此功能',
            type: 'warning',
        })
        return;
    }

    if (menu.key === appStore.themeInfo.theme) {
        /**
         * @desc 优化，重复点击，就没必要再执行如下操作
         */
        return;
    }

    Object.assign(searchInfo, { keywords: '' });
    appStore.updateThemeInfo(menu.key);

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
 * @desc 聚集焦点
 */
const handleInputFocus = () => {
    if (!searchInfo.keywords) {
        searchResultList.value = [];
        canShowSearchResultList.value = false;
    } else {
        canShowSearchResultList.value = true;
    }
}

/**
 * @function
 * @desc 如果配置了跳转链接
 */
const handleClickSearchControl = () => {
    if (props.reRirecturl) {
        router.push(props.reRirecturl);
    }
}

/**
 * @function
 * @desc 失去焦点
 */
const handleInputBlur = () => {
    // setTimeout(() => {
    //     canShowSearchResultList.value = false;
    // }, 100);
}

/**
 * @function
 * @desc 点击查询icon，默认加载搜索的第一个结果项
 */
const selectFirstSearchResult = () => {
    if (Array.isArray(searchResultList.value) && searchResultList.value.length > 0) {
        const searchItem = searchResultList.value[0];
        handleSelectSearchItem(searchItem);
    }
}

// const debounceSetSearchResultListValue = debounce((list) => {
//     searchResultList.value = list;
// }, 50)

/**
 * @function
 * @desc 输入内容发生变化
 * @param event 
 */
const handleInputChange = (event: any) => {
    const value = event.target.value.trim();
    if (!value) {
        canShowSearchResultList.value = false;
        return;
    } else {
        canShowSearchResultList.value = true;
    }

    Object.assign(searchInfo, { loading: true });

    apis.fastSearch({
        limit: 15,
        metricName: value,
        source: appStore.themeInfo.theme
    }).then((res: any) => {
        if (res.code === 0) {
            // debounceSetSearchResultListValue(res.data);
            searchResultList.value = res.data;
        }
    }).catch(() => {
        searchResultList.value = [];
        // debounceSetSearchResultListValue([]);
    }).finally(() => {
        searchInfo.searchCount += 1;
        Object.assign(searchInfo, { loading: false });
    });
}

// const handleClickFixSearchList = (event: any) => {
//     const searchId = event.target.getAttribute('dataid');
//     const target = searchResultList.value.find(item => item.id === searchId);
//     if (target) {
//         handleSelectSearchItem(target);
//     }
// }

/**
 * @function
 * @desc 选择查询结果项
 * @param searchItem 
 */
 const handleSelectSearchItem = (searchItem: ISearchItem) => {
    let targetIndicator = {};
    const targetCategory = appStore.appOriginMetricsList.find(originItem => originItem.id === searchItem.categoryId);
    if (targetCategory) {
        targetIndicator = targetCategory.metricList.find(metricItem => metricItem.id === searchItem.id);
    }

    searchInfo.keywords = searchItem.metricName;
    searchResultList.value = [cloneDeep(searchItem)];
    
    /** 选择查询项，更新对应的tree节点选中 */
    appStore.updateSelectedTreeNodeInfo({
        firstCategoryNode: null,
        secondCategoryNode:null,
        indicator: cloneDeep(searchItem),
        action: 'HEADSEARCH'
    })

    emit('change', {
        action: 'search',
        payload: {
            ...searchItem,
            ...pick(targetIndicator, ['isFinancial', 'isLine', 'isPpp'])
        }
    });
}

/**
 * @function
 * @desc 监听点击事件
 */
const listenSearchListClick = (event) => {
    const searchEle = document.querySelector('#FRONTV2_SEARCH_CONTROL');
    const clickEle = event.target;
    if (!searchEle.contains(clickEle)) {
        canShowSearchResultList.value = false;
    }
}

onMounted(() => {
    window.addEventListener('click', listenSearchListClick)
})

onUnmounted(() => {
    window.removeEventListener('click', listenSearchListClick)
})
</script>
<script lang="ts">
export default { name: 'AnalyerHead' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
<style lang="scss">
@import '@/assets/style/analyerTheme.scss';

.highlight-text {
    color: $redColor;
    font-weight: 600;
}
</style>