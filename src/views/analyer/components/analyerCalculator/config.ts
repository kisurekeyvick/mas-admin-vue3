export interface IMenu {
    label: string
    value: string | number
    icon?: string
    className?: string
}

export const getMenuList = (): Array<IMenu[]> => ([
    [
        { label: '(', value: '(' },
        { label: 'x²', value: 'x²' },
        { label: 'x!', value: 'x!' },
        { label: 'e', value: 'e' },
        { label: 'sin', value: 'sin' },
        { label: 'INV', value: 'INV' },
    ],
    [
        { label: ')', value: ')' },
        { label: 'x³', value: 'x³' },
        { label: '√', value: '√' },
        { label: 'ln', value: 'ln' },
        { label: 'cos', value: 'cos' },
        { label: 'DEG', value: 'DEG' },
    ],
    [
        { label: '1/X', value: '1/X' },
        { label: 'x^y', value: 'x^y' },
        { label: '√', value: '√' },
        { label: 'log', value: 'log' },
        { label: 'tan', value: 'tan' },
        { label: 'π', value: 'π' },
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