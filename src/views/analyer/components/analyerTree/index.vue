<template>
    <div class="analyer-tree" :class="[props.theme]" ref="tourIndicatorSelectRef">
      <template v-if="spinning">
        <a-skeleton active />
        <a-skeleton active />
        <a-skeleton active />
      </template>
      <template v-else>
        <div class="rootTreeBox">
          <template 
            v-for="treeRoot in treeList"
            :key="treeRoot.id"
          >
            <!-- 一级分类 -->
            <div class="firstCategoryLayer">
              <div 
                class="child-item categoary"
                :class="{
                  'select': isTreeNodeSelectByAppStore(treeRoot, 'firstCategoryNode')
                }"
                @click="toggleExpandFirstCategoryItem(treeRoot)"
              >
                
                <template v-if="treeRoot.name.length > 8">
                  <el-tooltip effect="dark" placement="top" :content="treeRoot.name">
                    <span class="title">
                      <IconFont class="icon-font icon-parent" type="icon-parent" />
                      {{ treeRoot.name }}
                    </span>
                  </el-tooltip>
                </template>
                <template v-else>
                  <span class="title">
                    <IconFont class="icon-font icon-parent" type="icon-parent" />
                    {{ treeRoot.name }}
                  </span>
                </template>

                <div class="tagList">
                  <template v-if="props.theme === topMenuEnum.SHARE">
                    <template v-for="keyName in Object.keys(themeConfigList)" :key="keyName">
                      <span :class="[ 'tagList-item', keyName ]" >
                        {{ themeConfigList[keyName]['title'] }}
                      </span>
                    </template>
                  </template>
                  <template v-else-if="props.theme !== topMenuEnum.COMET">
                    <span :class="[ 'tagList-item', treeRoot.source.toLocaleUpperCase() ]">
                      {{ treeRoot.source.slice(0, 2) }}
                    </span>
                  </template>
                </div>

                <span 
                    class="expandIcon"
                    :class="{
                      'expand': treeRoot.show,
                    }"
                >
                    <IconFont class="icon-font" type="icon-right" />
                </span>

                <!-- <template v-if="isRootLoading(treeRoot)">
                  <span class="isloading">
                    <IconFont class="icon-font" type="icon-loading" />
                  </span>
                </template>
                <template v-else>
                  <span 
                      class="expandIcon"
                      :class="{
                        'expand': treeRoot.show,
                      }"
                  >
                      <IconFont class="icon-font" type="icon-right" />
                  </span>
                </template> -->
              </div>

              <!-- 一级分类 -> 指标 -->
              <template v-if="treeRoot.categoryList.length > 0">
                <div 
                  class="firstIndicatorLayerBox"
                  v-if="treeRoot.show"
                >
                  <template 
                      v-for="indicator in treeRoot.categoryList"
                      :key="indicator.id"
                  >
                    <div class="firstIndicatorLayer">
                        <div 
                            class="child-item indicator"
                            :class="{
                                'select': indicator.select
                            }"
                            @click="handleSelectIndicator({
                              firstCategoryNode: treeRoot,
                              secondCategoryNode: null,
                              indicator
                            })"
                        >
                          <IconFont class="icon-font icon-point" type="icon-point" />
                          <div class="title">
                            [{{ indicator.metricCode }}] 
                            {{ indicator.metricName }}
                            
                            <span class="tagList">
                              <template v-if="props.theme !== topMenuEnum.COMET">
                                <span class="tagList-item" :class="[props.theme]">{{ props.theme }}{{ indicator.isLine ? '线' : '网' }}</span>
                              </template>
                              <template v-if="indicator.isFinancial">
                                <span class="tagList-item" :class="[props.theme]">财</span>
                              </template>
                            </span>
                          </div>
                        </div>
                    </div>
                  </template>
                </div>
              </template>
            </div>
            
            <!-- 二级分类 -->
            <div 
              class="secondCategoryLayerBox"
              :class="{
                  'show': treeRoot.show,
                  'hide': !treeRoot.show
              }"
              v-if="treeRoot.show"
            >
              <template 
                  v-for="treeChild in treeRoot.children"
                  :key="treeChild.key"
              >
                  <div 
                    class="secondCategoryLayer"
                    :class="{
                      'select': isTreeNodeSelectByAppStore(treeChild, 'secondCategoryNode')
                    }"
                  >
                      <div 
                          class="child-item categoary"
                          @click="toggleExpandSecondCategoryItem(treeChild, treeRoot)"
                      >
                          <template v-if="treeChild.name.length > 8">
                            <el-tooltip effect="dark" placement="top" :content="treeChild.name">
                              <span class="title">
                                <IconFont class="icon-font icon-second-parent" type="icon-second-parent" />
                                {{ treeChild.name }}</span>
                            </el-tooltip>
                          </template>
                          <template v-else>
                            <span class="title">
                              <IconFont class="icon-font icon-second-parent" type="icon-second-parent" />
                              {{ treeChild.name }}</span>
                          </template>

                          <div class="tagList">
                            <template v-if="props.theme === topMenuEnum.SHARE">
                              <template v-for="keyName in Object.keys(themeConfigList)" :key="keyName">
                                <span :class="[ 'tagList-item', keyName ]" >
                                  {{ keyName.slice(0, 2) }}
                                </span>
                              </template>
                            </template>
                            <template v-else-if="props.theme !== topMenuEnum.COMET">
                              <span :class="[ 'tagList-item', treeChild.source.toLocaleUpperCase() ]">
                                {{ treeChild.source.slice(0, 2) }}
                              </span>
                            </template>
                          </div>
                          <span 
                              v-if="treeChild.categoryList.length > 0"
                              class="expandIcon"
                              :class="{
                                  'expand': treeChild.select,
                              }"
                          >
                              <IconFont class="icon-font" type="icon-right" />
                          </span>
                      </div>

                      <!-- 二级分类 -> 指标 -->
                      <div 
                        class="secondIndicatorLayerBox"
                        v-if="treeChild.select"
                      >
                        <template 
                          v-for="indicator in treeChild.categoryList"
                          :key="indicator.id"
                        >
                          <div class="secondIndicatorLayer">
                            <div 
                                class="child-item indicator"
                                :class="{
                                    'select': isTreeNodeSelectByAppStore(indicator, 'indicator')
                                }"
                                @click="handleSelectIndicator({
                                  firstCategoryNode: treeRoot,
                                  secondCategoryNode: treeChild,
                                  indicator
                                })"
                            >
                                <IconFont class="icon-font icon-point" type="icon-point" />
                                <div class="title">
                                  [{{ indicator.metricCode }}] 
                                  {{ indicator.metricName }}

                                  <span class="tagList">
                                    <template v-if="props.theme !== topMenuEnum.COMET">
                                      <span class="tagList-item" :class="[props.theme]">{{ indicator.isLine ? '线' : '网' }}</span>
                                    </template>
                                    
                                    <template v-if="indicator.isFinancial">
                                      <span class="tagList-item" :class="[props.theme]">财</span>
                                    </template>
                                  </span>
                                </div>
                            </div>
                          </div>
                        </template>
                      </div>
                  </div>
              </template>

              <template v-if="treeRoot.children.length === 0">
                <el-empty description="暂无二级分类" />
              </template>
            </div>
          </template>
        </div>
      </template>
    </div>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import { useRouter } from 'vue-router';
