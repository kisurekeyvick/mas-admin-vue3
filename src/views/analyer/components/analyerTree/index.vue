<template>
    <div class="analyer-tree" :class="[props.theme]">
      <template v-if="spinning">
        <a-skeleton active />
        <a-skeleton active />
        <a-skeleton active />
      </template>
      <template v-else>
        <div class="tree-root">
          <template 
            v-for="treeRoot in treeList"
            :key="treeRoot.id"
          >
            <div class="tree-root_itemBox">
              <div 
                class="tree-root_item"
                :class="{
                    'childSelect': treeChildIsSelect(treeRoot)
                }"
                @click="toggleExpand(treeRoot)"
              >
                <span class="tree-root_item-title">{{ treeRoot.name }}</span>
                <span 
                    class="tree-root_item-expandIcon"
                    :class="{
                        'expand': treeRoot.show,
                    }"
                >
                    <IconFont class="icon-font" type="icon-right" />
                </span>
              </div>
            </div>
            
            <div 
              class="tree-root_children"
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
                  <div class="children-itemBox">
                      <div 
                          class="tree-root_children-item"
                          :class="{
                              'select': treeChild.select
                          }"
                          @click="handleSelect(treeRoot, treeChild)"
                      >
                          <span class="child-title">{{ treeChild.name }}</span>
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
import { topMenuEnum } from '@/views/analyer/components/analyerHead/config';
import { useAppStore } from '@/stores/app.ts';
import { buildTreeNodeList } from './config';
import type { TreeNode } from './config';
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
 * @desc 是否展示子项
 */
const toggleExpand = (root: TreeNode) => {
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
 * @desc 是否有子集选中了
 */
const treeChildIsSelect = (parent: TreeNode) => {
  const selectedTreeNode = appStore?.selectedTreeNodeInfo?.treeNode;
  if (!selectedTreeNode) {
    return false;
  }

  const idList: number[] = parent.children.map(child => child.id);
  return idList.includes(selectedTreeNode?.id);
}

/**
 * @function
 * @desc 是否选中子项
 */
 const handleSelect = (parent: TreeNode, child: TreeNode) => {
    parent.children.forEach(item => {
        if (item.id === child.id) {
            item.select = true;
            
            appStore.updateSelectedTreeNodeInfo({
              treeNode: cloneDeep(child),
              keywords: child.name
            });
        } else {
            item.select = false;
        }
    });
}

onMounted(() => {
  console.log('nice fish')
  spinning.value = true;
  apis.getMcsCategoryList({}).then((res: any) => {
      if (res.code === 0) {
        const formatData = res.data.map((item: any) => {
          return {
            ...item,
            id: Number(item.id)
          };
        });
        const list = buildTreeNodeList(formatData);
        treeList.value = list;
      }
  }).finally(() => {
    spinning.value = false;
  });
})
</script>
<script lang="ts">
export default { name: 'AnalyerTree' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>