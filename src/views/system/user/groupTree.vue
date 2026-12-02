<template>
  <div class="group-tree" :class="{ closed: !open }">
    <!-- 标题 全部展开/折叠按钮 刷新 -->
    <div v-if="open" class="tree-header-container">
      <div class="header-title">
        <el-icon><OfficeBuilding /></el-icon>
        <span>组织架构</span>
      </div>

      <div class="header-btn">
        <!-- 两个按钮 -->
        <el-tooltip class="box-item" effect="dark" placement="right" :content="expandContent">
          <el-button style="border: none" v-if="expand" @click="expandNo"
            ><el-icon><ArrowDown /></el-icon
          ></el-button>

          <el-button v-else @click="expandAll"
            ><el-icon><ArrowUp /></el-icon
          ></el-button>
        </el-tooltip>
        <el-tooltip class="box-item" effect="dark" placement="right" content="刷新">
          <el-button @click="getList"
            ><el-icon><Refresh /></el-icon
          ></el-button>
        </el-tooltip>
      </div>
    </div>
    <!-- 查询 -->
    <div v-if="open" class="tree-search-conatiner">
      <el-input v-model="deptName" placeholder="请输入部门名称" :prefix-icon="Search" />
    </div>
    <!-- 树状结构 -->
    <div v-if="open" class="tree-data">
      <el-tree
        :data="deptTree"
        node-key="deptId"
        :props="defaultProps"
        :expand-on-click-node="false"
        ref="treeRef"
        :default-expand-all="true"
        :filter-node-method="filterNode"
        @node-click="handleNodeClick"
      >
        <template #default="{ node, data }">
          <div>
            <span class="node-icon">
              <el-icon v-if="node.childNodes.length > 0"><Folder /></el-icon>
              <el-icon v-else><Document /></el-icon>
            </span>
            <span>{{ node.label }}</span>
          </div>
        </template>
      </el-tree>
    </div>
    <!-- 收起 -->
    <div class="close-btn">
      <el-tooltip class="box-item" effect="dark" placement="right" :content="openContent">
        <el-button @click="closeTree" v-if="open"
          ><el-icon><DArrowLeft /></el-icon
        ></el-button>
        <el-button @click="openTree" v-else
          ><el-icon><DArrowRight /></el-icon
        ></el-button>
      </el-tooltip>
    </div>
  </div>
</template>
<script setup lang="ts">
import {
  OfficeBuilding,
  ArrowDown,
  ArrowUp,
  Refresh,
  Search,
  Folder,
  Document,
  DArrowLeft,
  DArrowRight,
} from '@element-plus/icons-vue'
import { getDeptList } from '@/api/system/dept'
import type { FilterNodeMethodFunction, TreeInstance } from 'element-plus'

const deptName = ref('')
const deptTree = ref([])
const defaultProps = ref({
  label: 'deptName',
  value: 'deptId',
  children: 'children',
})
const openContent = ref('收起')
const open = ref(true)
const expand = ref(false)
const expandContent = ref('收起所有')
const treeRef = ref(null)
const emit = defineEmits()

watch(deptName, (val) => {
  treeRef.value!.filter(val)
})
const filterNode: FilterNodeMethodFunction = (value: string, data: Tree) => {
  if (!value) return true
  console.dir(data)
  return data.deptName.includes(value)
}
//获取部门数据
function getList() {
  getDeptList().then((res) => {
    console.dir(res)
    deptTree.value = res.data
  })
}
//折叠架构图
function closeTree() {
  openContent.value = '展开'
  open.value = false
  emit('closeSide', false)
}
//展开架构图
function openTree() {
  openContent.value = '收起'
  open.value = true
  emit('closeSide', true)
}
//展开所有
function expandAll() {
  expand.value = true
  expandContent.value = '展开所有'
  var nodes = treeRef.value.store.nodesMap
  for (var i in nodes) {
    nodes[i].expanded = false
  }
}
//折叠所有
function expandNo() {
  expand.value = false
  expandContent.value = '收起所有'
  var nodes = treeRef.value.store.nodesMap
  for (var i in nodes) {
    nodes[i].expanded = true
  }
}
//节点点击
function handleNodeClick(data, node, o, e) {
  emit('clickDept', data.deptId)
}
getList()
</script>
<style scoped>
.group-tree {
  width: 240px;
  height: 100%;
  position: fixed;
  border-right: 1px solid #e8eaed;
  .tree-header-container {
    background-color: #f7f8fa;
    padding: 10px 10px;
    font-size: 13px;
    font-weight: bolder;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-title {
      .el-icon {
        color: #409eff;
        margin-right: 5px;
      }
    }
    .header-btn {
      .el-button {
        width: 15px;
        height: 15px;
        background-color: #f7f8fa;
        border: none;
      }
    }
  }
  .tree-search-conatiner {
    margin: 10px;
  }
  .close-btn {
    position: fixed;
    margin-left: 225px;
    top: 300px;
    .el-button {
      width: 15px;
      height: 15px;
      padding: 0 5px;
    }
  }
}
.group-tree.closed {
  position: fixed;
  width: 15px;
  transition: width 0.28s;
  top: 300px;
  .close-btn {
    margin-left: 0px;
    transition: margin-left 0.28s;
  }
}
</style>
