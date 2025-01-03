export enum StorageListEnum {
  /** Token */
  TOKEN = 'MAS_UI_TOKEN',
  /** Token是否有效 */
  ISTOKENEFFECTIVE = 'MAS_UI_ISTOKENEFFECTIVE',
  /** 登录信息 */
  LOGININFO = 'MAS_UI_LOGININFO',
  /** 用户基础信息 */
  USERINFO = 'MAS_UI_USERINFO',
  /** 页面类型：wikiAdminPage、wikiSearchPage */
  PAGETYPE = 'MAS_UI_PAGETYPE',
  /** 是否处于快速登录中 */
  QUICKLOGIN = 'MAS_UI_QUICKLOGIN',
  /** 词条的右侧导航缓存 */
  WIKIRIGHTTREELIST = 'MAS_UI_WIKIRIGHTTREELIST',
  /** mas 计算器缓存 */
  CALCULATORCONFIG = 'MAS_UI_CALCULATORCONFIG',
  /** 漫游 */
  TOURVISIBLE = 'MAS_UI_TOURVISIBLE',

  /** 图表配置 */
  CHARTSETTING = 'MAS_UI_CHARTSETTING'
}

export enum PageTypeEnum {
  /** 词条管理界面 */
  WIKIADMINPAGE = 'WIKIADMINPAGE',
  /** 词条前端界面 */
  WIKISEARCHPAGE = 'WIKISEARCHPAGE',
  /** 通用 */
  COMMON = 'COMMON'
}
