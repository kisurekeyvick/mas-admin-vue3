<template>
    <div class="analyer-yearSelect" :class="[props.theme, props.size || '']">
        <div class="yearSelectInput" @click="handleShowDateTime" ref="tourYearSelectRef">
            <span class="yearSelectInput-calendar">
                <el-icon><Calendar /></el-icon>
            </span>

            <template v-if="yearTimeList.length === 0">
                <span class="yearSelectInput-placeholder">请选择时间</span>
            </template>

            <template v-if="yearTimeList.length > 0">
                <div class="select-timeList">
                    {{ yearTimeList.sort((x, y) => x - y).join('，') }}
                </div>

                <span class="yearSelectInput-close" @click.stop="handleClearDateTime">
                    <el-icon><CircleClose /></el-icon>
                </span>
            </template>
        </div>

        <el-dialog
            v-model="dateTimeModalProps.show" 
            width='500px' 
            @cancel="handleCloseDateTime"
            :show-close="false"
            :close-on-click-modal="false"
            :close-on-press-escape="false"
            :modal-class="'yearSelect-modal ' + props.theme"
        >
            <template #header>
                <p class="yearSelect-headTitle">选择时间</p>
            </template>

            <div class="yearSelect-modalBox">
                <div class="add-btn">
                    <el-button type="primary" @click="handleAddTimeItem">
                        添加时间范围
                    </el-button>
                </div>
                
                <div class="dateTime-list">
                    <!-- <p>{{ dateTimeModalProps.dateTimeList }}</p> -->
                    <template v-for="(dateTime, index) in dateTimeModalProps.dateTimeList" :key="index">
                        <div class="dateTime-list_item" >
                            <div class="item-control">
                                <template v-if="dateTime.type === 'date'">
                                    <SPYearPicker
                                        :hadDataYearsList="props?.hadDataYearsList || []"
                                        :value="dateTime.value"
                                        :theme="props.theme"
                                        :width="220"
                                        :clearable="true"
                                        :num=20
                                        @change="handeleSPYearPickerChange($event, index)"
                                        placeholder="请选择年份"
                                    />

                                    <!-- <el-date-picker
                                        v-model="dateTime.value"
                                        type="years"
                                        placeholder="请选择年份"
                                    /> -->
                                </template>
                                <template v-else>
                                    <el-date-picker
                                        v-model="dateTime.value"
                                        type="yearrange"
                                        start-placeholder="起始年份"
                                        end-placeholder="结束年份"
                                        :shortcuts="shortcuts"
                                    />
                                </template>
                            </div>
                            <div class="item-operationList">
                                <div class="operation-item">
                                    <el-tooltip effect="dark" placement="top">
                                        <template #content>
                                            <template v-if="dateTime.type === 'date'">
                                                <span>切换为年份区域选择</span>
                                            </template>
                                            <template v-else>
                                                <span>切换为年份选择</span>
                                            </template>
                                        </template>

                                        <IconFont type="icon-switch" @click="handleSwitchTimeItem(index)"/>
                                    </el-tooltip>
                                </div>
                                
                                <div class="operation-item delete">
                                    <IconFont type="icon-delete" @click="handleDeleteTimeItem(index)"/>
                                </div>
                            </div>
                        </div>
                    </template>
                </div>
            </div>

            <template #footer>
                <el-button @click="handleCloseDateTime">取消</el-button>
                <el-button type="primary" @click="handleSubmitDateTime">提交</el-button>
            </template>
        </el-dialog>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import IconFont from '@/components/routerIcon/index';
import type { IDateTimeItem } from './config.ts';
import { cloneDeep } from 'lodash-es';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import SPYearPicker from '@/components/spYearPicker/index.vue';
import { message } from 'ant-design-vue';
import { buildYearsValue } from '@/views/analyer/config.ts';
import { useTourStore, tourRefKeyEnum } from '@/stores/tour.ts';
import dayjs from 'dayjs';

const tourStore = useTourStore();

/** 传递的参数 */
const props = defineProps<{
  theme: topMenuEnum
  data: IDateTimeItem[]
  validYears?: number[]
  size?: string
  hadDataYearsList?: number[]
}>();

/** 漫游 */
const tourYearSelectRef = ref();

const yearTimeList = ref<number[]>([]);
const dateTimeModalProps = ref<{
    show: boolean,
    dateTimeList: Array<IDateTimeItem>
}>({
    show: false,
    dateTimeList: []
});

/** emit事件 */
const emit = defineEmits(['change']);

