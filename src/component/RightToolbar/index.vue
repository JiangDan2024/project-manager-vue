<template>
  <div class="right-toolbar">
    <el-tooltip
      class="box-item"
      effect="dark"
      :content="props.searchVisible ? '隐藏搜索' : '显示搜索'"
      placement="top-start"
    >
      <el-button :icon="Search" circle @click="handleSearch" />
    </el-tooltip>
    <el-tooltip class="box-item" effect="dark" content="刷新" placement="top-start">
      <el-button :icon="Refresh" circle @click="refresh" />
    </el-tooltip>
    <el-tooltip
      class="box-item"
      effect="dark"
      content="列管理"
      placement="top-start"
      v-if="props.columns.length > 0"
    >
      <el-dropdown trigger="click" :hide-on-click="false">
        <el-button :icon="Menu" circle @click="openColumnsManager" />
        <template #dropdown>
          <div class="first-checkbox">
            <el-checkbox
              v-model="checkAll"
              @change="handleCheckAllChange"
              :indeterminate="isIndeterminate"
              class="table-checkbox"
              >下拉菜单</el-checkbox
            >
            <span class="table-width">列宽</span>
          </div>
          <draggable
            v-model="localColumns"
            @start="drag = true"
            @end="dragEnd"
            item-key="columnValue"
          >
            <template #item="{ element, index }">
              <div>
                <el-dropdown-item :divided="index === 0" class="all-checkbox">
                  <el-checkbox
                    v-model="element.visible"
                    :key="element.columnValue"
                    @change="handleCheckChange"
                    >{{ element.columnName }}</el-checkbox
                  >
                  <span class="table-width">{{ element.width }}px</span>
                </el-dropdown-item>
              </div>
            </template>
          </draggable>
        </template>
      </el-dropdown>
    </el-tooltip>
  </div>
</template>

<script setup lang="ts">
import { Search, Refresh, Menu } from '@element-plus/icons-vue'
import type { CheckboxValueType } from 'element-plus'
import draggable from 'vuedraggable'
import cache from '@/plugin/cache'
const props = defineProps({
  searchVisible: {
    type: Boolean,
    default: true,
  },
  columns: {
    type: Array,
    default: () => [],
  },
  storageKey: {
    type: String,
    default: '',
  },
})

const drag = ref(false)
//父组件的方法
const emits = defineEmits(['queryTable', 'update:searchVisible', 'update:columns'])
//对columns修改，需要一个能写的columns数据
// const localColumns = computed({
//   get: () => [...props.columns],
//   set: (newValue) => emits('update:columns', newValue),
// })
const localColumns = ref([...props.columns])

watch(
  () => props.columns,
  (newVal) => {
    localColumns.value = [...newVal]
  },
)
//全选框的值
const isIndeterminate = ref(true)
const checkAll = ref(false)

if (props.storageKey) {
  try {
    const saved = cache.local.getJSON(props.storageKey)
    if (saved && typeof saved === 'object') {
      if (Array.isArray(saved)) {
        localColumns.value.forEach((item, index) => {
          if (saved[index] !== undefined) {
            localColumns.value[index] = saved[index]
          }
        })
        emits('update:columns', localColumns.value)
      }
    }
  } catch (e) {}
}

//全选实现
const handleCheckAllChange = (val: CheckboxValueType) => {
  if (val) {
    //全选
    localColumns.value.forEach((col) => {
      col.visible = true
    })
  } else {
    //全部取消
    localColumns.value.forEach((col) => {
      col.visible = false
    })
  }
  isIndeterminate.value = false
}

//选择框状态更新时
function handleCheckChange() {
  checkAll.value = true
  let uncheckAll = true
  isIndeterminate.value = false
  localColumns.value.forEach((col) => {
    if (!col.visible) {
      checkAll.value = false
    }
    if (col.visible) {
      uncheckAll = false
    }
  })
  if (!checkAll.value && !uncheckAll) {
    isIndeterminate.value = true
  }
  //持久化保存
  saveStorage()
}

function initCheckBox() {
  if (props.storageKey !== 'no') {
    checkAll.value = true
    let uncheckAll = true
    isIndeterminate.value = false
    localColumns.value.forEach((col) => {
      if (!col.visible) {
        checkAll.value = false
      }
      if (col.visible) {
        uncheckAll = false
      }
    })
    if (!checkAll.value && !uncheckAll) {
      isIndeterminate.value = true
    }
  }
}
//关闭或展示搜索框
function handleSearch() {
  emits('update:searchVisible', !props.searchVisible)
}

//刷新
function refresh() {
  emits('queryTable')
}

//持久化列配置信息到浏览器本地内存中
function saveStorage() {
  cache.local.setJSON(props.storageKey, localColumns.value)
}

//拖拽结束
function dragEnd() {
  for (let index = 0; index < localColumns.value.length; index++) {
    localColumns.value[index].sort = index
  }
  saveStorage()
  drag.value = false
  emits('update:columns', localColumns.value)
}

defineExpose({
  saveStorage,
})

onMounted(() => {
  initCheckBox()
})
</script>
<style scoped></style>
