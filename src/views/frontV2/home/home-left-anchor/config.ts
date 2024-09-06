export const getAnchorList = () => ([
    {"title":"计算方法","key":"calculation", content: '<p> <p>'},
    {"title":"上海做法","key":"shPractice", content: '<p> <p>'},
    {"title":"行业情况","key":"industrySituation", content: '<p> <p>'},
    {"title":"其他定义","key":"otherDefinition", content: '<p> <p>'},
    {"title":"应用场景","key":"applicationScenarios", content: '<p> <p>'},
    {"title":"意义价值","key":"significance", content: '<p> <p>'},
    {"title":"影响因素","key":"influenceFactor", content: '<p> <p>'},
    {"title":"上海表现","key":"shPerformance", content: '<p> <p>'},
    {"title":"词条定义","key":"defination", content: '<p> <p>'},
    {"title":"差异说明","key":"discrepancy", content: '<p> <p>'}
])

export type IAnchorList = ReturnType<typeof getAnchorList>