import IconFont from '@/components/routerIcon/index';
import apis from '@/api';
import { topMenuEnum, themeConfigList } from '@/views/analyer/components/analyerHead/config';
import { useAppStore } from '@/stores/app.ts';
import { useTourStore, tourRefKeyEnum } from '@/stores/tour.ts';
import type { ISearchItem } from '@/views/analyer/components/analyerHead/config';
import { buildTreeNodeList, findTargetNodeByMetricId } from './config';
import type { TreeNode, ICategoryItem } from './config';
import { cloneDeep } from 'lodash';
import { getUrlQuerys } from '@/utils/common/index';


/** 获取查询参数 */
const router = useRouter();
const { query } = router.currentRoute.value;

/** 传递的参数 */
const props = defineProps<{
  theme: topMenuEnum
}>();

/** emit事件 */
const emit = defineEmits(['change', 'indicatorLoaded']);

/** app Store */
const appStore = useAppStore();
const tourStore = useTourStore();

/** 漫游 */
const tourIndicatorSelectRef = ref();

/** 是否处于加载中 */
const spinning = ref<boolean>(true);

/** tree节点 */
const treeList = ref<TreeNode[]>([]);
// const loadTreeDataRecord = ref<{
//   [key: string]: {
//     load: boolean
//     isLoading: boolean
//   }
// }>({})

