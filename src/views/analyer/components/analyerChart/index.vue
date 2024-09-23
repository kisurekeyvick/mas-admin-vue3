<template>
  <div class="analyer-ChartControl">
    <template v-if="spinning">
      <a-skeleton active />
      <a-skeleton active />
      <a-skeleton active />
    </template>

    <template v-if="appStore.appChatViewType === chatViewTypeEnum.CHART && !spinning">
      <div id="analyerChart" 
          :style="{
              height: 'calc(100vh - 220px)',
              width: '100%'
          }"
      />
    </template>
    <template v-else-if="appStore.appChatViewType === chatViewTypeEnum.TABLE && !spinning">
      <a-table 
        :dataSource="tableDataSource" 
        :columns="tableColumns"
        :scroll="{ x: 1100, y: 'calc(100vh - 270px)' }"
        :pagination="false"
      />
    </template>
  </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch, h,
  markRaw
} from 'vue';
import { debounce } from 'lodash';
import * as echarts from 'echarts';
import type { ECharts } from 'echarts';
import { chatViewTypeEnum } from '@/views/analyer/components/analyerSetting/config.ts';
import { useAppStore } from '@/stores/app.ts';
import { LoadingOutlined } from '@ant-design/icons-vue';
import { buildMockData, getMockData, getAnalyerChartOption } from './config';
import type { ITableColumn, ITableDataItem } from './config';

/** 传递的参数 */
const props = defineProps<{
  rangeTime: number[]
}>();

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
const tableDataSource = ref<Array<ITableDataItem>>([]);

/** chat数据 */
const chrtRef = ref<ECharts | null>(null)

const listenWhenWindowSizeChange = debounce(() => {
  chrtRef && chrtRef!.value!.resize();
}, 500);

/**
 * @function
 * @desc 绘制图表
 */
const renderChart = () => {
  const canvasDom = document.querySelector('#analyerChart') as HTMLElement;
  const option = getAnalyerChartOption({
    dataList: tableDataSource.value,
    themeInfo: appStore.themeInfo,
    localCityName: '上海'
  });

  console.log('option', option)

  if (canvasDom) {
      chrtRef.value = markRaw(echarts.init(canvasDom));
      chrtRef.value.setOption(option);
  }
}

/**
 * @desc 监听图表视图展示类型发生变化
 */
watch(() => appStore.appChatViewType, (value) => {
  spinning.value = true;

  if (value === chatViewTypeEnum.CHART) {
    window.addEventListener('resize', listenWhenWindowSizeChange);
    setTimeout(() => { renderChart(); }, 500);
  } else {
    window.removeEventListener('resize', listenWhenWindowSizeChange)
  }

  setTimeout(() => {
    spinning.value = false;
  }, 300);
}, { immediate: true });

watch(() => appStore.themeInfo, (value) => {
  if (appStore.appChatViewType === chatViewTypeEnum.CHART) {
    setTimeout(() => { renderChart(); }, 500);
  }
}, { immediate: true })

watch(() => props.rangeTime, (rangeTime) => {
  if (Array.isArray(rangeTime)) {
    loadData();
    renderChart();
  }
})

/**
 * @function
 * @desc 加载数据
 */
const loadData = () => {
  const { nextColumn, dataSource } = buildMockData(props.rangeTime);
  tableColumns.value = nextColumn;
  tableDataSource.value = dataSource;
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
<style lang="scss">
@import './echart.scss';
</style>