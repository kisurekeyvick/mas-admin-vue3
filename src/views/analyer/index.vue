<template>
    <div class="analyer">
        <div class="analyer-search">
          <AnalyerHead 
            @change="handleSearchChange"
          />
        </div>
        <div class="analyer-center">
          <AnalyerChart />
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
import AnalyerChart from '@/views/analyer/components/analyerChart/index.vue';
import AnalyerCalculator from '@/views/analyer/components/calculator/index.vue';

const router = useRouter();
/** 获取查询参数 */
const { query } = router.currentRoute.value;
console.log('query', query)

/** 反馈弹窗信息 */
const calculatorProps = reactive<{
  show: boolean
  [key: string]: any
}>({
  show: false,
})

/**
 * @function
 * @desc 搜索发生改变
 * @param payload 
 */
const handleSearchChange = (payload: any) => {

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

onMounted(() => {
    
});
</script>
<script lang="ts">
export default { name: 'Analyer' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>