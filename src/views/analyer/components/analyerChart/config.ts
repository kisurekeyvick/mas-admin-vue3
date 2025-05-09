import dayjs from "dayjs";
import { hexToRgb, generateGradientColors } from '@/utils/common';
import type { IThemeInfo } from '@/stores/app';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import { cloneDeep, omit } from "lodash-es";

export interface ILocalCityInfo {
    source: string
    sortOrder: number
    companyName: string
    companyCode: string
    companyFullNameCn: string
    companyFullNameEn: number
    companyId: string
    city: string
    country: string
    id: string
    [key: string]: any
}

export interface IMetricsData {
    entityType: string
    entityName: string
    sortOrder: number
    metricId: string
    metricName: string
    source: topMenuEnum
    yearDataList: Array<{
        decimal_precision: number
        decimal_value: number
        id: string
        year: number
        useValue?: string
    }>
    [key: string]: any
}

export interface ITableDataItem {
    cityName: string
    yearList: Array<{ label: string; value: number | string }>
    [key: string]: any
}


export interface IChartDataItem {
    cityName: string
    yearList: Array<{ label: string; value: number | string }>
    [key: string]: any
}

export interface ITableColumn {
    title: string
    dataIndex: string
    key: string
    label?: string
    props?: string
    [key: string]: any
}

export interface IReferenceMarkLine {
    yAxis: number
    name: string
    [key: string]: any
}

export const localMockData = (rangeTime: number[] = []): {
    elTableColumns: ITableColumn[]
    elTableData: any[]
    chartData: IChartDataItem[]
} => {
    const getLocalData = (rangeTime: number[] = []): Array<ITableDataItem> => {
        const cityList = [
            'BJ','TJ','SH','GZ','CQ','CD','WH','ZZ','XA', 'GZ','SZ','HZ',
            'NJ','QD','WH','NB','DL','SY','XM','CD','JN','HRB','XA','CC'
        ];
        const nowYear = Number(dayjs().format('YYYY'));
        const list = cityList.map(item => {
            const result: any = { cityName: item, yearList: [] };
            if (rangeTime.length > 0) {
                rangeTime.forEach((item, index) => {
                    const key = item;
                    const value = Math.ceil(Math.random() * 100)
                    result.yearList.push({
                        label: key,
                        value
                    })
                    result[key] = value;
                })
    
                return result;
            } else {
                Array(10).fill('').forEach((item, index) => {
                    const key = nowYear - index;
                    const value = Math.ceil(Math.random() * 100)
                    result.yearList.push({
                        label: key,
                        value
                    })
                    result[key] = value;
                });
        
                return result;
            }
        });
    
        return list;
    }

    const columns: Array<ITableColumn> = [];
    const dataSource = getLocalData(rangeTime);
    console.log('dataSource数据', dataSource)
    const listItem = dataSource[0];

    Object.keys(listItem).forEach(key => {
        if (key === 'cityName') {
            columns.push({
                title: '城市',
                label: '城市',
                prop: key,
                dataIndex: key,
                key,
                width: 90,
                fixed: 'left'
            });
        } else if (
            key !== 'cityName' &&
            key !== 'yearList'
        ) {
            columns.push({
                title: `${key}年`,
                prop: key,
                label: `${key}年`,
                dataIndex: key,
                key,
                width: 100,
            });
        }
    });

    /** table colums配置 */
    const elTableColumns = columns.reverse();

    return {
        elTableColumns,
        elTableData: dataSource.map(item => {
            return omit(item, ['yearList'])
        }),
        chartData: dataSource
    };
}

/**
 * @function
 * @desc 构建查询条件，年份
 * @param param0 
 */
export const buildYearList = ({
    rangeTime, defaultYearsCount
}: {
    rangeTime: number[]
    defaultYearsCount: number
}) => {
    if (Array.isArray(rangeTime) && rangeTime.length > 0) {
        return rangeTime;
    }

    const currentYear = Number(dayjs().format('YYYY'));
    const actualValue: number[] = Array(defaultYearsCount).fill('').map((_, index) => {
      return currentYear - index;
    });
    return actualValue;
}



/**
 * @function
 * @desc format Metrics数据，契合table Data和chart Data
 * @param resData 
 */
