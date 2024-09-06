<template>
    <div class="home-left-anchor wiki-Anchor">
        <div class="wiki-Anchor_title">
            <div class="arrow-container">
                <div class="arrow mirror last"></div>
                <div class="arrow mirror"></div>
                <div class="text-container">导航</div>
                <div class="arrow"></div>
                <div class="arrow last"></div>
            </div>
        </div>

        <div class="wiki-Anchor_list">
            <template v-if="loading">
                <a-skeleton active />
                <a-skeleton active />
            </template>
            <template v-else>
                <template 
                    v-for="(navItem, index) in anchorList"
                    :key="navItem.key"
                >
                    <div 
                        class="wiki-Anchor_list-item"
                        :class="{ 'active': navItem.key === appStore.appWikiAnchorMenu }"
                        @click="anchorClick(navItem, index)"
                    >
                        <span>{{ navItem.title }}</span>
                    </div>
                </template>
            </template>
        </div>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import { useAppStore } from '@/stores/app.ts';
import type { IWikiItem, IWikiDetail, IWikiProperty, IRelation } from '@/views/frontV2/home/config.ts';
import type { IAnchorList } from './config';
import { debounce } from 'lodash';

/** app Store */
const appStore = useAppStore();

/** 距离顶部高度 */
const scrollTopValueRef = ref<number>(0);

/** 传递的参数 */
const props = defineProps<{
    wikiDetail: {
        catalog: IWikiItem | null
        detail: IWikiDetail | null
        relationList: IRelation[]
    },
    loading: boolean
}>();

/** wiki导航 */
const anchorList = ref<IAnchorList>([]);
const anchorCoordinateList = ref<Array<{
    key: string
    scrollTop: number
}>>([]);
const isMenuClick = ref<boolean>(false);

/**
 * @function
 * @desc 点击锚点
 */
const anchorClick = (navItem: IAnchorList[0], index: number) => {
    isMenuClick.value = true;
    
    const { key } = navItem;
    //     const targetEle = document.querySelector(`#${key}`);
    //     targetEle && targetEle.scrollIntoView();
    if (index === 0) {
        const id = 'FRONTV2_HOME';
        const targetEle = document.querySelector(`#${id}`);
        targetEle && targetEle.scrollIntoView();
    } else {
        const targetEle: HTMLElement = document.querySelector(`#${key}`);
        const targetDistanceY = targetEle.getBoundingClientRect().y;

        const rootEle = document.querySelector('#app');
        const rootEleY = rootEle.getBoundingClientRect().y;
        
        const homeSearchStickyDom = document.querySelector('#HOME_SEARCH_STICKR');
        const homeSearchStickyHeight = homeSearchStickyDom.clientHeight;
        const scrollTopOffset = rootEle.scrollTop;
        const newScrollTop = targetDistanceY + scrollTopOffset - rootEleY - homeSearchStickyHeight - 10;
        rootEle.scrollTop = newScrollTop;
    }

    /** 更新wiki锚点 */
    appStore.appUpdateWikiAnchorMenu(key);
}

/**
 * @function
 * @desc 更新导航
 * @param detail 
 */
const updateAnchorList = (detail: IWikiDetail | null) => {
    if (detail?.properties.length === 0) {
        return;
    }

    anchorList.value = detail?.properties.map(item => ({
        title: item.readableName,
        key: item.identityName,
        content: '<p> <p>'
    }));

    if (anchorList.value.length > 0) {
        appStore.appUpdateWikiAnchorMenu(anchorList.value[0].key);
    }
}

/**
 * @function
 * @desc 更新锚点坐标参数
 */
// const updateAnchorScrollTopList = () => {
//     const homeSearchStickyDom = document.querySelector('#HOME_SEARCH_STICKR');
//     const homeSearchStickyHeight = homeSearchStickyDom.clientHeight;
//     // const homeCenterTopDom = document.querySelector('.home-center-top');
//     // const homeCenterTopHeight = homeCenterTopDom.clientHeight;
//     const height = homeSearchStickyHeight + 80;// + homeCenterTopHeight;
//     scrollTopValueRef.value = height;

//     anchorCoordinateList.value = anchorList.value.map(item => {
//         const dom: HTMLElement = document.querySelector(`#${item.key}`);
//         return {
//             key: item.key,
//             scrollTop: dom.offsetTop + height
//         }
//     });

//     console.log('anchorCoordinateList.value', anchorCoordinateList.value)
// }

watch(props, (nextProps) => {
    const { detail } = nextProps.wikiDetail;
    updateAnchorList(detail);
});

const debounceUpdateAnchorWhenScroll = debounce(() => {
    const homeSearchStickyDom = document.querySelector('#HOME_SEARCH_STICKR');
    const homeSearchStickyHeight = homeSearchStickyDom.clientHeight;
    const height = homeSearchStickyHeight ;

    const items = Array.from(document.querySelectorAll('.wiki-content__item'));
    if (items.length === 0) {
        return;
    }

    items.sort((a, b) => a.getBoundingClientRect().y - b.getBoundingClientRect().y);

    let key = items[0].id;
    for (let index = 0; index < items.length; index++) {
        const item = items[index];
        const distanceY = item.getBoundingClientRect().y;

        if (distanceY >= height) {
            if (distanceY < height + 120 ) {
                key = item.id;
            } 
        break;
        }else{
            key = item.id;
        }
    }
    appStore.appUpdateWikiAnchorMenu(key);

}, 30);

const listenScrollChange = (e) => {
    if (isMenuClick.value) {
        isMenuClick.value = false;
        return;
    }
    
    debounceUpdateAnchorWhenScroll();
}

onMounted(() => {
    const rootEle = document.querySelector('#app');
    rootEle.addEventListener('scroll', listenScrollChange);
})

</script>
<script lang="ts">
export default { name: 'FrontV2HomeLeftAnchor' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
