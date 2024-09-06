<template>
    <div class="home-center-top">
        <template v-if="loading || !wikiDetail.catalog">
            <a-skeleton active />

            <div class="wiki-relation">
                <a-skeleton-avatar />
                <a-skeleton-button />
                <a-skeleton-button />
            </div>
        </template>
        <template v-else>
            <div class="wiki-subTitle">{{ wikiDetail.catalog?.directory?.name }}</div>
            <div class="wiki-subInfo">
                <span>更新日期:</span>
                <span>{{ timeFormat(wikiDetail.catalog?.directory?.updateTime) }}</span>
            </div>
            <div class="wiki-mainTitle">
                <span>{{ wikiDetail.catalog.name }}</span>

                <!-- <a-tooltip placement="top">
                    <template #title>
                        <span>点赞</span>
                    </template>

                    <span 
                        class="wiki-count like"
                        @click="likeWiki"
                    >
                        <IconFont class="icon-font" :type="wikiToMeInfo.isLike ? 'icon-like-full': 'icon-like'" />
                        <template v-if="wikiToMeInfo.likesCnt">
                            <span class="wiki-count_point">{{ wikiToMeInfo.likesCnt }}</span>
                        </template>
                    </span>
                </a-tooltip>
                
                <a-tooltip placement="top">
                    <template #title>
                        <span>收藏</span>
                    </template>

                    <span 
                        class="wiki-count favorite"
                        @click="starWiki"    
                    >
                        <IconFont class="icon-font" :type="wikiToMeInfo.isStar ? 'icon-star-full' : 'icon-star'" />
                        <template v-if="wikiToMeInfo.favoritesCnt">
                            <span class="wiki-count_point">{{ wikiToMeInfo.favoritesCnt }}</span>
                        </template>
                    </span>
                </a-tooltip> -->
            </div>
            <div 
                v-if="wikiDetail.relationList.length > 0" 
                class="wiki-relation"
            >
                <span>关联词条:</span>
                
                <template 
                    v-for="relation in wikiDetail.relationList"
                    :key="relation.key"
                >
                    <span 
                        class="wiki-relation_linkName" 
                        @click="navigateToWikiDetail(relation)"
                    >
                        {{ relation.name }}
                    </span>
                </template>
            </div>
            <div class="fix-btn">
                <!-- 反馈 -->
                <div
                    class="fix-btn__item" 
                    @click="feedBack"
                >
                    <a-tooltip placement="left">
                    <template #title>
                        <span>反馈</span>
                    </template>
                    <IconFont type="icon-feedback" />
                    </a-tooltip>
                </div>

                <!-- 下载 -->
                <div
                    class="fix-btn__item" 
                    @click="downloadWiki"
                >
                    <a-tooltip placement="left">
                    <template #title>
                        <span>下载</span>
                    </template>
                    <IconFont type="icon-download" />
                    </a-tooltip>
                </div>
            </div>
        </template>

        <template v-if="wikiFeedbackProps.show">
            <WikiFeedbackDialog 
                :term-id="wikiFeedbackProps.termId"
                @close="handleCloseWikiFeedback"
                @submit="handleSubmitWikiFeedback"
            />
            </template>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import { DownOutlined, LinkOutlined, FrownOutlined, FrownFilled } from '@ant-design/icons-vue';
import IconFont from '@/components/routerIcon/index';
import apis from '@/api';
import dayjs from 'dayjs';
import { message as Message, notification } from 'ant-design-vue'
import { useAppStore } from '@/stores/app.ts';
import WikiFeedbackDialog from '@/views/front/wiki-detial/wikiFeedbackDialog/index.vue';
import { getWikiDirectoryInfo } from '@/utils/common/index';
import type { IRelation } from '@/views/frontV2/home/config.ts';
import type { IWiki } from './config';

/** app Store */
const appStore = useAppStore();

/** 传递的参数 */
const props = defineProps<{
    wikiDetail: IWiki,
    loading: boolean
}>();

/** 我对wiki的一些情况 */
const wikiToMeInfo = ref<{
    isStar: boolean
    favoritesCnt: number
    isLike: boolean
    likesCnt: number
    wikiId: string
}>({
    /** 是否收藏了 */
    isStar: false,
    favoritesCnt: 0,
    /** 是否点赞了 */
    isLike: false,
    likesCnt: 0,
    wikiId: ''
})

/** 反馈弹窗信息 */
const wikiFeedbackProps = reactive<{
  show: boolean
  termId: string
}>({
  show: false,
  termId: ''
})

/**
 * @function
 * @desc 时间format
 * @param time 
 */