/**
 * @function
 * @desc 是否有子集选中了
 */
const isTreeNodeSelectByAppStore = (curNode: TreeNode, 
  matchFields: 'firstCategoryNode' | 'secondCategoryNode' | 'indicator') => {
  const selectedTreeNode = appStore?.selectedTreeNodeInfo?.[matchFields];

  if (!selectedTreeNode) {
    return false;
  }

  const { indicator } = appStore?.selectedTreeNodeInfo;
  if (indicator && Array.isArray(curNode.categoryList)) {
    curNode.categoryList.forEach(i => {
      i.select = i.id === indicator.id;
    });
  }

  return curNode.id === selectedTreeNode.id;
}

/**
 * @function
 * @desc root节点是否处于加载中
 */
// const isRootLoading = (rootNode: TreeNode) => {
//   const loadLog = loadTreeDataRecord.value[rootNode.id];
//   if (!loadLog) {
//     return false;
//   }

//   return loadLog.isLoading;
// }

/**
 * @function
 * @desc toggle展开/收起 一级分类
 */
 const toggleExpandFirstCategoryItem = async (root: TreeNode): Promise<TreeNode> => {
    const nextShow = !root?.show;
    treeList.value.forEach(item => {
        if (item.id === root.id) {
            root.show = nextShow;
        } else {
            item.show = false;
        }
    });

    return Promise.resolve(root);

    // if (!loadTreeDataRecord.value[root.id]) {
    //   return new Promise(async (resolve, reject) => {
    //       /** 没有加载过数据 */
    //     loadTreeDataRecord.value[root.id] = {
    //       isLoading: true,
    //       load: false
    //     };

    //     const nextRoot = await loadRootMcsCategoryItemList(root);
    //     root = nextRoot;
        
    //     /** 记录加载的id */
    //     loadTreeDataRecord.value[root.id] = {
    //       isLoading: false,
    //       load: true
    //     };

    //     resolve(root)
    //   })
    // } else {
    //   return Promise.resolve(root)
    // }
}

/**
 * @function
 * @desc toggle展开/收起 二级分类
 */
const toggleExpandSecondCategoryItem = (treeChild: TreeNode, rootChild: TreeNode) => {
  if (treeChild.categoryList.length > 0) {
    treeChild.select = !treeChild.select;
  }
}

/**
 * @function
 * @desc 选中某个指标
 */
const handleSelectIndicator = ({
  firstCategoryNode, 
  secondCategoryNode,
  indicator
}: {
  firstCategoryNode: TreeNode,
  secondCategoryNode: TreeNode | null
  indicator: ICategoryItem
}) => {
  appStore.updateSelectedTreeNodeInfo({
    firstCategoryNode: cloneDeep(firstCategoryNode),
    secondCategoryNode: cloneDeep(secondCategoryNode),
    indicator: cloneDeep(indicator)
  });

  appStore.updateChartLoadingByIndicatorTree({
    loading: true
  });

  indicator.select = true;

  emit('change', {
    action: 'search',
    payload: {
      ...indicator
    }
  });
}

/**
 * @function
 * @desc 查询某个分类下的指标列表
 */
const loadMcsCategoryItemList = async (categoryId: string): Promise<{
  data: ICategoryItem[]
  categoryId: string
} | null> => {
  return new Promise((resolve, reject) => {
    apis.getMcsCategoryItemList({
      categoryId
    }).then(res => {
      if (res.code === 0) {
        const canData = res.data.filter(i => i.isFinancial)

        resolve({
          categoryId,
          data: res.data
        });
      }
    }).catch(() => {
      resolve(null);
    });
  });
}