/** 时间选择器【快捷选项】 */
const shortcuts = [
  {
    text: '今年',
    value: buildYearsValue(0),
  },
  {
    text: '过去5年',
    value: buildYearsValue(5),
  },
  {
    text: '过去10年',
    value: buildYearsValue(10),
  },
]

/**
 * @function
 * @desc 添加时间选择
 */
const handleAddTimeItem = () => {
    dateTimeModalProps.value.dateTimeList.push({
        value: undefined,
        type: 'date'
    })
}

/**
 * @function
 * @desc 切换时间控件类型
 */
const handleSwitchTimeItem = (index: number) => {
    const modalDateTimeList = dateTimeModalProps.value.dateTimeList;
    const dateItem = modalDateTimeList[index];
    const nextType = dateItem.type === 'range' ? 'date' : 'range';
    dateItem.type = nextType;
    dateItem.value = undefined;
    dateTimeModalProps.value.dateTimeList = cloneDeep(modalDateTimeList);
}

/**
 * @function
 * @desc 删除某个时间
 */
const handleDeleteTimeItem = (index: number) => {
    const modalDateTimeList = dateTimeModalProps.value.dateTimeList;
    modalDateTimeList.splice(index, 1);
}

/**
 * @function
 * @desc 展示时间选择
 */
const handleShowDateTime = () => {
    Object.assign(dateTimeModalProps.value, { show: true });
}

defineExpose({
  'awakenTimeSearchControl': handleShowDateTime
})

/**
 * @function
 * @desc 关闭时间范围配置
 */
const handleCloseDateTime = () => {
    Object.assign(dateTimeModalProps.value, { show: false });
}

/**
 * @function
 * @desc 构建年份数据
 */
const getYearList = (dateTimeList: IDateTimeItem[]) => {
    const yearList = dateTimeList.reduce((pre: number[], cur) => {
        const { type, value } = cur;
        if (type === 'date') {
            const years = value.map(item => Number(dayjs(item).format('YYYY')));
            pre = pre.concat(years);
        } else if (type === 'range') {
            const [start, end] = value;
            const startYear = Number(dayjs(start).format('YYYY'));
            const endYear = Number(dayjs(end).format('YYYY'));
            const years: number[] = [];
            for(let i = startYear; i <= endYear; i++) {
                years.push(i);
            }

            pre = pre.concat(years);
        }

        return pre;
    }, []);

    const uniqueYearList = Array.from(new Set(yearList));

    return uniqueYearList;
}

/**
 * @function
 * @desc 提交时间范围配置
 */
const handleSubmitDateTime = () => {
    const isValid = dateTimeModalProps.value.dateTimeList.every(item => item.value.length > 0);
    if (!isValid) {
        message.warning('存在未选择的时间，请继续选择！');
        return;
    }

    const uniqueYearList = getYearList(dateTimeModalProps.value.dateTimeList);
    yearTimeList.value = [...uniqueYearList];
    
    emit('change', {
        action: 'yearChange',
        payload: {
            source: cloneDeep(dateTimeModalProps.value.dateTimeList),
            actualValue: [...uniqueYearList]
        }
    });

    handleCloseDateTime();
}

/**
 * @function
 * @desc 禁用日期
 */
const disableData = (value) => {
    if (!props?.validYears) {
        return false
    }

    if (Array.isArray(props?.validYears) && props?.validYears.length > 0) {
        const valueYear = Number(dayjs(value).format('YYYY'));
        return !props.validYears.includes(valueYear);
    }

    return false;
}

/**
 * @function
 * @desc 时间发生变化
 */
const handeleSPYearPickerChange = (event, index) => {
    dateTimeModalProps.value.dateTimeList[index].value = event;
}

/**
 * @function
 * @desc 清空时间
 */
const handleClearDateTime = () => {
    yearTimeList.value = [];
    dateTimeModalProps.value.dateTimeList = [];

    emit('change', {
        action: 'yearChange',
        payload: {
            source: [],
            actualValue: []
        }
    });
}

onMounted(() => {
    tourStore.collectTourDomRef([
        {
            key: tourRefKeyEnum.YEARSELECT,
            title: '年份检索',
            content: '点击此处，调整您需要检索的年份，展示不同的数据',
            el: tourYearSelectRef.value,
            sortOrder: 2
        }
    ]);
})

watch(() => props.data, (data = []) => {
    yearTimeList.value = getYearList(data);
    dateTimeModalProps.value.dateTimeList = data;
}, { immediate: true });
</script>
<script lang="ts">
export default { name: 'AnalyerYearSelect' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>