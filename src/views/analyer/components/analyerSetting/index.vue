<template>
    <div class="analyer-setting" :class="[props.theme]">
      <el-button class="setting-btn" type="primary" @click="handleShowSettingModal">
        <!-- <setting-outlined /> -->
        <el-icon><Tools /></el-icon>
        <span>设置</span>
      </el-button>

      <el-divider direction="vertical" />

      <el-tooltip effect="dark" placement="top" content="点击切换视图">
        <div class="chatView-button" @click="handleChangeChatView">
          <template v-if="chatViewType === chatViewTypeEnum.CHART">
            <IconFont type="icon-chart" />
          </template>
          <template v-else-if="chatViewType === chatViewTypeEnum.TABLE">
            <IconFont type="icon-table" />
          </template>
        </div>
      </el-tooltip>

      <slot></slot>      

      <template v-if="settingModalProps.show">
        <el-drawer
          :model-value="true"
          width='400px' 
          direction="rtl"
          class="chartSetting-drawer"
          :before-close="handleCloseSettingModal"
          @click="listenDrawerClick"
        > 
        <template #header>
          <p class="chartSetting-drawer_headTitle">图表设置</p>
        </template>

          <div class="chartSettingForm-box">
            <el-form
              ref="settingFormRef"
              :model="settingFormData"
              :rules="settingFormRules"
            >
              <!-- 只有管理员才有权限对城市进行排序，普通用户是无法排序的 -->
              <template v-if="appStore.isAppAdmin">
                <el-divider content-position="left">城市</el-divider>

                <el-form-item label="排序:">
                  <el-radio-group 
                    v-model="settingFormData.citySort"
                    @change="handleCitySortChange"
                  >
                    <el-radio value="default">默认</el-radio>
                    <el-radio value="highToLow">高→低</el-radio>
                  </el-radio-group>
                </el-form-item>

                <template v-if="settingFormData.citySort === 'highToLow'">
                  <el-form-item label="排序年份:" prop="citySortByYear">
                    <el-select
                      v-model="settingFormData.citySortByYear"
                      clearable
                      placeholder="请选择要排序的年份"
                    >
                      <el-option
                        v-for="item in yearOptions"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                      />
                    </el-select>
                  </el-form-item>
                </template>

                <el-form-item label="小数位:">
                  <el-input-number 
                    :style="{'width': '150px'}"
                    v-model="settingFormData.tofixNum" 
                    :min="0"
                    placeholder="请输入小数位"
                    controls-position="right"
                  />
                </el-form-item>

                <el-form-item label="城市选择:">
                  <CitySelect 
                    :theme="props.theme"
                    :cityList="settingFormData.cityList"
                    :options="cityListOptions"
                    placeholder="请选择城市"
                    :clearable="true"
                    :multiple="true"
                    @change="handleSelctCityChange"
                    ref="CitySelectRef"
                  />

                  <!-- <el-select
                    v-model="settingFormData.cityList"
                    multiple
                    placeholder="请选择城市"
                    clearable
                  >
                    <el-option
                      v-for="item in cityListOptions"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select> -->
                </el-form-item>
              </template>
              
              <el-divider content-position="left">图表辅助线</el-divider>
              <el-form-item label="辅助线:">
                <el-select
                  v-model="settingFormData.chartLineValue" 
                  multiple
                  @change="handleChartLineSelect"
                >
                  <el-option
                    v-for="item in chartLineOption"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>

              <div class="chartLine-list">
                <template v-for="(config, index) in settingFormData.chartLineConfigList" :key="config.value">
                  <div class="chartLine-list_item">
                    <el-card shadow="hover">
                      <template #header>
                        <div class="chartLine-cardHead">
                          <span>{{ config.label }}</span>
                          <span class="list-item_delete">
                            <IconFont type="icon-delete" @click="handleDeleteLineItem(config, index)"/>
                          </span>
                        </div>
                      </template>

                      <div class="form-item">
                        <span class="form-item_label">线条色系:</span>
                        <div class="form-item_value">
                          <!-- <Vue3ColorPicker 
                            v-model:pureColor="config.color"
                          /> -->
                          <el-color-picker v-model="config.color" />
                        </div>
                      </div>

                      <div class="form-item">
                        <span class="form-item_label">线条样式:</span>
                        <div class="form-item_value">
                          <el-radio-group v-model="config.lineStyle" name="radioGroup">
                            <el-radio value="solid">实线</el-radio>
                            <el-radio value="dash">虚线</el-radio>
                          </el-radio-group>
                        </div>
                      </div>
                    </el-card>
                  </div>
                </template>
              </div>
            </el-form>
          </div>

          <el-dialog
            v-model="deleteDialog.show"
            width="500"
          >
            <template #title>
              <p class="dialog-title">是否确认删除?</p> 
            </template>

            <template #footer>
              <div class="dialog-footer">
                <el-button @click="handleCancelDelete()">取消</el-button>
                <el-button type="primary" @click="handleConfirmDelete()">
                  确定
                </el-button>
              </div>
            </template>
          </el-dialog>
          
          <div class="chartSettingForm-footer">
            <el-button @click="handleCloseSettingModal">取消</el-button>
            <el-button @click="handleResetSettingModal">重置</el-button>
            <el-button type="primary" @click="handleOKSettingModal(settingFormRef)">确定</el-button>
          </div>
        </el-drawer>
      </template>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import { SettingOutlined, DeleteOutlined, ExclamationCircleOutlined } from '@ant-design/icons-vue'; 
