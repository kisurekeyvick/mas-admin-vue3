<template>
    <div class="analyer-setting" :class="[props.theme]">
      <el-tooltip effect="dark" placement="top" content="浏览历史记录">
        <div class="chatView-button log-history" @click="handleShowHistoryLog" ref="tourHistoryLogRef">
          <IconFont type="icon-log-history" />
        </div>
      </el-tooltip>      

      <el-divider direction="vertical" />

      <span ref="tourChartSetRef">
        <el-button class="setting-btn" type="primary" @click="handleShowSettingModal" >
            <el-icon><Tools /></el-icon>
            <span>设置</span>
        </el-button>
      </span>

      <el-divider direction="vertical" />

      <el-tooltip effect="dark" placement="top" content="点击切换视图">
        <div class="chatView-button" @click="handleChangeChatView" ref="tourChartTableSwitchRef">
          <template v-if="chatViewType === chatViewTypeEnum.CHART">
            <IconFont type="icon-chart" />
          </template>
          <template v-else-if="chatViewType === chatViewTypeEnum.TABLE">
            <IconFont type="icon-table" />
          </template>
        </div>
      </el-tooltip>

      <slot></slot>   
      
      <template v-if="historyLogModalProps.show">
        <AnalyerHistoryLog 
          @close="handlHideHistoryLog"
        />
      </template>

      <template v-if="settingModalProps.show">
        <el-drawer
          :model-value="true"
          width='550px' 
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
              :label-width="100"
            >
              <!-- 只有管理员才有权限对城市进行排序，普通用户是无法排序的 -->
              <template v-if="appStore.isAppAdmin">
                <!-- <el-divider content-position="left">城市</el-divider> -->
                <el-form-item label="排序:" v-if="isMasInternal">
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
                      @change="handleCitySortYearChange"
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

                <template v-if="useStoreName !== 'calculator'">
                  <el-form-item label="启用原始精度:">
                    <el-switch 
                      v-model="settingFormData.useOriginFixNum" 
                      inline-prompt
                      active-text="启用"
                      inactive-text="不启用"  
                    />
                  </el-form-item>

                  <template v-if="!settingFormData.useOriginFixNum">
                    <el-form-item label="小数位:">
                      <el-input-number 
                        :style="{'width': '150px'}"
                        v-model="settingFormData.tofixNum" 
                        :min="0"
                        :max="12"
                        placeholder="请输入小数位"
                        controls-position="right"
                      />
                    </el-form-item>
                  </template>
                </template>

                <el-form-item label="城市选择:" v-if="isMasInternal">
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
              
              <el-card shadow="hover" class="setting-card">
                <!-- <el-divider content-position="left">图表辅助线</el-divider> -->
                <template #header>
                  <span>图表辅助线</span>
                </template>

                <div class="setting-alert">
                  <el-alert 
                    show-icon
                    type="warning"
                    description="提示：空值不会参与计算"
                    :closable="false"
                  />
                </div>

                <el-form-item label="辅助线:">
                  <el-select
                    v-model="settingFormData.chartLineValue" 
                    multiple
                    :clearable="true"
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
                      <el-card shadow="never">
                        <template #header>
                          <div class="chartLine-cardHead">
                            <span>{{ config.label }}</span>
                            <span class="list-item_delete">
                              <IconFont type="icon-delete" @click="handleDeleteLineItem(config, index)"/>
                            </span>
                          </div>
                        </template>

                        <div class="form-item">
                          <span class="form-item_label">颜色:</span>
                          <div class="form-item_value">
                            <!-- <Vue3ColorPicker 
                              v-model:pureColor="config.color"
                            /> -->
                            <el-color-picker v-model="config.color" />
                          </div>
                        </div>

                        <div class="form-item">
                          <span class="form-item_label">样式:</span>
                          <div class="form-item_value">
                            <el-radio-group v-model="config.lineStyle" name="radioGroup" size="small">
                              <el-radio-button label="实线" value="solid" />
                              <el-radio-button label="虚线" value="dashed" />
                              <el-radio-button label="点状线" value="dotted" />
                            </el-radio-group>
                          </div>
                        </div>

                        <template v-if="useStoreName !== 'calculator'">
                          <div class="form-item">
                            <span class="form-item_label">是否全局:</span>
                            <div class="form-item_value">
                              <el-switch
                                v-model="config.isAllYears"
                                active-text="是(所有年份)"
                                inactive-text="否"
                              />
                            </div>
                          </div>

                          <template v-if="!config.isAllYears">
                            <div class="form-item">
                              <span class="form-item_label">年份选择:</span>
                              <div class="form-item_value">
                                <AnalyerYearSelect 
                                  size="small"
                                  :validYears="validYears"
                                  :data="config.yearSource"
                                  @change="handleAssistLineYearSelectChange($event, config)"
                                />

                                <!-- <el-select
                                  v-model="config.yearList"
                                  clearable
                                  multiple
                                  :clearable="true"
                                  placeholder="请选择需要计算的年份"
                                >
                                  <el-option
                                    v-for="item in yearOptions"
                                    :key="item.value"
                                    :label="item.label"
                                    :value="item.value"
                                  />
                                </el-select> -->
                              </div>
                            </div>
                          </template>
                        </template>
                      </el-card>
                    </div>
                  </template>
                </div>
              </el-card>

              <template v-if="showCurrencyConfig">
                <el-card shadow="hover" class="setting-card">
                  <!-- <el-divider content-position="left">其他</el-divider> -->
                  <template #header>
                    <span>其他</span>
                  </template>

                  <template v-if="showCurrencyConfig">
                    <el-form-item label="货币换算:">
                      <el-select
                        v-model="settingFormData.PPPMetric" 
                        :clearable="true"
                      >
                        <el-option
                          v-for="item in PPPMetricList"
                          :key="item.value"
                          :label="item.label"
                          :value="item.value"
                        />
                      </el-select>
                    </el-form-item>
                  </template>
                </el-card>
              </template>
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
import { useCalculatorStore } from '@/stores/calculator.ts';
import { useTourStore, tourRefKeyEnum } from '@/stores/tour.ts';
import { useChartSettingStore, isMasInternalInRoles } from '@/stores/chartSetting.ts';
import { generateRandomRGB } from '@/utils/common/index.ts';
import { Modal } from 'ant-design-vue';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import { chatViewTypeEnum, getDefaultSetting, getChartLineOption } from './config';
import type { IChartSetting, IChartSettingRule, IPPPMetricListItem } from './config';
import { cloneDeep } from 'lodash';
import AnalyerYearSelect from '@/views/analyer/components/analyerYearSelect/index.vue';
import AnalyerHistoryLog from '@/views/analyer/components/analyerHistoryLog/index.vue';
import type { ComponentSize, FormInstance, FormRules } from 'element-plus';
import { StorageListEnum } from '@/utils/enums/storage';
import { localStorage } from '@/utils/storage/index';

