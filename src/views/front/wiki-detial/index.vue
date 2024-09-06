<template>
  <div 
    class="frontWiki-detail"
    v-watermark=watermarkValue
  >
    <div class="wiki-top">
      <FrontTopLayout 
        @inputKeyDown="handleInputKeyDownEnter"
      />
    </div>

    <template v-if="loading">
      <div class="wiki-skeleton">
        <a-skeleton active />
        <a-skeleton active />
        <a-skeleton active />
        <a-skeleton active />
        <a-skeleton active />
      </div>
    </template>
    <template v-else>
      <div class="wiki-content">
        <!-- <template v-if="relationList.length > 0"> -->
          <div class="wiki-content__relation">
            <p class="wiki-content__relation-title">
              <apartment-outlined />
              关联词条
            </p>
            <template 
              v-for="relation in relationList"
              :key="relation.key"
            >
              <p class="wiki-content__relation-name" @click="navigateToWikiDetail(relation)">
                {{ relation.name }}</p>
            </template>
          </div>
        <!-- </template> -->

        <div class="wiki-content__title"
          :style="{
            color: wikiDetail.color,
            borderBottom: `4px solid ${wikiDetail.color}`
          }"
        >
          {{ wikiDetail.name }}
        </div>
        <div class="wiki-content__info">
          <div>创建时间：{{ wikiDetail.createTimeFormat }}</div>
          <div class="wiki-content__info-viewcnt">
              浏览：{{ wikiDetail.viewCnt }}
          </div>
        </div>
        <template 
              v-for="(item, index) in wikiDetail.properties" 
              v-bind:key="item.hash"
          >
              <div 
                  class="wiki-content__item" 
                  :id="item.hash"
              >
                  <div class="wiki-content__item-top">
                      <div class="content-tag">
                          <template v-if="item.icon">
                              <image
                                  :src="item.icon"
                                  class="content-tag__img"
                              />
                          </template>
                          <template v-else>
                              <IconFont type="icon-tag" />
                          </template>
                          <span class="content-tag__order">{{ index + 1 }}</span>
                      </div>
                      <span class="hash-name" :style="{
                          color: item.color
                      }">{{ item.readableName }}</span>
                  </div>
                  
                  <div v-html="item.propertyValue" @click="handleViewPic" />
              </div>
          </template>
      </div>

      <div class="anchor-layout">
        <AnchorLayout
          :anchorList="anchorList"
        />
      </div>
      
    </template>    

    <template v-if="wikiFeedbackProps.show">
      <WikiFeedbackDialog 
        :term-id="wikiFeedbackProps.termId"
        @close="handleCloseWikiFeedback"
        @submit="handleSubmitWikiFeedback"
      />
    </template>

    <template v-if="imageDialogProps.show">
      <ImageDialog 
        :imgSrc="imageDialogProps.imgSrc"
        @close="handleCloseImageDialog"
      />
    </template>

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
          <IconFont :type="iconList.feedBack" />
        </a-tooltip>
      </div>
      <!-- 收藏 -->
      <div
        class="fix-btn__item" 
        @click="starWiki"
        :class="{ 'select': wikiDetail.isStar }"
      >
        <a-tooltip placement="left">
          <template #title>
            <span>收藏</span>
          </template>
          <IconFont :type="iconList.starWiki" />
        </a-tooltip>
      </div>

      <!-- 点赞 -->
      <div
        class="fix-btn__item" 
        @click="likeWiki"
        :class="{ 'select': wikiDetail.isLike }"
      >
        <a-tooltip placement="left">
          <template #title>
            <span>点赞</span>
          </template>
          <IconFont :type="iconList.likeWiki" />
          <block v-if="wikiDetail.likesCnt">
            <text class="like-count">{{ wikiDetail.likesCnt }}</text>
          </block>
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
          <IconFont :type="iconList.downloadWiki" />
        </a-tooltip>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch,
  onUnmounted
} from 'vue';
import { useRouter } from 'vue-router';
import { message as Message } from 'ant-design-vue'
import apis from '@/api';
import { localStorage } from '@/utils/storage/index';
import { StorageListEnum } from '@/utils/enums/storage';
import FrontTopLayout from '@/components/frontTopLayout/index.vue';
import { ApartmentOutlined } from '@ant-design/icons-vue';
import type { IWikiDetail, IWikiProperty, IIconList, IAnchor, IRelation } from './config';
import { pick, cloneDeep } from 'lodash';
import WikiFeedbackDialog from '@/views/front/wiki-detial/wikiFeedbackDialog/index.vue';
import AnchorLayout from '@/components/anchorLayout/index.vue';
import ImageDialog from '@/components/imageDialog/index.vue';
import dayjs from 'dayjs';

const userInfo = localStorage.get(StorageListEnum.USERINFO)!;

const router = useRouter();
let wikiId = router.currentRoute.value.query.wikiId;

/** 水印数据 */
const watermarkValue = reactive<{
  text: string
  className: string
}>({
  text: userInfo?.value?.userId || '',
  className: 'WIKI-WATER-MARK'
});

/** 反馈弹窗信息 */
const wikiFeedbackProps = reactive<{
  show: boolean
  termId: string
}>({
  show: false,
  termId: wikiId as string
})