const timeFormat = (time: string) => {
    return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
}

/**
 * @function
 * @desc 切换到关联词条
 * @param relation 
 */
const navigateToWikiDetail = (relation: IRelation) => {
    const directoryInfo = getWikiDirectoryInfo({
        wikiId: relation.id,
        appWikiTreeList: appStore.appWikiTreeList
    });
    
    appStore.appUpdateWikiInfo({
        directoryInfo,
        wikiId: relation.id
    });
}

/**
 * @function
 * @desc 搜藏
 */
const starWiki = () => {
    const { isStar, wikiId, favoritesCnt } = wikiToMeInfo.value;
    const nextValue = !isStar;
    const message = nextValue ? '收藏成功！' : '取消收藏';
    const apiRequest = nextValue ? apis.wikiFavorite : apis.cancelWikiFavorite;

    apiRequest({ id: wikiId }).then((res: any) => {
        if (res.code === 0) {
            let nextStarCount = favoritesCnt;

            if (nextValue) {
                nextStarCount += 1;
            } else {
                nextStarCount -= 1;
                nextStarCount < 0 && (nextStarCount = 0);
            }

            Object.assign(wikiToMeInfo.value, { 
                isStar: nextValue,
                favoritesCnt: nextStarCount
            });
            Message.success(message);

            /** 【埋点】【用户收藏次数】 */
            if (nextValue) {
                try { apis.recordBurialPoint({ favoriteCount: 1 }); } catch (error) {};
            }
        }
    });
}

/**
 * @function
 * @desc 喜欢
 */
const likeWiki = () => {
    const { isLike, likesCnt, wikiId } = wikiToMeInfo.value;
    const nextValue = !isLike;
    const message = nextValue ? '点赞成功！' : '取消点赞';
    const apiRequest = nextValue ? apis.wikiLike : apis.cancelWikiLike;

    apiRequest({ id: wikiId }).then((res: any) => {
        if (res.code === 0) {
            let nextLikeCount = likesCnt;
            
            if (nextValue) {
                nextLikeCount += 1;
            } else {
                nextLikeCount -= 1;
                nextLikeCount < 0 && (nextLikeCount = 0);
            }
            
            Object.assign(wikiToMeInfo.value, { 
                isLike: nextValue,
                likesCnt: nextLikeCount
            });

            Message.success(message);

            /** 【埋点】【用户收藏次数】 */
            if (nextValue) {
                try { apis.recordBurialPoint({ likeCount: 1 }); } catch (error) {};
            }
        }
    });
}

/**
 * @function
 * @desc 下载词条
 */
const downloadWiki = () => {
    notification.info({
        message: '提示',
        description: '词条正在下载中...',
    });

    const wikiDetail = props.wikiDetail;
    apis.exportWikiDetail({
        wikiId: wikiDetail.detail.id,
        fileName: wikiDetail.detail.name
    });
}

/**
 * @function
 * @desc 反馈
 */
const feedBack = () => {
    const wikiDetail = props.wikiDetail;
    Object.assign(wikiFeedbackProps, { show: true, termId: wikiDetail.detail.id });
}

/**
 * @function
 * @desc 关闭反馈弹窗
 */
const handleCloseWikiFeedback = () => {
    Object.assign(wikiFeedbackProps, { show: false });
}

/**
 * @function
 * @desc 完成反馈弹窗
 */
const handleSubmitWikiFeedback = () => {
  handleCloseWikiFeedback();
}

/**
 * @function
 * @desc 加载我对改词条的详情状态
 */
const getWikiForMyInfo = () => {
    const wikiDetail = props.wikiDetail;
    apis.getWikiForMyInfo({ id: wikiDetail.detail.id }).then((res: any) => {
        const { code, data } = res;
        if (code === 0 && data) {
            const { likeFlag, favoritesFlag } = data;
            const isStar = favoritesFlag === 1;
            const isLike = likeFlag === 1;

            Object.assign(wikiToMeInfo.value, {
                isStar,
                isLike
            });
        }
    });
}

watch(() => props.wikiDetail, (wikiDetail) => {
    if (wikiDetail?.catalog) {
        const { likesCnt, favoritesCnt } = wikiDetail?.catalog;
        Object.assign(wikiToMeInfo.value, {
            likesCnt, favoritesCnt,
            wikiId: wikiDetail.detail.id
        });
    }

    if (!appStore.appWikiLoading && wikiDetail?.detail?.id) {
        getWikiForMyInfo();
    }
});

</script>
<script lang="ts">
export default { name: 'FrontV2HomeCenterTop' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
