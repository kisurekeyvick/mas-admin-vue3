<template>
    <el-dialog
        v-model="visible" 
        width='800px' 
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
                <el-table 
                    :data="logHistoryStore.viewUrlsLogList" 
                    style="width: 100%"
                    height="270"
                    :pagination="false"
                    border
                    size="small"
                >
                    <el-table-column prop="title" label="标题" />
                    <el-table-column prop="theme" label="类型" width="80" />
                    <el-table-column prop="createTime" width="140" label="创建时间" />
                    <el-table-column fixed="right" width="100" prop="opration" label="操作" >
                        <template #default="scope">
                            <el-button class="btn-reload" type="primary" size="small" @click="handleChangeUrl(scope.row)">
                                加载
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
import { useLogHistoryStore } from '@/stores/logHistory.ts';
import type { IViewUrlsLogItem } from '@/stores/logHistory.ts';

const logHistoryStore = useLogHistoryStore();

/** emit事件 */
const emit = defineEmits(['close']);

const visible = ref<boolean>(true);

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
    window.location.href = record.url;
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