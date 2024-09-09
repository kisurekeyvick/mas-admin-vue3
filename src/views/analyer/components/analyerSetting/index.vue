<template>
    <div class="analyer-setting">
      <a-button type="primary" @click="handleShowSettingModal">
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

      <a-modal 
          :visible="settingModalProps.show" 
          width='700px' 
          title="图表设置" 
          @cancel="handleCloseSettingModal"
          :maskClosable="false"
          wrapClassName="chart-settingModal"
      > 
        <a-form
          :model="settingFormData"
          ref="settingFormRef"
        >
          <template v-if="appStore.isAppAdmin">
            <a-divider orientation="left">城市排序</a-divider>

            <a-form-item label="排序">
              <a-radio-group v-model:value="settingFormData.sort">
                <a-radio value="default">默认</a-radio>
                <a-radio value="highToLow">高→低</a-radio>
              </a-radio-group>
            </a-form-item>
          </template>
          
          <a-divider orientation="left">图表辅助线</a-divider>
      
        </a-form>
      </a-modal>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import { SettingOutlined } from '@ant-design/icons-vue'; 
import IconFont from '@/components/routerIcon/index';
import { useAppStore } from '@/stores/app.ts';
import { chatViewTypeEnum } from './config';
import { cloneDeep } from 'lodash-es';

/** app Store */
const appStore = useAppStore();
/** 图表视图展示类型 */
const chatViewType = ref<string>(appStore.appChatViewType);

/** 表单数据 */
const settingFormData = reactive<{
  sort: string
  [key: string]: any
}>({
  sort: 'default'
});

/** 设置弹窗数据 */
const settingModalProps = ref<{
    show: boolean,
    formData: any
}>({
    show: false,
    formData: {}
});

/** emit事件 */
const emit = defineEmits(['change']);

/**
 * @function
 * @desc 切换图表类型
 */
const handleChangeChatView = () => {
  const nextChatViewType = chatViewType.value === chatViewTypeEnum.CHART ? chatViewTypeEnum.TABLE : chatViewTypeEnum.CHART;
  appStore.updateChatViewType(nextChatViewType);
  chatViewType.value = nextChatViewType;

  emit('change', {
      action: 'chartViewChange',
      payload: chatViewType
  });
}

/**
 * @function
 * @desc 关闭设置弹窗
 */
const handleCloseSettingModal = () => {
  Object.assign(settingModalProps.value, { show: false });
}

const handleShowSettingModal = () => {
  Object.assign(settingModalProps.value, { show: true,
    formData: cloneDeep(settingFormData)
  });
}

</script>
<script lang="ts">
export default { name: 'AnalyerSetting' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>