<template>
    <div class="home-center-top">
        <template v-if="loading || !appStore.appWikiDictInfo.dict">
            <a-skeleton active />
        </template>
        <template v-else-if="appStore.appWikiDictInfo.dict">
            <div class="wiki-mainTitle">
                <span>{{ appStore.appWikiDictInfo.dict.en }}</span>
            </div>
            <div class="wiki-subInfo">
                <!-- <span class="wiki-subInfo_title">释义:</span>
                <br/> -->
                <span  class="wiki-subInfo_paraphrase"  >{{ appStore.appWikiDictInfo.dict.paraphrase }}</span>
            </div>
            <div
                class="wiki-relation"
            >
                <span>关联词条:</span>
                <br/>
                <span 
                    class="wiki-relation_linkName" 
                    @click="navigateToWikiDetail"
                >
                    {{ appStore.appWikiDictInfo.dict.termName }}
                </span>
            </div>
        </template>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import { DownOutlined, LinkOutlined, FrownOutlined, FrownFilled } from '@ant-design/icons-vue';
import IconFont from '@/components/routerIcon/index';
import dayjs from 'dayjs';
import { message as Message, notification } from 'ant-design-vue';
import { topMenuEnum } from '@/components/frontV2Search/config.ts';
import { useAppStore } from '@/stores/app.ts';

/** app Store */
const appStore = useAppStore();

/** 传递的参数 */
const props = defineProps<{
    loading: boolean
}>();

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
const navigateToWikiDetail = () => {
    appStore.appUpdateTopMenu(topMenuEnum.WIKI)
}

</script>
<script lang="ts">
export default { name: 'FrontV2HomeCenterDictTop' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