import IconFont from '@/components/routerIcon/index';
import CitySelect from '@/components/citySelect/index.vue';
import { useAppStore } from '@/stores/app.ts';
import { useChartSettingStore } from '@/stores/chartSetting.ts';
import { generateRandomRGB } from '@/utils/common/index.ts';
import { Modal } from 'ant-design-vue';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import { chatViewTypeEnum, getDefaultSetting, getChartLineOption } from './config';
import type { IChartSetting, IChartSettingRule } from './config';
import { cloneDeep } from 'lodash';
import type { ComponentSize, FormInstance, FormRules } from 'element-plus'

/** 传递的参数 */
const props = defineProps<{
  theme: topMenuEnum
}>();

/** 配置图表线条选项 */
const chartLineOption = getChartLineOption();
const cityListOptions = ref<Array<{
  value: string; label: string
}>>([]);
const yearOptions = ref<Array<{
  value: string; label: string
}>>([]);

/** Store数据 */
const appStore = useAppStore();
const chartSettingStore = useChartSettingStore();

/** 图表视图展示类型 */
const chatViewType = ref<string>(appStore.appChatViewType);
/** 设置弹窗数据 */
const settingFormRef = ref<FormInstance>()
const settingFormData = ref<IChartSetting>(getDefaultSetting());
const settingModalProps = ref<{
    show: boolean,
}>({
    show: false,
});
const settingFormRules = reactive<FormRules<IChartSettingRule>>({
  citySortByYear: [{  required: true, message: '请选择要排序的年份', trigger: 'change' }]
});

/** 城市控件 */
const CitySelectRef = ref();

/** 删除提示 */
const deleteDialog = ref<{
  show: boolean
  config: IChartSetting['chartLineConfigList'][0],
  configIndex: number
}>({
  show: false, config: null, configIndex: 0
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
 * @desc 排序选择发生变化
 */
const handleCitySortChange = (event: string) => {
  settingFormData.value.citySortByYear = '';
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
 * @desc 城市选择发生变化
 */
const handleSelctCityChange = (cityList: string[]) => {
  settingFormData.value.cityList = cityList;
}

/**
 * @function
 * @desc 完成设置，并反比弹窗
 */
const handleOKSettingModal = async (formEl: FormInstance) => {
  if (!formEl) {
    return;
  }

  await formEl.validate((valid, fields) => {
    if (valid) {
      handleCloseSettingModal();
      console.log('settingFormData.value????', settingFormData.value)
      chartSettingStore.updateAllSetting(settingFormData.value);
    }
  });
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
 * @desc 监听抽屉点击
 */
const listenDrawerClick = (event: MouseEvent) => {
  CitySelectRef.value && CitySelectRef.value?.toggleShowCityModal(event);
}

/**
 * @function
 * @desc 删除路线选项
 */
const handleDeleteLineItem = (
  config: IChartSetting['chartLineConfigList'][0],
  configIndex: number
) => {
  deleteDialog.value = {
    show: true,
    config,
    configIndex
  };
}

/**
 * @function
 * @desc 取消删除
 */
const handleCancelDelete = () => {
  deleteDialog.value = {
    show: false, config: null, configIndex: 0
  };
}

/**
 * @function
 * @desc 确认删除
 */
const handleConfirmDelete = () => {
  const { config, configIndex } = deleteDialog.value;
  const { value } = config;
  const valueIndex = settingFormData.value.chartLineValue.findIndex(item => item === value);
  settingFormData.value.chartLineConfigList.splice(configIndex, 1);
  settingFormData.value.chartLineValue.splice(valueIndex, 1);
  deleteDialog.value = {
    show: false, config: null, configIndex: 0
  };
}

/**
 * @function
 * @desc 更新城市列表选项、同时也更新设置缓存(替换选中的城市)
 */
const updateFormDataCityList = () => {
  /*** 更新城市列表选项 */
  const options = appStore.appChartData.map(item => {
      return {
        label: item.entityName, value: item.entityName,
        info: { ...item }
      };
  });
  cityListOptions.value = options;
  
  const chartDataItem = appStore.appChartData[0];
  if (chartDataItem && Array.isArray(chartDataItem['yearDataList'])) {
    yearOptions.value = chartDataItem['yearDataList'].map(item => (
      { label: `${item.year}年`, value: item.year }
    ));
  }

  /** 更新设置缓存 */
  const nextChartSetting = chartSettingStore.chartSetting;
  nextChartSetting.cityList = appStore.appChartData.map(i => i.entityName);
  chartSettingStore.updateAllSetting(nextChartSetting);
}

watch(() => appStore.appChartData, () => {
  updateFormDataCityList();
})
</script>
<script lang="ts">
export default { name: 'AnalyerSetting' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>