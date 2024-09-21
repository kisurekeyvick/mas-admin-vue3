<template>
    <div class="analyer-setting" :class="[props.theme]">
      <a-button class="setting-btn" type="primary" @click="handleShowSettingModal">
        <setting-outlined />
        设置
      </a-button>

      <a-divider type="vertical" />

      <a-tooltip placement="top">
        <template #title>
          <span>点击切换视图</span>
        </template>
        <div class="chatView-button" @click="handleChangeChatView">
          <template v-if="chatViewType === chatViewTypeEnum.CHART">
            <IconFont type="icon-chart" />
          </template>
          <template v-else-if="chatViewType === chatViewTypeEnum.TABLE">
            <IconFont type="icon-table" />
          </template>
        </div>
      </a-tooltip>      

      <template v-if="settingModalProps.show">
        <a-drawer
          :visible="true"
          width='400px' 
          title="图表设置" 
          placement="right"
          :maskClosable="false"
          :mask="false"
          class="chartSetting-drawer"
          @close="handleCloseSettingModal"
        > 
          <div class="chartSettingForm-box">
            <a-form
              ref="settingFormRef"
            >
              <!-- 只有管理员才有权限对城市进行排序，普通用户是无法排序的 -->
              <template v-if="appStore.isAppAdmin">
                <a-divider orientation="left">城市排序</a-divider>

                <a-form-item label="排序">
                  <a-radio-group v-model:value="settingFormData.citySort">
                    <a-radio value="default">默认</a-radio>
                    <a-radio value="highToLow">高→低</a-radio>
                  </a-radio-group>
                </a-form-item>
              </template>
              
              <a-divider orientation="left">图表辅助线</a-divider>
              <a-form-item label="辅助线">
                <a-select 
                  v-model:value="settingFormData.chartLineValue" 
                  mode="multiple"
                  :options="chartLineOption"
                  @change="handleChartLineSelect"
                />
              </a-form-item>

              <div class="chartLine-list">
                <template v-for="(config, index) in settingFormData.chartLineConfigList" :key="config.value">
                  <div class="chartLine-list_item">
                    <a-card hoverable>
                      <template #title>
                        {{ config.label }}
                      </template>
                      <template #extra>
                        <span class="list-item_delete">
                          <IconFont type="icon-delete" @click="handleDeleteLineItem(config, index)"/>
                        </span>
                      </template>

                      <div class="form-item">
                        <span class="form-item_label">线条色系：</span>
                        <div class="form-item_value">
                          <Vue3ColorPicker 
                            v-model:pureColor="config.color"
                          />
                        </div>
                      </div>

                      <div class="form-item">
                        <span class="form-item_label">线条样式：</span>
                        <div class="form-item_value">
                          <a-radio-group v-model:value="config.lineStyle" name="radioGroup">
                            <a-radio value="solid">实线</a-radio>
                            <a-radio value="dash">虚线</a-radio>
                          </a-radio-group>
                        </div>
                      </div>
                    </a-card>
                  </div>
                </template>
              </div>
            </a-form>
          </div>
          
          <div class="chartSettingForm-footer">
            <a-button @click="handleCloseSettingModal">取消</a-button>
            <a-button @click="handleResetSettingModal">重置</a-button>
            <a-button type="primary" @click="handleOKSettingModal">确定</a-button>
          </div>
        </a-drawer>
      </template>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import { SettingOutlined, DeleteOutlined, ExclamationCircleOutlined } from '@ant-design/icons-vue'; 
import IconFont from '@/components/routerIcon/index';
import { useAppStore } from '@/stores/app.ts';
import { useChartSettingStore } from '@/stores/chartSetting.ts';
import { generateRandomRGB } from '@/utils/common/index.ts';
import { Modal } from 'ant-design-vue';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import { chatViewTypeEnum, getDefaultSetting, getChartLineOption } from './config';
import type { IChartSetting } from './config';
import { cloneDeep } from 'lodash-es';

/** 传递的参数 */
const props = defineProps<{
  theme: topMenuEnum
}>();

/** 配置图表线条选项 */
const chartLineOption = getChartLineOption();

/** Store数据 */
const appStore = useAppStore();
const chartSettingStore = useChartSettingStore();

/** 图表视图展示类型 */
const chatViewType = ref<string>(appStore.appChatViewType);
/** 设置弹窗数据 */
const settingFormData = ref<IChartSetting>(getDefaultSetting());
const settingModalProps = ref<{
    show: boolean,
}>({
    show: false,
});

/** emit事件 */
const emit = defineEmits(['change']);

/**
 * @function
 * @desc 切换图表类型
 */
const handleChangeChatView = () => {
  const nextChatViewType = chatViewType.value === chatViewTypeEnum.CHART ? 
    chatViewTypeEnum.TABLE : chatViewTypeEnum.CHART;
  appStore.updateChatViewType(nextChatViewType);
  chatViewType.value = nextChatViewType;

  emit('change', {
      action: 'chartViewChange',
      payload: chatViewType
  });
}

/**
 * @function
 * @desc 重置表单
 */
const handleResetSettingModal = () => {
  settingFormData.value = getDefaultSetting();
}

/**
 * @function
 * @desc 关闭设置弹窗
 */
const handleCloseSettingModal = () => {
  Object.assign(settingModalProps.value, { show: false });
}

/**
 * @desc 点击展示设置弹窗
 */
const handleShowSettingModal = () => {
  settingFormData.value = cloneDeep(chartSettingStore.chartSetting);
  Object.assign(settingModalProps.value, { show: true });
}


/**
 * @function
 * @desc 完成设置，并反比弹窗
 */
const handleOKSettingModal = () => {
  handleCloseSettingModal();
  chartSettingStore.updateAllSetting(settingFormData.value);
}

/**
 * @function
 * @desc 选择图表线条之后展示对应的配置
 */
const handleChartLineSelect = (value: string[]) => {
  const oldConfigList = settingFormData.value.chartLineConfigList;
  const newConfigList = [];

  value.forEach(key => {
    const target = oldConfigList.find(item => item.value === key);
    if (target) {
      newConfigList.push(target);
    } else {
      const info = chartLineOption.find(item => item.value === key);
      newConfigList.push({
        ...info,
        lineStyle: 'solid',
        color: generateRandomRGB()
      });
    }
  })

  settingFormData.value.chartLineConfigList = newConfigList;
}

/**
 * @function
 * @desc 删除路线选项
 */
const handleDeleteLineItem = (
  config: IChartSetting['chartLineConfigList'][0],
  configIndex: number
) => {
  Modal.confirm({
    title: '是否确认删除？',
    icon: createVNode(ExclamationCircleOutlined),
    onOk() {
      const { value } = config;
      const valueIndex = settingFormData.value.chartLineValue.findIndex(item => item === value);
      settingFormData.value.chartLineConfigList.splice(configIndex, 1);
      settingFormData.value.chartLineValue.splice(valueIndex, 1);
    },
  });
}
</script>
<script lang="ts">
export default { name: 'AnalyerSetting' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>