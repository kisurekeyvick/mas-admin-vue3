import { localStorage } from '@/utils/storage/index';
import { StorageListEnum, PageTypeEnum } from '@/utils/enums/storage';
import type { Router } from 'vue-router';
import type { IWikiTreeItem } from '@/stores/app.ts';
import { cloneDeep } from 'lodash';

/**
 * @function
 * @desc 登陆后，跳转
 */
export const loginAfterSkpi = (router: Router) => {
    const isLocal = isLocalEnv();

    router.push({ path: '/frontV2' });
}

/**
 * @function
 * @desc 判断是否为本地开发环境
 * @returns 
 */
export const isLocalEnv = () => {
    return import.meta.env.MODE === 'development';
}

/**
 * @function
 * @desc 判断是否为正式环境
 * @returns 
 */
export const isProEnv = () => {
  return import.meta.env.MODE === 'production';
}

/**
 * 将毫秒，转换成时间字符串。例如说，xx 分钟
 *
 * @param ms 毫秒
 * @returns {string} 字符串
 */
export function millisecondToDataStr(ms: number) {
    const day = Math.floor(ms / (24 * 60 * 60 * 1000));
    const hour = Math.floor((ms / (60 * 60 * 1000) - day * 24));
    const minute = Math.floor(((ms / (60 * 1000)) - day * 24 * 60 - hour * 60));
    const second = Math.floor((ms / 1000 - day * 24 * 60 * 60 - hour * 60 * 60 - minute * 60));
    if (day > 0) {
      return day + "天" + hour + "小时" + minute + "分钟";
    }
  
    if (hour > 0) {
      return hour + "小时" + minute + "分钟";
    }
  
    if (minute > 0) {
      return minute + "分钟";
    }
  
    if (second > 0) {
      return second + "秒";
    } else {
      return 0 + "秒";
    }
}

/**
 * @function
 * @desc 从wiki tree中找到父级的词典id
 * @param param0 
 */
export function getWikiDirectoryInfo({
  appWikiTreeList,
  wikiId
}: {
  appWikiTreeList: IWikiTreeItem[],
  wikiId: string
}): IWikiTreeItem | null {
  let target = null;
  appWikiTreeList.forEach(parent => {
    const { children } = parent;
    const child = children.find(child => child.id === wikiId);
    if (child) {
      target = cloneDeep(child);
    }
  }); 

  return target;
}

/**
 * @function
 * @desc 将get请求参数拼接成查询参数
 * @param obj 
 * @returns 
 */
export const paramsToQuery = (obj: any): string => {
  for (const key in obj) {
      if (obj[key] === undefined) {
          delete obj[key];
      }
  }
  return Object.keys(obj)
      .map((key) => `${key}=${obj[key]}`)
      .join("&");
};

/**
 * @function
 * @desc 随机生成rgb色系
 * @returns
 */
export const generateRandomRGB = () => {
  const r = Math.floor(Math.random() * 256);
  const g = Math.floor(Math.random() * 256);
  const b = Math.floor(Math.random() * 256);
  return "rgb(" + r + ", " + g + ", " + b + ")";
}