<template>
    <div class="analyer-tree" :class="[props.theme]">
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
                class="child-item"
                :class="{
                  'select': isTreeNodeSelectByAppStore(treeRoot, 'firstCategoryNode')
                }"
                @click="toggleExpandFirstCategoryItem(treeRoot)"
              >
                <span class="title">{{ treeRoot.name }}</span>
                <span 
                    class="expandIcon"
                    :class="{
                        'expand': treeRoot.show,
                    }"
                >
                    <IconFont class="icon-font" type="icon-right" />
                </span>
              </div>
            </div>

            <!-- 一级分类 -> 指标 -->
            <template v-if="treeRoot.categoryList.length > 0">
              <div 
                class="firstIndicatorLayerBox"
                v-if="treeRoot.show"
              >
                <template 
                    v-for="indocator in treeRoot.categoryList"
                    :key="indocator.id"
                >
                  <div class="firstIndicatorLayer">
                      <div 
                          class="child-item indicator"
                          :class="{
                              'select': indocator.select
                          }"
                          @click="handleSelectIndocator({
                            firstCategoryNode: treeRoot,
                            secondCategoryNode: null,
                            indocator
                          })"
                      >
                          <span class="title">{{ indocator.metricName }}</span>
                      </div>
                  </div>
                </template>
              </div>
            </template>
            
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
                          <span class="title">{{ treeChild.name }}</span>

                          <div class="tagList">
                            <template v-if="props.theme === topMenuEnum.SHARE">
                              <template v-for="keyName in Object.keys(themeConfigList)" :key="keyName">
                                <span :class="[ 'tagList-item', keyName ]" >
                                  {{ keyName.slice(0, 2) }}
                                </span>
                              </template>
                            </template>
                            <template v-else>
                              <span :class="[ 'tagList-item', treeChild.source.toLocaleUpperCase() ]">
                                {{ treeChild.source.slice(0, 2) }}
                              </span>
                            </template>
                          </div>
                          <span 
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
                          v-for="indocator in treeChild.categoryList"
                          :key="indocator.id"
                        >
                          <div class="secondIndicatorLayer">
                            <div 
                                class="child-item indicator"
                                :class="{
                                    'select': isTreeNodeSelectByAppStore(indocator, 'indocator')
                                }"
                                @click="handleSelectIndocator({
                                  firstCategoryNode: treeRoot,
                                  secondCategoryNode: treeChild,
                                  indocator
                                })"
                            >
                                <span class="title">{{ indocator.metricName }}</span>
                            </div>
                          </div>
                        </template>
                      </div>
                  </div>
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
import IconFont from '@/components/routerIcon/index';
import apis from '@/api';
import { topMenuEnum, themeConfigList } from '@/views/analyer/components/analyerHead/config';
import { useAppStore } from '@/stores/app.ts';
import { buildTreeNodeList } from './config';
import type { TreeNode, ICategoryItem } from './config';
import { cloneDeep } from 'lodash';

/** 传递的参数 */
const props = defineProps<{
  theme: topMenuEnum
}>();

/** app Store */
const appStore = useAppStore();

/** 是否处于加载中 */
const spinning = ref<boolean>(true);

/** tree节点 */
const treeList = ref<TreeNode[]>([]);

/**
 * @function
 * @desc 是否有子集选中了
 */
const isTreeNodeSelectByAppStore = (curNode: TreeNode, 
  matchFields: 'firstCategoryNode' | 'secondCategoryNode' | 'indocator') => {
  const selectedTreeNode = appStore?.selectedTreeNodeInfo?.[matchFields];
  if (!selectedTreeNode) {
    return false;
  }
  
  return curNode.id === selectedTreeNode.id;
}

/**
 * @function
 * @desc 是否选中子项
 */
//  const handleSelect = (parent: TreeNode, child: TreeNode) => {
//     parent.children.forEach(item => {
//         if (item.id === child.id) {
//             item.select = true;
            
//             appStore.updateSelectedTreeNodeInfo({
//               treeNode: cloneDeep(child),
//               keywords: child.name
//             });
//         } else {
//             item.select = false;
//         }
//     });
// }

/**
 * @function
 * @desc toggle展开/收起 一级分类
 */
 const toggleExpandFirstCategoryItem = (root: TreeNode) => {
    const nextShow = !root.show;
    treeList.value.forEach(item => {
        if (item.id === root.id) {
            root.show = nextShow;
        } else {
            item.show = false;
        }
    });
}

/**
 * @function
 * @desc toggle展开/收起 二级分类
 */
const toggleExpandSecondCategoryItem = (treeChild: TreeNode, rootChild: TreeNode) => {
  treeChild.select = !treeChild.select;
}

/**
 * @function
 * @desc 选中某个指标
 */
const handleSelectIndocator = ({
  firstCategoryNode, 
  secondCategoryNode,
  indocator
}: {
  firstCategoryNode: TreeNode,
  secondCategoryNode: TreeNode | null
  indocator: ICategoryItem
}) => {
  appStore.updateSelectedTreeNodeInfo({
    firstCategoryNode: cloneDeep(firstCategoryNode),
    secondCategoryNode: cloneDeep(secondCategoryNode),
    indocator: cloneDeep(indocator)
  });

  indocator.select = true;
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
const loadDefaultMcsCategoryItemList = async (firstCategory: TreeNode): Promise<Array<{
  data: ICategoryItem[]
  categoryId: string
} | null>> => {
  if (!firstCategory) {
    return Promise.resolve(null);
  }

  const { children, id } = firstCategory;
  const idList = children.map(item => item.id);
  idList.unshift(id);

  return new Promise((resolve, reject) => {
    const promiseAll = idList.map(categoryId => loadMcsCategoryItemList(categoryId));
    Promise.all(promiseAll).then(res => {
      resolve(res);
    });
  });
}

/**
 * @function
 * @desc 加载全部分类
 */
const loadMcsCategoryList = () => {
  spinning.value = true;
  apis.getMcsCategoryList({}).then( async (res: any) => {
      if (res.code === 0) {
        const formatData = res.data.map((item: any) => {
          return {
            ...item,
          };
        });

        const list = buildTreeNodeList(formatData);
        const categoryItemList = await loadDefaultMcsCategoryItemList(list[0]);
        if (Array.isArray(categoryItemList) && categoryItemList.length > 0) {
          const { children, id, categoryList } = list[0];
          const curCategoryList = categoryItemList.find(i => i.categoryId === id);
          categoryList.push(...curCategoryList.data);

          children.forEach(child => {
            const target = categoryItemList.find(i => i.categoryId === child.id);
            if (target && Array.isArray(target.data) && target.data.length > 0) {
              child.categoryList.push(...target.data);
            }
          });
        }
        
        console.log('list数据结果', list)
        treeList.value = list;
      }
  }).finally(() => {
    spinning.value = false;
  });
}

onMounted(() => {
  loadMcsCategoryList();
})
</script>
<script lang="ts">
export default { name: 'AnalyerTree' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>