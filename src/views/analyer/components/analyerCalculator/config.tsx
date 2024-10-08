export interface IMenu {
    label: any
    value: string | number
    icon?: string
    className?: string
    render?: Function
    id?: string
    relationId?: string[]
}

export interface IIndicator {
    label: string; 
    value: any;
    [key: string]: any
}

export interface IOnInsertParams {
    label: string
    value: any
    info: any
    [key: string]: any
}

export interface ICalculatorRefValue {
    onInsert: (params: IOnInsertParams) => void
    reRender: Function
    getExperssionInfo: () => any;
    [key: string]: any
}

export const enum MenuEnum {
    INV = 'INV',
    DELETE = 'DELETE',
    
    /* x的y次方 */
    XSquareY = 'XSquareY',
    /** x! */
    XGANTAN = 'XGANTAN',
    /** 1/x */
    ONEDENOMINATORX = 'ONE_DENOMINATOR_X'
}

export const MenuClassList: any = {
    'Menu_Item_Title': 'Menu_Item_Title',
    'Menu_Item_SubTitle': 'Menu_Item_SubTitle',
    'Menu_Item_RightSubTitle': 'Menu_Item_RightSubTitle'
}

/** 有效键盘输入按键 */
export const validKey = [
    'ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Backspace',
    'Control', 'z', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'
]

/**
 * @desc 有效的输入内容映射
 */
