<template>
    <div
        :id="id"
        class="draggableBox"
        :style="{
            'zIndex': props.zIndex || 1000,
            'position': 'fixed',
            ...position,
            'opacity': `${isDragging? 0.5 : 1}`,
        }"
        @mousedown="handleMouseDown"
    >
      <slot></slot>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch,
  onBeforeMount
} from 'vue';
import { debounce } from 'lodash';

/** 传递的参数 */
const props = defineProps<{
  position: {
    right?: string; 
    left?: string
    top?: string
    bottom?: string
  }
  zIndex: number
  id: string
}>();

/** 文档的宽高 */
const containerRef = ref<{
    width: number
    height: number
} | null>(null);

const isDragging = ref<boolean>(false);

/** emit事件 */
const emit = defineEmits(['moveing', 'moveend']);

const position = ref<{ top: string; right: string }>({ top: '0px', right: '0px' });

/** 记录鼠标点击位置信息 */
const mouseDownRef = ref<{
    /**
     * @desc 记录下鼠标点击之后，产生的值
     * X和Y
     */
    x: number
    y: number
} | null>(null)

const handleMouseDown = (event: MouseEvent) => {
    event.preventDefault();

    if (!mouseDownRef.value) {
        const target = document.querySelector(`.draggableBox`) as HTMLElement; //event.target as HTMLElement;
        // const target = document.querySelector(`#${props.id}`) as HTMLElement;

        mouseDownRef.value = {
            x: event.clientX + target.clientWidth * 0.5,
            y: event.clientY + target.clientHeight * 1.5
        };
    }

    /** 执行拖拽操作 */
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
};

/**
 * @function
 * @desc 构建位置参数
 * @param param0 
 */
const buildPositionValue = ({
    x, y
}: { x: string, y: string }): any => {
    const { right, left, top, bottom } = props.position!;
    const result: any = {};
    if (right) {
        /** 如果存在right属性 */
        result['right'] = x;
    } else {
        result['left'] = x;
    }

    if (top) {
        result['top'] = y;
    } else {
        result['bottom'] = y;
    }

    return result;
}

/**
 * @function
 * @desc 目标元素移动中
 * @param event 
 */
const handleMouseMove = (event: MouseEvent) => {
    emit('moveing');
    
    const { x, y } = mouseDownRef.value!;
    const { right, left, top, bottom } = props.position!;
    let xValue = right !== undefined ? (-(event.clientX - x)) : (event.clientX - x);
    let yValue = top !== undefined ? (event.clientY - y) : (-(event.clientY - y));
    
    const innerChildren = document.querySelector(`#${props.id}`);
    const { clientHeight, clientWidth } = innerChildren!;
    
    const maxX = containerRef.value!.width - clientWidth;
    xValue = xValue < 0 ? 0 : xValue;
    xValue = xValue > maxX ? maxX : xValue;

    const maxY = containerRef.value!.height - clientHeight;
    yValue = yValue < 0 ? 0 : yValue;
    yValue = yValue > maxY ? maxY : yValue;

    isDragging.value = true;
    position.value = buildPositionValue({
        x: `${xValue}px`,
        y: `${yValue}px`
    });
}

/**
 * @function
 * @desc 更新画布宽高的ref
 * @returns 
 */
const updateContainerRef = () => {
    const contianerDom = document.documentElement;
    const width  = contianerDom.clientWidth;
    const height = contianerDom.clientHeight;
    containerRef.value = {
        width, height
    };
    mouseDownRef.value = null;
}

/**
 * @function
 * @desc 监听页面发生变化
 */
const debounceListenWindowResize = debounce(() => {
    updateContainerRef();
}, 200);

/**
 * @function
 * @desc 鼠标松开，结束拖拽
 */
const handleMouseUp = () => {
    isDragging.value = false;
    document.removeEventListener('mousemove', handleMouseMove);
    emit('moveend');
}

watch(() => props.position, (positionProps) => {
    if (positionProps) {
        //@ts-ignore
        position.value = positionProps;
    }
}, { immediate: true });

onMounted(() => {
    updateContainerRef();
    window.addEventListener('resize', debounceListenWindowResize);
});

onBeforeMount(() => {
    window.removeEventListener('resize', debounceListenWindowResize);
});
</script>
<script lang="ts">
export default { name: 'DragBox' };
</script>
<style lang="scss" scoped>
.draggableBox {
    position: fixed;
    z-index: 1000;
}
</style>