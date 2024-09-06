import type { IDictTreeItem } from '@/stores/app.ts';

export interface ITreeItem {
    color: string
    id: string
    key: string
    name: string
    type: string
    value: string
    children: ITreeItem[]
    show?: boolean
    select?: boolean
    [key: string]: any
}

export interface IAnchorDictItem {
    id: string
    select: boolean
    letter: string
    list: IDictTreeItem[]
    archorId: string
}

const isAlphabet = (char: string) => {
    return /^[A-Za-z]$/.test(char);
}

/** 字母简易导航ID前缀 */
export const anchorIDPrefix = `DICT_ANCHOR_`;
/** 词典标题ID前缀 */
export const dictTitleIDPrefix = `DICT_TITLE`

export const buildLetterSortedList = (list: IDictTreeItem[]) => {
    const sortList: IAnchorDictItem[] = [];
    list.forEach(item => {
        const lowerEn = item.en[0].toLocaleUpperCase();
        const letter = isAlphabet(lowerEn) ? lowerEn : '#'
        const sortItem = sortList.find(i => i.letter === letter);
        if (sortItem) {
            sortItem.list.push(item);
        } else {
            const val = letter === '#' ? 'Top' : letter;
            sortList.push({
                letter,
                list: [item],
                archorId: `${anchorIDPrefix}${val}`,
                id: `${dictTitleIDPrefix}${sortList.length}`,
                select: false
            });
        }
    });

    return sortList;
}

export const buildLetterEnumList = (list: IDictTreeItem[]): any => {
    const letterEnum: any = {};
    list.forEach(item => {
        const lowerEn = item.en[0].toLocaleUpperCase();
        const letter = isAlphabet(lowerEn) ? lowerEn : '#'
        letterEnum[item.id] = letter;
    });

    return letterEnum;
}