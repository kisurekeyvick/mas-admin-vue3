import { defineComponent, defineEmits, ref, watch, onMounted, onUnmounted, nextTick } from 'vue';
import { Form } from 'ant-design-vue';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import IconFont from '@/components/routerIcon';
import { useAppStore } from '@/stores/app.ts';
import type { IThemeInfo } from '@/stores/app.ts';
import { ElMessage } from 'element-plus';
import { getUUId } from '@/utils/common';
import { getMenuList, MenuEnum, reflectionKeyList, validKey, getCursorInfo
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
        const idleCallbackRef = ref<number | null>(null);
        const loopFindDomTimerRef = ref<NodeJS.Timeout | undefined>(undefined);
        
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
                /**
                 * TODO: 
                 * 【左侧没有符号，默认使用x】
                 * In => In()
                 * sin => sin()
                 * tan => tan()
                 * cos => cos()
                 * log => log()
                 * π => π               
                 * e => e               
                 * x! => x!  【替换】 (例如：5! = 5 * 4 * 3 * 2 * 1)
                 * x的y次方  => 【替换】(例如：5的2次方 = 5 * 5)             
                 * 1,2,3,4,5,6,7,8,9    
                 * √ => √()
                 * 1/x =>     【替换】(例如：先输入5，在选择1/x， 展示1/5)
                 * 
                 */

                /** 点击直接新增 */
                const newExpress = {
                    ...menuItem,
                    id: getUUId()
                };

                if (cursorInfo.value) {
                    const { index, range } = cursorInfo.value;
                    if (index === 0 && range?.startOffset === 0 && range.endOffset === 0) {
                        /** 处于左侧，则添加左侧的内容 */
                        expressionList.value.splice(cursorInfo.value!.index, 0, newExpress);
                        const nextIndex = cursorInfo.value!.index;
                        updateCursorIndex(nextIndex, {
                            action: 'add'
                        });
                    } else {
                        expressionList.value.splice(cursorInfo.value!.index + 1, 0, newExpress);
                        const nextIndex = cursorInfo.value!.index + 1;
                        updateCursorIndex(nextIndex, {
                            action: 'add'
                        });
                    }
                } else {
                    expressionList.value.push(newExpress);
                }

                expressionList.value = cloneDeep(expressionList.value);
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
         * @desc 循环查找dom节点
         * @param target 
         */
        const loopFindDom = (target: IMenu) => {
            loopFindDomTimerRef.value && clearTimeout(loopFindDomTimerRef.value);

            try {
                const dom = document.getElementById(`${target.id}`);
                const editor = editorRef.value!;
                editor.focus();
                const selection = window.getSelection()!;
                const range = document.createRange();
                range.setStart(dom!, 1);
                range.setEnd(dom!, 1);
                selection.removeAllRanges();
                selection.addRange(range);
                console.log('range', range) 
            } catch (error) {
                console.warn('操作太快，导致dom没有获取到，继续寻找')
                loopFindDomTimerRef.value = setTimeout(() => {
                    loopFindDom(target);
                }, 20);
            }
        }

        /**
         * @function
         * @desc 更新光标位置
         */
        const updateCursorIndex = async (index: number, payload: {
            action: 'add' | 'delete'
        }) => {
            let oldRange = cursorInfo.value?.range;

            if (index > -1 && expressionList.value.length > 0) {    
                if (!oldRange) {
                    const selection = window.getSelection()!;
                    oldRange = selection.getRangeAt(0);
                }

                let target = expressionList.value[index];
                console.log('expressionList.value', expressionList.value, 'index', index)
                if (!target) {
                    /** 没找到，则默认使用最后一个 */
                    target = expressionList.value[expressionList.value.length - 1];
                }

                cursorInfo.value = {
                    index,
                    uuid: target.id!,
                    range: {
                        ...oldRange,
                        startOffset: index === 0 ? 1 : index,
                        endOffset: index === 0 ? 1 : index
                    },
                    action: payload.action
                };

                /** 更新光标位置 */
                nextTick(() => {
                    loopFindDom(target);
                });
            } else if (index === -1) {
                cursorInfo.value = {
                    index: -1,
                    uuid: '',
                    range: {
                        ...oldRange!,
                        startOffset: 0,
                        endOffset: 0
                    },
                    action: payload.action
                };
            } else {
                cursorInfo.value = null;
            }
        }

        /**
         * @相关问题
         * (1）删除首个之后，依旧还能继续删除最后一个
         */

        const deleteExperssion = () => {
            /** 删除操作 */
            if (expressionList.value.length > 0) {
                if (cursorInfo.value) {
                    console.log('===========删除之前===========')
                    console.log('删除之前 expressionList：', cloneDeep(expressionList.value))
                    console.log('删除之前 cursorInfo：', cursorInfo.value)

                    const { range, index } = cursorInfo.value;
                    if (range?.startOffset === 0 && range?.endOffset === 0 || index === -1) {
                        /** 光标处于第一位置，不能做删除 */
                        return;
                    }

                    const deleteIndex = index;
                    expressionList.value.splice(index, 1);
                    expressionList.value = cloneDeep(expressionList.value);

                    /** 删除完成之后，更新光标位置 */
                    updateCursorIndex(deleteIndex - 1, {
                        action: 'delete'
                    });
                } else {
                    expressionList.value.pop();
                    const len = expressionList.value.length;
                    expressionList.value = cloneDeep(expressionList.value);

                    console.log('expressionList', expressionList.value)
                    /** 删除完成之后，更新光标位置 */
                    if (len > 0) {
                        const index = len - 1;
                        /** 更新光标位置 */
                        updateCursorIndex(index, {
                            action: 'delete'
                        });
                    } else {
                        updateCursorIndex(-1, {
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
            /** 
             * @desc 每一次输入，都需要清除定时器
             * 该定时器的作用为：每一次输入之后，都需要更新光标位置，但是因为渲染时间的问题，导致一开始必然找不到对应的节点，
             * 所以需要定时器循环查找对应的光标
             */
            loopFindDomTimerRef.value && clearTimeout(loopFindDomTimerRef.value);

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

            if (reflectionKeyList[key]) {
                const newExpress = {
                    ...reflectionKeyList[key],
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
                }

                expressionList.value = cloneDeep(expressionList.value);
            } else {
                /** 其他不符合要求的输入，则禁止输入 */
                // event.preventDefault();
                event.returnValue = false;
            }
        }

        watch(() => appStore.themeInfo, (themeInfo) => {
            themeRef.value = themeInfo.theme;
        });

        const updateExpression = () => {
            console.log('空闲时刻，执行更新')
        }

        const addEditorListen = () => {
            const eleId = props.id || defaultId;
            const editor = document.getElementById(eleId)! as HTMLInputElement;
            editorRef.value = editor;
            editorRef.value!.addEventListener('keydown', listenKeyBoard);
            editorRef.value!.addEventListener('keyup', (event) => {
                event.preventDefault();
            });
            /** 记录回调 */
            idleCallbackRef.value = requestAnimationFrame(updateExpression);
        }

        const removeEditorListen = () => {
            editorRef.value && editorRef.value!.removeEventListener('keydown', listenKeyBoard);
            cancelAnimationFrame(idleCallbackRef.value!);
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
                                            key={expression.id} 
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