export const reflectionKeyList: {
    [key: string]: IMenu
} = {
    '0': { label: <span class={MenuClassList.Menu_Item_Title}>0</span>, value: 0 },
    '1': { label: <span class={MenuClassList.Menu_Item_Title}>1</span>, value: 1 },
    '2': { label: <span class={MenuClassList.Menu_Item_Title}>2</span>, value: 2 },
    '3': { label: <span class={MenuClassList.Menu_Item_Title}>3</span>, value: 3 },
    '4': { label: <span class={MenuClassList.Menu_Item_Title}>4</span>, value: 4 },
    '5': { label: <span class={MenuClassList.Menu_Item_Title}>5</span>, value: 5 },
    '6': { label: <span class={MenuClassList.Menu_Item_Title}>6</span>, value: 6 },
    '7': { label: <span class={MenuClassList.Menu_Item_Title}>7</span>, value: 7 },
    '8': { label: <span class={MenuClassList.Menu_Item_Title}>8</span>, value: 8 },
    '9': { label: <span class={MenuClassList.Menu_Item_Title}>9</span>, value: 9 },
    '+': { label: (<span class={MenuClassList.Menu_Item_Title}>+</span>), value: '+' },
    '-': { label: (<span class={MenuClassList.Menu_Item_Title}>-</span>), value: '-' },
    '*': { label: (<span class={MenuClassList.Menu_Item_Title}>×</span>), value: '×' },
    '/': { label: (<span class={MenuClassList.Menu_Item_Title}>÷</span>), value: '÷' },
    '%': { label: (<span class={MenuClassList.Menu_Item_Title}>%</span>), value: '%' },
    '=': { label: (<span class={MenuClassList.Menu_Item_Title}>=</span>), value: '=', className: 'equal' },
    '√': { label: (<span class={MenuClassList.Menu_Item_Title}>√</span>), value: '√' },
    'x²': { label: (
                <span class={MenuClassList.Menu_Item_Title}>
                    x
                    <span class={MenuClassList.Menu_Item_SubTitle}>2</span>
                </span>
            ), value: 'x²' },
    'x!': { label: (<span class={MenuClassList.Menu_Item_Title}>x!</span>), value: MenuEnum.XGANTAN },
    'e': { label: (<span class={MenuClassList.Menu_Item_Title}>e</span>), value: 'e' },
    'sin': { label: (<span class={MenuClassList.Menu_Item_Title}>sin</span>), value: 'sin' },
    'sin-1': { label: (
                    <span class={MenuClassList.Menu_Item_Title}>
                        sin
                        <span class={MenuClassList.Menu_Item_SubTitle}>-1</span>
                    </span>
                ), value: 'sin-1' },
    'INV': { label: 'INV', value: MenuEnum.INV },
    '1/X': { label: (
                <span class={MenuClassList.Menu_Item_Title} style={{
                    fontSize: '16px'            
                }}>1/X</span>
            ), value: MenuEnum.ONEDENOMINATORX },
    'ln': { label: (<span class={MenuClassList.Menu_Item_Title}>ln</span>), value: 'ln' },
    'ex': { label: (
                <span class={MenuClassList.Menu_Item_Title}>
                    e
                    <span class={MenuClassList.Menu_Item_SubTitle}>x</span>
                </span>
            ), value: 'ex' },
    'cos': { label: (<span class={MenuClassList.Menu_Item_Title}>cos</span>), value: 'cos' },
    'cos-1': { label: (
                    <span class={MenuClassList.Menu_Item_Title}>
                        cos
                        <span class={MenuClassList.Menu_Item_SubTitle}>-1</span>
                    </span>
                ), value: 'cos-1' },
    'log': { label: (<span class={MenuClassList.Menu_Item_Title}>log</span>), value: 'log' },
    'tan': { label: (<span class={MenuClassList.Menu_Item_Title}>tan</span>), value: 'tan' },
    'tan-1': { label: (<span class={MenuClassList.Menu_Item_Title}>
                        tan
                        <span class={MenuClassList.Menu_Item_SubTitle}>-1</span>
                    </span>
                ), value: 'tan-1' },
    'π': { label: (<span class={MenuClassList.Menu_Item_Title}>π</span>), value: 'π' },
    'DEG': { label: (<span class={MenuClassList.Menu_Item_Title}>DEG</span>), value: 'DEG' },
    'XSquareY': { label: (<span class={MenuClassList.Menu_Item_Title}>
                x
                <span class={MenuClassList.Menu_Item_SubTitle} style={{
                    top: '-10px'
                }}>y</span></span>
            ), value: MenuEnum.XSquareY },
    'y√x': { label: (<span class={MenuClassList.Menu_Item_Title} style={{
                        fontSize: '12px',
                        top: '-10px'
                    }}>y<span class={MenuClassList.Menu_Item_RightSubTitle} style={{
                        fontSize: '18px',
                        top: '10px'
                    }}>√x</span>
                </span>
                ), value: 'y√x' },
    ')': { label: (<span class={MenuClassList.Menu_Item_Title}>{')'}</span>), value: ')' },
    '(': { label: (<span class={MenuClassList.Menu_Item_Title}>{'('}</span>), value: '(' },
    'Ans': { label: (<span class={MenuClassList.Menu_Item_Title}>Ans</span>), value: 'Ans' },
    'Rnd': { label: (<span class={MenuClassList.Menu_Item_Title}>Rnd</span>), value: 'Rnd' },
    '.': { label: (<span class={MenuClassList.Menu_Item_Title}>.</span>), value: '.' },
    '10x': { label: (<span class={MenuClassList.Menu_Item_Title}>
                10
                <span class={MenuClassList.Menu_Item_SubTitle} style={{
                    top: '-10px'
                }}>x</span></span>
            ), value: '10x' }
}

export const replaceInputList: {
    [key: string]: IMenu
} = {
    
}

