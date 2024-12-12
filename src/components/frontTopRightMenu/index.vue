<template>
    <a-dropdown>
        <div>
            <a-avatar
            class="right__avatar"
            shape="circle"
            size="small">
            <template #icon>
                <user-outlined />
            </template>
            </a-avatar>
            <a
            class="right__username"
            @click.prevent>
            {{ username }}
            </a>
        </div>
        <template #overlay>
            <a-menu>
                <a-menu-item
                    key="1"
                    @click="logOut">
                    <span class="menu-item-icon">
                        <el-icon><SwitchButton /></el-icon>
                    </span>
                    退出登录
                </a-menu-item>
                <!-- <a-menu-item
                    key="2"
                    @click="navigatePage('wiki-collection')">
                    我的收藏
                </a-menu-item> -->
                <!-- <template v-if="isAdmin && isLocal">
                    <a-menu-item
                        key="2"
                        @click="switchPage">
                        切换至后台
                    </a-menu-item>
                </template> -->
            </a-menu>
        </template>
    </a-dropdown>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted
} from 'vue';
import { useRouter } from 'vue-router';
import { MenuFoldOutlined, MenuUnfoldOutlined, 
    ExclamationCircleOutlined, UserOutlined, SearchOutlined } from '@ant-design/icons-vue';
import { localStorage } from '@/utils/storage/index';
import { StorageListEnum, PageTypeEnum } from '@/utils/enums/storage';
import { isLocalEnv } from '@/utils/common'
import { Modal } from 'ant-design-vue';
import apis from '@/api';
import { useAppStore } from '@/stores/app.ts';

/** app Store */
const appStore = useAppStore();

const router = useRouter();

const userInfo = localStorage.get(StorageListEnum.USERINFO)!;
const { username } = userInfo?.value || { username: '系统管理员' };

const isAdmin = ref<boolean>(userInfo?.value?.isAdmin)
const isLocal = ref<boolean>(isLocalEnv());

/**
 * @function
 * @desc 页面跳转
 */
const link = (paneName: string) => {
  router.push({ path: `${paneName}` });
};

/**
 * @function
 * @desc 退出登录
 */
const logOut = () => {
    Modal.confirm({
        title: '提示',
        icon: createVNode(ExclamationCircleOutlined),
        content: '是否确定退出当前系统？',
        cancelText: '取消',
        okText: '确定',
        onCancel() {
        },
        onOk: async () => {
            apis.logOut().then(res => {
                appStore.appLogOut();
                /** 移除token */
                localStorage.remove(StorageListEnum.TOKEN);
                localStorage.remove(StorageListEnum.USERINFO);
                localStorage.remove(StorageListEnum.LOGININFO);
                /** 跳转至登录页 */
                link('/login');
            });
        },
    });
};
/**
 * @function
 * @desc 跳转页面
 */
const navigatePage = (pageName: string) => {
    if (pageName === 'wiki-collection') {
        link('/front/my/wiki-collection');
    }
}

</script>
<script lang="ts">
export default { name: 'FrontTopRightMenu' };
</script>
<style lang="scss" scoped>
    .right__username {
        font-size: 14px;
        vertical-align: middle;
        color: rgba(0, 0, 0, 0.85);
        margin-left: 8px;
    }

    ::v-deep {
        .ant-dropdown-menu-title-content {
            display: flex;
            align-items: center;
        }
    }

    .menu-item-icon {
        margin-bottom: -4px;
        margin-right: 4px;
        display: inline-block;
    }
</style>