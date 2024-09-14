import dayjs from "dayjs";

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

    return columns.reverse();
}

/**
 * @function
 * @desc 返回绘制图表的数据结构
 */
export const getAnalyerChartOption = (dataList: Array<ITableDataItem>): any => {
    console.log('dataList 数据源头', dataList)

    const cityList = dataList.map(item => item.cityName);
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
    console.log('optionSeriesObj', optionSeriesObj)
    const finalSeriesList: any[] = [];
    Object.keys(optionSeriesObj).forEach(optionKey => {
        finalSeriesList.push({
            // year: optionKey,
            data: optionSeriesObj[optionKey]
        })
    });
    console.log('finalSeriesList', finalSeriesList)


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

            },
            /** 【图例】不展示 */
            legend: {
                show: false,
            },
            calculable: true,
            grid: {
                top: 50,
                bottom: 80,
                tooltip: {
                    trigger: 'axis',
                    /** 【鼠标悬浮展示的内容】TODO!!!! */
                    axisPointer: {
                        type: 'shadow',
                        label: {
                            show: true,
                            formatter: function (params: any) {
                                console.log('悬浮，参数信息', params)
                                return params.value.replace('\n', '');
                            }
                        }
                    }
                }
            },
            xAxis: [
                {
                    type: 'category',
                    axisLabel: { interval: 0 },
                    data: cityList,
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
        },
        options: [
            {   
                title: { text: '' },
                series: finalSeriesList.reverse()
            }
        ]
    }
}