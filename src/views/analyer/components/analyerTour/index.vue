<template>
    <el-tour v-model="open">
        <!-- <el-tour-step :target="tourRefSelectIndicator?.$el" title="选取指标">
            <div>点此选取指标，默认加载近5年数据</div>
        </el-tour-step>
        <el-tour-step :target="tourRefChartSwitch?.$el" title="视图切换">
            <div>点击此处切换柱状图/表格模式</div>
        </el-tour-step>
        <el-tour-step :target="tourRefLogHistory?.$el" title="历史记录">
            <div>在此查看操作的历史记录</div>
        </el-tour-step> -->
        <el-tour-step :target="tourRefChartOperation?.$el" title="图表操作">
            <div>使用鼠标滚轮缩放纵轴 按住 Ctrl+鼠标滚轮可同时缩放横轴和纵轴</div>
        </el-tour-step>
    </el-tour>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';

const props = defineProps<{
  open: boolean
  tourRefSelectIndicator: any
  tourRefChartSwitch: any
  tourRefLogHistory: any
  tourRefChartOperation: any
}>();

const open = ref(false);

watch(() => [props.open], () => {
    open.value = props.open;
}, { immediate: true })
</script>
<script lang="ts">
export default { name: 'AnalyerTour' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>