<template>
    <div class="analyer" :class="[themeInfo.theme]">
        <div class="analyer-search">
          <AnalyerHead 
            @change="handleSearchChange"
          />
        </div>
        <div class="analyer-center">
          <div class="analyer-center_content">
            <div class="content-config">
              <AnalyerYearSelect 
                :theme="themeInfo.theme"
                @change="handleYearChange"
              />
              <span class="appChartTitle">{{ appStore.appChartTitle }}</span>
              <AnalyerSetting 
                :theme="themeInfo.theme"
                @change="handleSettingChange"
              />
            </div>
            <AnalyerChart />
          </div>

          <div class="analyer-center_tree">
            <AnalyerTree />
          </div>
        </div>
        <div class="analyer-bottom">

        </div>

        <div class="analyer-fixed">
          <div class="analyer-fixed_item calculator"
            @click="handleShowCalculator"
          >
            <a-tooltip placement="left">
              <template #title>
                <span>配置公式</span>
              </template>
              <IconFont type="icon-calculator" />
            </a-tooltip>
          </div>
        </div>

        <template v-if="calculatorProps.show">
          <AnalyerCalculator 
            @close="handleCloseCalculator"
          />
        </template>
        
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import { useRouter } from 'vue-router';
import AnalyerHead from '@/views/analyer/components/analyerHead/index.vue';
import AnalyerYearSelect from '@/views/analyer/components/analyerYearSelect/index.vue';
import AnalyerSetting from '@/views/analyer/components/analyerSetting/index.vue';
import AnalyerChart from '@/views/analyer/components/analyerChart/index.vue';
import AnalyerTree from '@/views/analyer/components/AnalyerTree/index.vue';
import AnalyerCalculator from '@/views/analyer/components/calculator/index.vue';
import { useAppStore } from '@/stores/app.ts';
import type { IThemeInfo } from '@/stores/app.ts';
import apis from '@/api';
import type { IDateTimeItem } from '@/views/analyer/components/analyerYearSelect/config';

/** app Store */
const appStore = useAppStore();
const themeInfo = ref<IThemeInfo>(appStore.themeInfo);

const router = useRouter();
/** 获取查询参数 */
const { query } = router.currentRoute.value;
console.log('query', query)

/** 时间范围 */
const dateTimeList = ref<Array<IDateTimeItem>>([]);

/** 反馈弹窗信息 */
const calculatorProps = reactive<{
  show: boolean
  [key: string]: any
}>({
  show: false,
});

const show = ref<boolean>(true)

/**
 * @function
 * @desc 搜索发生改变
 * @param payload 
 */
const handleSearchChange = (payload: any) => {

}

/**
 * @function
 * @desc 年份发生变化
 */
const handleYearChange = (data: any) => {
  const { action, payload } = data;
  dateTimeList.value = payload.dateTimeList;
}

/**
 * @function
 * @desc 图标设置发生变化
 */
const handleSettingChange = (data: any) => {
  const { action, payload } = data;
  if (action === 'chartViewChange') {
    /** 图表视图发生变化 */
    console.log('payload', payload)
  }
}

/**
 * @function
 * @desc 打开计算器弹窗
 */
const handleShowCalculator = () => {
  Object.assign(calculatorProps, { show: true });
}

/**
 * @function
 * @desc 关闭计算器弹窗
 */
const handleCloseCalculator = () => {
  Object.assign(calculatorProps, { show: false });
}

watch(() =>appStore.themeInfo, (info) => {
  themeInfo.value = info;
});

onMounted(() => {
    apis.getMcsLogList({}).then(res => {
      console.log('返回信息', res)
    })
});
</script>
<script lang="ts">
export default { name: 'Analyer' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>