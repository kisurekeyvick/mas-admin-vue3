export interface IMenu {
    label: any
    value: string | number
    icon?: string
    className?: string
    render?: Function
    id?: string
}

export const enum MenuEnum {
    INV = 'INV',
    DELETE = 'DELETE'
}

export const MenuClassList: any = {
    'Menu_Item_Title': 'Menu_Item_Title',
    'Menu_Item_SubTitle': 'Menu_Item_SubTitle',
    'Menu_Item_RightSubTitle': 'Menu_Item_RightSubTitle'
}

export const validKey = [
    'ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Backspace',
    'Control', 'z', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'
]

/**
 * @desc 有效的输入内容
 */
export const validInputList: {
    [key: string]: {
        label: any;
        value: number | string
    }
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
}

export const getMenuList = ({
    invRef
}: {
    invRef: boolean
}): Array<IMenu[]> => ([
    [
        { label: (<span class={MenuClassList.Menu_Item_Title}>{'('}</span>), value: '(' },

        invRef ? { label: (<span class={MenuClassList.Menu_Item_Title}>√</span>), value: '√' } : 
            { label: (
                <span class={MenuClassList.Menu_Item_Title}>
                    x
                    <span class={MenuClassList.Menu_Item_SubTitle}>2</span>
                </span>
            ), value: 'x²' },
        
        { label: (<span class={MenuClassList.Menu_Item_Title}>x!</span>), value: 'x!' },
        { label: (<span class={MenuClassList.Menu_Item_Title}>e</span>), value: 'e' },
        
        invRef ? { label: (<span class={MenuClassList.Menu_Item_Title}>sin</span>), value: 'sin' } : 
            { label: (
                <span class={MenuClassList.Menu_Item_Title}>
                    sin
                    <span class={MenuClassList.Menu_Item_SubTitle}>-1</span>
                </span>
            ), value: 'sin-1' },
        
        { label: 'INV', value: MenuEnum.INV },
    ],
    [
        { label: (<span class={MenuClassList.Menu_Item_Title}>{')'}</span>), value: ')' },

        { label: (<span class={MenuClassList.Menu_Item_Title}>
                    x
                    <span class={MenuClassList.Menu_Item_SubTitle}>3</span>
                </span>), value: 'x³' },

        { label: (
            <span class={MenuClassList.Menu_Item_Title} style={{
                fontSize: '16px'            
            }}>1/X</span>
        ), value: '1/X' },

        invRef ? { label: (<span class={MenuClassList.Menu_Item_Title}>ln</span>), value: 'ln' } : 
            { label: (
                <span class={MenuClassList.Menu_Item_Title}>
                    e
                    <span class={MenuClassList.Menu_Item_SubTitle}>x</span>
                </span>
            ), value: 'ex' },
        
        invRef ? { label: (<span class={MenuClassList.Menu_Item_Title}>cos</span>), value: 'cos' } : 
            { label: (
                <span class={MenuClassList.Menu_Item_Title}>
                    cos
                    <span class={MenuClassList.Menu_Item_SubTitle}>-1</span>
                </span>
            ), value: 'cos-1' },
        
        { label: (<span class={MenuClassList.Menu_Item_Title}>DEG</span>), value: 'DEG' },
    ],
    [
        invRef ? { label: (<span class={MenuClassList.Menu_Item_Title}>
                                x
                                <span class={MenuClassList.Menu_Item_SubTitle} style={{
                                    top: '-10px'
                                }}>y</span></span>
                            ), value: 'x^y' } : 
                            { label: (<span class={MenuClassList.Menu_Item_Title} style={{
                                                fontSize: '12px',
                                                top: '-10px'
                                            }}>y<span class={MenuClassList.Menu_Item_RightSubTitle} style={{
                                                fontSize: '18px',
                                                top: '10px'
                                            }}>√x</span>
                                        </span>
                                    ), value: 'y√x' },

        invRef ? { label: (<span class={MenuClassList.Menu_Item_Title}>log</span>), value: 'log' } : 
                    { label: (<span class={MenuClassList.Menu_Item_Title}>
                                10
                                <span class={MenuClassList.Menu_Item_SubTitle} style={{
                                    top: '-10px'
                                }}>x</span></span>
                            ), value: '10x' },

        invRef ? { label: (<span class={MenuClassList.Menu_Item_Title}>tan</span>), value: 'tan' } : 
                    { label: (<span class={MenuClassList.Menu_Item_Title}>
                                    tan
                                    <span class={MenuClassList.Menu_Item_SubTitle}>-1</span>
                                </span>
                            ), value: 'tan-1' },
        
        { label: (<span class={MenuClassList.Menu_Item_Title}>π</span>), value: 'π' },
        
        invRef ? { label: (<span class={MenuClassList.Menu_Item_Title}>Ans</span>), value: 'Ans' } : 
                    { label: (<span class={MenuClassList.Menu_Item_Title}>Rnd</span>), value: 'Rnd' }
    ],
    [
        { label: 'mc', value: 'mc' },
        { label: 'C', value: 'C' },
        { label: '7', value: 7 },
        { label: '4', value: 4 },
        { label: '1', value: 1 },
        { label: '%', value: '%' },
    ],
    [
        { label: 'm+', value: 'm+' },
        { label: '÷', value: '÷' },
        { label: '8', value: 8 },
        { label: '5', value: 5 },
        { label: '2', value: 2 },
        { label: '0', value: 0 },
    ],
    [
        { label: 'm-', value: 'm-' },
        { label: '×', value: '×' },
        { label: '9', value: 9 },
        { label: '6', value: 6 },
        { label: '3', value: 3 },
        { label: '.', value: '.' },
    ],
    [
        { label: 'mr', value: 'mr' },
        { label: '删除', value: MenuEnum.DELETE, icon: 'icon-delete-fill' },
        { label: '-', value: '-' },
        { label: '+', value: '+' },
        { label: '=', value: '=', className: 'equal' },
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
                index: index + 1,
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
                index: index + 1,
                uuid: parent.id,
                range
            });
            return;
        }
    });
}