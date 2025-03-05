import { cloneDeep, omit } from "lodash-es"

export interface ICategoryItem {
    id: string
    sortOrder: number
    source: 'CAMET' | 'COMET' | 'SHARE'
    categoryId: string
    metricCode: string
    metricName: string
    select?: boolean
    isFinancial: boolean
    isDerived: boolean
    isLine: boolean
}

export interface TreeNode {
    createTime: string,
    updateTime: string,
    id: string,
    name: string,
    parentId:string,
    sortOrder: number,
    source: 'CAMET' | 'COMET' | 'SHARE'
    _isUsed?: boolean
    show?: boolean
    select?: boolean
    children: TreeNode[]
    categoryList: ICategoryItem[]
    [key: string]: any
}

export interface IOriginMetricItem {
    id: string,
    name: string,
    parentId:string,
    sortOrder: number,
    source: 'CAMET' | 'COMET' | 'SHARE'
    metricList: Array<ICategoryItem>
}

/**
 * @function
 * @desc 构建tree节点
 * @param list 
 * @returns 
 */
export const buildTreeNodeList = (list: TreeNode[]): TreeNode[] => {
    const nextList: TreeNode[] = list.filter(item => !item.parentId).map(item => {
        const { metricList } = item;

        return {
            ...item,
            _isUsed: true,
            categoryList: Array.isArray(metricList) ? metricList : [],
            children: []
        }
    }).sort((x, y) => x.sortOrder - y.sortOrder);
    let exitUnUsed: boolean = true;

    const loopListItem = (listItem: TreeNode) => {
        if (!exitUnUsed) {
            return;
        }

        const children = list.filter(i => i.parentId === listItem.id && i._isUsed !== true).map(i => {
            const { metricList } = i;
            return {
                ...omit(i, ['metricList']),
                _isUsed: true,
                children: [],
                categoryList: Array.isArray(metricList) ? metricList : [],
            };
        });
        listItem.children.push(...children);
        exitUnUsed = list.filter(i => i._isUsed !== true).length > 0;
        listItem.children.forEach(child => loopListItem(child));
    };

    nextList.forEach(item => loopListItem(item))
    
    return nextList;
}

export const findTargetNodeByMetricId = ({
    nodeList, metricId
}: {
    nodeList: TreeNode[]
    metricId: string
}) => {
    let targetNode: TreeNode | null = null;

    const loopNode = ({
        rootItem,
        curNode
    }: {
        rootItem: TreeNode
        curNode: TreeNode
    }) => {
        if (targetNode) {
            return;
        }

        const { id, children, categoryList } = curNode;
        if (id === metricId) {
            /** 找到了 */
            targetNode = rootItem;
            return;
        }

        if (Array.isArray(children) && children.length > 0) {
            children.forEach(child => loopNode({
                rootItem,
                curNode: child
            }));
        }

        if (Array.isArray(categoryList) && categoryList.length > 0) {
            const isExit = categoryList.some(i => i.id === metricId);
            if (isExit) {
                /** 找到了 */
                targetNode = rootItem;
                return;
            }
        }
    }

    nodeList.forEach(nodeItem => loopNode({
        rootItem: nodeItem,
        curNode: nodeItem
    }));


    nodeList.forEach(listItem => {
        const { children, categoryList } = listItem;

        /** 第一层循环 */
        if (Array.isArray(children)) {
            const target = children.find(child => child.id === metricId);
            if (target) {
                targetNode = listItem;
            }
        }  
        
        /** 第一层循环 */
        if (Array.isArray(categoryList)) {
            const target = categoryList.find(cate => cate.id === metricId);
            if (target) {
                targetNode = listItem;
            }
        }
    });

    return targetNode;
}