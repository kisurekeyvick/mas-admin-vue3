export interface TreeNode {
    createTime: string,
    updateTime: string,
    creator: string,
    updater: string,
    id: number,
    name: string,
    description: string,
    parentId:number,
    createdAt: string,
    updatedAt: string
    _isUsed?: boolean
    show?: boolean
    select?: boolean
    children: TreeNode[]
}

/**
 * @function
 * @desc 构建tree节点
 * @param list 
 * @returns 
 */
export const buildTreeNodeList = (list: TreeNode[]): TreeNode[] => {
    console.log('nice fish')
    const nextList: TreeNode[] = list.filter(item => !item.parentId).map(item => {
        return {
            ...item,
            _isUsed: true,
            children: []
        }
    });
    let exitUnUsed: boolean = true;
    const loopListItem = (listItem: TreeNode) => {
        if (!exitUnUsed) {
            return;
        }

        const children = list.filter(i => i.parentId === listItem.id && i._isUsed !== true).map(i => {
            return {
                ...i,
                _isUsed: true,
                children: []
            };
        });
        listItem.children.push(...children);
        exitUnUsed = list.filter(i => i._isUsed !== true).length > 0;
        listItem.children.forEach(child => loopListItem(child));
    };

    nextList.forEach(item => loopListItem(item))
    
    return nextList;
}