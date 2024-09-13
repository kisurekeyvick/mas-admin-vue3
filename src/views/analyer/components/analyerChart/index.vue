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
        :dataSource="tableDataSource" 
        :columns="tableColumns"
        :scroll="{ x: 1320, y: 'calc(100vh - 290px)' }"
        :pagination="false"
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
import { buildColumnData, getMockData } from './config';
import type { ITableColumn } from './config';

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
const tableColumns = ref<ITableColumn[]>([]);
const tableDataSource = ref<any[]>([]);

watch(() => appStore.appChatViewType, () => {
  spinning.value = true;

  setTimeout(() => {
    spinning.value = false;
  }, 300);
});

/**
 * @function
 * @desc 加载数据
 */
const loadData = () => {
  const nextColumn = buildColumnData();
  tableColumns.value = nextColumn;
  tableDataSource.value = getMockData();
}

onMounted(() => {
  loadData();
})
</script>
<script lang="ts">
export default { name: 'AnalyerChart' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>