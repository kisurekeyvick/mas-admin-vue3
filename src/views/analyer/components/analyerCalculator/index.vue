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
        <div class="calculator" :class="[props.theme]">
            <div class="menu-list">
                <template v-for="(menuItemList, index) in menuList" :key="index">
                    <div class="menu-itemList">
                        <template v-for="(menuItem, menuItemIndex) in menuItemList" :key="menuItemIndex + 'menuItem'">
                            <div class="menu-item" :class="[
                                menuItem?.className
                            ]">
                                <template v-if="menuItem.icon">
                                    <IconFont class="menu-item_icon" :type="menuItem.icon" />
                                </template>
                                <template v-else>
                                    <span>{{ menuItem.label }}</span>
                                </template>
                            </div>
                        </template>
                    </div>
                </template>
            </div>
        </div>
    </a-modal>
</template>
<script lang="ts" setup>
import {
  computed, defineComponent, onMounted, reactive, ref,
  onBeforeMount
} from 'vue';
import { Form } from 'ant-design-vue';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import { getMenuList } from './config';
import type { IMenu } from './config';

/** 传递的参数 */
const props = defineProps<{
  theme: topMenuEnum
}>();

/** emit事件 */
const emit = defineEmits(['close', 'submit']);

const menuList = getMenuList();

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