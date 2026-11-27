<template>
  <div class="app-wrapper" :class="classObj">
    <!-- 侧边栏 -->
    <Sidebar />
    <div class="main-container">
      <!-- 顶格目录和页签 -->
      <div>
        <navbar />
        <tags-views />
      </div>
      <!-- 内容渲染 -->
      <app-main />
    </div>
  </div>
</template>

<script setup>
import Sidebar from './component/Sidebar/index.vue'
import Navbar from './component/Navbar.vue'
import TagsViews from './component/TagsViews/index.vue'
import AppMain from './component/AppMain.vue'
import useAppStore from '@/stores/modules/app.js'
// 定义 Props
const props = defineProps({})
const appStore = useAppStore()
const classObj = computed(() => ({
  hideSidebar: !appStore.sidebar.opened,
}))
// 导入组件 (script setup 中引入即可直接使用，无需注册)
// import MyComponent from '@/components/MyComponent.vue'

// 响应式变量
const data = ref(null)
</script>

<style scoped>
.app-wrapper {
  position: relative;
  height: 100%;
  width: 100%;
}
</style>