export const formatMetricsData = (resData: IMetricsData[]): {
    elTableColumns: ITableColumn[]
    elTableData: any[]
    chartData: IChartDataItem[]
} => {
    // 生成字母编号（AA, AB, ..., AZ, BA, BB, ..., ZZ）
    const generateLetterPairs = (count: number): string[] => {
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const result: string[] = [];
        for (let i = 0; result.length < count; i++) {
            const first = letters[Math.floor(i / 26) % 26];
            const second = letters[i % 26];
            result.push(first + second);
        }
        return result;
    };

    const letterPairs = generateLetterPairs(resData.length);

    const columns: Array<ITableColumn> = [];

    // 遍历 resData 并修改 entityName
    const dataSource: ITableDataItem[] = resData.map((item, index) => {
        let { yearDataList, entityName } = item;

        // 如果 entityName 为 "#"开头，替换为字母编号
        if (entityName.startsWith("#")) {
            entityName = letterPairs[index] || `(${index + 1})`;
        }

        const yearList = yearDataList.map(i => ({
            label: String(i.year),
            value: i['useValue'] || i['decimal_value']
        }));
        const dataItem = {
            cityName: entityName,
            yearList,
        };

        yearDataList.forEach(yearDataItem => {
            const { year, decimal_value, useValue } = yearDataItem;
            Object.assign(dataItem, {
                [year]: useValue || decimal_value
            });
        });

        return dataItem;
    });

    const listItem = dataSource[0] || {};
    Object.keys(listItem).forEach(key => {
        if (key === 'cityName') {
            columns.push({
                title: '城市',
                label: '城市',
                prop: key,
                dataIndex: key,
                key,
                width: 90,
                fixed: 'left'
            });
        } else if (
            key !== 'cityName' &&
            key !== 'yearList'
        ) {
            columns.push({
                title: `${key}年`,
                prop: key,
                label: `${key}年`,
                dataIndex: key,
                key,
                width: 100,
            });
        }
    });

    /** table columns配置 */
    const elTableColumns = columns;

    return {
        elTableColumns,
        elTableData: dataSource.map(item => {
            return omit(item, ['yearList']);
        }),
        chartData: dataSource
    };
};




export interface IYearLegendItem {
    color: string
    year: number
    [key: string]: any
}

/**
 * @function
 * @desc 返回绘制图表的数据结构
 */
