<template>
    <pro-layout
        v-model:collapsed="baseState.collapsed"
        v-model:selectedKeys="baseState.selectedKeys"
        v-model:openKeys="baseState.openKeys"
        class="layout"
        v-bind="state"
        :menu-data="formatMenuDate"
        :loading="loading"
        :collapsed-button-render="false"
        :breadcrumb="{
          routes: breadcrumb,
        }"
    >
        <template #menuHeaderRender>
            <div class="layout__head">
                <IconFont class="layout__head-icon" type="icon-wiki"/>
                <template v-if="!baseState.collapsed">
                    <span class="layout__head-title">技术词条</span>
                </template>
            </div>
        </template>

        <template #rightContentRender>
        <!-- <div
            class="layout__right question"
            @click="jumpToHelpCenter">
            <a-tooltip title="帮助文档">
            <SvgIcon name="question" />
            </a-tooltip>
        </div> -->

            <div class="layout__right">
                <a-dropdown>
                <div>
                    <a-avatar
                    class="layout__right__avatar"
                    shape="circle"
                    size="small">
                    <template #icon>
                        <user-outlined />
                    </template>
                    </a-avatar>
                    <a
                    class="layout__right__username"
                    @click.prevent>
                    {{ username }}
                    </a>
                </div>
                <template #overlay>
                    <a-menu>
                    <!-- <a-menu-item
                        key="0"
                        @click="link('/my')">
                        账号管理
                    </a-menu-item>

                    <a-menu-divider /> -->
                    <a-menu-item
                        key="1"
                        @click="logOut">
                        退出登录
                    </a-menu-item>
                    <!-- <a-menu-item
                        key="2"
                        @click="switchPage">
                        切换至词条界面
                    </a-menu-item> -->
                    </a-menu>
                </template>
                </a-dropdown>
            </div>
        </template>

        <template #headerContentRender>
            <section
                class="layout__header">
                <div
                class="layout__menu"
                @click="handleMenuCollapsed">
                <MenuUnfoldOutlined
                    v-if="baseState.collapsed"
                    class="layout__menu--hamburger" />
                <MenuFoldOutlined
                    v-else
                    class="layout__menu--hamburger" />
                </div>
            </section>

        </template>

        <template #breadcrumbRender="{ route, params, routes }">
          <span v-if="!route.path">
            {{ route.breadcrumbName }}
          </span>
          <template v-else-if="route.path && route.parent">
            <router-link :to="{ path: route.parent.path }">
              {{ route.parent.breadcrumbName }}
            </router-link>
            /
            <router-link :to="{ path: route.path, params }">
              {{ route.breadcrumbName }}
            </router-link>
          </template>
          <router-link v-else :to="{ path: route.path, params }">
            {{ route.breadcrumbName }}
          </router-link>
        </template>

        <router-view v-slot="{ Component }">
            <div class="layout__component">
              <component :is="Component" />
            </div>
        </router-view>
    </pro-layout>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode,
  onMounted
} from 'vue';
import { useRouter, useRoute } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { localStorage } from '@/utils/storage/index';
import { StorageListEnum, PageTypeEnum } from '@/utils/enums/storage';
import { getMenuData, clearMenuItem } from '@ant-design-vue/pro-layout';
import type { RouteContextProps } from '@ant-design-vue/pro-layout';
import { MenuFoldOutlined, MenuUnfoldOutlined, ExclamationCircleOutlined, UserOutlined } from '@ant-design/icons-vue';
import { Modal } from 'ant-design-vue';
import apis from '@/api';
import { useAppStore } from '@/stores/app.ts';

/** app Store */
const appStore = useAppStore();

const router = useRouter();
const route = useRoute()
const userInfo = localStorage.get(StorageListEnum.USERINFO)!;
const username = ref<string>(userInfo?.value?.username || '');
/** 遮罩层 */
const loading = ref(false);
const baseState = reactive<Partial<RouteContextProps>>({
  selectedKeys: [],
  openKeys: [],
  collapsed: false,
});

const state = reactive({
  splitMenus: true,
  navTheme: 'dark',
  layout: 'side',
  fixSiderbar: true,
  fixedHeader: true,
});


let menuData = clearMenuItem(router.getRoutes()).filter(i => i.path === '/admin').filter(i => !i.meta.hideMenu);
if (menuData[0]) {
  menuData = menuData[0].children!.filter(i => !i.meta.hideMenu);
  menuData = menuData.map(item => {
    if (item.children) {
      item.children = item.children.filter(i => !i.meta.hideMenu);
    }
    
    return item;
  });
}
const formatMenuDate = reactive<RouteRecordRaw[]>(menuData);

const breadcrumb = computed(() =>
    route.matched.concat().map(item => {
      let parent = null
      if (item.meta.parent) {
        const { path, title } = item.meta.parent as any;
        parent = {
          path, breadcrumbName: title
        };
      }

      if (item.meta.breadcrumbType === 'link') {
        return { path: item.path, breadcrumbName: item.meta.title, parent }
      } else if (item.meta.breadcrumbType === 'title') {
        return { path: '', breadcrumbName: item.meta.title, parent }
      }
      
      return null
    }).filter(i => i)
)

/**
 * @function
 * @desc 页面跳转
 */
const link = (paneName: string) => {
  router.push({ path: `${paneName}` });
};

const handleMenuCollapsed = () => {
  baseState.collapsed = !baseState.collapsed;
}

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
 * @desc 切换界面
 */
const switchPage = () => {
  router.replace({ path: '/front' });
}
</script>
<script lang="ts">
export default { name: 'BasicLayout' };
</script>
<style lang="scss">
  .ant-pro-menu-item {
    display: block;
  }
</style>
<style lang="scss" scoped>
.layout {
    &__head {
        text-align: center;
        color: #fff;
        width: 100%;
        height: 100%;

        &-title {
            margin-left: 6px;
        }

        &-icon {
            font-size: 14px;
        }
    }

  &__right {
    margin-right: 12px;
    cursor: pointer;

    &.question {
      padding-top: 5px;

      svg {
        width: 20px !important;
        height: 20px !important;
      }
    }

    &__username {
      font-size: 14px;
      vertical-align: middle;
      color: rgba(0, 0, 0, 0.85);
      margin-left: 8px;
    }
  }

  &__header {
    display: flex;
    height: 100%;

    &-breadcrumb {
      padding: 6px 0;
    }
  }

  &__menu {
    font-size: 16px;
    cursor: pointer;
    display: flex;
    align-items: center;
  }

  &__span--link {
    cursor: pointer;
  }
}
</style>