<template>
    <div class="home-left-picList">
        <div class="home-left-picList_title">
            <div class="arrow-container">
                <div class="arrow mirror last"></div>
                <div class="arrow mirror"></div>
                <div class="text-container">图层</div>
                <div class="arrow"></div>
                <div class="arrow last"></div>
            </div>
        </div>

        <div class="piclist">
            <template v-if="loading">
                <a-skeleton-image active />
            </template>
            <template v-else>
                <a-carousel autoplay>
                    <template v-for="(picItem, index) in picList" :key="index">
                        <a-image :preview="{ visible: false }" width="100%" :src="picItem"
                            @click="handleViewPic(picItem)" />
                    </template>
                </a-carousel>
            </template>
        </div>

        <template v-if="imageDialogProps.show">
            <ImageDialog :width="1000" :imgSrc="imageDialogProps.imgSrc" :imgList="imageDialogProps.imgList"
                @close="handleCloseImageDialog" />
        </template>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import type { IWikiItem, IWikiDetail, IWikiProperty, IRelation } from '@/views/frontV2/home/config.ts';
import ImageDialog from '@/components/imageDialog/index.vue';

/** 传递的参数 */
const props = defineProps<{
    wikiDetail: {
        catalog: IWikiItem
        detail: IWikiDetail
        relationList: IRelation[]
    },
    loading: boolean
}>();

/** 图片弹窗 */
const imageDialogProps = reactive<{
  show: boolean
  imgSrc: string
  imgList: string[]
}>({
  show: false,
  imgSrc: '',
  imgList: []
});

const picList = ref<string[]>([])

watch(props, (nextProps) => {
    const { detail } = nextProps.wikiDetail;
    updatePicList(detail);
})

const extractImageTags = (richText: string) => {
    const imgTags = richText.match(/<img[^>]*>/gi);
    const imageSrcs = imgTags ? imgTags.map(tag => {
        const match = tag.match(/src="([^"]*)"/i);
        return match && match[1];
    }) : [];
    return imageSrcs.filter(Boolean);
}

/**
 * @function
 * @desc 更新照片墙
 */
const updatePicList = (detail: IWikiDetail | null) => {
    if (detail?.properties.length === 0) {
        return;
    }

    picList.value = detail!.properties.map(property => extractImageTags(property.propertyValue)).filter(i => i.length > 0).flat();
}

/**
 * @function
 * @desc 点击查看图片
 * @param event 
*/
const handleViewPic = (picItem: string) => {
  Object.assign(imageDialogProps, { 
    show: true, 
    imgSrc: picItem,
    imgList: [...picList.value]
  });
}

/**
 * @function
 * @desc 关闭图片弹窗
 */
const handleCloseImageDialog = () => {
  Object.assign(imageDialogProps, { show: false });
}

</script> 
<script lang="ts">
export default { name: 'FrontV2HomeLeftPicList' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
