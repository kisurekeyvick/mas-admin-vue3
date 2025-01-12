<template>
    <div 
        class="sp-year-picker"
        :id="defaultID"
        :class="[props.theme]"
        :style="{
            width: props.width + 'px'
        }"
    >
        <el-popover
            placement="bottom"
            title=""
            :width="360"
            trigger="click"
            content=""
            ref="popoverRef"
        >
            <template #reference>
                <div class="yearPicker-view" @click="handleShow">
                    <span class="view-calendar"><el-icon><Calendar /></el-icon></span>

                    <template v-if="yearList.length > 0">
                        <span class="view-value">{{ optionPropsRef.selectYearList.join(', ') }}</span>

                        <template v-if="clearable">
                            <span class="view-clear" @click.stop="handleClear">
                                <el-icon><CircleClose /></el-icon>
                            </span>
                        </template>
                    </template>
                    <template v-else>
                        <span >{{ placeholder || '请选择年份' }}</span>
                    </template>
                </div>
            </template>
            
            <template #default>
                <div 
                    class="yearPicker-modal"
                    :class="[props.theme]"
                >
                    <div class="modal-content">
                        <div class="modal-content_top">
                            <span class="arrowLeft" @click="changeOptions('arrowLeft')"><el-icon><DArrowLeft /></el-icon></span>
                            <span class="arrowTitle">{{ optionPropsRef.title }}</span>
                            <span class="arrowRight" @click="changeOptions('arrowRight')"><el-icon><DArrowRight /></el-icon></span>
                        </div>
                        <div class="modal-content_list">
                            <template v-for="(option, index) in optionPropsRef.options" :key="index">
                                <span 
                                    class="option-item" 
                                    @click="toggleSelectOption(option)"
                                    :class="[optionPropsRef.selectYearList.includes(option) ? 'select' : '']">
                                    <template v-if="(props?.hadDataYearsList || []).includes(Number(option))">
                                        <span class="option-item_iconBox">
                                            <IconFont class="icon-font shrink" type="icon-data" />
                                        </span>
                                    </template>
                                    {{ option }}
                                </span>
                            </template>
                        </div>
                        <div class="option-btn">
                            <el-button size="small" @click="handleConfirm">确定</el-button>
                        </div>
                    </div>
                </div>
            </template>
        </el-popover>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch,
  onBeforeMount,
  onUnmounted
} from 'vue';
import IconFont from '@/components/routerIcon/index';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import dayjs from 'dayjs';
import { getUUId } from '@/utils/common';
import { cloneDeep } from 'lodash';

const defaultID = 'ANALYER_SP_YEAR_SELECT' + getUUId();
const defaultNum = 20;

/** 传递的参数 */
const props = defineProps<{
    width: number
    theme: topMenuEnum
    value: string[] | number[]
    placeholder?: string
    clearable: boolean
    num: number
    hadDataYearsList?: number[]
}>();

const yearList = ref<Array<dayjs.Dayjs>>([])

const popoverRef = ref<any>();
const optionPropsRef = ref<{
    show: boolean
    selectYearList: string[]
    options: string[],
    title: string
}>({
    show: false,
    selectYearList: [],
    options: [],
    title: '',
})

/** emit事件 */
const emit = defineEmits(['change']);

const handleClear = () => {
    emit('change', []);
}

/**
 * @function
 * @desc 展示选择项
 */
 const handleShow = (event) => {
    const year = Number(dayjs().format('YYYY'));
    const list: string[] = [];
    Array(props.num || defaultNum).fill('').forEach((_, index) => {
        const numValue = Number(year - index);
        list.unshift(String(numValue));
    });
    
    optionPropsRef.value.options = list;
    optionPropsRef.value.title = `${list[0]} 年 - ${list[list.length - 1]} 年`;
    optionPropsRef.value.show = true;
}

const handleConfirm = () => {
    emit('change', cloneDeep(yearList.value));
    popoverRef?.value?.hide();
}

const buildOptions = (year: number) => {
    const list: string[] = [];
    Array(props.num || defaultNum).fill('').forEach((_, index) => {
        const numValue = Number(year - index);
        list.unshift(String(numValue));
    });
    return list;
}

const changeOptions = (type: 'arrowLeft' | 'arrowRight') => {
    const pointYear = (() => {
        const options = optionPropsRef.value.options;
        if (type === 'arrowLeft') {
            const year = options[0];
            return Number(year) - 1;
        } else {
            const year = options[options.length - 1];
            return Number(year) + (props.num || defaultNum);
        }
    })();
    
    const list = buildOptions(pointYear);
    optionPropsRef.value.options = list;
    optionPropsRef.value.title = `${list[0]} 年 - ${list[list.length - 1]} 年`;
}

/**
 * @function
 * @desc 点击选项
 */
 const toggleSelectOption = (value: string) => {
    const index = optionPropsRef.value.selectYearList.findIndex(item => item === value);

    /** 多选操作*/    
    if (index > -1) {
        optionPropsRef.value.selectYearList.splice(index, 1);
    } else {
        optionPropsRef.value.selectYearList.push(value);
    }
    
    yearList.value = optionPropsRef.value.selectYearList.map(item => dayjs(item))

    emit('change', yearList.value);
}

watch(() => [props.value], (value) => {
    const dayJsValueList = (props.value || []).map(item => dayjs(item));
    yearList.value = dayJsValueList;
    optionPropsRef.value.selectYearList = dayJsValueList.map(item => item.format('YYYY'));
}, { immediate: true })

</script>
<script lang="ts">
export default { name: 'SPYearPicker' };
</script>
<style lang="scss">
@import './index.scss';
</style>