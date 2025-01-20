<template>
    <i />
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch,
  onBeforeMount,
  onUnmounted
} from 'vue';
import { ElNotification } from 'element-plus'

const versionValueRef = ref<string>('');
const workerRef = ref<Worker | null>(null);
const timerRef = ref<NodeJS.Timeout | null>(null);

const compareVision = (latestVersion: string) => {
        const metaVersionEle = document.querySelector('meta[name="version"]');
        if (!metaVersionEle) {
            return;
        }

        const currentPageVersion = metaVersionEle.getAttribute('content');
        if (currentPageVersion !== latestVersion) {
            ElNotification({
                title: '系统更新提示',
                message: '系统已做更新升级，为了更好的使用体验，请刷新页面。',
                type: 'info',
                showClose: false,
                // duration: 1000 * 600,
                duration: 1000 * 10
            });
        }
};

/**
 * @function
 * @desc 收到worker的消息
 * @param e
 */
const handleWorkerMessage = (e: MessageEvent) => {
    const latestVersion = e.data;
    compareVision(latestVersion);
};

onMounted(() => {
    workerRef.value = new Worker(new URL('./webworker.ts', import.meta.url));

    workerRef.value?.postMessage('versionCheck');
    /** 间隔1分钟检测一次 */
    timerRef.value = setInterval(() => {
        workerRef.value?.postMessage({
            url: window.location.href,
        });
    }, 1000 * 60);

    workerRef.value.onmessage = (e: MessageEvent) => {
        handleWorkerMessage(e);
    };
})

onUnmounted(() => {
    workerRef.value?.terminate();
    timerRef.value && clearInterval(timerRef.value);
})
</script>
<script lang="ts">
export default { name: 'SystemVersionCheck' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>