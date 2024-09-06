<template>
  <PageContainer>
    <router-view v-slot="{ Component }">
      <transition
        name="fade"
        mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
  </PageContainer>
</template>

<script lang="ts" setup>
import { ref } from 'vue';

const include = ref<string[]>([]);
</script>

<style lang="less">
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease-in-out;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0%;
}
</style>