/**
 中位线，重点我跟你说下，就是可以选择范围，全局的指的是所有，近x年，应该是你选择控件实现。
 接口是无状态的，只是根据条件查询和计算，返回的是值。可以添加或者删除线，这个前端管理。
 */

/** 传递的参数 */
const props = defineProps<{
  theme: topMenuEnum
  rangeTime: number[]
  PPPMetricList: Array<{ label: string; value: string; info: IPPPMetricListItem }>
  useStoreName: 'app' | 'calculator'
  hadDataYearsList?: number[]
}>();

/** 漫游 */
const tourStore = useTourStore();
const tourHistoryLogRef = ref();
const tourChartSetRef = ref();
const tourChartTableSwitchRef = ref();

/** 配置图表线条选项 */
const chartLineOption = getChartLineOption();
const cityListOptions = ref<Array<{
  value: string; label: string
}>>([]);
const validYears = ref<number[]>([])
const yearOptions = ref<Array<{
  value: string; label: string
}>>([]);

/** 是否为mas_internal角色 */
const isMasInternal = ref<boolean>(isMasInternalInRoles());

/** Store数据 */
const appStore = useAppStore();
const calculatorStore = useCalculatorStore();
const chartSettingStore = useChartSettingStore();

/**
 * @desc 使用状态库
 */
const useStore = () => {
  if (props.useStoreName === 'app') {
    return appStore;
  } else {
    return calculatorStore;
  }
}

/** 浏览历史记录弹窗 */
const historyLogModalProps = ref<{
  show: boolean
}>({
  show: false
})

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

/**
 * @desc 只有COMET，并且isFinancial为true情况下，才会展示货币配置
 */
const showCurrencyConfig = computed(() => {
  if (props.theme !== topMenuEnum.COMET) {
    return false;
  }

  if (!appStore.appMetricInfo) {
    return false;
  }

  const { isFinancial } = appStore.appMetricInfo;
  return isFinancial || false;
});

/** emit事件 */
const emit = defineEmits(['change', 'needTime']);

/**
 * @function
 * @desc 切换图表类型
 */
const handleChangeChatView = () => {
  const nextChatViewType = chatViewType.value === chatViewTypeEnum.CHART ? 
    chatViewTypeEnum.TABLE : chatViewTypeEnum.CHART;
  useStore().updateChatViewType(nextChatViewType);
  chatViewType.value = nextChatViewType;
  // emit('change', {
  //     action: 'chartViewChange',
  //     payload: chatViewType
  // });
}

