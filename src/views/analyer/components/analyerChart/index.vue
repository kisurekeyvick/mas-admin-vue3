<template>
  <div class="analyer-ChartControl">
    <template v-if="spinning">
      <a-skeleton active />
      <a-skeleton active />
    </template>

    <template v-if="appStore.appChatViewType === chatViewTypeEnum.CHART && !spinning">
      CHART
    </template>
    <template v-else-if="appStore.appChatViewType === chatViewTypeEnum.TABLE && !spinning">
      <a-table 
        :dataSource="dataSource" 
        :columns="columns"
      />
    </template>
  </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch, h
} from 'vue';
import { chatViewTypeEnum } from '@/views/analyer/components/analyerSetting/config.ts';
import { useAppStore } from '@/stores/app.ts';
import { LoadingOutlined } from '@ant-design/icons-vue';

/** app Store */
const appStore = useAppStore();

/** spin数据 */
const indicator = h(LoadingOutlined, {
  style: {
    fontSize: '24px',
  },
});
const spinning = ref<boolean>(false);

/** table数据 */
const dataSource = [
  {
    key: '1',
    name: '胡彦斌',
    age: 32,
    address: '西湖区湖底公园1号',
  },
  {
    key: '2',
    name: '胡彦祖',
    age: 42,
    address: '西湖区湖底公园1号',
  },
];

const columns = [
  {
    title: '姓名',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: '年龄',
    dataIndex: 'age',
    key: 'age',
  },
  {
    title: '住址',
    dataIndex: 'address',
    key: 'address',
  },
];

watch(() => appStore.appChatViewType, () => {
  spinning.value = true;

  setTimeout(() => {
    spinning.value = false;
  }, 300);
});
</script>
<script lang="ts">
export default { name: 'AnalyerChart' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>