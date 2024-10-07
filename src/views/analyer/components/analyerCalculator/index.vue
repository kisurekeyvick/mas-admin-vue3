<template>
    <el-dialog 
        v-model="dialogFormVisible"
        :width="width || '1100px'" 
        title="计算器" 
        @cancel="cancel"
        :show-close="false"
        :close-on-click-modal="false"
        :close-on-press-escape="false"
    >
        <div class="calculator" :class="[props.theme]">
            <div id="calculatorRef" />
        </div>

        <template #footer>
            <div class="dialog-footer">
                <el-button @click="cancel()">取消</el-button>
                <el-button type="primary" @click="submit()">提交</el-button>
            </div>
        </template>
    </el-dialog>
</template>
<script lang="ts" setup>
import {
  computed, defineComponent, onMounted, reactive, ref,
  onBeforeMount
} from 'vue';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import Calculator from "@/components/calculator/index.js";
import '@/components/calculator/style.css';

/** 传递的参数 */
const props = defineProps<{
    theme: topMenuEnum
    id?: string
    width?: string
}>();

const dialogFormVisible = ref<boolean>(true);

/** emit事件 */
const emit = defineEmits(['close', 'submit']);

const calculatorRef = ref<any>(null)

/**
 * @function
 * @desc 关闭弹窗
 */
const cancel = () => {
    emit('close');
}

/**
 * @function
 * @desc 提交
 */
const submit = () => {

}

onMounted(() => {
    setTimeout(() => {
        calculatorRef.value = new Calculator("#calculatorRef");
        console.log('calculatorRef', calculatorRef.value);
    }, 1000)
});
</script>
<script lang="ts">
export default { name: 'Calculator' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>