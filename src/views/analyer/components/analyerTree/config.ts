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
    children: TreeNode[]
}

/**
 * @function
 * @desc 构建tree节点
 * @param list 
 * @returns 
 */
export const buildTreeNodeList = (list: TreeNode[]): TreeNode[] => {
    const nextList: TreeNode[] = list.filter(item => !item.parentId).map(item => {
        return {
            ...item,
            children: []
        }
    });
    
    return nextList;
}