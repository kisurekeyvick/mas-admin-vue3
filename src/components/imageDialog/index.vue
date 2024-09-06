<template>
    <a-modal 
        :visible="true" 
        :width="width || '1100px'" 
        title="" 
        @cancel="cancel"
        :footer="null"
        :maskClosable="imgList?.length > 0 ? false : true"
        wrapClassName="imageDialog-modal"
    >
        <div 
            class="imageDialog"
            :class="{
                'hadPagination': imgList?.length > 0
            }"
        >
            <div class="imageDialog-imgBox">
                <template v-if="imgList?.length > 0">
                    <div class="imageDialog-left">
                        <div class="imageDialog-left_icon" @click="preImage">
                            <left-outlined />
                        </div>
                    </div>
                </template>
                <img alt="pic" :src="curImgSrc" class="imageDialog-img" />
                <template v-if="imgList?.length > 0">
                    <div class="imageDialog-right" >
                        <div class="imageDialog-right_icon" @click="nextImage">
                            <right-outlined />
                        </div>
                    </div>
                </template>
                <template v-if="imgList?.length > 0">
                    <div class="imageDialog-close" @click="cancel">
                        <CloseOutlined />
                    </div>
                </template>
            </div>
        </div>
    </a-modal>
</template>
<script lang="ts" setup>
import { ref, reactive, onMounted, defineProps, watch, toRefs } from "vue";
import { LeftOutlined, RightOutlined, CloseOutlined } from '@ant-design/icons-vue';

const props = defineProps<{
    width?: string
    imgSrc: string
    imgList?: string[]
}>()

/** emit事件 */
const emit = defineEmits(['close', 'submit']);

/** 图片索引 */
const imgIndex = ref<number>(0);
const curImgSrc = ref<string>(props.imgSrc);

/**
 * @function
 * @desc 下一页
 */
const nextImage = () => {
    let nextIndex = imgIndex.value + 1;
    if (nextIndex >= props.imgList.length) {
        nextIndex = 0;
    }

    imgIndex.value = nextIndex;
    curImgSrc.value = props.imgList[nextIndex];
}

/**
 * @function
 * @desc 上一页
 */
const preImage = () => {
    let nextIndex = imgIndex.value - 1;
    if (nextIndex < 0) {
        nextIndex = props.imgList.length - 1;
    }

    imgIndex.value = nextIndex;
    curImgSrc.value = props.imgList[nextIndex];
}

/**
 * @function
 * @desc 关闭弹窗
 */
const cancel = () => {
    emit('close');
}

watch(props, (nextProps) => {
    const { imgSrc, imgList } = nextProps;
    if (Array.isArray(imgList) && imgList.length > 0) {
        const curIndex = imgList.findIndex(itemUrl => itemUrl === imgSrc);
        imgIndex.value = curIndex;
        curImgSrc.value = imgList[curIndex];
    }
})
</script>
<script lang="ts">
export default { name: 'ImageDialog' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
<style lang="scss">
.imageDialog-modal {
    .ant-modal-close-x {
        display: none !important;
    }
}
</style>