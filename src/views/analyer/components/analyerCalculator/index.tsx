import { defineComponent, defineEmits, ref, watch } from 'vue';
import { Form } from 'ant-design-vue';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import IconFont from '@/components/routerIcon';
import { useAppStore } from '@/stores/app.ts';
import type { IThemeInfo } from '@/stores/app.ts';
import { getMenuList, MenuEnum } from './config';
import type { IMenu } from './config';
import './index.scss';

export default defineComponent({
    setup(props: {
        width?: string
    }, { emit }) {
        const appStore = useAppStore();
        const dialogVisible = true;

        const themeRef = ref<IThemeInfo['theme']>(appStore.themeInfo.theme);

        /** 用于切换inv展现形式 */
        const invRef = ref<boolean>(true);
        const menuList = ref<Array<IMenu[]>>(getMenuList({ invRef: invRef.value }));
        
        /** 表达似乎 */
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
        const handleClickMenu = (menuItem: IMenu) => {
            if (menuItem.value === MenuEnum.INV) {
                /** 切换菜单 */
                const nextValue = !invRef.value;
                invRef.value = nextValue;
                menuList.value = getMenuList({ invRef: invRef.value });
            } else {
                expressionList.value.push(menuItem);
            }
        }

        watch(() => appStore.themeInfo, (themeInfo) => {
            themeRef.value = themeInfo.theme;
        });
      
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
                            contenteditable={true}
                        >
                            {
                                expressionList.value.map((expression, index) => {
                                    return (
                                        <span key={index} class='expression-block'>{ expression.label }</span>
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