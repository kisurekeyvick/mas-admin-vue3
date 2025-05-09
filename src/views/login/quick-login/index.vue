<template>
    <a-layout>
      <a-layout-content>
        <div class="quickLogin">
            <div class="quickLogin-video">
                <video
                    :muted="true"
                    :autoplay="true"
                    loop 
                    :playsinline="true" 
                    disablepictureinpicture  
                    >
                    <source :src="videoUrL" type="video/mp4" />
                </video>
            </div>
        </div>
      </a-layout-content>
    </a-layout>
</template>
<script lang="ts" setup>
import {
  computed, defineComponent, onMounted, reactive, ref,
  onBeforeMount
} from 'vue';
import type { UnwrapRef } from 'vue';
import { Form } from 'ant-design-vue';
import { useRouter } from 'vue-router';
import { localStorage } from '@/utils/storage/index';
import { StorageListEnum, PageTypeEnum } from '@/utils/enums/storage';
import apis from '@/api';
import { useAppStore } from '@/stores/app.ts';
import { loginAfterSkpi } from '@/utils/common';
import type { ILoginFormState } from '@/views/login/config';
import { UserOutlined, LockOutlined, EditOutlined } from '@ant-design/icons-vue';
import { getLoginUserInfo } from '@/views/login/config';

const router = useRouter();
const appStore = useAppStore();

const videoUrL = computed(() => {
  const currentUrl = window.location.origin;
  return `${currentUrl}/smres/wiki/bgv.mp4`;
});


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

const getDirectUrl = () => {
  const [_, directUrl] = window.location.href.split('directUrl=');
  return directUrl;
}

/**
 * @function
 * @desc 更新token
 */
 const updateToken = () => {
  const searchParams: {
    [key: string]: any
  } = getQuerys(window.location.href);
  const { token, nextPage } = searchParams;
  const directUrl = getDirectUrl();
  if (token) {
    apis.loginByProbaseToken({
      pb_token: token
    }).then(async (res: any) => {
      if (res.code === 0) {
        const { jwt_token, nick_name, user_id } = res.data;
        localStorage.set(StorageListEnum.TOKEN, jwt_token);
        // localStorage.set(StorageListEnum.USERINFO, {
        //   username: nick_name,
        //   userId: user_id
        // });

        await getLoginUserInfo(appStore);
        
        if (directUrl) {
          setTimeout(() => {
            window.location.href = directUrl;
          }, 50);
          return;
        }

        if (nextPage === 'admin') {
          router.push({ path: '/admin/dashboard' });
        } else {
          router.push({ path: '/frontV2' });
        }
      } else {
        router.push({ path: '/' });
      }
    }).catch((err) => {
      router.push({ path: '/' });
    });
  } else {
    router.push({ path: '/' });
  }
};

onBeforeMount(() => {
  appStore.appLogOut();
  updateToken();
});
</script>
<script lang="ts">
export default { name: 'QuickLogin' };
</script>
<style scoped lang="scss">
.quickLogin {
    height: 100vh;
    overflow: hidden;

    // &-video {
    //     width: 100%;
    //     height: auto;
    //     position: fixed;
    //     top: 0;
    //     left: 0;
    //     z-index: 1;

    //     video {
    //         width: 100%;
    //     }
    // }
}
</style>