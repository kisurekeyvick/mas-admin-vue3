<template>
    <div class="analyer">
        analyer
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
/** 获取查询参数 */
const { query } = router.currentRoute.value;
console.log('query', query)

onMounted(() => {
    
});
</script>
<script lang="ts">
export default { name: 'Analyer' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>