export const getAnalyerChartOption = ({
    dataList,
    themeInfo,
    localCityName,
    unit,
    markLineData
}: {
    dataList: Array<ITableDataItem>
    themeInfo: IThemeInfo
    localCityName: string
    unit: string
    markLineData: IReferenceMarkLine[]
}): {
    chartOption: any,
    yearLegendList: Array<IYearLegendItem>
} => {
    const { rgbValue, color, rgbaColor } = themeInfo;
    
    const cityYearSeries: Array<{
        name: string, type: string
    }> = [];
    Object.keys(dataList[0]).forEach(key => {
        if (key !== 'cityName' && key !== 'yearList') {
            cityYearSeries.unshift({
                name: `${key}年`,
                type: 'bar'
            });
        }
    });

    let yAxisMax = 0;
    let maxLength = 0;
    const optionSeriesObj: {
        [year: string]: Array<{
            name: string; value: number | string
        }>
    } = {};
    dataList.forEach(cityInfo => {
        const { cityName, yearList } = cityInfo;
        if (yearList.length > maxLength) {
            maxLength = yearList.length;
        }

        yearList.forEach(yearInfo => {
            const { label: year, value } = yearInfo;
            if (yAxisMax < Number(value)) {
                yAxisMax = Number(value);
            }

            if (optionSeriesObj[year]) {
                /** 如果存在年份了 */
                optionSeriesObj[year].push({
                    name: cityName, value
                });
            } else {
                /** 不存在存储的年份 */
                optionSeriesObj[year] = [{
                    name: cityName, value
                }];
            }
        });
    });
    
    const nValue: any = {
        1: '\n',
        2: '\n\n'
    }

    /**
     * @desc 最终图表需要的xAxis.data数据
     */
    const finalXAxisData = dataList.map((item, index) => {
        const nKey = index % 3;
        return `${nValue[nKey] || ''}${item.cityName}`;
    });

    /** 设置xAxis文字大小 */
    const maxlength = [...finalXAxisData].reduce((pre, cur) => {
        if (cur.length > pre) {
            pre = cur.length; 
        }
        return pre;
    }, 0);
    const xAxisFontsize = maxlength > 6 ? 15 : 20;

    /**
     * @desc 最终图表需要的yAxis数据结构
     */
    const finalSeriesList: Array<{
        data: Array<{
            name: string; value: number | string
        }>
    }> = [];
    
    /** series展示line label部分 */
    const seriesLabelShowList: {[key: string]: {
        label: string
        value: number | string
        year: number
    }} = {};
    Object.keys(optionSeriesObj).forEach(optionKey => {
        const list = optionSeriesObj[optionKey];

        list.forEach(listItem => {
            const updateObj = {
                label: listItem.name,
                value: listItem.value,
                year: Number(optionKey)
            }

            if (seriesLabelShowList[listItem.name]) {
                if (listItem.value) {
                    /** 如果存在值，就更新 */
                    seriesLabelShowList[listItem.name] = updateObj;
                }
            } else {
                seriesLabelShowList[listItem.name] = updateObj;
            }
            
        });
    });

    Object.keys(optionSeriesObj).forEach(optionKey => {
        const list = optionSeriesObj[optionKey];
        const formatData = list.map(i => ({
            ...i, year: Number(optionKey)
        }));
        finalSeriesList.push({
            data: formatData
        });
    });
    
    const colorList = generateGradientColors({
        rgbColor: rgbValue,
        n: maxLength,
        brightnessRange: 0.05,
        hueRange: 30
    });
    
    // console.log('seriesLabelShowList', seriesLabelShowList)
    const seriesList = finalSeriesList.map((item, index) => {
        const { data } = item;
        return {
            data: data.map(i => {
                const { name } = i;
                return {
                    ...i,
                    ...name === localCityName && {
                        itemStyle: {
                            borderRadius: [5, 5, 0, 0],
                            decal: {
                                show: true,
                                color: '#fff', //`rgba(${rgbValue}, 0.4)`, //`${colorList[0]}`,
                                dashArrayX: [1, 0],
                                dashArrayY: [3, 5],
                                symbolSize: 0.8,
                                rotation: -0.523
                            }
                        },
                    },
                    ...name !== localCityName && {
                        itemStyle: {
                            borderRadius: [5, 5, 0, 0],
                            decal: {
                                show: false,
                                symbol: 'none'
                            }
                        }
                    }
                }
            }),
            ...index === 0 && {
                markLine: {
                    symbol: "none",
                    data: markLineData
                },
            },
            itemStyle: {
                decal: {
                    symbol: 'none'
                },
                ...index !== finalSeriesList.length -1 && {
                    color: `${colorList[index]}`,
                },
                // ...index === finalSeriesList.length -1 && {
                //     tag: 'special',
                //     normal: {
                //         color: colorList[colorList.length - 1],
                //         label: {
                //             show: true,		//开启显示
                //             position: 'top',	//在上方显示
                //             textStyle: {	    //数值样式
                //                 color: '#333',//color,
                //                 fontWeight: 600
                //             }
                //         }
                //     },
                // },
                tag: 'special',
                normal: {
                    // color: colorList[colorList.length - 1],
                    color: `${colorList[index]}`,
                    label: {
                        show: true,		//开启显示
                        position: 'top',	//在上方显示
                        textStyle: {	    //数值样式
                            color: '#333',//color,
                            fontWeight: 600
                        },
                        formatter: (params: any) => {
                            const { name, value, data: { year } } = params;

                            if (seriesLabelShowList[name].year === year) {
                                return value;
                            }

                            return '';
                        }
                    }
                },
                /** 鼠标悬浮，柱子色系改变 */
                // emphasis: {
                //     color: `rgba(${rgbValue}, 1)`
                // }
            },
        }
    })

    /** 年份图例信息 */
    const yearLegendList = Object.keys(optionSeriesObj).map((year, index) => {
        return {
            year: Number(year),
            //@ts-ignore
            color: colorList[index]
        }
    })

    // const getYAxisSplitNumber = (yAxisMax: number) => {
    //     const num = Array(String(Math.floor(yAxisMax)).length - 1).fill('').reduce((pre, cur) => {
    //         pre = pre* 10
    //         return pre;
    //     }, 2);

    //     return Math.ceil(yAxisMax / num);
    // }

    const chartOption = {
        baseOption: {
            /** 【时间线】 */
            timeline: {
                show: false,
                axisType: 'category',
                // autoPlay: true,
                // playInterval: 1000,
                /** 底部进度条 */
                data: [

                ],
                /** 配套data数据，底部的进度条圆点label展示 */
                // label: {
                //     formatter: function (s: any) {
                //         debugger
                //         return new Date(s).getFullYear();
                //     }
                // }
            },
            tooltip: {
                trigger: 'axis',
                formatter: function(params: Array<{
                    name: string; seriesIndex: number; seriesName: string; value: number
                    color: string
                    [key: string]: any
                }>) {
                    const [firstData] = params;
                    const { name: cityName } = firstData;

                    return `<div class="echart-cityDataTolltip">
                        <p class="cityDataTolltip-title">${cityName}</p>
                        <div class="cityDataTolltip-list">
                            ${params.map((paramItem, index) => {
                                const { seriesName: year, value, color } = paramItem;
                                const [r, g, b] = hexToRgb(color);
                                const bgColor = `rgba(${r}, ${g}, ${b}, 0.2)`;
                                return `<p class="cityDataTolltip-list_item" style="background: rgba(166,166,171, 0.2)">
                                    <span class="item-year">${year}：</span> 
                                    <span class="item-value">${value || '-'}</span>
                                </p>`
                            }).join('')}
                        </div>
                    </div>`
                },
                axisPointer: {
                    type: 'shadow',
                    label: {
                        show: true,
                        formatter: function (params: any) {
                            return params.value.replace('\n', '');
                        }
                    }
                }
            },
            /** 【图例】不展示 */
            legend: {
                show: false,
            },
            calculable: true,
            grid: {
                top: 30,
                bottom: 40,
                left: 0,
                right: 0,
                containLabel: true
            },
            xAxis: [
                {
                    type: 'category',
                    axisLabel: { 
                        interval: 0, 
                        fontSize: xAxisFontsize,
                        fontFamily: 'Microsoft YaHei',
                        rotate: 90,
                    },
                    data: finalXAxisData,
                    splitLine: { show: false },
                }
            ],
            yAxis: [
                {
                    type: 'value',
                    //   max: Math.ceil(yAxisMax) + 10,
                    // nameTextStyle: {
                    //     padding: [0, 0, 0, 12],
                    // },
                    // interval: 200
                    // 是否支持Y轴缩放
                    scale: false,
                    // splitNumber: getYAxisSplitNumber(yAxisMax), //Math.ceil(yAxisMax / 200)
                }
            ],
            /** 【bar的内容】 */
            series: cityYearSeries.reverse(),
            // 缩放、展开
            dataZoom: [
                // /** 只对Y轴缩放 */
                // {
                //     type: 'inside', // 表示内置型数据区域缩放组件
                //     yAxisIndex: 'all',
                //     start: 0, // 数据窗口范围的起始百分比
                //     end: 100 // 数据窗口范围的结束百分比
                // },
                /** 按住ctrl，允许缩放 */
                // {
                //     type: 'inside', 
                //     start: 0,
                //     end: 100,
                //     zoomOnMouseWheel: 'ctrl',
                // },
                {
                    type: 'inside',
                    xAxisIndex: 0,
                    start: 0, 
                    end: 100,
                },
            ],
        },
        options: [
            {
                title: {
                    text: `${unit ? `${unit}` : ''}`,
                    padding: [0, 0, 5, 0],
                    textStyle: {
                        color: '#6e7079',
                        fontFamily: 'Microsoft YaHei',
                        fontWeight: 'normal',
                        fontSize: 16
                    },
                },
                series: seriesList,
                aria: {
                    enabled: true,
                    decal: {
                      show: true,
                      decals: [
                        {
                            dashArrayX: [1, 0],
                            dashArrayY: [4, 4],
                            symbolSize: 1,
                            rotation: -Math.PI / 6
                        },
                      ]
                    }
                },
            }
        ]
    }

    return {
        chartOption, yearLegendList
    }
    // return option
}