/**
 * @function
 * @desc 排序选择发生变化
 */
const handleCitySortChange = (event: string) => {
  if (Array.isArray(props.hadDataYearsList) && props.hadDataYearsList.length > 0) {
    const list = cloneDeep(props.hadDataYearsList).sort((x, y) => Number(y) - Number(x));
    settingFormData.value.citySortByYear = String(list[0]);
  } else {
    settingFormData.value.citySortByYear = '';
  }
}


/**
 * @function
 * @desc 用户选择的排序年份发生了变化
 */
 const handleCitySortYearChange = (event: string) => {

  // settingFormData.value.citySortByYear
  // updateFormDataCityList();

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
 * @function
 * @desc 展示浏览的历史记录
 */
const handleShowHistoryLog = () => {
  Object.assign(historyLogModalProps.value, { show: true });
}

/**
 * @function
 * @desc 隐藏浏览的历史记录
 */
const handlHideHistoryLog = () => {
  Object.assign(historyLogModalProps.value, { show: false });
}

/**
 * @desc 点击展示设置弹窗
 */
const handleShowSettingModal = () => {
  if (props.rangeTime.length === 0) {
    emit('needTime');
    return;
  }

  settingFormData.value = cloneDeep(chartSettingStore.chartSetting);
  const { PPPMetric } = settingFormData.value;
  const isExit = props.PPPMetricList.find(item => item.value === PPPMetric);
  if (!isExit) {
    settingFormData.value.PPPMetric = undefined;
  }
  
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
      const { id: metricId } = appStore?.appMetricInfo;
      const { PPPMetric } = settingFormData.value;
      

      let PPPMetricName = '';
      if (PPPMetric && PPPMetric !== 'default') {
        const PPPTarget = props.PPPMetricList.find(item => item.value === PPPMetric);
        PPPMetricName = PPPTarget?.label || '';
      }

      chartSettingStore.updateAllSetting({
        ...settingFormData.value,
        PPPMetricName,
        metricId,
        shouldUpdateChartView: true
      });

      emit('change', {
        action: 'submit',
        payload: cloneDeep(settingFormData.value)
      });
    }
  });
}

/**
 * @function
 * @desc 完成年份选择
 */
const handleAssistLineYearSelectChange = (event, config) => {
  if (event.action === 'yearChange') {
    const { payload } = event;
    const { actualValue, source } = payload;
    config.yearList = [...actualValue];
    config.yearSource = cloneDeep(source);
  }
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
      const { label, value, defaultConfig } = info;
      newConfigList.push({
        label, value,
        ...defaultConfig,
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
  const appChartData = useStore().appChartData;
  const options = cloneDeep(appChartData).sort((x, y) => {
    return x.sortOrder - y.sortOrder;
  }).map(item => {
      return {
        label: item.entityName, value: item.entityName,
        info: { ...item }
      };
  });
  
  cityListOptions.value = options;
  
  const chartDataItem = appChartData[0];
  if (chartDataItem && Array.isArray(chartDataItem['yearDataList'])) {
    yearOptions.value = chartDataItem['yearDataList'].map(item => (
      { label: `${item.year}年`, value: item.year }
    ));
    validYears.value = chartDataItem['yearDataList'].map(item => item.year);
  }

  /** 更新设置缓存 */
  const nextChartSetting = chartSettingStore.chartSetting;
  nextChartSetting.cityList = appChartData.filter(i => i.entityName).map(i => i.entityName);
  chartSettingStore.updateAllSettingByLocalStorage(nextChartSetting);
}

watch(() => [appStore.appChartData, calculatorStore.appChartData], () => {
  updateFormDataCityList();
})

onMounted(() => {
  tourStore.collectTourDomRef([
    {
        key: tourRefKeyEnum.HISTORYLOG,
        title: '历史记录',
        content: '点击此处，查看浏览历史记录',
        el: tourHistoryLogRef.value,
        sortOrder: 3
    },
    {
      key: tourRefKeyEnum.CHARTSET,
      title: '图表设置',
      content: '点击此处，配置更多图表视图功能',
      el: tourChartSetRef.value,
      sortOrder: 4
    },
    {
      key: tourRefKeyEnum.CHARTVIEWSWITCH,
      title: '视图切换',
      content: '点击此处，切换柱状图/表格模式',
      el: tourChartTableSwitchRef.value,
      sortOrder: 5
    }
  ]);
})
</script>
<script lang="ts">
export default { name: 'AnalyerSetting' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>