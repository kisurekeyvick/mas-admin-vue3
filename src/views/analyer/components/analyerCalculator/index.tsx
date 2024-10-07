import { defineComponent, defineEmits, ref, watch, onMounted, onUnmounted } from 'vue';
import { Form } from 'ant-design-vue';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import IconFont from '@/components/routerIcon';
import { useAppStore } from '@/stores/app.ts';
import type { IThemeInfo } from '@/stores/app.ts';
import { ElMessage } from 'element-plus';
import { getUUId } from '@/utils/common';
import { getMenuList, MenuEnum, validInputList, validKey, getCursorInfo
} from './config';
import type { IMenu } from './config';
import './index.scss';
import { cloneDeep, debounce } from 'lodash-es';

const defaultId = 'CALCULATOR_TEATAREA';

export default defineComponent({
    setup(props: {
        id?: string
        width?: string
    }, { emit }) {
        const appStore = useAppStore();
        const dialogVisible = true;

        const themeRef = ref<IThemeInfo['theme']>(appStore.themeInfo.theme);

        /** 编辑器 */
        const editorRef = ref<HTMLInputElement | null>(null);
        
        /** 光标对应的信息 */
        const cursorInfo = ref<{
            index: number
            uuid: string
            range: Range | null
            action: 'add' | 'delete' | 'click'
        } | null>(null)

        /** 用于切换inv展现形式 */
        const invRef = ref<boolean>(true);
        const menuList = ref<Array<IMenu[]>>(getMenuList({ invRef: invRef.value }));
        
        /** 表达式列表 */
        const expressionList = ref<Array<IMenu>>([]);
        const backUpExpressionList = ref<Array<IMenu>>([]);
        const expressIsError = ref<boolean>(false);

        /**
         * @function
         * @desc 关闭弹窗
         */
        const cancel = () => {
            emit('close');
        }

        /**
         * @function
         * @desc 点击菜单
         * @param menuItem 
         */
        const handleClickMenu = async (menuItem: IMenu) => {
            if (menuItem.value === MenuEnum.INV) {
                /** 切换菜单 */
                const nextValue = !invRef.value;
                invRef.value = nextValue;
                menuList.value = getMenuList({ invRef: invRef.value });
            } else if (menuItem.value === MenuEnum.DELETE) {
                if (expressionList.value.length > 0) {
                    deleteExperssion();
                }
            } else {
                /** 点击直接新增 */
                const newExpress = {
                    ...menuItem,
                    id: getUUId()
                };

                if (cursorInfo.value) {
                    expressionList.value.splice(cursorInfo.value!.index, 0, newExpress);
                    const nextIndex = cursorInfo.value!.index + 1;
                    updateCursorIndex(nextIndex, {
                        action: 'add'
                    });
                } else {
                    expressionList.value.push(newExpress);
                    /** 备份表达式 */
                    backUpExpressionList.value = cloneDeep(expressionList.value);
                }
            }
        }

        /**
         * @function
         * @desc 点击文本，更新光标所在位置
         */
        const updateCursorInfo = async () => {
            const selection = window.getSelection();
            // 检查Selection对象是否有范围
            if (selection && selection.rangeCount > 0) {
                const { index, uuid, range } = await getCursorInfo({
                    expressionList: cloneDeep(expressionList.value),
                    targetClassName: 'expression-block'
                });
                cursorInfo.value = { index, uuid, range, action: 'click' };

                console.log('点击触发cursorInfo.value', cursorInfo.value)
            }
        }

        /**
         * @function
         * @desc 更新光标位置
         */
        const updateCursorIndex = (index: number, payload: {
            action: 'add' | 'delete'
        }) => {
            if (index > -1 && expressionList.value.length > 0) {
                let oldRange = cursorInfo.value?.range;
                if (!oldRange) {
                    const selection = window.getSelection()!;
                    oldRange = selection.getRangeAt(0);
                }

                const target = expressionList.value[index];
                cursorInfo.value = {
                    index,
                    uuid: target.id!,
                    range: {
                        ...oldRange,
                        startOffset: index,
                        endOffset: index
                    },
                    action: payload.action
                };

                /** 更新光标位置 */
                setTimeout(() => {
                    const dom = document.querySelector(`#${target.id}`)
                    if (dom) {
                        const editor = editorRef.value!;
                        editor.focus();
                        const selection = window.getSelection()!;
                        const range = document.createRange();
                        range.setStart(dom, 0);
                        selection.removeAllRanges();
                        selection.addRange(range); 
                    }
                }, 20);
            } else {
                cursorInfo.value = null;
            }

            /** 备份表达式 */
            backUpExpressionList.value = cloneDeep(expressionList.value);
        }

        /**
         * @相关问题
         * (1) 点击光标，再进行删除，第一次可以删除，但第二次不行。需要更新光标的位置
         * 
         */

        const deleteExperssion = () => {
            /** 删除操作 */
            if (expressionList.value.length > 0) {
                if (cursorInfo.value) {
                    console.log('===========删除之前===========')
                    console.log('删除之前 expressionList：', cloneDeep(expressionList.value))
                    console.log('删除之前 cursorInfo：', cursorInfo.value)

                    const { range, index } = cursorInfo.value;
                    if (range?.startOffset === 0 && range?.endOffset === 0) {
                        /** 光标处于第一位置，不能做删除 */
                        return;
                    }

                    const deleteIndex = index - 1;
                    expressionList.value.splice(index - 1, 1);
                    expressionList.value = cloneDeep(expressionList.value);

                    /** 删除完成之后，更新光标位置 */
                    updateCursorIndex(deleteIndex, {
                        action: 'delete'
                    });
                } else {
                    expressionList.value.pop();
                    const len = expressionList.value.length;
                    console.log('expressionList', expressionList.value)
                    /** 删除完成之后，更新光标位置 */
                    if (len > 0) {
                        const index = len - 1;
                        /** 更新光标位置 */
                        updateCursorIndex(index, {
                            action: 'delete'
                        });
                    } else {
                        updateCursorIndex(0, {
                            action: 'delete'
                        });
                    }
                }

                console.log('===========删除之后===========')
                console.log('删除之后 expressionList：', cloneDeep(expressionList.value))
                console.log('删除之后 cursorInfo：', cursorInfo.value)
                console.log('---------分割线-----------')
                console.log('---------分割线-----------')
                console.log('---------分割线-----------')
                console.log('---------准备下一轮删除-----------')
                console.log('---------分割线-----------')
                console.log('---------分割线-----------')
                console.log('---------分割线-----------')
            }
        }

        /**
         * @function
         * @desc 监听键盘输入
         * @param event 
         */
        const listenKeyBoard = async (event: KeyboardEvent) => {
            const key = event.key;
            console.log('key', key)
            if (!validKey.includes(key)) {
                event.preventDefault();
                expressionList.value = cloneDeep(expressionList.value);
                // ElMessage({
                //     message: '请输入有效的内容',
                //     type: 'warning',
                // });
            }
            
            if (key === 'Backspace') {
                event.preventDefault();
                deleteExperssion();
                
                return;
            }

            if (validInputList[key]) {
                const newExpress = {
                    ...validInputList[key],
                    id: getUUId()
                };

                if (cursorInfo.value) {
                    expressionList.value.splice(cursorInfo.value!.index, 0, newExpress);

                    /** 更新光标位置 */
                    const nextIndex = cursorInfo.value!.index + 1;
                    updateCursorIndex(nextIndex, {
                        action: 'add'
                    });
                } else {
                    expressionList.value.push(newExpress);
                    /** 备份表达式 */
                    backUpExpressionList.value = cloneDeep(expressionList.value);
                }
            }
        }

        watch(() => appStore.themeInfo, (themeInfo) => {
            themeRef.value = themeInfo.theme;
        });

        const addEditorListen = () => {
            const eleId = props.id || defaultId;
            const editor = document.getElementById(eleId)! as HTMLInputElement;
            editorRef.value = editor;
            editorRef.value!.addEventListener('keydown', listenKeyBoard);
            editorRef.value!.addEventListener('keyup', (event) => {
                event.preventDefault();
            });
        }

        const removeEditorListen = () => {
            editorRef.value && editorRef.value!.removeEventListener('keydown', listenKeyBoard);
        }

        onMounted(() => {
            setTimeout(() => {
                addEditorListen();
            }, 500);
        })

        onUnmounted(() => {
            removeEditorListen();
        })
      
        return () => {
            return (
                <el-dialog
                    model-value={dialogVisible}
                    title="计算器"
                    width={props.width || '1100px'}
                    before-close={() => cancel()}
                >
                    <div class={`calculator ${themeRef.value}`}>
                        <div 
                            class='menu-textarea'
                            id={props.id || defaultId}
                            contenteditable={true}
                            onClick={() => updateCursorInfo()}
                        >
                            {
                                expressionList.value.map((expression, index) => {
                                    return (
                                        <span 
                                            key={index} 
                                            class='expression-block'
                                            id={expression.id}
                                        >
                                            { expression.label }
                                        </span>
                                    )
                                })
                            }
                        </div>

                        <div class="menu-list">
                            {
                                menuList.value.map((menuItemList, index) => (
                                    <div class="menu-itemList" key={index}>
                                        {
                                            menuItemList.map((menuItem, menuItemIndex) => (
                                                <div 
                                                    class={`menu-item ${menuItem?.className || ''}`} 
                                                    key={menuItemIndex}
                                                    onClick={() => handleClickMenu(menuItem)}
                                                >
                                                    { menuItem.icon ? (<IconFont class="menu-item_icon" type={menuItem.icon} />) : (
                                                        <span>{ menuItem.label }</span>
                                                    ) }
                                                </div>
                                            ))
                                        }
                                    </div>
                                ))
                            }
                        </div>
                    </div>
                </el-dialog>
            )
        }
    }
});