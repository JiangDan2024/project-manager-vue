<template>
  <div>
    <router-view />
  </div>
</template>

<script setup>
// 定义 Props
const props = defineProps({})

// 导入组件 (script setup 中引入即可直接使用，无需注册)
// import MyComponent from '@/components/MyComponent.vue'

// 响应式变量
const data = ref(null)
</script>

<style scoped></style>
