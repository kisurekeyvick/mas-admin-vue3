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
      <el-table
        :data="elTableDataRef"
        style="width: 100%" 
        :height="'calc(100vh - 270px)'"
        :pagination="false"
      > 
        <template v-for="col in elTableColumnsRef" :key="col.prop">
          <template v-if="col.fixed">
            <el-table-column
              :prop="col.prop"
              :label="col.label"
              :fixed="col.fixed"
            />
          </template>
          <template v-else>
            <el-table-column
              :prop="col.prop"
              :label="col.label"
            />
          </template>
        </template>
      </el-table>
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
import type { ITableColumn, ITableDataItem, IChartDataItem } from './config';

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
const elTableColumnsRef = ref<ITableColumn[]>([]);
const elTableDataRef = ref<any>([]);

/** chat数据 */
const chrtRef = ref<ECharts | null>(null)
const chartDataRef = ref<Array<IChartDataItem>>([]);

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
    dataList: chartDataRef.value,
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
  const { elTableColumns, chartData, elTableData } = buildMockData(props.rangeTime);
  
  /** table数据结构 */
  elTableColumnsRef.value = elTableColumns;
  elTableDataRef.value = elTableData;

  /** 图表数据结构 */
  chartDataRef.value = chartData;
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