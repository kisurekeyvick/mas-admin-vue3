import { createRouter, createWebHashHistory } from 'vue-router'
// import BasicLayout from '@/layouts/BasicLayout.vue';
import LoginLayout from '@/layouts/LoginLayout.vue';
import QuickLogin from '@/views/login/quick-login/index.vue';
// import FrontSearchResult from '@/views/front/result/index.vue';
// import FrontWikiHome from '@/views/front/wiki/index.vue';
// import FrontWikiDetail from '@/views/front/wiki-detial/index.vue';
// import FrontDictHome from '@/views/front/dict/index.vue';
// import FrontWikiCollection from '@/views/front/my/wiki-collection/index.vue';
// import RouteView from '@/layouts/RouteView.vue';
import { localStorage } from '@/utils/storage/index';
import { StorageListEnum, PageTypeEnum } from '@/utils/enums/storage';
// import RouterIcon from '@/components/routerIcon/index';
import type { RouteLocationNormalized, NavigationGuardNext } from 'vue-router'

/** 第二版前端界面 */
// import FrontV2Home from '@/views/frontV2/home/index.vue';
import Analyer from '@/views/analyer/index.vue';

/**
 * @desc 配置路由的参数解释
 * breadcrumbType：link | title， title作为纯展示，不会跳转，而link标识，则会跳转
 * hideMenu：true | false，false代表不展示(但是对应模块还是存在的)
 * parent：{ path, title }： 父级节点的配置
 * pageType：页面类型，更具页面类型展示不同的模块
 */
const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/login',
    },
    {
      path: '/login',
      name: 'login',
      meta: { title: '词条登陆', pageType: PageTypeEnum.COMMON },
      component: LoginLayout,
    },
    {
      path: '/quickLogin',
      name: 'quickLogin',
      meta: { title: '快速登陆', pageType: PageTypeEnum.COMMON },
      component: QuickLogin,
    },
    // {
    //   path: '/frontV2',
    //   redirect: '/front',
    // },
    {
      
      path: '/analyer',
      name: 'analyer',
      meta: { title: 'COMET分析工具', pageType: PageTypeEnum.WIKISEARCHPAGE },
      component: Analyer,
    },
    // {
    //   path: '/frontV2',
    //   name: 'frontV2',
    //   meta: { title: '基本词条', pageType: PageTypeEnum.WIKISEARCHPAGE },
    //   component: FrontV2Home,
    // },
    // {
    //   path: '/front/search',
    //   name: 'search',
    //   meta: { title: '搜索', pageType: PageTypeEnum.WIKISEARCHPAGE },
    //   component: FrontSearchResult,
    // },
    // {
    //   path: '/front/wiki',
    //   name: 'front-wiki-home',
    //   meta: { title: '词条', pageType: PageTypeEnum.WIKISEARCHPAGE },
    //   component: FrontWikiHome,
    // },
    // {
    //   path: '/front/wikiDetail',
    //   name: 'front-wiki-detail',
    //   meta: { title: '词条详情', pageType: PageTypeEnum.WIKISEARCHPAGE },
    //   component: FrontWikiDetail,
    // },
    // {
    //   path: '/dict',
    //   name: 'front-dict-detail',
    //   meta: { title: '缩略语', pageType: PageTypeEnum.WIKISEARCHPAGE },
    //   component: FrontDictHome,
    // },
    // {
    //   path: '/front/my/wiki-collection',
    //   name: 'front-wiki-collection',
    //   meta: { title: '我的收藏', pageType: PageTypeEnum.WIKISEARCHPAGE },
    //   component: FrontWikiCollection,
    // },
  ]
})

// router.beforeEach((to, from, next) => {
//   const token = localStorage.get(StorageListEnum.TOKEN);
//   // const isQuickLogin = localStorage.get(StorageListEnum.QUICKLOGIN);
//   if (to.name === 'login') {
//     next();
//   } else if (token?.value) {
//     /** 如果token有值，或者处于快速登录状态中 */
//     next();
//   } else if (to.name === 'quickLogin') {
//     next();
//   } else {
//     next('/login');
//   }
// });

/**
 * @desc 页面跳转
 * @param to 
 * @param from 
 * @param next 
 */
const navigatePage = (
  to: RouteLocationNormalized, 
  from: RouteLocationNormalized, 
  next: NavigationGuardNext) => {
  const token = localStorage.get(StorageListEnum.TOKEN);
  if (to.name === 'login') {
    next();
  } else if (token?.value) {
    /** 如果token有值，或者处于快速登录状态中 */
    next();
  } else if (to.name === 'quickLogin') {
    next();
  } else {
    next('/login');
  }
}

/**
 * @desc 路由守卫
 */
router.beforeEach((to, from, next) => {
  console.log('import.meta', import.meta)
  // if (import.meta.env.MODE === 'development') {
  //   /** 本地开发环境 */
  //   navigatePage(to, from, next);
  // } else {
  //   /** 测试环境，线上环境 */

  //   /** 页面模块类型 */
  //   const pageType = localStorage.get(StorageListEnum.PAGETYPE);
  //   if (to.meta.pageType === pageType?.value || to.meta.pageType === PageTypeEnum.COMMON) {
  //     navigatePage(to, from, next);
  //   } else {
  //     /** 不符合页面类型的 */
  //     next('/login');
  //   }
  // }
  navigatePage(to, from, next);
});

router.onError((error, to, from) => {
  /** 如果界面出现问题 */
  const { fullPath } = to;
  const { host, protocol } = window.location;
  const url = `${protocol}://${host}${fullPath}`;
  window.location.reload();
});

export default router
