import { service, download } from '@/utils/http/index';
import { paramsToQuery } from '@/utils/common';
import { omit } from 'lodash';
import dayjs from 'dayjs';

const apis = {
  /** 【登录】登陆校验码 */
  getLoginCode: (query?: any) => {
    // @ts-ignore
    return service({
      url: `/wikiapi/wx/getCapchaCode`,
      method: 'get',
      params: {}
    })
    // return Promise.resolve({"msg":"操作成功","img":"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","code":200,"uuid":"8765534c1317472f8e81faf07399e467"})
  },
  /** 【登录】登陆请求 */
  login: (data: any) => {
    // TODO
    // return service({
    //   url: `/auth/login`,
    //   method: 'post',
    //   data,
    // })
    
    return Promise.resolve({
      "code":200,
      "msg":null,
      "data":{
        "access_token":"",
        "roles":[
          "admin"
        ],
        "expires_in":43200
      }
    });
  },
  /** 【登录】【获取用户信息】 */
  getLoginUserInfo: (data?: any) => {
    // TODO
    // return service({
    //   url: '/system/user/getInfo',
    //   method: 'get'
    // })

    return Promise.resolve({
      "msg":"操作成功",
      "code":200,
      "permissions":[
      "*:*:*"
      ],
      "roles":[
      "admin"
      ],
      "user":{
      "id":null,
      "lineCode":"all",
      "deleteFlag":0,
      "searchValue":null,
      "createBy":"admin",
      "createTime":"2018-03-16 11:33:00",
      "updateBy":null,
      "updateTime":null,
      "remark":"管理员",
      "params":{
      },
      "userId":1,
      "deptId":100,
      "userName":"admin",
      "nickName":"集团用户",
      "userSort":1,
      "driverId":null,
      "email":"shmetro1@qq.com",
      "phoneNumber":"13122055330",
      "sex":"0",
      "avatar":"http://47.100.98.124:9300/statics/2022/02/21/6b41ff34-f0dc-40f4-add9-0152cf74101f.jpeg",
      "password":null,
      "salt":null,
      "status":"0",
      "delFlag":"0",
      "loginIp":"127.0.0.1",
      "loginDeviceId":"WEB",
      "loginDate":"2023-05-07T10:54:44.000+08:00",
      "dept":{
      "id":null,
      "lineCode":null,
      "deleteFlag":0,
      "searchValue":null,
      "createBy":null,
      "createTime":null,
      "updateBy":null,
      "updateTime":null,
      "remark":null,
      "params":{
      },
      "deptId":100,
      "parentId":0,
      "ancestors":null,
      "deptName":"上海申通地铁集团有限公司",
      "orderNum":"1",
      "leader":"",
      "phone":null,
      "email":null,
      "status":"0",
      "delFlag":null,
      "parentName":null,
      "children":[
      ]
      },
      "roles":[
      {
      "id":null,
      "lineCode":null,
      "deleteFlag":0,
      "searchValue":null,
      "createBy":null,
      "createTime":null,
      "updateBy":null,
      "updateTime":null,
      "remark":null,
      "params":{
      },
      "roleId":1,
      "roleName":"超级管理员",
      "roleKey":"admin",
      "roleSort":"1",
      "dataScope":"1",
      "menuCheckStrictly":false,
      "deptCheckStrictly":false,
      "status":"0",
      "delFlag":null,
      "flag":false,
      "menuIds":null,
      "deptIds":null,
      "admin":true
      }
      ],
      "posts":[
      {
      "id":null,
      "lineCode":null,
      "deleteFlag":0,
      "searchValue":null,
      "createBy":null,
      "createTime":null,
      "updateBy":null,
      "updateTime":null,
      "remark":null,
      "params":{
      },
      "postId":2,
      "postCode":"pm",
      "postName":"项目经理",
      "postSort":"2",
      "status":"0",
      "flag":false
      }
      ],
      "roleIdString":null,
      "roleIds":[
      1
      ],
      "postIdString":null,
      "postIds":[
      2
      ],
      "lineCodeImport":null,
      "lineCodes":null,
      "lastLoginLineCode":"all",
      "lineCodeArray":[
      "all"
      ],
      "homeAddress":"龙阳路2520号",
      "birthday":"2018-08-16",
      "managementLevel":null,
      "entryDate":null,
      "skillLevel":null,
      "starRating":null,
      "accumulatedSafetyMiles":0.0,
      "openid":null,
      "admin":true
      },
      "workTime":0,
      "stepCount":0,
      "mileage":0
    })
  },
  /** 【登录】退出登陆 */
  logOut: (data?: any) => {
    // return service({
    //   url: '/auth/logout',
    //   method: 'delete'
    // })
    return Promise.resolve({
      code: 0
    })
  },
  /** 【analyer】快速查询 */
  fastSearch: (query?: any) => {
    return service({
      url: `/masapi/app-api/metric/fastSearch`,
      method: 'get',
      params: query,
    })
  },
  /** 【analyer】查看全部分类列表 */
  getMcsCategoryList: (query?: any) => {
    return service({
      url: `/masapi/app-api/category/list`,
      method: 'get',
      params: query,
    })
  },
  /** 【analyer】查看某个分类下的列表 */
  getMcsCategoryItemList: (query?: any) => {
    return service({
      url: `/masapi/app-api/metric/listByCategoryId`,
      method: 'get',
      params: query,
    })
  },


























  /** 【首页】查看热词 */
  getHomeTopList: (query?: any) => {
    return service({
      url: `/wikiapi/app/term/top`,
      method: 'get',
      params: query,
    })
  },
  /** 【首页】全文搜索 */
  globalSearch: (query?: any) => {
    return service({
      url: `/wikiapi/app/term/search`,
      method: 'get',
      params: query,
    })
  },

  /** 【词条】查询词条分类下的子词条 */
  getTermSubTerm: (query?: any) => {
  //   data: { 
  //     directoryId: id
  // }
    return service({
      url: `/wikiapi/app/term/subTerm`,
      method: 'get',
      params: query,
    })
  },

  /** 【词条】新增错误反馈 */
  addFeedback: (data?: any) => {
    return service({
      url: `/wikiapi/admin/feedback`,
      method: 'post',
      data: data,
    })
  },
  /** 【词条】【详情】获取详情内容 */
  getWikiDetail: (query?: any) => {
    return service({
      url: `/wikiapi/app/term/${query.id}`,
      method: 'get',
      params: query,
    })
  },
  /** 【词条】【详情】获取我对当前词条的状态：收藏状态、点赞状态 */
  getWikiForMyInfo: (query?: any) => {
    return service({
      url: `/wikiapi/app/term/me/${query.id}`,
      method: 'get',
      params: query,
    })
  },
  /** 【词条】收藏 */
  wikiFavorite: (data?: any) => {
    return service({
      url: `/wikiapi/app/term/${data.id}/favorite`,
      method: 'post',
      data: {},
    })
  },
  /** 【词条】取消收藏 */
  cancelWikiFavorite: (data?: any) => {
    return service({
      url: `/wikiapi/app/term/${data.id}/unfavorite`,
      method: 'post',
      data: {},
    })
  },
  /** 【词条】点赞 */
  wikiLike: (data?: any) => {
    return service({
      url: `/wikiapi/app/term/${data.id}/like`,
      method: 'post',
      data: {},
    })
  },
  /** 【词条】取消点赞 */
  cancelWikiLike: (data?: any) => {
    return service({
      url: `/wikiapi/app/term/${data.id}/unlike`,
      method: 'post',
      data: {},
    })
  },
  /** 【目录】列表 */
  getDirectoryList: (query?: any) => {
    return service({
      url: `/wikiapi/admin/term/directory/list`,
      method: 'get',
      params: query,
    })
  },
  /** 【目录】新增 */
  addDirectory: (query?: any) => {
    return service({
      url: `/wikiapi/admin/term/directory`,
      method: 'post',
      data: query,
    })
  },
  /** 【目录】删除 */
  deleteDirectory: (query?: any) => {
    const { id } = query;
    return service({
      url: `/wikiapi/admin/term/directory/${id}`,
      method: 'delete',
      params: {}
    })
  },
  /** 【目录】修改 */
  modifyDirectory: (query?: any) => {
    return service({
      url: `/wikiapi/admin/term/directory`,
      method: 'put',
      data: query,
    })
  },
  /** 【词典】【词典列表】 */
  getDictionaryList: (query: any) => {
    return service({
      url: '/wikiapi/app/term/dictionary/search',
      method: 'get',
      params: query,
    });
},
  /** 【词条】列表 */
  loadTermList: (query: any) => {
      return service({
        url: '/wikiapi/admin/term/list',
        method: 'get',
        params: query,
      });
  },
  /** 【词条】详情 */
  getTermDetail: (query: any) => {
    const { id } = query;
    return service({
      url: `/wikiapi/admin/term/${id}`,
      method: 'get',
      params: query,
    })
  },
  /** 【词条】导出 */
  exportTerm: () => {
    return download('/wikiapi/admin/term/export', {}, `词条.xlsx`)
  },
  /** 【词条】导出pdf */
  exportWikiDetail: ({
    wikiId, fileName
  }: { wikiId: string, fileName: string }) => {
    const finalFileName = fileName ? `${fileName}_${dayjs().format('YYYY-MM-DD HH:mm:ss')}.pdf` : `词条详情.pdf`;
    return service({
      url: `/wikiapi/admin/term/export2pdf/${wikiId}`,
      method: 'GET',
      responseType: 'blob', 
    }).then((response: any) => {
      const url = window.URL.createObjectURL(response);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', finalFileName);
      document.body.appendChild(link);
      link.click();
    });
  },
  /** 【词条】删除 */
  deleteTermItem: (query: any) => {
    const { id } = query;
    return service({
      url: `/wikiapi/admin/term/${id}`,
      method: 'delete',
      params: {},
    })
  },
  /** 【词条】显隐 */
  hideFlagTermItem: (data: any) => {
    const { id, hideFlag } = data; 
    return service({
      url: `/wikiapi/admin/term/${id}/hide?hideFlag=${hideFlag}`,
      method: 'post',
      data: {},
    })
  },
  /** 【词条】新增 */
  addNewTerm: (query: any) => {
    return service({
      url: `/wikiapi/admin/term`,
      method: 'post',
      data: query,
    })
  },
  /** 【词条】修改 */
  updateTerm: (query: any) => {
    return service({
      url: `/wikiapi/admin/term`,
      method: 'put',
      data: query,
    })
  },
  /** 【词条】查询词条 */
  getTermList: (query?: any) => {
    return service({
      url: `/wikiapi/admin/term`,
      method: 'get',
      params: query,
    })
  },
  /** 【词条】新增关联关系 */
  addTermRelation: (data?: any) => {
    return service({
      url: `/wikiapi/admin/term/relation`,
      method: 'post',
      data: data,
    })
  },
  /** 【词条】批量新增关联关系 */
  batchAddTermRelation: (data?: any) => {
    return service({
      url: `/wikiapi/admin/term/relation/batch`,
      method: 'post',
      data: data,
    })
  },
  /** 【词条】删除关联关系 */
  deleteTermRelation: (data: any) => {
    return service({
      url: `/wikiapi/admin/term/relation`,
      method: 'delete',
      data,
    })
  },
  /** 【词条】【词典】列表 */
  loadDictionaryList: (query: any) => {
    return service({
      url: `/wikiapi/admin/term/dictionary/list`,
      method: 'get',
      params: query,
    })
  },
  /** 【词条】【词典】删除 */
  deleteDictionaryItem: (query: any) => {
    const { id } = query; 
    return service({
      url: `/wikiapi/admin/term/dictionary/${id}`,
      method: 'delete',
      params: omit(query, ['id']),
    })
  },
  /** 【词条】【词典】新增词典 */
  addDictionaryItem: (data?: any) => {
    return service({
      url: `/wikiapi/admin/term/dictionary`,
      method: 'post',
      data: data,
    })
  },
  /** 【词条】【词典】更新词典 */
  updateDictionaryItem: (data?: any) => {
    return service({
      url: `/wikiapi/admin/term/dictionary`,
      method: 'put',
      data: data,
    })
  },
/** 【答题】【获取考试的题目数量】 */
  getQuestionAmount: (data?: any) => {
    return service({
      url: `/wikiapi/paper/config/getQuestionAmount`,
      method: 'post',
      data: data,
    })
  },
  /** 【答题】【更新考试的题目数量】 */
  updateQuestionAmount: (data?: any) => {
    return service({
      url: `/wikiapi/paper/config/updateQuestionAmount`,
      method: 'post',
      data: data,
    })
  },
  /** 【词条】【词典】导出 */
  exportDictionaryList: (payload?: any) => {
    return download('/wikiapi/admin/term/dictionary/export', {...payload}, `词条词典.xlsx`)
  },
  /** 【错误反馈】列表 */
  loadFeedbackList: (query: any) => {
    return service({
      url: '/wikiapi/admin/feedback/list',
      method: 'get',
      params: query,
    })
  },
  /** 【错误反馈】删除 */
  deleteFeedback: (query: any) => {
    const { id } = query; 
    return service({
      url: `/wikiapi/admin/feedback/${id}`,
      method: 'delete',
      params: omit(query, ['id']),
    })
  },
  /** 【错误反馈】处理 */
  dealWidthFeedback: (query: any) => {
    return service({
      url: `/wikiapi/admin/feedback`,
      method: 'put',
      data: query,
    })
  },
  /** 【词条元数据】加载列表 */
  loadPropertyList: () => {
    return service({
      url: `/wikiapi/property/meta/list`,
      method: 'get',
      params: {},
    })
  },
  /** 【词条元数据】新增 */
  addNewPropertyItem: (query: any) => {
    return service({
      url: `/wikiapi/property/meta`,
      method: 'post',
      data: query,
    })
  },
  /** 【词条元数据】修改 */
  modifyPropertyItem: (query: any) => {
    return service({
      url: `/wikiapi/property/meta`,
      method: 'put',
      data: query,
    })
  },
  /** 【词条元数据】删除 */
  deletePropertyItem: (query: any) => {
    const { id } = query; 
    return service({
      url: `/wikiapi/property/meta/${id}`,
      method: 'delete',
      params: {},
    })
  },

  /** 【仪表盘】【用户活跃度统计】【查询总累计量】 */
  loadUserActiveTotalCount: (query?: any) => {
    return service({
      url: `/wikiapi/admin/user/active/account/total`,
      method: 'get',
      params: query,
    })
  },
  /** 【仪表盘】【用户活跃度统计】【查看用户报表 年】 */
  loadUserActiveYearCount: (query?: any) => {
    return service({
      url: `/wikiapi/admin/user/active/account/year`,
      method: 'get',
      params: query,
    })
  },
  /** 【仪表盘】【用户活跃度统计】【查看用户报表 月】 */
  loadUserActiveMonthCount: (query?: any) => {
    return service({
      url: `/wikiapi/admin/user/active/account/month`,
      method: 'get',
      params: query,
    })
  },
  /** 【仪表盘】【用户活跃度统计】【查看用户报表 月均】 */
  loadUserActiveMonthAvgCount: (query?: any) => {
    return service({
      url: `/wikiapi/admin/user/active/account/month/avg`,
      method: 'get',
      params: query,
    })
  },
  /** 【仪表盘】【用户活跃度统计】【查看用户活动明细】 */
  loadUserActiveDetail: (query?: any) => {
    return service({
      url: `/wikiapi/admin/user/active/account/user/detail`,
      method: 'get',
      params: query,
    })
  },
  /** 【仪表盘】【用户活跃度统计】【年明细】 */
  loadUserDashboardDetailYear: (query?: any) => {
    return service({
      url: `/wikiapi/admin/user/active/account/user/detail/year`,
      method: 'get',
      params: query,
    })
  },
  /** 【仪表盘】【用户活跃度统计】【总明细】 */
  loadUserDashboardDetailTotal: (query?: any) => {
    return service({
      url: `/wikiapi/admin/user/active/account/user/detail/total`,
      method: 'get',
      params: query,
    })
  },
  /** 【仪表盘】用户明细导出到excel */
  exportUserDashboardDetail: (payload: any, fileName?: string) => {
    const finalFileName = `${fileName}.xlsx` || `明细.xlsx`

    return service({
      url: `/wikiapi/admin/user/active/account/user/detail2excel?${paramsToQuery(payload)}`,
      method: 'GET',
      responseType: 'blob', 
    }).then((response: any) => {
      const url = window.URL.createObjectURL(response);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', finalFileName);
      document.body.appendChild(link);
      link.click();
    });
  },
  /** 【答题】【题库】查询题库列表 */
  loadAnswerQuestionBank: (query?: any) => {
    return service({
      url: `/wikiapi/question/list`,
      method: 'get',
      params: query,
    })
  },
  /** 【答题】【题库】导出 */
  exportAnswerQuestionBank: (payload: any) => {
    return download('/wikiapi/question/export', {...payload}, `题库.xlsx`)
  },
  /** 【答题】【题库】导入 */
  uploadAnswerQuestionBank: (indexId: string, data?: any) => {
    return service({
      url: `/wikiapi/question/importData`,
      method: 'post',
      data,
    }) 
  },
  /** 【答题】【题库】删除 */
  deleteAnswerQuestionBankItem: (query?: any) => {
    const { id } = query; 
    return service({
      url: `/wikiapi/question?id=${id}`,
      method: 'delete',
      params: {},
    })
  },
  /** 【答题】【题库】更新 */
  updateAnswerQuestionBankItem: (data: any) => {
    return service({
      url: `/wikiapi/question`,
      method: 'put',
      data,
    })
  },
  /** 【答题】【题库】新增 */
  addAnswerQuestionBankItem: (data: any) => {
    return service({
      url: `/wikiapi/question`,
      method: 'post',
      data,
    })
  },
  /** 【答题】【题库索引】查询题库索引列表 */
  loadAnswerQuestionIndex: (query?: any) => {
    return service({
      url: `/wikiapi/question/index/list`,
      method: 'get',
      params: query,
    })
  },
  /** 【答题】【题库索引】导出 */
  exportAnswerQuestionIndex: (payload: any) => {
    return download('/wikiapi/question/index/export', {...payload}, `题库索引.xlsx`)
  },
  /** 【答题】【题库索引】删除 */
  deleteAnswerQuestionIndexItem: (query?: any) => {
    const { id: ids } = query; 
    return service({
      url: `/wikiapi/question/index/${ids}`,
      method: 'delete',
      params: {},
    })
  },
  /** 【答题】【题库索引】更新 */
  updateAnswerQuestionIndexItem: (data: any) => {
    return service({
      url: `/wikiapi/question/index`,
      method: 'put',
      data,
    })
  },
  /** 【答题】【题库索引】新增 */
  addAnswerQuestionIndexItem: (data: any) => {
    return service({
      url: `/wikiapi/question/index`,
      method: 'post',
      data,
    })
  },
  /** 【答题】【情况汇总】日常列表 */
  loadSummaryDailyList: (query?: any) => {
    return service({
      url: `/wikiapi/summary/daily`,
      method: 'get',
      params: query,
    })
  },
  /** 【答题】【情况汇总】专项列表 */
  loadSummarySpecialList: (query?: any) => {
    return service({
      url: `/wikiapi/summary/special`,
      method: 'get',
      params: query,
    })
  },
  /** 【答题】【情况汇总】导出日常 */
  exportDailySummaryDaily: (payload?: any) => {
    return download('/wikiapi/question/summary/daily/export', {...payload}, `日常情况汇总.xlsx`)
  },
  /** 【答题】【情况汇总】导出专项 */
  exportSpecialSummaryDaily: (payload?: any) => {
    return download('/wikiapi/question/summary/special/export', {...payload}, `专项情况汇总.xlsx`)
  },
  /** 【答题】【错题记录】列表 */
  loadErrorRecordList: (query?: any) => {
    return service({
      url: `/wikiapi/question/wrong/answer/list`,
      method: 'get',
      params: query,
    })
  },
  /** 【答题】【错题记录】删除 */
  deleteErrorRecordItem: (payload: any) => {
    return service({
      url: `/wikiapi/question/wrong/answer?id=${payload.id}`,
      method: 'delete',
      params: {},
    })
  },
  /** 【答题】【错题记录】导出 */
  exportErrorRecordList: (payload?: any) => {
    return download('/wikiapi/question/wrong/answer/export', {...payload}, `错题记录.xlsx`)
  },
  /** 【答题】【答题记录】列表 */
  loadAnswerRecordList: (query?: any) => {
    return service({
      url: `/wikiapi/paper/answer/list`,
      method: 'get',
      params: query,
    })
  },
  /** 【答题】【答题记录】删除 */
  deleteAnswerRecordItem: (payload: any) => {
    return service({
      url: `/wikiapi/paper/answer?paperId=${payload.id}`,
      method: 'delete',
      params: {},
    })
  },
  /** 【答题】【答题记录】导出 */
  exportAnswerRecordList: (payload?: any) => {
    return download('/wikiapi/paper/answer/question/export', {...payload}, `答题记录.xlsx`)
  },
  /** 【答题】【用户试题】列表 */
  loadUserExaminationList: (query?: any) => {
    return service({
      url: `/wikiapi/paper/list`,
      method: 'get',
      params: query,
    })
  },
  /** 【答题】【用户试题】删除 */
  deleteUserExaminationItem: (payload: any) => {
    return service({
      url: `/wikiapi/paper?id=${payload.id}`,
      method: 'delete',
      params: {},
    })
  },
  /** 【答题】【用户试题】导出 */
  exportUserExaminationItem: (payload?: any) => {
    return download('/wikiapi/paper/export', {...payload}, `用户试题.xlsx`)
  },
  /** 【答题】【排名】【挑战排名】 */
  loadChallengeRankList: (query?: any) => {
    return service({
      url: `/wikiapi/admin/score/challenge/rank`,
      method: 'get',
      params: query,
    })
  },
  /** 【答题】【排名】【专项排名】 */
  loadSpecialRankList: (query?: any) => {
    return service({
      url: `/wikiapi/admin/score/special/rank`,
      method: 'get',
      params: query,
    })
  },
  /** 【答题】【用户活跃度统计】 */
  loadVitalityStatisticsList: (query?: any) => {
    return service({
      url: `/wikiapi/admin/user/active/list`,
      method: 'get',
      params: query,
    })
  },
  /** 【系统】【部门组织】列表*/
  loadSystemDeptList: (query?: any) => {
    return service({
      url: `/wikiapi/system/dept/list`,
      method: 'get',
      params: query,
    });
  },
  /** 【系统】【词典】逻辑标识符 */
  loadDeleteFlagOptions: (query?: any) => {
    return service({
      url: `/wikiapi/system/dict/data/type/delete_flag`,
      method: 'get',
      params: query,
    });
  },
  /** 【系统】【通过probase换取词条的token】 */
  loginByProbaseToken: (data?: any) => {
    return service({
      url: `/wikiapi/wx/loginByProbaseToken?pb_token=${data.pb_token}`,
      method: 'post',
      data: data,
    });
  },
  /** 【系统埋点】记录交互、访问量 */
  recordBurialPoint: (data?: any) => {
    return service({
      url: `/wikiapi/admin/user/active/report`,
      method: 'post',
      data: data,
    });
  },
  /** 【登录】【login 正常账号密码登录】 */
  loginByProbase: (data?: any) => {
    return service({
      url: `/wikiapi/wx/loginByProbase`,
      method: 'post',
      data: data,
    });
  },
  /** 【我的】【我的收藏】 */
  getMeyCollectionList: (query?: any) => {
    return service({
      url: `/wikiapi/app/term/me`,
      method: 'get',
      params: query,
    });
  },
};

export default apis;
