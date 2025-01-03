<template>
    <el-tour 
        class="analyer-tour"
        v-model="tourStore.isTourOpen"
        @close="handleClose()"
        @finish="handleClose()"
    >
        <template v-for="(tourItem) in tourStore.tourRefList" :key="tourItem.key">
            <el-tour-step 
                :target="tourItem?.el" 
                :title="tourItem.title"
            >
                <div>{{ tourItem.content }}</div>
            </el-tour-step>
        </template>
    </el-tour>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import { useTourStore } from '@/stores/tour.ts';

const tourStore = useTourStore();

const handleClose = () => {
    tourStore.toggleTourView(false);
}
</script>
<script lang="ts">
export default { name: 'AnalyerTour' };
</script>
<style lang="scss">
@import './index.scss';
</style>