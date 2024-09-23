import { createApp } from 'vue';
import { createPinia } from 'pinia';
import plugin from '@/utils/plugin';
import { waterMark } from '@/directives';
import { createFromIconfontCN } from '@ant-design/icons-vue';
import Vue3ColorPicker from "vue3-colorpicker";
import "vue3-colorpicker/style.css";
import ElementPlus from 'element-plus'
import * as ElementPlusIconsVue from '@element-plus/icons-vue';
import 'element-plus/dist/index.css'
import App from './App.vue';
import router from './router';
import './assets/main.css'

const scriptUrls = new URL('../public/iconfont.js', import.meta.url).href
// const scriptUrls = [`${import.meta.env.BASE_URL}iconfont.js`];
const iconFont = createFromIconfontCN({
     scriptUrl: scriptUrls
});

const app = createApp(App);

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    app.component(key, component)
}

app.use(createPinia())
    .component('IconFont', iconFont)
    .use(Vue3ColorPicker)
    .use(ElementPlus)
    .use(router)
    .use(plugin)
    .mount('#app')

app.directive(waterMark.name, waterMark.directives);
