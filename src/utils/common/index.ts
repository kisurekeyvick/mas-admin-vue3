import { localStorage } from '@/utils/storage/index';
import { StorageListEnum, PageTypeEnum } from '@/utils/enums/storage';
import type { Router } from 'vue-router';
import type { IWikiTreeItem } from '@/stores/app.ts';
import { cloneDeep } from 'lodash';
import CryptoJS from 'crypto-js';
import JSEncrypt from 'jsencrypt';
import { useLanguage } from '@/utils/i18/index.ts';
import dayjs from 'dayjs';

/**
 * @function
 * @desc 登陆后，跳转
 */
export const loginAfterSkpi = (router: Router) => {
    const isLocal = isLocalEnv();
    const curYear = Number(dayjs().format('YYYY'));
    const yearList = [];
    
    for (let i = 0; i <= 5; i++) {
      yearList.push(curYear - i);
    }

    yearList.reverse();

    router.push({ path: '/analyer', query: {
      theme: useLanguage(['analyer', 'COMET']),
      yearList: '',
      // yearList: yearList.join(',')
    } });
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

/**
 * @function
 * @desc 将hex转化成rgb
 * @param hex 
 * @returns 
 */
export const hexToRgb = (hex: string) => {
  // 移除前面的 '#' 字符
  hex = hex.replace(/^#/, '');

  // 如果是 3 位十六进制，转换为 6 位十六进制
  if (hex.length === 3) {
      hex = hex.split('').map(function (item) {
          return item + item;
      }).join('');
  }

  // 解析 RGB 值
  const bigint = parseInt(hex, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;

  return [r,g,b];
}

export const rgbToHsl = (r: number, g: number, b: number) => {
  r /= 255, g /= 255, b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h: number = 0, s, l = (max + min) / 2;

  if (max === min) {
      h = s = 0; // 灰色
  } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
  }

  return [h, s, l];
}

export const hslToRgb = (h: number, s: number, l: number) => {
  let r, g, b;

  if (s === 0) {
      r = g = b = l; // 灰色
  } else {
      const hue2rgb = function (p: number, q: number, t: number) {
          if (t < 0) t += 1;
          if (t > 1) t -= 1;
          if (t < 1 / 6) return p + (q - p) * 6 * t;
          if (t < 1 / 3) return q;
          if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
          return p;
      };

      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1 / 3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1 / 3);
  }

  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

export const generateGradientColors = ({
  rgbColor, n, brightnessRange, hueRange,
  minOpacity = 0.5
}: {
  rgbColor: string
  n: number
  brightnessRange: number
  hueRange: number
  minOpacity?: number
}) => {
  const step = n > 0 ? (minOpacity / n) : 0;
  const [r, g, b] = rgbColor.split(',');
  let [h, s, l] = rgbToHsl(Number(r), Number(g), Number(b));
  
  // 如果只有1个颜色，直接返回目标颜色
  if (n === 1) {
    return [`rgba(${rgbColor}, 0.6)`];
  }

  // 反转遍历顺序
  const gradientColors = [];
  const lightnessStep = brightnessRange / (n - 1); // 控制亮度变化范围
  const hueStep = (hueRange / 360) / (n - 1); // 控制色相变化范围
  for (let i = n - 1; i >= 0; i--) {
      const newLightness = Math.max(0, Math.min(1, l - lightnessStep * i)); // 亮度递减
      const newHue = (h + hueStep * i) % 1; // 色相递增
      const [newR, newG, newB] = hslToRgb(newHue, s, newLightness);
      gradientColors.push(`rgba(${newR}, ${newG}, ${newB}, ${1 - step * i})`);
  }
  return gradientColors;
}

/**
 * @function
 * @desc 构建随机数
 * @returns 
 */
export function getUUId() {
  function S4() {
      return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
  }
  return (S4() + S4() + S4() + S4());
}

export const publicKey = `
-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA0ymVS02cpvypA0jFVDHT
FeEcv6K76EPzOu7hqlFubfEJNNNQxKKYnOnWgnYX0wyf37k/+6aVPc3yuQJKJtq/
byMLGAEomaDfd/et8Z4tY7yEQLBiseU3bcJRQurwFkTCTJT+RIFn1GH0kLt0URWM
3KCjWR/ccO20HPSCgRxgXwYgjmFiZoErj/gEYpwJtb/NVvz4jGnnqrrQQMcJjZyw
4/XXzFaOLhaov49whA0bi8trsNaQBbbYX49aelJJLXxMFb4gQkpjt8aJnUZzARam
haxEVPzZY7R7WXMOcoqkGIZI+IAWGR2DuBTIxvYAiHoPLsMSzHzFP7+W++v3v6J1
aQIDAQAB
-----END PUBLIC KEY-----
`;

export const getEncryptorInfo = (strInfo: string): {
  encryptedAesKey: string
  encryptedStr: string
} => {
  const aesKey = CryptoJS.lib.WordArray.random(16);
  const aesKeyBase64 = CryptoJS.enc.Base64.stringify(aesKey);
  const encryptor = new JSEncrypt();
  encryptor.setPublicKey(publicKey);
  const encryptedAesKey = encryptor.encrypt(aesKeyBase64).toString();

  // 2. 生成随机 IV
  const iv = CryptoJS.lib.WordArray.random(16);

  // 3. 执行加密
  const encrypted = CryptoJS.AES.encrypt(strInfo, aesKey, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });

  // 4. 组合 IV 和密文
  const encryptedData = iv.concat(encrypted.ciphertext);

  // 5. 将组合后的数据进行 Base64 编码
  const encryptedStr = CryptoJS.enc.Base64.stringify(encryptedData);

  return {
    encryptedAesKey, encryptedStr
  };
}

export const getUrlQuerys = (e: string) => {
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
