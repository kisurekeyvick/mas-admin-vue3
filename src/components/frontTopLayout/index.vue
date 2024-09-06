<template>
    <div class="frontTopLayout">
        <div class="frontTopLayout__logo">
            <img 
            :src="usePicture('companyLogo')"
            />
            <span>{{ useLanguage(['components', 'frontTopLayout', 'title']) }}</span>
        </div>
        <div class="frontTopLayout__linkMenu">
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
        <div class="frontTopLayout__search">
            <a-input
                class="search-control"
                size="large"
                v-model:value="searchInfo.keywords" 
                placeholder=""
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
        <div class="frontTopLayout__menu">
            <FrontTopRightMenu />
        </div>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted
} from 'vue';
// import metroLogo from '@/assets/images/common/logo.png';
import FrontTopRightMenu from '@/components/frontTopRightMenu/index.vue';
import { useRouter } from 'vue-router';
import {
    SearchOutlined,
} from '@ant-design/icons-vue';
import apis from '@/api';
import { useLanguage, usePicture } from '@/utils/i18/index.ts';
import type { ISearchInfo } from './config';

const router = useRouter();
const { keywords } = router.currentRoute.value.query;
const queryKeyWords = keywords as string

/** emit事件 */
const emit = defineEmits(['inputKeyDown']);

/**
 * @desc 查询参数
 */
const searchInfo = reactive<ISearchInfo>({
    loading: false,
    keywords: queryKeyWords
});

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
 * @desc 点击enter查询
 * @param event 
 */
const handleInputKeyDownEnter = () => {
    if (!searchInfo.keywords) {
        return;
    }
    
    /** 【埋点】【检索次数】【用户检索词条次数】 */
    try { apis.recordBurialPoint({ searchCount: 1 }); } catch (error) {};
    emit('inputKeyDown', searchInfo.keywords)
}
</script>
<script lang="ts">
export default { name: 'FrontTopLayout' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>