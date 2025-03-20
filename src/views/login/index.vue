<template>
    <div class="login">
        <div class="login-video">
            <video
                :ref="videoRef"
                muted
                :autoplay="true"
                loop 
                :playsinline="true" 
                disablepictureinpicture  
                >
                <source :src="videoUrL" type="video/mp4" />
            </video>
        </div> 

        <div class="login-layout">
            <div class="login-left" />
            <div class="login-right">
                <div class="login-right__top">
                    <div class="top-content">
                        <img 
                        :src="usePicture('companyLogo')"
                        />
                        <span>{{ useLanguage(['login', 'title']) }}</span>
                    </div>
                </div>
                <div class="login-right__form">
                    <a-form
                        :model="formState">
                        <a-form-item
                            v-bind="validateInfos.username">
                            <div class="form-item">
                                <p class="form-item__title">账号</p>
                                <a-input
                                    v-model:value="formState.username"
                                    placeholder="请输入用户账号"
                                    class="form-item__input"
                                >
                                    <template #prefix>
                                        <user-outlined class="form-item__icon" />
                                    </template>
                                </a-input>
                            </div>
                        </a-form-item>

                        <a-form-item
                            v-bind="validateInfos.password">
                            <div class="form-item">
                                <p class="form-item__title">密码</p>
                                <div class="pwdControl">
                                    <a-input
                                        v-model:value="formState.password"
                                        :type="canSeePwd ? 'text' : 'password'"
                                        autocomplete
                                        class="form-item__input"
                                        placeholder="请输入登录密码">
                                        <template #prefix>
                                            <lock-outlined class="form-item__icon" />
                                        </template>
                                    </a-input>
                                    <span @click="toggleSeePwd" class="pwdControl-toggle">
                                        <template v-if="canSeePwd">
                                            <el-icon><View /></el-icon>
                                        </template>
                                        <template v-else>
                                            <el-icon><Hide /></el-icon>
                                        </template>
                                    </span>
                                </div>
                            </div>
                        </a-form-item>
                        <a-form-item
                            v-bind="validateInfos.code">
                            <div class="form-item">
                                <p class="form-item__title">验证码</p>
                                <div class="form-item__input-code">
                                    <a-input
                                        v-model:value="formState.code"
                                        autocomplete
                                        class="form-item__input"
                                        placeholder="请输入验证码">
                                        <template #prefix>
                                            <edit-outlined class="form-item__icon" />
                                        </template>
                                    </a-input>
                                    <img class="login-code" :src="codeImgRef" alt="校验码" @click="getLoginCode" />
                                </div>
                                
                            </div>
                        </a-form-item>

                        <el-button
                            :class="'login-btn'"
                            type="primary"
                            @click="onSubmit"
                            :loading="logining"
                        >
                            登录
                        </el-button>
                    </a-form>
                </div>
            </div>
        </div>
  </div>
</template>
<script lang="ts" setup>
import {
  computed, defineComponent, onMounted, reactive, ref,
  onUnmounted
} from 'vue';
import type { UnwrapRef } from 'vue';
import { Form } from 'ant-design-vue';
import { useAppStore } from '@/stores/app.ts';
import { useRouter } from 'vue-router';
import { localStorage } from '@/utils/storage/index';
import { StorageListEnum, PageTypeEnum } from '@/utils/enums/storage';
import apis from '@/api';
import { loginAfterSkpi, getEncryptorInfo } from '@/utils/common';
// import metroLogo from '@/assets/images/common/logo.png';
import type { ILoginFormState } from '@/views/login/config';
import { useLanguage, usePicture } from '@/utils/i18/index.ts';
import { UserOutlined, LockOutlined, EditOutlined } from '@ant-design/icons-vue';
import { omit } from 'lodash';
import { getLoginUserInfo } from '@/views/login/config';

const { useForm } = Form;
const router = useRouter();
const appStore = useAppStore();

const { value: loginInfo } = localStorage.get(StorageListEnum.LOGININFO) || {
  value: {
    username: '',
    password: '',
  },
};

const logining = ref<boolean>(false)

const videoUrL = computed(() => {
//   const currentUrl = window.location.origin;
//   return `${currentUrl}/smres/wiki/bgv.mp4`;
  return new URL('/video/loginBgVideo.mp4', import.meta.url).href;
});

const videoRef = ref<HTMLVideoElement>()

/** 图片校验码 */
const codeImgRef = ref<string>('');

/** 表单数据 */
const storeRememberVal = loginInfo.remember;
const formState: UnwrapRef<ILoginFormState> = reactive({
  username: storeRememberVal ? loginInfo.username : '',
  password: '',
  code: '',
  uuid: ''
});

/** 是否允许看到密码 */
const canSeePwd = ref<boolean>(false);

const validPwd = async (rule: any, value: string): Promise<string> => {
  if (value === '') {
    return Promise.reject(new Error('密码不能为空'));
  }

  return Promise.resolve('');
};

/**
 * @function
 * @desc 切换是否能够看到密码
 */
const toggleSeePwd = () => {
    canSeePwd.value = !canSeePwd.value;
}

