import axios from 'axios';
import type { InternalAxiosRequestConfig, AxiosStatic } from 'axios'
import { Modal, message as Message } from 'ant-design-vue';
import { ElMessage, ElMessageBox } from 'element-plus'
import { localStorage } from '@/utils/storage/index';
import { StorageListEnum } from '@/utils/enums/storage';
// import { getToken } from '@/utils/auth'
import { omit } from 'lodash';

const isJSON = (str: string) => {
  if (typeof str == 'string') {
    try {
      const obj = JSON.parse(str);
      return !!(typeof obj == 'object' && obj);

    } catch (e) {
      console.log('error：' + str + '!!!' + e);
      return false;
    }
  }
}

/**
 * @function
 * @desc 获取token
 * @returns 
 */
export const getToken = () => {
  const token = localStorage.get(StorageListEnum.TOKEN);
  return token?.value || '';
}

/**
 * 参数处理
 * @param {*} params  参数
 * @param prefix
 */
const tansParams = (params: any, prefix?: any) => {
  let result = '';
  Object.keys(params).forEach((key) => {
    if (!Object.is(params[key], undefined) && !Object.is(params[key], null) && !Object.is(JSON.stringify(params[key]), '{}')) {
      if (isJSON(JSON.stringify(params[key]))) {
        if (prefix == null) {
          result += tansParams(params[key], key)
        } else {
          result += tansParams(params[key], prefix + "[" + key + "]")
        }
      } else {
        if (prefix != null) {
          result += encodeURIComponent(prefix + "[" + key + "]") + '=' + encodeURIComponent(params[key]) + '&'
        } else {
          result += encodeURIComponent(key) + '=' + encodeURIComponent(params[key]) + '&'
        }
      }
    }
  });
  return result
}

const errorCode: {
  [key: string]: string
} ={
  '401': '认证失败，无法访问系统资源',
  '403': '当前操作没有权限',
  '404': '访问资源不存在',
  'default': '系统未知错误,请反馈给管理员'
}

interface IConfig extends InternalAxiosRequestConfig<any> {
  useBaseApi?: string
}

axios.defaults.headers['Content-Type'] = 'application/json;charset=utf-8'
// 创建axios实例
export const service = axios.create({
  // axios中请求配置有baseURL选项，表示请求URL公共部分
  baseURL: '/',
  // 超时
  timeout: 3 * 60 * 1000
})

// request拦截器
service.interceptors.request.use((config: any) => {
  // 是否需要设置 token
  const isToken = (config.headers || {}).isToken === false
  if (getToken() && !isToken) {
    config.headers['Authorization'] = 'Bearer ' + getToken() // 让每个请求携带自定义token 请根据实际情况自行修改
    // config.headers['token'] = getToken();
  }
  
  const { useBaseApi } = config;
  useBaseApi && (config.baseURL = useBaseApi);

  // get请求映射params参数
  if (config.method === 'get' && config.params) {
    let url = config.url + '?';
    for (const propName of Object.keys(config.params)) {
      const value = config.params[propName];
      var part = encodeURIComponent(propName) + "=";
      if (value !== null && typeof(value) !== "undefined") {
        if (typeof value === 'object') {
          for (const key of Object.keys(value)) {
            let params = propName + '[' + key + ']';
            var subPart = encodeURIComponent(params) + "=";
            url += subPart + encodeURIComponent(value[key]) + "&";
          }
        } else {
          url += part + encodeURIComponent(value) + "&";
        }
      }
    }
    url = url.slice(0, -1);
    config.params = {};
    config.url = url;
  }

  return config
}, error => {
    console.log(error)
    Promise.reject(error)
})

// 响应拦截器
// @ts-ignore
service.interceptors.response.use(res => {
    // 未设置状态码则默认成功状态
    const code = res.data.code || 200;
    // 获取错误信息
    const msg = errorCode[code] || res.data.msg || errorCode['default'];
    if (code === 401) {
      ElMessageBox.confirm('登录状态已过期，请重新登录', '系统提示', {
        confirmButtonText: '重新登录',
        // cancelButtonText: '取消',
        type: 'warning',
        showCancelButton: false,
      }).then(() => {
        location.href = '/mas/#/login';
        // useRouter().push({ path: '/login' })
      }).catch(() => {
        location.href = '/mas/#/login';
      });
      
      // Modal.confirm({
      //   title: '系统提示',
      //   content: '登录状态已过期，您可以继续留在该页面，或者重新登录',
      //   cancelText: '取消',
      //   okText: '重新登录',
      //   onOk() {
      //     // store.dispatch('LogOut').then(() => {
      //     //   location.href = '/index';
      //     // })
      //     location.href = '/';
      //   }
      // })
    } else if (code === 500) {
      ElMessage.error(msg);
      // Message.error(msg);
      return Promise.reject(new Error(msg))
    } else if ((code !== 200)&&(code !== 202)) {
      return new Promise((resolve, reject) => {
        ElMessageBox.confirm(msg, '提示', {
          confirmButtonText: '确定',
          type: 'warning',
          showCancelButton: false,
          showClose: false
        }).then(() => {
          reject(msg)
        });
        // Modal.error({
        //   title: msg,
        //   onOk() {
        //     reject(msg)
        //   }
        // });
      });
    } else {
      const result: {
        code: number
        [key: string]: any
      } = res.data;
      return result;
    }
  },
  error => {
    console.log('err' + error);
    let { message } = error;
    if (message == "Network Error") {
      message = "后端接口连接异常";
    }
    else if (message.includes("timeout")) {
      message = "系统接口请求超时";
    }
    else if (message.includes("Request failed with status code")) {
      message = "系统接口" + message.substr(message.length - 3) + "异常";
    }

    ElMessage.error(message);
    // Message.error(message, 5)

    return Promise.reject(error)
  }
);

export interface OtherDownLoadConfig {
  method: 'get' | 'post'
  [key: string]: any
}

// 通用下载方法
export function download(url: string, params: any, filename: string, otherConfig?: OtherDownLoadConfig) {
  const { useBaseApi } = params
  const finalParams = omit(params, ['useBaseApi']);
  
  /** 使用的请求方法 */
  let useMethod: any = service.post;
  if (otherConfig?.method === 'get') {
    useMethod = service.get;
  }

  return useMethod(url, finalParams, {
    transformRequest: [(finalParams: any) => {
      return tansParams(finalParams)
    }],
    headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
    },
    responseType: 'blob',
    ...useBaseApi && {
      useBaseApi
    }
  }).then((data: any) => {
    const content = data;
    const blob = new Blob([content]);
    if ('download' in document.createElement('a')) {
      const elink = document.createElement('a');
      elink.download = filename;
      elink.style.display = 'none';
      elink.href = URL.createObjectURL(blob);
      document.body.appendChild(elink);
      elink.click();
      URL.revokeObjectURL(elink.href);
      document.body.removeChild(elink)
    }
    // else {
    //   navigator.msSaveBlob(blob, filename)
    // }
  }).catch((r) => {
    console.error(r)
  })
}