/** 图片弹窗 */
const imageDialogProps = reactive<{
  show: boolean
  imgSrc: string
}>({
  show: false,
  imgSrc: ''
});

/** 词条详情数据 */
const wikiDetail = reactive<IWikiDetail>({
  id: '',
  /** 词条的名称 */
  name: '',
  properties: [],
  /** 喜欢数量 */
  likesCnt: 0,
  /** 是否收藏了 */
  isStar: false,
  /** 是否点赞了 */
  isLike: false,
  /** 创建时间 */
  createTime: '',
  /** 观看数量 */
  viewCnt: 0,
  color: ''
});

/** 关联关系 */
const relationList = ref<IRelation[]>([]);

/** 锚点列表 */
const anchorList = ref<IAnchor[]>([]);

/** 加载中 */
const loading = ref<boolean>(false);

/** icon列表数据 */
const iconList = reactive<IIconList>({
  feedBack: 'icon-error-correction',
  starWiki: 'icon-star',
  likeWiki: 'icon-like',
  downloadWiki: 'icon-download'
})

watch(() => router.currentRoute.value.query, (newValue, oldValue)=> {
  if (newValue.wikiId !== oldValue.wikiId) {
    /** 重新加载 */
    getWikiDetail();
  }
})

/**
 * @function
 * @desc 反馈
 */
const feedBack = () => {
  Object.assign(wikiFeedbackProps, { show: true });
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
 * @desc 搜藏
 */
const starWiki = () => {
  const { isStar } = wikiDetail;
  const nextValue = !isStar;
  const message = nextValue ? '收藏成功！' : '取消收藏';
  const apiRequest = nextValue ? apis.wikiFavorite : apis.cancelWikiFavorite;

  apiRequest({ id: wikiId }).then((res: any) => {
    if (res.code === 0) {
                   
      Object.assign(wikiDetail, { isStar: nextValue });
      Object.assign(iconList, {
        starWiki: nextValue ? 'icon-star-full' : 'icon-star'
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
  const { isLike, likesCnt } = wikiDetail;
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
          
          Object.assign(wikiDetail, { 
              isLike: nextValue,
              likesCnt: nextLikeCount
          });

          Object.assign(iconList, {
            likeWiki: nextValue ? 'icon-like-full' : 'icon-like'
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
  apis.exportWikiDetail({
    wikiId: wikiDetail.id,
    fileName: wikiDetail.name
  });
}

/**
 * @function
 * @desc 加载我对改词条的详情状态
 */
const getWikiForMyInfo = () => {
  apis.getWikiForMyInfo({ id: wikiId }).then((res: any) => {
      const { code, data } = res;
      if (code === 0 && data) {
          const { likeFlag, favoritesFlag } = data;
          const isStar = favoritesFlag === 1;
          const isLike = likeFlag === 1;

          Object.assign(iconList, {
            starWiki: isStar ? 'icon-star-full' : 'icon-star',
            likeWiki: isLike ? 'icon-like-full' : 'icon-like'
          });

          Object.assign(wikiDetail, {
              isStar,
              isLike
          });
      }
  });
}

/**
 * @function
 * @desc 获取wiki详情
 */
const getWikiDetail = () => {
  loading.value = true;
  apis.getWikiDetail({ id: wikiId }).then((res: any) => {
    if (res.code === 0) {
      const {properties, createTime, relations } = res.data;
      const sortedProperties = properties.sort((x: IWikiProperty, y: IWikiProperty) => Number(x.order) - Number(y.order))

      /** 锚点列表更新 */
      anchorList.value = sortedProperties.map((item: IWikiProperty) => {
        return {
          title: item.readableName,
          key: item.identityName
        }
      });

      /** wiki内容更新 */
      Object.assign(wikiDetail, {
        ...res.data,
        properties: sortedProperties.map((item: IWikiProperty) => {
          item.hash = item.identityName
          return item
        }),
        createTimeFormat: dayjs(createTime).format('YYYY-MM-DD HH:mm')
      });

      relationList.value = relations;

      /** 加载我对改词条的详情状态 */
      getWikiForMyInfo();
    }

    loading.value = false;
  }).catch(() => {
    loading.value = false;
  });

  /** 更新水印 */
  watermarkValue.text = userInfo.value.userName
}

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

/**
 * @function
 * @desc 关联词条跳转对应详情页面
 * @param relation 
 */
const navigateToWikiDetail = (relation: IRelation) => {
  wikiId = relation.id;
  /** 【埋点】【阅览次数】【用户阅览词条详情次数】 */
  try { apis.recordBurialPoint({ readCount: 1 }); } catch (error) {};
  router.replace({ path: `/front/wikiDetail`, query: {
      wikiId: relation.id
  } });
}

/**
 * @function
 * @desc 点击enter查询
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
  getWikiDetail();
});

onUnmounted(() => {
  const waterMark = document.querySelector('.WIKI-WATER-MARK');
  const root = document.getElementById('app')
  waterMark && root && root.removeChild(waterMark);
});
</script>
<script lang="ts">
export default { name: 'FrontWikiDetail' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>