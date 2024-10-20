import dayjs from "dayjs"
import type { IDateTimeItem } from '@/views/analyer/components/analyerYearSelect/config';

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

export const getDefaultYearList = (): IYearList => {
    return {
        source: [{ value: [new Date()], type: 'date' }],
        actualValue: [Number(dayjs().format('YYYY'))]
    };
}