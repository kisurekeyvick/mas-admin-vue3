export interface IMenu {
    label: any
    value: string | number
    icon?: string
    className?: string
    render?: Function
}

export const enum MenuEnum {
    INV = 'INV'
}

export const getMenuList = ({
    invRef
}: {
    invRef: boolean
}): Array<IMenu[]> => ([
    [
        { label: '(', value: '(', render: () => (<span>{'C'}</span>) },
        invRef ? { label: '√', value: '√' } : 
                    { label: <span class={'menu-item_title'}>x<span class={'menu-item_subTitle'}>2</span></span>, value: 'x²' },
        { label: 'x!', value: 'x!' },
        { label: 'e', value: 'e' },
        invRef ? { label: 'sin', value: 'sin' } : 
                    { label: <span class={'menu-item_title'}>sin<span class={'menu-item_subTitle'}>-1</span></span>, value: 'sin-1' },
        { label: 'INV', value: MenuEnum.INV },
    ],
    [
        { label: ')', value: ')' },
        { label: <span class={'menu-item_title'}>x<span class={'menu-item_subTitle'}>3</span></span>, value: 'x³' },
        { label: <span class={'menu-item_title'} style={{
            fontSize: '16px'            
        }}>1/X</span>, value: '1/X' },
        invRef ? { label: 'ln', value: 'ln' } : 
                    { label: <span class={'menu-item_title'}>e<span class={'menu-item_subTitle'}>x</span></span>, value: 'ex' },
        invRef ? { label: 'cos', value: 'cos' } : 
                    { label: <span class={'menu-item_title'}>cos<span class={'menu-item_subTitle'}>-1</span></span>, value: 'cos-1' },
        { label: 'DEG', value: 'DEG' },
    ],
    [
        // 
        invRef ? { label: <span class={'menu-item_title'}>x<span class={'menu-item_subTitle'} style={{
            top: '-10px'
        }}>y</span></span>, value: 'x^y' } : 
                    { label: <span class={'menu-item_title'} style={{
                        fontSize: '12px',
                        top: '-10px'
                    }}>y<span class={'menu-item_rightSubTitle'} style={{
                        fontSize: '18px',
                        top: '10px'
                    }}>√x</span></span>, value: 'y√x' },
        invRef ? { label: 'log', value: 'log' } : 
                    { label: <span class={'menu-item_title'}>10<span class={'menu-item_subTitle'} style={{
                        top: '-10px'
                    }}>x</span></span>, value: '10x' },
        invRef ? { label: 'tan', value: 'tan' } : 
                    { label: <span class={'menu-item_title'}>tan<span class={'menu-item_subTitle'}>-1</span></span>, value: 'tan-1' },
        { label: 'π', value: 'π' },
        invRef ? { label: 'Ans', value: 'Ans' } : 
                    { label: 'Rnd', value: 'Rnd' }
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
        { label: '删除', value: 'delete', icon: 'icon-delete-fill' },
        { label: '-', value: '-' },
        { label: '+', value: '+' },
        { label: '=', value: '=', className: 'equal' },
    ],
])