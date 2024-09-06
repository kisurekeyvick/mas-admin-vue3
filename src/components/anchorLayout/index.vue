<template>
    <div class="anchor">
        <template v-for="step in props.anchorList" :key="step.key">
            <div 
                class="anchor-item"
                :class="{ 'active': step.key === stepActiveKey }"
                @click="handleScrollToView(step)"
            >
                {{ step.title }}
            </div>
        </template>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted
} from 'vue';

const props = defineProps<{
    stepActiveKey?: string
    anchorList: Array<{
        key: string
        title: string
    }>
}>()

const stepActiveKey = ref<string>(props.stepActiveKey || '');

/**
 * @function
 * @desc 点击锚点，将对应的内容呈现眼前
 * @param {*} step 
 */
 const handleScrollToView = (step: any) => {
    const { key } = step;
    stepActiveKey.value = key;
    const targetEle = document.querySelector(`#${key}`);
    targetEle.scrollIntoView({block:"center"});

    setTimeout(() => {
        const top = targetEle.getBoundingClientRect().top;
        const root = document.getElementById('app');
        if (root) {
            const { scrollTop } = root;
            root.scrollTop = scrollTop + (top - 120);
        }
    }, 100);
}

</script>
<script lang="ts">
export default { name: 'AnchorLayout' };
</script>
<style lang="scss" scoped>
.anchor {
    border-left: 1px solid rgba(5, 5, 5, 0.06);
    max-height: 520px;
    overflow-y: auto;

    &-item {
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        position: relative;
        display: block;
        color: rgba(0,0,0,.88);
        transition: all .3s;
        padding: 4px 12px;
        cursor: pointer;
        border-left: 1px solid rgba(5, 5, 5, 0.06);
        margin-left: -1px;
        font-size: 12px;

        &.active {
            color: #409eff;
            border-left: 1px solid #409eff;
        }
    }
}
</style>