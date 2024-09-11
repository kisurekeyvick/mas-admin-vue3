export enum StorageListEnum {
  /** Token */
  TOKEN = 'WIKI_TOKEN',
  /** Token是否有效 */
  ISTOKENEFFECTIVE = 'WIKI_ISTOKENEFFECTIVE',
  /** 登录信息 */
  LOGININFO = 'WIKI_LOGININFO',
  /** 用户基础信息 */
  USERINFO = 'WIKI_USERINFO',
  /** 页面类型：wikiAdminPage、wikiSearchPage */
  PAGETYPE = 'WIKI_PAGETYPE',
  /** 是否处于快速登录中 */
  QUICKLOGIN = 'WIKI_QUICKLOGIN',
  /** 词条的右侧导航缓存 */
  WIKIRIGHTTREELIST = 'WIKI_WIKIRIGHTTREELIST',

  /** 图表配置 */
  CHARTSETTING = 'ANALYER_CHARTSETTING'
}

export enum PageTypeEnum {
  /** 词条管理界面 */
  WIKIADMINPAGE = 'WIKIADMINPAGE',
  /** 词条前端界面 */
  WIKISEARCHPAGE = 'WIKISEARCHPAGE',
  /** 通用 */
  COMMON = 'COMMON'
}