/**
 * @function
 * @desc 基于隐藏的年份，过滤源数据
 * @param param0 
 * @returns 
 */
export const filerChartDataByHideYear = ({
    data, hideYearList
}: {
    data: IChartDataItem[]
    hideYearList: number[]
}): IChartDataItem[] => {
    const finalData = cloneDeep(data).map(item => {
        const { cityName, yearList } = item;
        const anotherObj: any = {};
        Object.keys(item).forEach(key => {
            if (key !== 'yearList' && key !== 'cityName') {
                if (!hideYearList.includes(Number(key))) {
                    anotherObj[key] = item[key];
                }
            }
        });

        return {
            ...anotherObj,
            cityName,
            yearList: yearList.filter(year => !hideYearList.includes(Number(year.label)))
        }
    });

    return finalData;
}

export const dataConvertPipe = (source: IMetricsData[]) => {
    let backUpTemplateData = cloneDeep(source);
    const templateFunc = (callBack: (data: IMetricsData[]) => any) => {
        const nextData = callBack(backUpTemplateData);
        return dataConvertPipe(nextData);
    }

    return {
        result: cloneDeep(backUpTemplateData),
        pipeFunc: templateFunc
    }
}

export class DataConvertPipe {
    private backUpTemplateData: IMetricsData[] = [];

    constructor(source: IMetricsData[]) {
        this.backUpTemplateData = cloneDeep(source);
    }

    async pipe(callBack: (data: IMetricsData[]) => any) {
        const nextData = await callBack(this.backUpTemplateData);
        this.backUpTemplateData = cloneDeep(nextData);
        return this;
    }

    getData() {
        return cloneDeep(this.backUpTemplateData);
    }
}


export const getChartMaxAndMinNum = (valueList: number[]) => {
    const max = Math.ceil(Math.max(...valueList));
    const min = Math.ceil(Math.min(...valueList));



    const numStr = String(max);
    const len = numStr.length - 1;
    const a = max / len
}