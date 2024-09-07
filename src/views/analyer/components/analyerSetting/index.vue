<template>
    <div class="analyer-setting">
      <a-button type="primary">设置</a-button>

      <a-tooltip placement="top">
        <template #title>
          <span>点击切换视图</span>
        </template>
        <div class="chatView-button" @click="handleChangeChatView">
          <template v-if="chatViewType === chatViewTypeEnum.CHART">
            <IconFont type="icon-chart" />
          </template>
          <template v-else-if="chatViewType === chatViewTypeEnum.TABLE">
            <IconFont type="icon-table" />
          </template>
        </div>
      </a-tooltip>      
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import IconFont from '@/components/routerIcon/index';
import { useAppStore } from '@/stores/app.ts';
import { chatViewTypeEnum } from './config';

/** app Store */
const appStore = useAppStore();

const chatViewType = ref<string>(appStore.appChatViewType);

/**
 * @function
 * @desc 切换图表类型
 */
const handleChangeChatView = () => {
  const nextChatViewType = chatViewType.value === chatViewTypeEnum.CHART ? chatViewTypeEnum.TABLE : chatViewTypeEnum.CHART;
  appStore.updateChatViewType(nextChatViewType);
  chatViewType.value = nextChatViewType;
}
</script>
<script lang="ts">
export default { name: 'AnalyerSetting' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>