const rulesRef = reactive({
  username: [
    {
      required: true,
      message: '账号不能为空',
    },
    {
      trigger: 'blur',
    },
  ],
  password: [
    {
      required: true,
      trigger: 'change',
      validator: validPwd,
    },
  ],
  code: [
    {
      required: true,
      message: '校验码不能为空',
    },
    {
      trigger: 'blur',
    },
  ]
});

const { validate, validateInfos } = useForm(formState, rulesRef);

/**
 * @function
 * @desc 获取用户信息
 */
// const getLoginUserInfo = () => {
//     return new Promise((resolve) => {
//         apis.getLoginUserInfo().then((res: any) => {
//             if (res.code === 0) {
//                 const { user, roles } = res.data;
//                 const isAdmin = (roles as string[]).some(i => i.includes('admin'));
//                 localStorage.set(StorageListEnum.USERINFO, {
//                     ...user,
//                     username: user.nickname,
//                     isAdmin,
//                     roles
//                 });

//                 appStore.updateIsAppAdmin(isAdmin);

//                 resolve('');
//             }
//         });
//     });
// }

/**
 * @function
 * @desc 登录
 */
const onSubmit = () => {
    validate().then(async () => {
        logining.value = true;
        //         /** 登陆成功之后，进行跳转页面 */
        //         loginAfterSkpi(router);
        const { encryptedAesKey, encryptedStr } = getEncryptorInfo(formState.password);

        apis.loginByMas({
            ...omit(formState, ['password']),
            encryptedAesKey,
            encryptedPassword: encryptedStr
        }).then(async (res: any) => {
            if (res.code === 0) {
                const { accessToken, nick_name, user_id } = res.data;
                localStorage.set(StorageListEnum.TOKEN, accessToken);
                // localStorage.set(StorageListEnum.USERINFO, {
                //     username: nick_name,
                //     userId: user_id
                // });
                await getLoginUserInfo(appStore);
                
                /** 登陆成功之后，进行跳转页面 */
                loginAfterSkpi(router);
            }
        }).catch(() => {
            getLoginCode();
        }).finally(() => {
            logining.value = false;
        });
    });
}

/**
 * @function
 * @desc 获取登录code
 */
const getLoginCode = () => {
    apis.getLoginCode().then((res: any) => {
        if (res.code === 0) {
            const { img, uuid } = res.data;
            codeImgRef.value = img; //"data:image/gif;base64," + img;
            formState.uuid = uuid;
        }
    }).catch(err => {
    })
}

const listenEnterKeyboard = (event: KeyboardEvent) => {
    if (event.key === 'Enter') {
        onSubmit();
    }
}

onMounted(() => {
    // localStorage.clear();
    appStore.appLogOut();
    localStorage.remove(StorageListEnum.TOKEN);
    videoRef.value?.play();
    getLoginCode();
    window.addEventListener('keydown', listenEnterKeyboard);
})

onUnmounted(() => {
    window.removeEventListener('keydown', listenEnterKeyboard);
})
</script>
<script lang="ts">
export default { name: 'Login' };
</script>
<style scoped lang="scss">
.login {
    height: 100vh;
    overflow: hidden;

    &-layout {
        display: grid;
        grid-template-columns: 1fr 400px;
        position: relative;
        z-index: 2;
        height: 100vh;
    }

    &-video {
        width: 100%;
        height: 100%;
        // height: auto;
        position: fixed;
        top: 0;
        left: 0;
        z-index: 1;

        video {
            width: 100%;
            height: 100%;
            object-fit: fill;
        }
    }

  &-left {
  }

  &-right {
    position: relative;
    background-color: #fff;

    &__top {
        height: 250px;
        box-shadow: rgba(0, 0, 0, 0.063) 0px 3px 10px 2px;
        display: grid;

        .top-content {
            display: flex;
            align-items: center;
            justify-content: center;

            img {
                // width: 30px;
                height: 30px;
                display: inline-block;
                margin-right: 12px;
            }

            span {
                font-weight: 600;
                font-size: 20px;
                color: rgba(0, 0, 0, 0.65);
            }
        }
    }

    &__form {
        padding: 0px 24px 0;
        min-height: calc(100% - 250px);
        background-color: #fff;
        margin-top: 48px;

        .form-item {
            border-bottom: 1px solid #bfbfbf;
            padding: 12px 0;

            &__title {
                font-size: 14px;
                color: rgba(0, 0, 0, 0.65);
                margin-bottom: 4px;
            }

            &__input {
                border: none !important;
                padding: 0 !important;
                background-color: transparent !important;
                outline: none !important;
                box-shadow: none !important;
                font-size: 12px;
            }

            &__icon {
                color: #bfbfbf;
            }

            &__input-code {
                display: grid;
                grid-template-columns: 1fr 100px;

                .login-code {
                    cursor: pointer;
                    width: 100%;
                    margin-top: -16px;
                }
            }

            .pwdControl {
                display: flex;
                width: 100%;

                &-toggle {
                    cursor: pointer;
                    margin: 0 12px;
                }
            }
        }

        .login-btn {
            width: 100%;
            height: 36px;
            font-size: 16px;
            border-radius: 4px;
            margin: 24px 0 100px 0;
        }
    }
  }

  .ant-input-affix-wrapper::v-deep {
    padding: 10px 11px;

    input.ant-input {
      font-size: 14px !important;
      color: #333;
    }
  }
}
</style>