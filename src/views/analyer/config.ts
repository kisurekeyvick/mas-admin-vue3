import dayjs from "dayjs"

/**
 * @function
 * @desc 时间选择器，构建年份快速选项
 */
export const buildYearsValue = (count: number = 0) => {
    const yearNum = Number(dayjs().format('YYYY'));
    const start = new Date(String(yearNum));
    const end = new Date(String(yearNum - count));
    const result = [start, end];
    console.log('result', result);
    return result;
}