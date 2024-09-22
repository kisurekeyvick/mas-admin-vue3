import dayjs from "dayjs";
import { hexToRgb, generateGradientColors } from '@/utils/common';
import type { IThemeInfo } from '@/stores/app';
import { cloneDeep } from "lodash";

export interface ITableDataItem {
    cityName: string
    yearList: Array<{ label: string; value: number }>
    [key: string]: any
}

export interface ITableColumn {
    title: string
    dataIndex: string
    key: string
    [key: string]: any
}

export const getMockData = (): Array<ITableDataItem> => {
    const cityList = [
        '北京','天津','上海','广州','重庆','成都','武汉','郑州','西安', '广州','深圳','杭州',
        '南京','青岛','武汉','宁波','大连','沈阳','厦门','成都','济南','哈尔滨','西安','长春'
    ];
    const nowYear = Number(dayjs().format('YYYY'));
    const list = cityList.map(item => {
        const result: any = { cityName: item, yearList: [] };
        Array(30).fill('').forEach((item, index) => {
            const key = nowYear - index;
            const value = Math.ceil(Math.random() * 100)
            result.yearList.push({
                label: key,
                value
            })
            result[key] = value;
        });

        return result;
    });

    return list;
}


export const buildColumnData = (): ITableColumn[] => {
    const columns: Array<ITableColumn> = [];

    const listItem = getMockData()[0];
    Object.keys(listItem).forEach(key => {
        if (key === 'cityName') {
            columns.push({
                title: '城市',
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
                dataIndex: key,
                key,
                width: 100,
            });
        }
    });

    return columns;
}

/**
 * @function
 * @desc 返回绘制图表的数据结构
 */
export const getAnalyerChartOption = ({
    dataList,
    themeInfo
}: {
    dataList: Array<ITableDataItem>
    themeInfo: IThemeInfo
}): any => {
    const { rgbValue } = themeInfo;
    console.log('rgbValue', rgbValue)
    console.log('dataList 数据源头', dataList)
    
    const cityYearSeries: Array<{
        name: string, type: string
    }> = [];
    Object.keys(dataList[0]).forEach(key => {
        if (key !== 'cityName' && key !== 'yearList') {
            cityYearSeries.push({
                name: `${key}年`,
                type: 'bar'
            });
        }
    });

    const optionSeriesObj: {
        [year: string]: Array<{
            name: string; value: number | string
        }>
    } = {};
    dataList.forEach(cityInfo => {
        const { cityName, yearList } = cityInfo;
        yearList.forEach(yearInfo => {
            const { label: year, value } = yearInfo;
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
    
    /**
     * @desc 最终图表需要的xAxis.data数据
     */
    const finalXAxisData = dataList.map(item => item.cityName);
    /**
     * @desc 最终图表需要的yAxis数据结构
     */
    const finalSeriesList: Array<{
        data: Array<{
            name: string; value: number | string
        }>
    }> = [];
    let maxLength = 0;
    Object.keys(optionSeriesObj).forEach(optionKey => {
        const data = optionSeriesObj[optionKey];
        if (data.length > maxLength) {
            maxLength = data.length;
        }

        finalSeriesList.push({
            // year: optionKey,
            data: optionSeriesObj[optionKey]
        });
    });

    const step = maxLength > 0 ? (0.5 / maxLength) : 0;
    const colorList = generateGradientColors({
        rgbColor: rgbValue,
        n: maxLength,
        brightnessRange: 0.05,
        hueRange: 30
    });
    
    const getColor = (rgbValue: string, index: number) => {
        // const len = finalSeriesList.length;
        // if (index === len - 1) {
        //     return `${colorList[0]}`;
        // } else if (index === len - 2) {
        //     return `${colorList[1]}`
        // } else if (index === len - 3) {
        //     return `${colorList[2]}`
        // }

        // const opacity = index * step + 0.1;
        return `${colorList[index]}`;


        // if (index === len - 1) {
        //     return `rgba(${rgbValue}${1})`;
        // } else if (index === len - 2) {
        //     return `rgba(${rgbValue}${0.8})`
        // } else if (index === len - 3) {
        //     return `rgba(${rgbValue}${0.6})`
        // }

        // const opacity = index * step + 0.1;
        // return `rgba(${rgbValue}${opacity})`;
    }


    const seriesList = finalSeriesList.map((item, index) => {
        
        return {
            ...item,
            itemStyle: {
                color: getColor(rgbValue, index),
            }
        }
    })

    console.log('optionSeriesObj', optionSeriesObj)
    console.log('finalSeriesList', seriesList)

    // dataList.forEach(cityInfo => {
    //     const { cityName } = cityInfo;
    //     Object.keys(cityInfo).forEach(cityYearKey => {
    //         if (cityYearKey !== 'cityName' && cityYearKey !== 'yearList') {
    //             if (optionSeriesObj[cityYearKey]) {
    //                 /** 如果存在年份 */
    //                 optionSeriesObj[cityYearKey].push({
    //                     name: cityName, value: cityInfo[cityYearKey]
    //                 });
    //             } else {
    //                 /** 如果不存在年份，则直接添加 */
    //                 optionSeriesObj[cityYearKey] = [
    //                     { name: cityName, value: cityInfo[cityYearKey] }
    //                 ];
    //             }
    //         }
    //     });
    // });

    return {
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
                                return `<p class="cityDataTolltip-list_item" style="background: ${bgColor}">
                                    <span class="item-year">${year}：</span> 
                                    <span class="item-value">${value}</span>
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
                bottom: 30,
                left: 40,
                right: 0
            },
            xAxis: [
                {
                    type: 'category',
                    axisLabel: { interval: 0 },
                    data: finalXAxisData,
                    splitLine: { show: false }
                }
            ],
            yAxis: [
                {
                  type: 'value',
                  name: 'GDP（亿元）'
                }
            ],
            /** 【bar的内容】 */
            series: cityYearSeries.reverse(),
            dataZoom: [
                { // 这部分是dataZoom组件
                    type: 'inside', // 表示内置型数据区域缩放组件
                    start: 0, // 数据窗口范围的起始百分比
                    end: 100 // 数据窗口范围的结束百分比
                }
            ]
        },
        options: [
            {   
                title: { text: '' },
                series: seriesList
            }
        ]
    }

    // return option
}