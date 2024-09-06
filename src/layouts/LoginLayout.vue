<template>
    <a-layout>
      <a-layout-content>
        <Login />
      </a-layout-content>
    </a-layout>
</template>
<script lang="ts" setup>
import {
  computed, defineComponent, reactive, ref, watchEffect, createVNode,
  onBeforeMount,
} from 'vue';
import { useRouter } from 'vue-router';
import { localStorage } from '@/utils/storage/index';
import { getToken } from '@/utils/http/index';
import { StorageListEnum, PageTypeEnum } from '@/utils/enums/storage';
import { loginAfterSkpi } from '@/utils/common';
import Login from '@/views/login/index.vue';
import dayjs from 'dayjs';
import logo from '@/assets/images/common/logo.png';

const router = useRouter();
/** 当前年份 */
const curYear = ref<number>(Number(dayjs().format('YYYY')));

/**
 * 如果token有效，并且之前选择了"自动登录"
 */
const canVoidLogin = (): boolean => {
    const { value: loginInfo } = localStorage.get(StorageListEnum.LOGININFO) || { value: { autoLogin: false } };
    const token = getToken();
    const { autoLogin } = loginInfo;

    if (token && autoLogin) {
    return true;
    }

    return false;
};

onBeforeMount(() => {
    if (canVoidLogin()) {
      loginAfterSkpi(router);
    }
});

</script>
<script lang="ts">
export default { name: 'LoginLayout' };
</script>
<style lang="less" scoped>
  .ant-layout {
    height: 100%;
    background: #F5F5FA;
  }
</style>