/**
 * @function
 * @desc 加载默认的分类下的指标
 */
const loadRootMcsCategoryItemList = async (rootNode: TreeNode): Promise<TreeNode | null> => {
  if (!rootNode) {
    return Promise.resolve(null);
  }

  const { children, id } = rootNode;
  const idList = children.map(item => item.id);
  idList.unshift(id);

  return new Promise((resolve, reject) => {
    const promiseAll = idList.map(categoryId => loadMcsCategoryItemList(categoryId));
    Promise.all(promiseAll).then(res => {
      const categoryItemList = res;

      // emit('indicatorLoaded', {
      //   action: '',
      //   payload: cloneDeep(categoryItemList)
      // });

      if (Array.isArray(categoryItemList) && categoryItemList.length > 0) {
          const { children, id, categoryList } = rootNode;
          const curCategoryList = categoryItemList.find(i => i.categoryId === id);
          categoryList.push(...curCategoryList.data);

          children.forEach(child => {
            const target = categoryItemList.find(i => i.categoryId === child.id);
            if (target && Array.isArray(target.data) && target.data.length > 0) {
              child.categoryList.push(...target.data);
            }
          });
      }

      resolve(rootNode);
    });
  });
}

/**
 * @function
 * @desc 获取默认的指标
 */
const getDefaultIndicator = (children: TreeNode[]): ICategoryItem | null => {
  let result = null;

  children.forEach(child => {
    if (result) {
      return;
    }

    const { categoryList } = child;
    if (Array.isArray(categoryList) && categoryList.length > 0) {
      result = categoryList[0];
    }
  });

  return result;
}

/**
 * @function
 * @desc 默认选中第一层的指标，并加载其数据
 */
const selectTargetIndicator = async (treeNode: TreeNode, defaultId?: string) => {
  if (!treeNode) {
    return;
  }
  const { id, children, categoryList } = treeNode;
  let indicator: ICategoryItem | null = null;
  await toggleExpandFirstCategoryItem(treeNode).then(() => {
    if (categoryList.length > 0) {
      /** 如果第一层有数据，则直接选中第一个指标 */
      const targetIndicator = categoryList.find(i => i.id === defaultId);
      if (targetIndicator) {
        indicator = targetIndicator;
      } else {
        indicator = cloneDeep(categoryList[0]);
      }

      /** 更新选中 */
      appStore.updateSelectedTreeNodeInfo({
          firstCategoryNode: treeNode,
          secondCategoryNode: null,
          indicator,
          action: ''
      });
    } else if (Array.isArray(children) && children.length > 0) {
      /** 打开第二层 */
      let secondCategoryNode: TreeNode | null = null;
      children.forEach(child => {
        if (
          Array.isArray(child.categoryList) && 
          child.categoryList.length > 0 &&
          !indicator
        ) {
          child.select = !child.select;
          secondCategoryNode = cloneDeep(child);
          const targetIndicator = child.categoryList.find(i => i.id === defaultId);
          if (targetIndicator) {
            indicator = targetIndicator;
          }
          // indicator = targetIndicator || child.categoryList[0];
        }
      });

      if (!indicator) {
        /** 如果没有找到指标，这默认展示第一个 */
        indicator = getDefaultIndicator(children);
      }

      /** 更新选中 */
      appStore.updateSelectedTreeNodeInfo({
          firstCategoryNode: treeNode,
          secondCategoryNode,
          indicator,
          action: ''
      });
    }

    /** 发送更新图表事件 */
    indicator && emit('change', {
      action: 'search',
      payload: {
        ...indicator
      }
    });
  });
}

/**
 * @function
 * @desc 加载默认第一条数据
 */
const loadDefaultIndicator = () => {
  selectTargetIndicator(treeList.value[0]);
}

/**
 * @function
 * @desc 加载全部分类
 */
