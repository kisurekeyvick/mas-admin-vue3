import { defineComponent, defineEmits, ref, watch, onMounted, onUnmounted, nextTick } from 'vue';
import { Form } from 'ant-design-vue';
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import IconFont from '@/components/routerIcon';
import { useAppStore } from '@/stores/app.ts';
import type { IThemeInfo } from '@/stores/app.ts';
import Calculator from "@/components/calculator/index.js";
import './index.scss';
import '@/components/calculator/style.css';

const defaultId = 'CALCULATOR_TEATAREA';

export default defineComponent({
    setup(props: {
        id?: string
        width?: string
    }, { emit }) {
        const appStore = useAppStore();
        const dialogVisible = true;

        const themeRef = ref<IThemeInfo['theme']>(appStore.themeInfo.theme);

        /**
         * @function
         * @desc 关闭弹窗
         */
        const cancel = () => {
            emit('close');
        }

        onMounted(() => {
            setTimeout(() => {
                const calculatorRef = new Calculator("#calculatorRef");
                console.log('calculatorRef', calculatorRef)
            }, 1000)
        })

        onUnmounted(() => {
            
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
                       <div id="calculatorRef" />
                    </div>
                </el-dialog>
            )
        }
    }
});