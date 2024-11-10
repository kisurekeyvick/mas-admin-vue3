<template>
    <el-dialog
        v-model="visible" 
        width='1200px' 
        @cancel="handleClose"
        :show-close="false"
        :close-on-click-modal="false"
        :close-on-press-escape="false"
        :modal-class="'historyLog-modal'"
    >
        <template #header>
            <p class="historyLog-headTitle">浏览历史记录</p>
        </template>

        <div class="historyLogAlert">
            <el-alert 
                show-icon
                type="warning"
                :description="'提示：最多不超过'+logHistoryStore.maxViewUrlsLength+'条记录'"
                :closable="false"
            />
        </div>

        <div class="historyLogList">
            <template v-if="logHistoryStore.viewUrlsLogList.length > 0">
                <div class="history-search">
                    <el-form 
                        ref="historyFormRef"
                        :inline="true"
                        :model="historyForm">
                        <el-form-item label="关键字:">
                            <el-input clearable v-model="historyForm.keywords" placeholder="请输入关键字" />
                        </el-form-item>
                        <el-form-item label="来源：">
                            <el-select 
                                :style="{'width': '200px'}"
                                clearable v-model="historyForm.source" placeholder="请选择">
                                <template v-for="(option, index) in sourceOptions" :key="index">
                                    <el-option :label="option.label" :value="option.value" />
                                </template>
                            </el-select>
                        </el-form-item>
                    </el-form>
                </div>

                <el-table 
                    :data="filterViewUrlsLogList" 
                    style="width: 100%"
                    max-height="600"
                    :pagination="false"
                    border
                    size="small"
                >
                    <el-table-column prop="title" label="标题">
                        <template #default="scope">
                            <div class="title-link">
                                <span>{{ scope.row.title }}</span>
                                <!-- <span>{{ scope.row.url }}</span> -->
                            </div>
                        </template>
                    </el-table-column>
                    <el-table-column prop="yearList" label="选择年份" width="250">
                        <template #default="scope">
                            {{ scope.row.yearList.actualValue.sort((x, y) => y - x).join('、') }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="theme" label="来源" width="80">
                        <template #default="scope">
                            <template v-if="scope.row.theme === topMenuEnum.CALCULATORINDICATOR">
                                指标计算器
                            </template>
                            <template v-else>
                                {{ scope.row.theme }}
                            </template>
                        </template>
                    </el-table-column>
                    <el-table-column prop="createTime" width="140" label="创建时间" />
                    <el-table-column fixed="right" width="100" prop="opration" label="操作" >
                        <template #default="scope">
                            <el-button class="btn-reload" type="primary" size="small" @click="handleChangeUrl(scope.row)">
                                重新加载
                            </el-button>
                        </template>
                    </el-table-column>
                </el-table>
            </template>
            <template v-else>
                <el-empty description="暂无历史浏览记录" />
            </template>
        </div>

        <template #footer>
            <el-button @click="handleClose">关闭</el-button>
        </template>
    </el-dialog>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import { Edit } from '@element-plus/icons-vue';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import { usePicture, useLanguage } from '@/utils/i18/index.ts';
import { useLogHistoryStore } from '@/stores/logHistory.ts';
import type { IViewUrlsLogItem } from '@/stores/logHistory.ts';
import { cloneDeep } from 'lodash-es';

const logHistoryStore = useLogHistoryStore();

/** emit事件 */
const emit = defineEmits(['close']);

const visible = ref<boolean>(true);

const sourceOptions = ref<Array<{ label: string; value: string }>>([
    { label: useLanguage(['analyer', 'COMET']), value: topMenuEnum.COMET },
    { label: useLanguage(['analyer', 'CAMET']), value: topMenuEnum.CAMET },
    { label: useLanguage(['analyer', 'SHARE']), value: topMenuEnum.SHARE },
    { label: '指标计算器', value: topMenuEnum.CALCULATORINDICATOR }
]);

/** 表达式历史记录 */
const historyFormRef = ref();
const historyForm = reactive({
    keywords: '',
    source: ''
});

const filterViewUrlsLogList = computed<IViewUrlsLogItem[]>(() => {
    const { keywords, source } = historyForm;
    const backUpLogList: IViewUrlsLogItem[] = cloneDeep(logHistoryStore.viewUrlsLogList);
    let result: IViewUrlsLogItem[] = [];

    if (source) {
        const theme = source === topMenuEnum.CALCULATORINDICATOR ? source : useLanguage(['analyer', source]);
        result = backUpLogList.filter(item => {
            return item.theme === theme;
        });
    } else {
        result = backUpLogList;
    }

    if (keywords) {
        result = result.filter(item => {
            return item.title.includes(keywords) || item.url.includes(keywords);
        });
    }

    return result;
})

/**
 * @function
 * @desc 关闭时间范围配置
 */
const handleClose = () => {
    emit('close')
}

/**
 * @function
 * @desc 跳转url
 */
const handleChangeUrl = (record: IViewUrlsLogItem) => {
    logHistoryStore.launchUrlChange(record);
    handleClose();
}

onMounted(() => {
    console.log('logHistoryStore', logHistoryStore)
})

</script>
<script lang="ts">
export default { name: 'AnalyerHistoryLog' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>