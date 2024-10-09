<template>
    <div class="citySelect" :id="props.id || defaultID" :class="[props.theme]">
        <div class="citySelect-view" @click="handleShowOptions">
            <IconFont type="icon-city" class="cityIcon" />

            <template v-if="cityList.length > 0">
                <span class="view-value">{{ cityList.join(', ') }}</span>

                <template v-if="clearable">
                    <span class="view-clear" @click.stop="handleClear">
                        <el-icon><CircleClose /></el-icon>
                    </span>
                </template>
            </template>
            <template v-else>
                <span >{{ placeholder || '请选择' }}</span>
            </template>
        </div>
        <div class="citySelect-modal" v-if="optionPropsRef.show">
            <div class="modal-content">
                <div class="option-arrow" />
                <div class="option-list">
                    <template v-for="(option, index) in options" :key="index">
                        <span 
                            class="option-item" 
                            @click="toggleSelectOption(option)"
                            :class="[optionPropsRef.selectCityList.includes(option.value) ? 'select' : '']">
                            {{ option.label }}
                        </span>
                    </template>
                </div>
                <div class="option-btn">
                    <el-button size="small" @click="handleConfirm">确定</el-button>
                </div>
            </div>
        </div>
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

const defaultID = 'CITY_SELECT'

/** 传递的参数 */
const props = defineProps<{
    id?: string
    theme: topMenuEnum
    options: Array<{ value: string; label: string }>
    cityList: string[]
    placeholder: string
    clearable: boolean
    multiple: boolean
}>();

const optionPropsRef = ref<{
    show: boolean
    selectCityList: string[]
}>({
    show: false,
    selectCityList: []
})

const _settingRef = ref<Element | null>(null);

/** emit事件 */
const emit = defineEmits(['change']);

const handleClear = () => {
    emit('change', []);
}

const handleConfirm = () => {
    emit('change', [...optionPropsRef.value.selectCityList]);
    optionPropsRef.value.show = false;
}

/**
 * @function
 * @desc 点击选项
 */
const toggleSelectOption = (option: { value: string; label: string }) => {
    const index = optionPropsRef.value.selectCityList.findIndex(item => item === option.value);

    if (props.multiple) {
        /** 多选操作*/    
        if (index > -1) {
            optionPropsRef.value.selectCityList.splice(index, 1);
        } else {
            optionPropsRef.value.selectCityList.push(option.value);
        }
    } else {
        /** 单选操作 */
        if (index > -1) {
            optionPropsRef.value.selectCityList = [];
        } else {
            optionPropsRef.value.selectCityList.push(option.value);
        }
    }
}

/**
 * @function
 * @desc 展示选择项
 */
const handleShowOptions = () => {
    optionPropsRef.value.show = true;
}

watch(() => [props.cityList, props.options], () => {
    optionPropsRef.value.selectCityList = [...props.cityList];
}, { immediate: true })

/**
 * @function
 * @desc 监听选择器的点击
 */
const listenCitySelectClick = (event: MouseEvent) => {
    const target = event.target as HTMLElement;
    const containerID = props.id || defaultID;
    const container = document.querySelector(`#${containerID}`);
    
    if (container && !container.contains(target)) {
        optionPropsRef.value.show = false;
    }
}

const toggleShowCityModal = (event: MouseEvent) => {
    listenCitySelectClick(event)
}

defineExpose({ toggleShowCityModal });

onMounted(() => {
    window.addEventListener('click', listenCitySelectClick);
})

onUnmounted(() => {
    window.removeEventListener('click', listenCitySelectClick);
})
</script>
<script lang="ts">
export default { name: 'CitySelect' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>