export const getMenuList = ({
    invRef
}: {
    invRef: boolean
}): Array<IMenu[]> => ([
    [
        reflectionKeyList['('],

        invRef ? reflectionKeyList['√'] : reflectionKeyList['x²'],

        reflectionKeyList['x!'],
        
        reflectionKeyList['e'],
        
        invRef ? reflectionKeyList['sin'] :  reflectionKeyList['sin-1'],
        
        reflectionKeyList['INV'],
    ],
    [
        reflectionKeyList[')'],

        invRef ? reflectionKeyList['XSquareY'] : reflectionKeyList['y√x'],
        
        reflectionKeyList['1/X'],

        invRef ? reflectionKeyList['ln'] : reflectionKeyList['ex'],
        
        invRef ? reflectionKeyList['cos'] : reflectionKeyList['cos-1'],
        
        reflectionKeyList['DEG'],
    ],
    [
        { label: 'mc', value: 'mc' },

        reflectionKeyList['+'],
        
        invRef ? reflectionKeyList['log'] : reflectionKeyList['10x'],

        invRef ? {...reflectionKeyList['tan']} : {...reflectionKeyList['tan-1']},
        
        reflectionKeyList['π'],
        
        invRef ? reflectionKeyList['Ans'] : reflectionKeyList['Rnd']
    ],
    [
        { label: 'm+', value: 'm+' },
        reflectionKeyList['-'],
        reflectionKeyList['7'],
        reflectionKeyList['4'],
        reflectionKeyList['1'],
        // { label: 'C', value: 'C' },
    ],
    [
        { label: 'm-', value: 'm-' },
        reflectionKeyList['*'],
        reflectionKeyList['8'],
        reflectionKeyList['5'],
        reflectionKeyList['2'],
        reflectionKeyList['0'],
    ],
    [
        { label: 'mr', value: 'mr' },
        reflectionKeyList['/'],
        reflectionKeyList['9'],
        reflectionKeyList['6'],
        reflectionKeyList['3'],
        reflectionKeyList['.'],
    ],
    [
        { label: '删除', value: MenuEnum.DELETE, icon: 'icon-delete-fill' },
        reflectionKeyList['%'],
        reflectionKeyList['='],
    ],
])

/**
 * @function
 * @desc 找到目标节点
 * @param param0 
 */
export const loopDOMNode = ({
    className, node
}: {
    className: string
    node: HTMLElement
}): Promise<HTMLElement | null> => {
    return new Promise((resolve, reject) => {
        let target: HTMLElement | null = null;
        const loop = (domNode: HTMLElement) => {
            if (target || !domNode) {
                return;
            }
    
            if (domNode.className === className) {
                target = domNode;
            } else {
                loop(domNode.parentNode as HTMLElement);
            }
        }
        
        loop(node);
        resolve(target);
    });
}

/**
 * @function
 * @desc 返回光标所在表达式的位置
 * @returns 
 */
export const getDirectionIndex = ({
    expressionList,
    targetClassName
}: {
    expressionList: Array<IMenu>
    targetClassName: string
}): Promise<number> => {
    return new Promise(async (resolve, reject) => {
        const selection = window.getSelection()!;
        const range = selection.getRangeAt(0);
        const node = range.commonAncestorContainer;
        console.log('光标对应的节点：', node)
        const { id: parentId, className: parentClassName } = (node as HTMLElement);
    
        if (parentClassName === targetClassName) {
            const index = expressionList.findIndex(express => express.id === parentId);
            resolve(index);
            return;
        } else {
            const parent = await loopDOMNode({
                node: node as HTMLElement, className: targetClassName
            });
            if (!parent) {
                resolve(-1)
                return;
            }
    
            const index = expressionList.findIndex(express => express.id === parent.id);
            resolve(index);
            return;
        }
    });
}

/**
 * @function
 * @desc 获取光标信息
 * @param param0 
 * @returns 
 */
export const getCursorInfo = ({
    expressionList,
    targetClassName
}: {
    expressionList: Array<IMenu>
    targetClassName: string
}): Promise<{
    index: number
    uuid: string
    range: Range
}> => {
    return new Promise(async (resolve, reject) => {
        const selection = window.getSelection()!;
        const range = selection.getRangeAt(0);
        const node = range.commonAncestorContainer;
        console.log('光标对应的节点：', node)
        const { id: parentId, className: parentClassName } = (node as HTMLElement);
    
        if (parentClassName === targetClassName) {
            const index = expressionList.findIndex(express => express.id === parentId);
            resolve({
                index: index,
                uuid: parentId,
                range
            });
            return;
        } else {
            const parent = await loopDOMNode({
                node: node as HTMLElement, className: targetClassName
            });
            if (!parent) {
                resolve({
                    index: -1,
                    uuid: '',
                    range
                })
                return;
            }
    
            const index = expressionList.findIndex(express => express.id === parent.id);
            resolve({
                index: index,
                uuid: parent.id,
                range
            });
            return;
        }
    });
}