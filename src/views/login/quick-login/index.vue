<template>
    <a-layout>
      <a-layout-content>
        <div class="quickLogin">
          <a-spin 
              tip="Loading..."
              :spinning="spinning"
              size="large"
          />
            <!-- <div class="quickLogin-video">
                <video
                    :muted="true"
                    :autoplay="true"
                    loop 
                    :playsinline="true" 
                    disablepictureinpicture  
                    >
                    <source :src="videoUrL" type="video/mp4" />
                </video>
            </div> -->
        </div>
      </a-layout-content>
    </a-layout>
</template>
<script lang="ts" setup>
import {
  computed, defineComponent, onMounted, reactive, ref,
  onBeforeMount
} from 'vue';
import { getTopMenuByTitle } from '@/views/analyer/components/analyerHead/config';
import DragBox from '@/components/dragBox/index.vue';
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

const spinning = ref<boolean>(true)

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

const doIfToken = async ({
  token, directUrl, nextPage
}: {
  token: string
  directUrl: string
  nextPage: string
}) => {
  if (token) {
        localStorage.set(StorageListEnum.TOKEN, token);
        await getLoginUserInfo(appStore);
        
        if (directUrl) {
          const { theme } = getQuerys(directUrl) as any;
          if (theme) {
            const theTheme = getTopMenuByTitle(theme);
            appStore.updateThemeInfo(theTheme.key);
          }
          setTimeout(() => {
            window.location.href = directUrl;
          }, 50);
          return;
        }

        router.push({ path: '/analyer' });
  } else {
    router.push({ path: '/' });
  }
}

/**
 * @function
 * @desc 更新token
 */
 const updateToken = async () => {
  const searchParams: {
    [key: string]: any
  } = getQuerys(window.location.href);
  const { token: urlToken, nextPage, joinSource } = searchParams;
  const directUrl = getDirectUrl();

  let token = urlToken;
  if (token && !joinSource) {
    /** 第三方登录，token转化 */
    apis.loginByTdToken(token).then((res) => {
      if (res.code === 0) {
        const { accessToken } = res.data;
        doIfToken({ token: accessToken, nextPage, directUrl });
      } else {
        doIfToken({ token: '', nextPage, directUrl });
      }
    }).catch(() => {
      doIfToken({ token: '', nextPage, directUrl });
    });
  } else {
    doIfToken({
      token, nextPage, directUrl
    });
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
  width: 100%;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;

  &-video {
    width: 100vw;
    height: 100vh;

    video {
      width: 100%;
      height: 100%;
      object-fit: fill;
    }
  }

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