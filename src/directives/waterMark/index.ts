/********* src/directives/waterMark.ts  ***********/ 
import { StorageListEnum } from '@/utils/enums/storage';
import { localStorage } from '@/utils/storage/index';

// 全局保存 canvas 和 div ，避免重复创建（单例模式）
const globalCanvas = null;
const globalWaterMark = null;
// const userInfo = localStorage.get(StorageListEnum.USERINFO)!;

// watermark 样式
let style = `
    display: block;
    overflow: hidden;
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background-repeat: repeat;
    pointer-events: none;`;

const getDataUrl = ({
  font = "16px normal",
  fillStyle = "rgba(236, 112, 99 , 0.2)",
  textAlign,
  textBaseline,
  text = "请勿外传",
}: {
    font: string
    fillStyle: string
    textAlign: string
    textBaseline: string
    text: string
}) => {
  const rotate = -20;
  const canvas = globalCanvas || document.createElement("canvas");
  const ctx: any = canvas.getContext("2d")!; // 获取画布上下文

  ctx!.rotate((rotate * Math.PI) / 180);
  ctx!.font = font;
  ctx!.fillStyle = fillStyle;
  ctx!.textAlign = textAlign || "left";
  ctx!.textBaseline = textBaseline || "middle";

  let finalText = text;
  const userInfo = localStorage.get(StorageListEnum.USERINFO)!;
  if (userInfo && userInfo.value) {
    finalText = userInfo?.value?.userId;
  }

  ctx!.fillText(finalText, canvas.width / 3, canvas.height / 2);

  return canvas.toDataURL("image/png");
};

const setWaterMark = (el: HTMLElement, binding: any = {}) => {
    const { parentElement } = el;
    const { className } = binding;
    const height = el.clientHeight;
    /** 获取对应的 canvas 画布相关的 base64 url */
    const url = getDataUrl(binding);

    /** 先清除原先的水印 */
    const waterMarkClassName = className || `water-mark`;
    const waterMarkDom = document.querySelector(`.${waterMarkClassName}`);
    waterMarkDom && parentElement!.removeChild(waterMarkDom);

    /** 创建 waterMark 父元素 */
    const waterMark = globalWaterMark || document.createElement("div");
    waterMark.className = waterMarkClassName; // 方便自定义展示结果
    style = `${style}background-image: url(${url}); height: ${height? `${height}px` : '100%'}`;
    
    waterMark.setAttribute("style", style);

    /** 将对应图片的父容器作为定位元素 */
    parentElement!.setAttribute("style", "position: relative;");

    /** 将图片元素移动到 waterMark 中 */
    parentElement!.appendChild(waterMark);
};

// 监听 DOM 变化
const createObserver = (el: HTMLElement, binding: any) => {
  const { className } = binding;
  const waterMarkClassName = className || `water-mark`;
  const waterMarkEl = el!.parentElement!.querySelector(waterMarkClassName);

  console.log('el!.parentElement', el!.parentElement)

  const observer = new MutationObserver((mutationsList) => {
    if (mutationsList.length) {
      const { removedNodes, type, target } = mutationsList[0];
      const currStyle = waterMarkEl!.getAttribute("style");

      // 证明被删除了
      if (removedNodes[0] === waterMarkEl) {
        observer.disconnect();
        init(el, binding);
      } else if (
        type === "attributes" &&
        target === waterMarkEl &&
        currStyle !== style
      ) {
        waterMarkEl.setAttribute("style", style);
      }
    }
  });

  el.parentElement && waterMarkEl && observer.observe(el.parentElement, {
    childList: true,
    attributes: true,
    subtree: true,
  });
};

// 初始化
const init = (el: HTMLElement, binding: any = {}) => {
  // 设置水印
  setWaterMark(el, binding.value);
  // 启动监控
  createObserver(el, binding.value);
};

// 定义指令配置项
const directives: any = {
//   mounted(el: HTMLElement, binding: any) {
//     // el.onload = init.bind(null, el, binding);
//     // 设置水印
//     setWaterMark(el, binding.value);
//     // 启动监控
//     createObserver(el, binding.value);
//   },
  updated(el: HTMLElement, binding: any) {
    // el.onload = init.bind(null, el, binding);
    // 设置水印
    setWaterMark(el, binding.value);
    // 启动监控
    createObserver(el, binding.value);
  },
};

export default {
  name: "watermark",
  directives,
};
