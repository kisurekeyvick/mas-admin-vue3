<template>
    <a-modal 
        :visible="true" 
        :width="width || '1100px'" 
        title="计算器" 
        @cancel="cancel"
        :footer="null"
        :maskClosable="false"
        wrapClassName="calculator-modal"
    >
        <div class="calculator">
            calculator
        </div>
    </a-modal>
</template>
<script lang="ts" setup>
import {
  computed, defineComponent, onMounted, reactive, ref,
  onBeforeMount
} from 'vue';
import { Form } from 'ant-design-vue';

/** emit事件 */
const emit = defineEmits(['close', 'submit']);

/**
 * @function
 * @desc 关闭弹窗
 */
const cancel = () => {
    emit('close');
}
</script>
<script lang="ts">
export default { name: 'Calculator' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>