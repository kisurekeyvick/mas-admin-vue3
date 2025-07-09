import dayjs from "dayjs"
import type { IDateTimeItem } from '@/views/analyer/components/analyerYearSelect/config.ts';
import { getToken } from '@/utils/http/index';

/**
 * @function
 * @desc 时间选择器，构建年份快速选项
 */
export const buildYearsValue = (count: number = 0) => {
    const yearNum = Number(dayjs().format('YYYY'));
    const start = new Date(String(yearNum));
    const end = new Date(String(yearNum - count));
    const result = [start, end];
    
    return result;
}

export interface IYearList {
    source: IDateTimeItem[],
    actualValue: number[]
}

export const getDefaultYearList = (yearList: string = ''): IYearList => {
    if (yearList) {
        const list = yearList.split(',');
        return {
            source: [{ value: list.map(i => new Date(`${i}`)), type: 'date' }],
            actualValue: list.map(i => Number(i))
        }
    }

    return {
        source: [{ value: [new Date()], type: 'date' }],
        actualValue: [Number(dayjs().format('YYYY'))]
    };
}

export const buildYearsStr = (count: number = 5): string => {
    const curYear = Number(dayjs().format('YYYY'));
    const yearList = [];
    
    for (let i = 0; i < count; i++) {
      yearList.push(curYear - i);
    }

    yearList.reverse();

    return yearList.join(',');
}

export const skipToWikiById = (wikiId: string) => {
    const token = getToken();
    const directUrl = `${window.location.origin}/wiki/#/frontVT?topMenu=wiki&wikiId=${wikiId}`;
    const url = `${window.location.origin}/wiki/#/quickLogin?token=${token}&joinSource=mas&directUrl=${encodeURI(directUrl)}`;
    window.open(url);
  }