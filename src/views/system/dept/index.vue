<template>
  <div class="total-container">
    <!-- 搜索区 -->
    <div class="search-container" v-if="showSearchForm">
      <el-form :model="searchForm" :inline="true" ref="queryRef">
        <el-form-item label="部门名称" prop="deptName">
          <el-input v-model="searchForm.deptName" placeholder="请输入部门名称"></el-input>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="searchForm.status" placeholder="请选择部门状态" style="width: 240px">
            <el-option
              v-for="option in statusOptions"
              :value="option.value"
              :label="option.label"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="getList"
            ><el-icon><Search /></el-icon>查询</el-button
          >
          <el-button @click="resetQuery"
            ><el-icon><Refresh /></el-icon>重置</el-button
          >
        </el-form-item>
      </el-form>
    </div>
    <!-- 数据展示区 -->
    <div>
      <!-- 按键区 -->
      <div class="btn-container">
        <el-row :gutter="10">
          <el-col :span="1.5">
            <el-button plain type="primary" @click="handleAdd"
              ><el-icon><Plus /></el-icon>新增</el-button
            >
          </el-col>
          <el-col :span="1.5">
            <el-button plain type="warning" @click="handleSaveSort"
              ><el-icon><Check /></el-icon>保存排序</el-button
            >
          </el-col>
          <el-col :span="1.5">
            <el-button plain type="info" @click="expandAllOrNot"
              ><el-icon><Sort /></el-icon>展开/折叠</el-button
            >
          </el-col>
        </el-row>
        <right-toolbar
          v-model:searchVisible="showSearchForm"
          storageKey="no"
          @queryTable="getList"
        ></right-toolbar>
      </div>
      <!-- 数据区 -->
      <el-table
        :data="deptList"
        row-key="deptId"
        :expand-row-keys="expandKeys"
        @expand-change="expandChange"
        :row-class-name="getRowClassName"
        v-loading="loading"
      >
        <el-table-column label="部门名称" prop="deptName"></el-table-column>
        <el-table-column label="状态" prop="status">
          <template #default="scoped">
            <el-tag :type="scoped.row.status === '0' ? 'primary' : 'danger'">{{
              scoped.row.status === '0' ? '正常' : '停用'
            }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" prop="createTime"></el-table-column>
        <el-table-column label="操作">
          <template #default="scope">
            <el-button type="primary" link @click="handleEdit(scope.row)"
              ><el-icon><Edit /></el-icon>修改</el-button
            >
            <el-button type="primary" link @click="handleAddSub(scope.row)"
              ><el-icon><Plus /></el-icon>新增</el-button
            >
            <el-button type="primary" link @click="handleDel(scope.row)"
              ><el-icon><Delete /></el-icon>删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>
    <!-- 新增、编辑弹框 -->
    <el-dialog v-model="open" :title="title">
      <el-form :model="form" label-width="80px" :rules="rules" ref="deptFormRef">
        <el-row>
          <el-col>
            <el-form-item label="上级部门" prop="parentId">
              <el-tree-select
                v-model="form.parentId"
                :data="deptList"
                check-strictly="true"
                :props="defaultProps"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="部门名称" prop="deptName">
              <el-input v-model="form.deptName" placeholder="请输入部门名称"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="显示排序" prop="orderNum">
              <el-input-number :min="0" v-model="form.orderNum"></el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="负责人" prop="leader">
              <el-input v-model="form.leader" placeholder="请输入负责人"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="form.phone" placeholder="请输入联系电话"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="form.email" placeholder></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="部门状态" prop="status">
              <el-radio-group v-model="form.status">
                <el-radio v-for="option in statusOptions" :value="option.value">{{
                  option.label
                }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div>
          <el-button type="primary" @click="handleSubmit">确认</el-button>
          <el-button @click="cancle">取消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<script setup>
import { Search, Refresh, Plus, Check, Sort, Edit, Delete } from '@element-plus/icons-vue'
import { getDeptList, addDept, editDept, deleteDept, saveSort } from '@/api/system/dept'
import { ElMessage, ElMessageBox } from 'element-plus'
import Sortable from 'sortablejs'
const statusOptions = ref([
  { label: '正常', value: '0' },
  { label: '停用', value: '1' },
])
const searchForm = ref({})
const deptList = ref([])
const showSearchForm = ref(true)
const open = ref(false)
const title = ref('')
const form = ref({
  orderNum: 0,
  status: '0',
})
const defaultProps = ref({
  label: 'deptName',
  value: 'deptId',
  children: 'children',
})
const rules = ref({
  parentId: [{ required: true, message: '上级部门不能为空', trigger: 'blur' }],
  deptName: [{ required: true, message: '部门名称不能为空', trigger: 'blur' }],
  orderNum: [{ required: true, message: '显示排序不能为空', trigger: 'blur' }],
})
const { proxy } = getCurrentInstance()
const expandKeys = ref([])
const lastId = ref('')
const loading = ref(false)
function getList() {
  loading.value = true
  getDeptList(searchForm.value).then((res) => {
    loading.value = false
    deptList.value = res.data
    addAllKeys(deptList.value)
  })
}
//打开新增弹框
function handleAdd() {
  open.value = true
  title.value = '添加部门'
}
//提交表单
function handleSubmit() {
  proxy.$refs['deptFormRef'].validate((valid) => {
    if (valid) {
      if (form.value.deptId) {
        //编辑
        editDept(form.value).then((res) => {
          addExpandKeys(form.value.parentId)
          cancle()
          ElMessage({
            message: '修改成功！',
            type: 'success',
          })
          getList()
        })
      } else {
        //新增
        addDept(form.value).then((res) => {
          addExpandKeys(form.value.parentId)
          //关闭重置表单
          cancle()
          ElMessage({
            message: '新增成功！',
            type: 'success',
          })
          getList()
        })
      }
    }
  })
}
//关闭重置表单
function cancle() {
  open.value = false
  form.value = {
    parentId: undefined,
    deptName: undefined,
    orderNum: 0,
    leader: undefined,
    phone: undefined,
    email: undefined,
    status: '0',
  }
  resetForm()
}
//重置表单状态
function resetForm() {
  proxy.resetForm('deptFormRef')
}
//打开修改弹框
function handleEdit(row) {
  form.value = { ...row }
  handleAdd()
}
//为指定部门添加子部门
function handleAddSub(row) {
  addExpandKeys(row.deptId)
  form.value.parentId = row.deptId
  handleAdd()
}
//删除指定部门
function handleDel(row) {
  ElMessageBox.alert(`确认是否删除该部门【${row.deptName}】`, '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      if (row.children && row.children.length > 0) {
        ElMessage({
          message: '无法删除，存在子部门！',
          type: 'warning',
        })
      } else {
        let ids = []
        ids.push(row.deptId)
        deleteDept(ids).then((res) => {
          addExpandKeys(row.parentId)
          ElMessage({
            message: '删除成功！',
            type: 'success',
          })
          getList()
          delExpandKeys(row.deptId)
        })
      }
    })
    .catch(() => {})
}
//展开或折叠时触发
function expandChange(row, flag) {
  if (flag) {
    //展开
    addExpandKeys(row.deptId)
  } else {
    //折叠
    delExpandKeys(row.deptId)
  }
}
//加入到展开key中，不重复加入
function addExpandKeys(key) {
  if (key === 0) {
    return
  }
  const index = expandKeys.value.findIndex((x) => x === key)
  if (index !== -1) {
    //已存在
    return
  } else {
    //不存在才添加
    expandKeys.value.push(key)
  }
}
//从展开key中删除指定key
function delExpandKeys(key) {
  const index = expandKeys.value.findIndex((x) => x === key)
  if (index) {
    expandKeys.value.splice(index, 1)
  }
}
//全部展开或折叠
function expandAllOrNot() {
  if (expandKeys.value.length === 0) {
    //全部展开
    addAllKeys(deptList.value)
  } else {
    //全部折叠
    expandKeys.value = []
  }
}
//遍历添加所有的可展开id
function addAllKeys(list) {
  list.forEach((item) => {
    if (item.children && item.children.length > 0) {
      addExpandKeys(item.deptId)
      addAllKeys(item.children)
    }
  })
}
//初始化排序规则
function initDragRow() {
  //获取容器
  const tableRowDOM = document.querySelector('.el-table__body-wrapper tbody')
  //为容器指定排序规则
  Sortable.create(tableRowDOM, {
    animation: 500,
    onMove: ({ dragged, related }) => {
      const from_id = [...dragged.classList].find((x) => x.includes('index_')).replace('index_', '')
      const to_id = [...related.classList].find((x) => x.includes('index_')).replace('index_', '')
      const to_pid = [...dragged.classList]
        .find((x) => x.includes('parent_'))
        .replace('parent_', '')
      const from_pid = [...related.classList]
        .find((x) => x.includes('parent_'))
        .replace('parent_', '')
      lastId.value = to_id
      //仅限同级拖拽
      return to_pid === from_pid
    },
    onEnd: ({ item }) => {
      console.dir(item.classList)
      const from_id = [...item.classList].find((x) => x.includes('index_')).replace('index_', '')
      //获取所在层的list
      const currentList = getCurrentList(from_id, deptList.value)
      //找到对应的旧下标和新下标
      const newIndex = currentList.findIndex((x) => x.deptId === lastId.value)
      const oldIndex = currentList.findIndex((x) => x.deptId === from_id)
      //交换
      const currentRow = currentList.splice(oldIndex, 1)[0]
      currentList.splice(newIndex, 0, currentRow)
      for (let i = 0; i < currentList.length; i++) {
        currentList[i].orderNum = i
      }
      //强制重新渲染
      const temp = JSON.parse(JSON.stringify(deptList.value))
      nextTick(() => {
        deptList.value = temp
        initDragRow()
      })
    },
  })
}
//生成带id和parentid的行类名
function getRowClassName({ row }) {
  return `index_${row.deptId} parent_${row.parentId}`
}
//获取当前所在的list
function getCurrentList(id, list) {
  //在list中查找，如果存在则直接返回list，不存在则递归在children中查找
  const currentRow = list.find((x) => x.deptId === id)
  if (currentRow) {
    return list
  }
  for (const item of list) {
    if (item.children && item.children.length > 0) {
      const currentList = getCurrentList(id, item.children)
      if (currentList) {
        return currentList
      }
    }
  }
}
//更新排序
function handleSaveSort() {
  saveSort(deptList.value).then((res) => {
    ElMessage({
      message: '保存成功！',
      type: 'success',
    })
    getList()
  })
}
//重置查询表单
function resetQuery() {
  proxy.resetForm('queryRef')
  getList()
}
onMounted(() => {
  initDragRow()
})
getList()
</script>
<style scoped></style>
