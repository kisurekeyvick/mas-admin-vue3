<template>
    <div class="analyer-yearSelect" :class="[props.theme]">
        <div class="yearSelect-input" @click="handleShowDateTime">
            <template v-if="dateTimeList.length === 0">
                <span class="placeholder-text">请选择时间</span>
            </template>

            <template v-if="dateTimeList.length > 0">
                <div class="select-timeList">
                    <template v-for="(dateTime, index) in dateTimeList.slice(0, 2)" :key="index">
                        <a-tag color="#333">
                            {{ dateTime.viewValue }}
                        </a-tag>
                    </template>

                    <template v-if="dateTimeList.length > 2">
                        <a-tag color="#333">......</a-tag>
                    </template>
                </div>
            </template>
        </div>
        
        <div class="select-operation">
            <template v-if="dateTimeList.length === 0">
                <down-outlined @click="handleShowDateTime"/>
            </template>
            <template v-else>
                <close-circle-outlined @click="handleClearDateTime"/>
            </template>
        </div>

        <a-modal 
            :visible="dateTimeModalProps.show" 
            width='600px' 
            title="选择时间" 
            @cancel="handleCloseDateTime"
            :maskClosable="false"
            :wrapClassName="'yearSelect-modal ' + props.theme"
        >
            <div class="yearSelect-modalBox">
                <div class="add-btn">
                    <a-button type="primary" @click="handleAddTimeItem"><plus-outlined />添加时间范围</a-button>
                </div>
                
                <div class="dateTime-list">
                    <template v-for="(dateTime, index) in dateTimeModalProps.dateTimeList" :key="index">
                        <div class="dateTime-list_item" >
                            <div class="item-control">
                                <template v-if="dateTime.type === 'date'">
                                    <a-date-picker v-model:value="dateTime.value" />
                                </template>
                                <template v-else>
                                    <a-range-picker v-model:value="dateTime.value" />
                                </template>
                            </div>
                            <div class="item-operationList">
                                <div class="operation-item">
                                    <a-tooltip placement="top">
                                        <template #title>
                                            <template v-if="dateTime.type === 'date'">
                                                <span>切换为时间区域选择</span>
                                            </template>
                                            <template v-else>
                                                <span>切换为日期选择</span>
                                            </template>
                                        </template>

                                        <IconFont type="icon-switch" @click="handleSwitchTimeItem(index)"/>
                                    </a-tooltip>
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
                <a-button key="back" @click="handleCloseDateTime">取消</a-button>
                <a-button key="submit" type="primary" :loading="loading" @click="handleSubmitDateTime">提交</a-button>
            </template>
        </a-modal>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import { DownOutlined, CloseCircleOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons-vue';
import IconFont from '@/components/routerIcon/index';
import { IDateTimeItem } from './config';
import { cloneDeep } from 'lodash-es';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import { message } from 'ant-design-vue';

/** 传递的参数 */
const props = defineProps<{
  theme: topMenuEnum
}>();

const dateTimeList = ref<Array<IDateTimeItem>>([]);
const dateTimeModalProps = ref<{
    show: boolean,
    dateTimeList: Array<IDateTimeItem>
}>({
    show: false,
    dateTimeList: []
});

/** emit事件 */
const emit = defineEmits(['change']);

/**
 * @function
 * @desc 添加时间选择
 */
const handleAddTimeItem = () => {
    dateTimeModalProps.value.dateTimeList.push({
        value: undefined,
        type: 'date',
        viewValue: '',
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
    dateItem.viewValue = '';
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
    Object.assign(dateTimeModalProps.value, { show: true, 
        dateTimeList: cloneDeep(dateTimeList.value)
    });
}

/**
 * @function
 * @desc 关闭时间范围配置
 */
const handleCloseDateTime = () => {
    Object.assign(dateTimeModalProps.value, { show: false });
}

/**
 * @function
 * @desc 提交时间范围配置
 */
const handleSubmitDateTime = () => {
    const isValid = dateTimeModalProps.value.dateTimeList.every(item => {
        if (item.type === 'range' && item.value.length > 1) {
            return true;
        } else if (item.type === 'date' && item.value) {
            return true;
        }

        return false;
    });

    if (!isValid) {
        message.warning('存在未选择的时间，请继续选择！');
        return;
    }

    const valueList = dateTimeModalProps.value.dateTimeList.map(item => {
        const { value, type } = item;
        if (type === 'range') {
            //@ts-ignore
            const startTime = value[0].format('YYYY-MM-DD');
            //@ts-ignore
            const endTime = value[1].format('YYYY-MM-DD');

            return {
                type, 
                value,
                viewValue: `${startTime} ~ ${endTime}`
            };
        } else {
            //@ts-ignore
            const timeFormat = value.format('YYYY-MM-DD');

            return {
                type,
                value,
                viewValue: timeFormat
            };
        }
    });

    dateTimeList.value = cloneDeep(valueList);

    const emitDateTimeList = valueList.reduce((pre, cur) => {
        const { type, value } = cur;
        if (type === 'range') {
            pre.push([
                //@ts-ignore
                value[0].format('YYYY-MM-DD'), value[1].format('YYYY-MM-DD')
            ])
        } else if (type === 'date') {
            //@ts-ignore
            pre.push(value.format('YYYY-MM-DD'))
        }

        return pre;
    }, []);
    
    emit('change', {
        action: 'yearChange',
        payload: {
            dateTimeList: emitDateTimeList
        }
    });

    handleCloseDateTime();
}

/**
 * @function
 * @desc 清空时间
 */
const handleClearDateTime = () => {
    dateTimeList.value = [];

    emit('change', {
        action: 'yearChange',
        payload: {
            dateTimeList: []
        }
    });
}
</script>
<script lang="ts">
export default { name: 'AnalyerYearSelect' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>