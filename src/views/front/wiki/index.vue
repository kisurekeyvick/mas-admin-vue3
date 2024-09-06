<template>
    <div
        class="frontWiki-home"
    >
        <div class="wiki-top">
            <FrontTopLayout 
                @inputKeyDown="handleInputKeyDownEnter"
            />
        </div>

        <a-spin
            tip="Loading..."
            :spinning="loading"
        >
            <div 
                class="wiki-menuList"
                :class="{ 
                    'hasSubMenu': curClassification,
                    'firstMenu': curClassification === ''
                }"
            >
                <template 
                    v-for="menu in menuList"
                    :key="menu.value"
                >
                    <div 
                        class="wiki-menuList__item"
                        @click="handleClickMenu(menu)" >
                        <div class="item-border" :style="{
                            backgroundColor: menu.color
                        }"/>

                        <template v-if="curClassification">
                            <div class="subMenu-content">
                                <div class="item-subTitle">{{  menu.name }}</div>
                                <div class="item-title">{{ curClassification }}</div>
                                <div class="item-viewLike">
                                    <div>
                                        <span>喜欢</span>
                                        <span>{{ menu.likesCnt }}</span>
                                    </div>
                                    <div>
                                        <span>浏览</span>
                                        <span>{{ menu.divCnt }}</span>
                                    </div>
                                </div>
                            </div>
                        </template>
                        <template v-else>
                            <div 
                                class="item-title">
                                {{ menu.name }}
                            </div>
                        </template>
                    </div>
                </template>
            </div>
        </a-spin>


        <template v-if="curClassification">
            <div class="fix-btn">
                <!-- 返回 -->
                <div
                    class="fix-btn__item" 
                    @click="backToFirstMenu"
                >
                    <a-tooltip placement="top">
                        <template #title>
                            <span>返回上一级</span>
                        </template>
                        <rollback-outlined />
                    </a-tooltip>
                </div>
            </div>
        </template>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch,
  onUnmounted
} from 'vue';
import { RollbackOutlined } from '@ant-design/icons-vue';
import { useRouter } from 'vue-router';
import FrontTopLayout from '@/components/frontTopLayout/index.vue';
import apis from '@/api';
import { localStorage } from '@/utils/storage/index';
import { StorageListEnum } from '@/utils/enums/storage';
import { IDictMenuItem, IIconList } from './config';

const userInfo = localStorage.get(StorageListEnum.USERINFO)!;
const router = useRouter();
const menuTypeEnum = {
    MAINTITLE: 'MAINTITLE',
    SUBTITLE: 'SUBTITLE'
};

/** icon列表数据 */
const iconList = reactive<IIconList>({
  feedBack: 'icon-error-correction',
  starWiki: 'icon-star',
  likeWiki: 'icon-like',
  downloadWiki: 'icon-download'
})


/** 遮罩层 */
const loading = ref<boolean>(false);
/** 当前选中的主类别 */
const curClassification = ref<string>('');
/** 存放类别的所有集合 */
const storeMenuList = ref<IDictMenuItem[]>([]);
/** 存放当前过滤后的类别集合 */
const menuList = ref<IDictMenuItem[]>([]);
/** 二级词条色系 */
const directoryTitleColor = ref<string>(''); 

/** 列表信息数据 */
const listInfo = reactive<{
    list: any[],
    maxOrder: number
}>({
    /** 列表数据 */
    list: [],
    /** 最大order */
    maxOrder: 0
});

/**
 * @function
 * @desc 加载目录列表
 */
 const loadDirectoryList = () => {
    loading.value = true;
    apis.getDirectoryList().then((res: any) => {
        if (res.code === 0) {
            const { data } = res;
            const list = data.map((item, index) => {
                const { name, id, color } = item;
                
                return {
                    name,
                    value: name,
                    type: menuTypeEnum.MAINTITLE,
                    key: id,
                    id,
                    color
                };
            });

            curClassification.value = '';
            menuList.value = [...list];
        }

        loading.value = false;
    }).catch(() => {
        loading.value = false;
    });
}

/**
 * @function
 * @desc 点击enter查询
 * @param event 
 */
const handleInputKeyDownEnter = (content: string) => {
    if (!content) {
        return;
    }

    router.push({ path: `/front/search`, query: {
        keywords: content
    } });
}

/**
 * @function
 * @desc 加载二级词条分类
 */
const loadTermSubTerm = (menu: IDictMenuItem) => {
    /** 更新当前选中的主类别 */
    const { value, id } = menu;
    curClassification.value = value;
    
    apis.getTermSubTerm({ 
        directoryId: id
    }).then(res => {
        if (res.code === 0) {
            const list = res.data.map(item => {
                const { id } = item;

                return {
                    ...item,
                    value: id,
                    key: id,
                    color: directoryTitleColor.value
                }
            });

            menuList.value = [...list];
        }
    });
}

/**
 * @function
 * @desc 点击菜单
 */
const handleClickMenu = (menu: IDictMenuItem) => {
    const { type, value, } = menu;
    if (type === menuTypeEnum.MAINTITLE) {
        directoryTitleColor.value = menu.color;
        // Object.assign(this.queryFields, {
        //     keywords: value,
        //     canFilter: false
        // });
        /** 加载二级数据 */
        storeMenuList.value = [];
        menuList.value = [];
        loadTermSubTerm(menu);
    } else {
        /** 【埋点】【阅览次数】【用户阅览词条详情次数】 */
        try { apis.recordBurialPoint({ readCount: 1 }); } catch (error) {};
        router.push({ path: `/front/wikiDetail`, query: {
            wikiId: menu.id
        } });
    }
}

/**
 * @function
 * @desc 返回上一级
 */
const backToFirstMenu = () => {
    loadDirectoryList();
}

onMounted(() => {
    loadDirectoryList();
});
</script>
<script lang="ts">
export default { name: 'FrontWikiHome' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>