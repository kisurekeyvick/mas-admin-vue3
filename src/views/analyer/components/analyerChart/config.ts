import dayjs from "dayjs";

export const getMockData = () => {
    const cityList = [
        '北京','天津','上海','广州','重庆','成都','武汉','郑州','西安', '广州','深圳','杭州',
        '南京','青岛','武汉','宁波','大连','沈阳','厦门','成都','济南','哈尔滨','西安','长春'
    ];
    const nowYear = Number(dayjs().format('YYYY'));
    const list = cityList.map(item => {
        const result: any = { cityName: item };
        Array(30).fill('').forEach((item, index) => {
            const key = nowYear - index;
            result[key] = Math.ceil(Math.random() * 100);
        });

        return result;
    });

    return list;
}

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
                width: 90,
                fixed: 'left'
            })
        } else {
            columns.push({
                title: `${key}年`,
                dataIndex: key,
                key,
                width: 100,
            })
        }
    });

    return columns.reverse();
}

export const buildFinalTableData = () => {

}