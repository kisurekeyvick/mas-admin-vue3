<template>
    <div class="home-center-content">
        <div class="wiki-content">
          <template v-if="loading || !wikiDetail.detail">
              <div class="wiki-content__item">
                <a-skeleton-avatar active />
                <a-skeleton active />
              </div>
              <div class="wiki-content__item">
                <a-skeleton-avatar active />
                <a-skeleton active />
              </div>
              <div class="wiki-content__item">
                <a-skeleton-avatar active />
                <a-skeleton active />
              </div>
              <div class="wiki-content__item">
                <a-skeleton-avatar active />
                <a-skeleton active />
              </div>
          </template>
          <template v-else>
            <template 
                v-for="(item, index) in wikiDetail.detail.properties" 
                v-bind:key="item.hash"
            >
                <div 
                    class="wiki-content__item" 
                    :id="item.hash"
                >
                    <div class="block-title">
                        <span>{{ item.readableName }}</span>
                    </div>
                    
                    <div class="block-content" v-html="item.propertyValue" @click="handleViewPic" />
                </div>
            </template>
          </template>
        </div>

        <template v-if="imageDialogProps.show">
            <ImageDialog 
                :imgSrc="imageDialogProps.imgSrc"
                @close="handleCloseImageDialog"
            />
        </template>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted
} from 'vue';
import { useAppStore } from '@/stores/app.ts';
import IconFont from '@/components/routerIcon/index';
import ImageDialog from '@/components/imageDialog/index.vue';
import type { IWikiItem, IWikiDetail, IWikiProperty, IRelation } from '@/views/frontV2/home/config.ts';
import type { IWiki } from './config';

/** app Store */
const appStore = useAppStore();

/** 传递的参数 */
const props = defineProps<{
    wikiDetail: IWiki,
    loading: boolean
}>();

/** 图片弹窗 */
const imageDialogProps = reactive<{
  show: boolean
  imgSrc: string
}>({
  show: false,
  imgSrc: ''
});

/**
 * @function
 * @desc 点击查看图片
 * @param event 
 */
const handleViewPic = (event: MouseEvent) => {
  const target  = event.target as HTMLImageElement
  const { nodeName } = target!;
  if (nodeName !== 'IMG') {
    return;
  }

  const imgSrc = target.src;
  Object.assign(imageDialogProps, { 
    show: true, imgSrc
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
export default { name: 'FrontV2HomeCenterContent' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
<style lang="scss">
.home-center-content {
  .block-content {
    //  font-size: 18px; // 如果没有设置就覆盖字体大小
    // font-weight: 800; // 强制粗体
    //  p, span {
    //    font-weight: 800; // 强制粗体
    //  }     
  }
}
</style>