const loadMcsCategoryList = () => {
  spinning.value = true;

  const { metricId, categoryId } = getUrlQuerys(window.location.href);

  apis.getAllCategoryAndMetric({
    source: props.theme
  }).then(res => {
    if (res.code === 0) {
      /** 放在临时缓存中 */
      appStore.updateAppOriginMetricsList(cloneDeep(res.data));

      const list = buildTreeNodeList(res.data);
      treeList.value = list;

      if (appStore?.selectedTreeNodeInfo?.action === 'URLSEARCH' && appStore?.selectedTreeNodeInfo?.indicator?.id) {
        updateSelectedTreeNodeInfoWhenTopSearchChange(appStore?.selectedTreeNodeInfo);
      } else if (metricId) {
        /** 默认展开对应的界面 */
        const targetNode = findTargetNodeByMetricId({
          nodeList: list,
          metricId: metricId as string
        });
        selectTargetIndicator(targetNode, metricId as string);
      } else {
        /** 默认选中第一个 */
        selectTargetIndicator(list[0]);
      }
    }
  }).finally(() => {
    spinning.value = false;
  });
}

defineExpose({
  'loadDefaultIndicator': loadDefaultIndicator,
  'loadMcsCategoryList': loadMcsCategoryList
});

/**
 * @function
 * @desc 当选择了查询结果之后，需要重新更新selectedTreeNodeInfo的数据内容
 * 注意！！！这里固定写死1层和2层展开选中功能，后续数据如果存在3层的就需要调整
 */
const updateSelectedTreeNodeInfoWhenTopSearchChange = async (selectedTreeNodeInfo) => {
  const { indicator } = selectedTreeNodeInfo;
  const { categoryId } = indicator;
  let firstCategoryNode: TreeNode | null = null;
  let secondCategoryNode: TreeNode | null = null;

  /**
   * @desc 【第一步】找到指标对应的父级分类
   */
  const loopNode = (treeNode: TreeNode, layer: string, parentNode: TreeNode) => {
    const { id, children } = treeNode;
    if (categoryId === id) {
      const copyTreeNode = cloneDeep(treeNode);
      if (layer === 'first') {
        /** 第一层直接找到 */
        firstCategoryNode = copyTreeNode;
      } else if (layer === 'second') {
        parentNode && (firstCategoryNode = cloneDeep(parentNode));
        secondCategoryNode = copyTreeNode;
      }
    } else {
      /** 寻找第二层 */
      if (Array.isArray(children) && children.length > 0) {
        children.forEach(child => loopNode(child, 'second', treeNode));
      }
    }
  }

  treeList.value.forEach(treeNode => loopNode(treeNode, 'first', null));

  /** 
   * @desc 【第二步】打开第一层、第二层
   */
  await toggleExpandFirstCategoryItem(firstCategoryNode).then((firstCategoryNode) => {
    /** 展开第一层 */
    const firstLayerIndex = treeList.value.findIndex(item => item.id === firstCategoryNode.id);
    treeList.value[firstLayerIndex] = firstCategoryNode;

    /** 展开第二层 */
    if (secondCategoryNode) {
      const { id } = secondCategoryNode;
      const target = treeList.value[firstLayerIndex].children.find(child => child.id === id);
      target && (target.select = !target.select);
    }
  });

  /**
   * @desc 【第三步】更选择选中的节点
   */
  appStore.updateSelectedTreeNodeInfo({
      firstCategoryNode,
      secondCategoryNode,
      indicator,
      action: ''
  });
}

watch(() => appStore.selectedTreeNodeInfo, (selectedTreeNodeInfo) => {
  const { action } = selectedTreeNodeInfo;
  if (action === 'HEADSEARCH') {
    updateSelectedTreeNodeInfoWhenTopSearchChange(selectedTreeNodeInfo);
  }
})

watch(() => props.theme, () => {
  loadMcsCategoryList();
}, { immediate: true });

onMounted(() => {
  tourStore.collectTourDomRef([
    {
        key: tourRefKeyEnum.INDICATORSELECT,
        title: '指标切换',
        content: '点击此处，选取指标，默认展示近5年的数据',
        el: tourIndicatorSelectRef.value,
        sortOrder: 6
    }
  ]);
})
</script>
<script lang="ts">
export default { name: 'AnalyerTree' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>