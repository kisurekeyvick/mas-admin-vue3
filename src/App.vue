<template>
  <el-config-provider
    :locale="zhCN"
  >
    <RouterView />
  </el-config-provider>
</template>

<script setup lang="ts">
import { localStorage } from '@/utils/storage/index';
import { StorageListEnum, PageTypeEnum } from '@/utils/enums/storage';
import { onBeforeMount, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import apis from '@/api/index';
import zhCN from 'element-plus/es/locale/lang/zh-cn.mjs';
import { useAppStore } from '@/stores/app.ts';

const router = useRouter();
/** app Store */
const appStore = useAppStore();

/** 获取查询参数 */
const getQuerys = (e: string) => {
    if (!e) return "";
    var t = {},
    r = [],
    n = "",
    a = "";
    try {
        var i = [];
        if (e.indexOf("?") >= 0 && (i = e.substring(e.indexOf("?") + 1, e.length).split("&")), i.length > 0) for (var o in i) n = (r = i[o].split("="))[0],
        a = r[1],
        t[n] = a
    } catch(s) {
        t = {}
    }
    return t
}

/**
 * @function
 * @desc 快速登陆
 */
const quickLogin = () => {
  const searchParams: {
    [key: string]: any
  } = getQuerys(window.location.href);
  const { token } = searchParams;

  if (token) {
    localStorage.set(StorageListEnum.TOKEN, '');
    localStorage.set(StorageListEnum.USERINFO, {
      username: '',
      userId: ''
    });
    router.push({ path: `/quickLogin`, query: {
      token,
      nextPage: 'front'
    }});
  }
}

/**
 * @desc 设置主题色系
 */
const setVarStyle = (key:string,value:any,dom = document.documentElement) => {
  dom.style.setProperty(key, value)
}

/**
 * @desc 更新主题
 */
const updateTheme = ({
  primaryColor, light9, light3, light7, light5
}: {
  primaryColor: string, light9: string, light3: string,
  light7: string, light5: string
}) => {
  setVarStyle('--el-color-primary', primaryColor)
  setVarStyle('--el-color-primary-light-9', light9)
  setVarStyle('--el-color-primary-light-7', light7)
  setVarStyle('--el-color-primary-light-5', light5)
  setVarStyle('--el-color-primary-light-3', light3)

  setVarStyle('--el-button-disabled-bg-color', light3)
  setVarStyle('--el-button-active-bg-color', light3)
  setVarStyle('--el-button-disabled-border-color', light3)
  setVarStyle('--el-button-hover-border-color', light3)
}

/**
 * @desc 监测主题切换
 */
watch(() => appStore.themeInfo, (info) => {
  const { color, rgbValue } = info;
  updateTheme({
    primaryColor: color, 
    light9: `rgba(${rgbValue}, ${0.7})`,
    light7: `rgba(${rgbValue}, ${0.5})`,
    light5: `rgba(${rgbValue}, ${0.2})`,
    light3: `rgba(${rgbValue}, ${0.3})`
  });
}, { immediate: true });

onBeforeMount(() => {
  quickLogin();
});
</script>


<style lang="scss">
#app {
  height: 100%;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
      width: 100%;
    overflow-x: auto;
}

body {
  color: #333;
}

/* 滚动条 */
::-webkit-scrollbar {
  width: 4px;
  height: 4px;
  background: transparent;
  border-radius: 5px;
}

/* 滚动条两端按钮 */
::-webkit-scrollbar-button {
  width: 0;
  height: 0;
}

/* 外层轨道 */
::-webkit-scrollbar-track {
  border-radius: 5px;
}

/* 内层轨道，它会覆盖外层轨道的样式 */
::-webkit-scrollbar-track-piece {
  width: 4px;
  margin: 0 -2px 0;
}

/* 滑块 */
::-webkit-scrollbar-thumb {
  background-color: #ccc;
  min-height: 60px;
  min-width: 60px;
  border-radius: 5px;
}

@font-face {
  font-family: LFTEtica;
  src: url('../../public/LFTEtica-Semibold.woff2');
}

@font-face {
  font-family: YouShe;
  src: url('../../public/YouShe-dab883d6.ttf');
}

</style>
<style lang="scss">
  // .ant-drawer-body {
  //   & > div:first-child {
  //     display: none;
  //   }
  // }

  .ant-pro-sider-logo {
    display: flex;
    grid-template-columns: 100px 1fr;
    padding: 10px !important;

    img {
      height: 32px;
    }

    h1 {
      margin-bottom: 0;
      margin-left: 12px;
      font-size: 18px;
      line-height: 32px;
      color: white;
    }
  }

  aside.ant-layout-sider.ant-layout-sider-dark.ant-pro-sider.ant-pro-sider-dark.ant-pro-sider-side.ant-pro-sider-fixed {
    overflow-x: hidden !important;
    overflow-y: auto !important;
  }

  .el-button.is-disabled {
    background-color: var(--el-button-hover-bg-color) !important;
    border-color: var(--el-button-hover-border-color) !important;
    color: var(--el-button-hover-text-color) !important;
  }

  .el-button:active {
    background-color: var(--el-color-primary) !important;
    border-color: var(--el-button-hover-border-color) !important;
    color: var(--el-button-hover-text-color) !important;
  }

  .el-button:hover {
    border-color: var(--el-button-hover-border-color) !important;
    color: #fff !important;
  }

  .el-button.el-button--primary:hover {
    background-color: var(--el-color-primary-light-9) !important;
  }

  .el-button.is-plain:hover {
    color: var(--el-color-primary) !important;
  }
</style>
