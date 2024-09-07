<template>
    <div class="analyer-yearSelect">
        <template v-if="dateTimeList.length === 0">
            <span class="placeholder-text">请选择时间</span>
        </template>

        <template v-if="dateTimeList.length > 0">
            <div class="select-timeList">

            </div>
        </template>

        <div class="select-operation">
            <template v-if="dateTimeList.length === 0">
                <down-outlined />
            </template>
            <template v-else>
                <close-circle-outlined />
            </template>
        </div>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import { DownOutlined, CloseCircleOutlined } from '@ant-design/icons-vue';

const dateTimeList = ref<Array<string | string[]>>([])

</script>
<script lang="ts">
export default { name: 'AnalyerYearSelect' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>