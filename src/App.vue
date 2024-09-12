<template>
  <a-config-provider 
    :theme="{
      token: {
        colorPrimary: '#f5d998',
      },
    }"
    :locale="zhCN"
  >
    <RouterView />
  </a-config-provider>
</template>

<script setup lang="ts">
import { localStorage } from '@/utils/storage/index';
import { StorageListEnum, PageTypeEnum } from '@/utils/enums/storage';
import { onBeforeMount } from 'vue';
import { useRouter } from 'vue-router';
import apis from '@/api/index';
import zhCN from 'ant-design-vue/es/locale/zh_CN';

const router = useRouter();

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
</style>
