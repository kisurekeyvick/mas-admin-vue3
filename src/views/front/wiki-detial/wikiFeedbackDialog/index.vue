<template>
    <a-modal
        title="我要反馈"
        :visible="true"
        :width="500"
        :height="500"
        @cancel="cancel"
        @ok="submit"
    >
        <a-form
            :model="formState"
            :label-col="labelCol"
            :wrapper-col="wrapperCol"
            ref="formRef"
        >
            <a-form-item label="标题：" name="title"
                :rules="[{ required: true, message: '请输入标题', trigger: 'change' }]"
            >
                <a-input 
                    placeholder="请输入标题"
                    v-model:value="formState.title"
                />
            </a-form-item>
            <a-form-item label="信息描述" name="content"
                :rules="[{ required: true, message: '请输入信息描述', trigger: 'change' }]"
            >
                <a-textarea 
                    placeholder="请输入信息描述"
                    v-model:value="formState.content"
                />
            </a-form-item>
            <a-form-item label="截屏上传" name="imageUrl">
                <a-upload
                    v-model:file-list="fileList"
                    name="file"
                    :maxCount="1"
                    list-type="picture-card"
                    class="avatar-uploader"
                    :headers="uploadConifg.headers"
                    :action="uploadConifg.url"
                    :data="uploadConifg.data"
                    :before-upload="beforeUpload"
                    @change="handleFileChange"
                    @preview="handleShowPicPreview"
                >
                    <div v-if="fileList.length < 1">
                        <template v-if="loading">
                            <loading-outlined />
                        </template>
                        <template v-else>
                            <plus-outlined />
                        </template>
                        
                        <div class="ant-upload-text">上传</div>
                    </div>
                </a-upload>

                <a-modal 
                    :visible="picPreview.visible" 
                    :title="picPreview.title" 
                    :footer="null" 
                    @cancel="handleCancelPicPreview"
                >
                    <img alt="example" style="width: 100%" :src="picPreview.imgSrc" />
                </a-modal>
            </a-form-item>
        </a-form>
    </a-modal>
</template>
<script lang="ts" setup>
import { ref, reactive, onMounted, defineProps, watch, toRefs } from "vue";
import { message } from 'ant-design-vue';
import { localStorage } from '@/utils/storage/index';
import { StorageListEnum } from '@/utils/enums/storage';
import { PlusOutlined, LoadingOutlined } from '@ant-design/icons-vue';
import type { FormInstance } from 'ant-design-vue';
import apis from '@/api/index';
import type { UploadProps, UploadFile, UploadChangeParam } from 'ant-design-vue';
import { cloneDeep } from 'lodash';

/** 表单 */
const formRef = ref<FormInstance>();
const labelCol = { span: 4 };
const wrapperCol = { span: 20 };

/** emit事件 */
const emit = defineEmits(['close', 'submit']);

/** 上传文件信息 */
const imgPathPrefix = '/feedback/img/';
const uploadConifg = reactive({
    headers: { 
        Authorization: "Bearer ",
        Token: localStorage.get(StorageListEnum.TOKEN)?.value || ''
    },
    data: {
        path: imgPathPrefix
    },
    /** 上传地址 */
    url: "/wikiapi/admin/file/upload",
})
const fileList = ref<UploadChangeParam['fileList']>([]);
const loading = ref<boolean>(false);
const picPreview = reactive<{
    visible: boolean
    imgSrc: string
    title: string
}>({
    visible: false,
    imgSrc: '',
    title: ''
})

const props = defineProps<{
    termId: string
}>()

const formState = reactive({
    /** 名称 */
    title: '',
    /** 色系 */
    content: '',
});

/**
 * @function
 * @desc 关闭弹窗
 */
const cancel = () => {
    emit('close');
}

/**
 * @function
 * @desc 上传前拦截
 */
const beforeUpload = (file: UploadFile<any>) => {
    const { name } = file!;
    const fileType = name.slice(name.lastIndexOf('.') + 1);
    const allowFileTypeList = ['png', 'gif', 'jpg', 'jpeg', 'webp' ];
    const isValidFile = allowFileTypeList.includes(fileType);

    if (!isValidFile) {
        message.error(`只支持 ${allowFileTypeList.join('、')} 格式的文件`);
    }

    Object.assign(uploadConifg.data, {
        path: `${imgPathPrefix}${name}`
    });

    return isValidFile;
}

/**
 * @function
 * @desc
 * @param 文件上传发生变化 
 */
 const handleFileChange = (info: UploadChangeParam) => {
    if (info.file.status === 'uploading') {
        loading.value = true;
        return;
    }

    if (info.file.status === 'done') {
        loading.value = false;
        message.success('文件上传成功！');
        fileList.value = cloneDeep(info.fileList);
    } 
    
    if (info.file.status === 'error') {
        loading.value = false;
        message.error('文件上传失败！');
    }
}

const getBase64 = (file: File) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });
}

const handleShowPicPreview = async (file: UploadProps['fileList'][number]) => {
    if (!file.url && !file.preview) {
        file.preview = (await getBase64(file.originFileObj)) as string;
    }

    Object.assign(picPreview, {
        imgSrc: file.url || file.preview,
        visible: true,
        title: file.name || file.url.substring(file.url.lastIndexOf('/') + 1)
    });
}

const handleCancelPicPreview = () => {
    Object.assign(picPreview, {
        visible: false,
        imgSrc: '',
        title: ''
    });
}

/**
 * @function
 * @desc 提交数据
 */
const submit = () => {
    formRef.value!.validateFields().then(value => {
        const { title, content } = value;
        const fileInfo = fileList.value[0];
        const imageUrl = fileInfo?.response?.data || '';
        const payload = {
            termId: props.termId,
            title,
            content,
            imageUrl
        };

        apis.addFeedback(payload).then((res: any) => {
            if (res.code === 0) {
                message.success('反馈成功！');
                emit('submit');
            }
        });
        
    });
}
</script>
<script lang="ts">
export default { name: 'WikiFeedbackDialog' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>