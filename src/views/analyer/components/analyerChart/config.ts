export const getMockData = () => ([
    { cityName: '上海', '2024': '200', '2023': '180', '2022': '150', '2021': '100', '2020': '60', '2019': '156', '2018': '47', '2017': '332', '2016': '112' },
    { cityName: '北京', '2024': '220', '2023': '160', '2022': '110', '2021': '190', '2020': '20', '2019': '156', '2018': '47', '2017': '332', '2016': '112' },
    { cityName: '杭州', '2024': '240', '2023': '140', '2022': '160', '2021': '120', '2020': '30', '2019': '156', '2018': '47', '2017': '332', '2016': '112' },
    { cityName: '苏州', '2024': '260', '2023': '120', '2022': '190', '2021': '130', '2020': '90', '2019': '156', '2018': '47', '2017': '332', '2016': '112' },
])

export interface ITableColumn {
    title: string
    dataIndex: string
    key: string
    [key: string]: any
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
                width: 100,
                fixed: 'left'
            })
        } else {
            columns.push({
                title: `${key}年`,
                dataIndex: key,
                key,
            })
        }
    });

    return columns.reverse();
}

export const buildFinalTableData = () => {

}