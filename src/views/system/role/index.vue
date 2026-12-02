<template>
  <div class="total-container">
    <!-- 搜索区 -->
    <div class="search-container" v-if="searchVisible">
      <el-form :inline="true" :model="searchForm" label-width="68px" ref="searchRoleRef">
        <el-form-item label="角色名称" prop="keyword">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入角色名称"
            style="width: 240px"
          ></el-input>
        </el-form-item>
        <el-form-item label="权限字符" prop="roleKey">
          <el-input
            v-model="searchForm.roleKey"
            placeholder="请输入权限字符"
            style="width: 240px"
          ></el-input>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="searchForm.status" style="width: 240px">
            <el-option
              v-for="option in statusOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="创建时间">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="getList"
            ><el-icon><Search /></el-icon>搜索</el-button
          >
          <el-button @click="resetQuery"
            ><el-icon><Refresh /></el-icon>重置</el-button
          >
        </el-form-item>
      </el-form>
    </div>
    <!-- 表格区 -->
    <div class="list-table">
      <!-- 功能按键 -->
      <div class="btn-container">
        <el-row :gutter="10">
          <el-col :span="1.5">
            <el-button type="primary" plain @click="handleAdd"
              ><el-icon><Plus /></el-icon>新增</el-button
            >
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain :disabled="selected.length !== 1" @click="handleEdit"
              ><el-icon><Edit /></el-icon>修改</el-button
            >
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain :disabled="selected.length < 1" @click="deleteRoles"
              ><el-icon><Delete /></el-icon>删除</el-button
            >
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain @click="handleExport"
              ><el-icon><Download /></el-icon>导出</el-button
            >
          </el-col>
        </el-row>
        <right-toolbar
          v-model:searchVisible="searchVisible"
          v-model:columns="columns"
          storageKey="project-man-role-table-config"
          @queryTable="getList"
        ></right-toolbar>
      </div>
      <!-- 表格区 -->
      <div class="table-container" v-loading="loading">
        <el-table :data="roleList" border @selection-change="handleSelect">
          <el-table-column type="selection" width="40"></el-table-column>
          <el-table-column
            v-for="col in visibleColumns"
            :key="col.columnValue"
            :prop="col.columnValue"
            show-overflow-tooltip
          >
            <template #header>
              {{ col.columnName }}
            </template>
            <template #default="scope">
              <el-switch
                v-if="col.columnValue === 'status'"
                v-model="scope.row.status"
                :active-value="'0'"
                :inactive-value="'1'"
                @change="changeStatus(scope.row)"
              ></el-switch>
              <span v-else>{{ scope.row[col.columnValue] }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作">
            <template #default="scope">
              <el-tooltip class="box-item" effect="dark" content="修改" placement="top">
                <el-button type="primary" link @click="handleEdit(scope.row)">
                  <el-icon><Edit /></el-icon>
                </el-button>
              </el-tooltip>
              <el-tooltip class="box-item" effect="dark" content="删除" placement="top">
                <el-button type="primary" link @click="deleteRoles(scope.row)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </el-tooltip>
              <el-tooltip class="box-item" effect="dark" content="分配用户" placement="top">
                <el-button type="primary" link @click="handleRoleAuth(scope.row)">
                  <el-icon><User /></el-icon>
                </el-button>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
        <div class="page-container">
          <el-pagination
            v-model:current-page="searchForm.pageNum"
            :page-size="searchForm.pageSize"
            background
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </div>
    <!-- 新增、编辑表单 -->
    <el-dialog v-model="open" :title="title" width="500">
      <el-form :model="form" label-width="80px" :rules="rules" ref="formRef">
        <el-form-item label="角色名称" prop="roleName">
          <el-input v-model="form.roleName" placeholder="请输入角色名称"></el-input>
        </el-form-item>
        <el-form-item label="权限字符" prop="roleKey">
          <el-input v-model="form.roleKey" placeholder="请输入权限字符"></el-input>
        </el-form-item>
        <el-form-item label="角色顺序" prop="roleSort">
          <el-input-number
            v-model="form.roleSort"
            :min="0"
            controls-position="right"
            size="large"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio
            v-for="option in statusOptions"
            :value="option.value"
            :key="option.value"
            v-model="form.status"
            >{{ option.label }}</el-radio
          >
        </el-form-item>
        <el-form-item label="菜单权限">
          <div class="above-menus">
            <el-checkbox
              label="展开/折叠"
              v-model="expandAll"
              @change="handleCheckedTreeExpand($event)"
            />
            <el-checkbox label="全选/全不选" v-model="allChecked" @change="allCheckOrNot" />
            <el-checkbox label="父子联动" v-model="checkStrictly" />
          </div>
          <div class="form-menu-container">
            <el-tree
              style="max-width: 500px"
              :data="menuTree"
              :props="treeProps"
              node-key="id"
              show-checkbox
              @check-change="handleCheckChange"
              :default-expand-all="expandAll"
              :check-strictly="!checkStrictly"
              ref="treeRef"
              :default-checked-keys="defaultCheckedKeys"
            />
          </div>
        </el-form-item>
        <el-form-item label="备注" props="remark">
          <el-input v-model="form.remark" placeholder="请输入内容" type="textarea"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="handleSubmit">确认</el-button>
        <el-button @click="cancelSubmit">取消</el-button>
      </template>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import { Search, Refresh, Download, Delete, Edit, Plus, User } from '@element-plus/icons-vue'
import {
  queryByPage,
  addRole,
  editRole,
  changeRoleStatus,
  deleteRole,
  exportExcel,
} from '@/api/system/role.js'
import { menuTreeSelect } from '@/api/system/menu'
import type { TreeInstance } from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'
const searchForm = ref({})
const statusOptions = ref([
  { label: '正常', value: '0' },
  { label: '停用', value: '1' },
])

const dateRange = ref([])

const columns = ref([
  { columnValue: 'roleId', columnName: '角色编号', width: 200, sort: 0, visible: true },
  { columnValue: 'roleName', columnName: '角色名称', width: 200, sort: 1, visible: true },
  { columnValue: 'roleKey', columnName: '权限字符', width: 200, sort: 2, visible: true },
  { columnValue: 'roleSort', columnName: '显示顺序', width: 200, sort: 3, visible: true },
  { columnValue: 'status', columnName: '状态', width: 200, sort: 4, visible: true },
  { columnValue: 'createTime', columnName: '创建时间', width: 200, sort: 5, visible: true },
])
//计算出需要展示的列
const visibleColumns = computed(() => {
  let sortColumns = columns.value.sort((a, b) => a.sort - b.sort)
  return sortColumns.filter((col) => {
    return col.visible
  })
})
const total = ref(0)
const searchVisible = ref(true)
const { proxy } = getCurrentInstance()
const roleList = ref([])
const loading = ref(false)
//新增与编辑
const open = ref(false)
const form = ref({
  roleSort: 0,
  status: '0',
})
//新增/编辑数据校验规则
const rules = ref({
  roleName: [{ required: true, message: '角色名称不能为空', trigger: 'blur' }],
  roleKey: [{ required: true, message: '权限字符不能为空', trigger: 'blur' }],
  roleSort: [{ required: true, message: '角色顺序不能为空', trigger: 'blur' }],
})
const title = ref('')
const menuTree = ref([])
const treeProps = ref({
  label: 'label',
  children: 'children',
})
//是否全部展开
const expandAll = ref(false)
//父子是否联动
const checkStrictly = ref(false)
//是否全选
const allChecked = ref(false)
const treeRef = ref<TreeInstance>()
const selected = ref([])
const defaultCheckedKeys = ref([])
const router = useRouter()

function getList() {
  loading.value = true
  queryByPage(proxy.addDateRange(searchForm.value, dateRange.value)).then((res) => {
    loading.value = false
    roleList.value = res.data.records
    total.value = Number(res.data.total)
  })
}

//打开表单
function handleAdd() {
  title.value = '新增角色'
  open.value = true
  menuTreeSelect().then((res) => {
    menuTree.value = res.data
  })
}
const keys = ref([])
//全选菜单或全不选
function allCheckOrNot() {
  keys.value = []
  if (allChecked.value) {
    //全选
    menuTree.value.forEach((menu) => {
      keys.value.push(menu.id)
      if (!checkStrictly.value) {
        //父子不联动时，全选需要加上子节点id
        insertChildrenKey(menu)
      }
    })
    treeRef.value!.setCheckedKeys(keys.value, false)
  } else {
    //取消全选
    treeRef.value!.setCheckedKeys([], false)
  }
}
//递归新增子节点id
function insertChildrenKey(menu) {
  if (menu.children && menu.children.length > 0) {
    menu.children.forEach((m) => {
      keys.value.push(m.id)
      insertChildrenKey(m)
    })
  }
}
//提交表单
function handleSubmit() {
  proxy.$refs['formRef'].validate((valid) => {
    if (valid) {
      form.value.menuIds = treeRef.value!.getCheckedKeys(false)
      if (form.value.roleId === undefined || form.value.roleId === null) {
        //新增
        addRole(form.value).then((res) => {
          //关闭弹窗
          open.value = false
          //重置表单
          cancelSubmit()
          ElMessage({
            message: '新增成功！',
            type: 'success',
          })
          getList()
        })
      } else {
        //编辑
        editRole(form.value).then((res) => {
          open.value = false
          cancelSubmit()
          ElMessage({
            message: '编辑成功！',
            type: 'success',
          })
          getList()
        })
      }
    }
  })
}
//重置表单
function cancelSubmit() {
  open.value = false
  resetForm()
}
//重置表单
function resetForm() {
  form.value = {
    roleId: undefined,
    roldName: undefined,
    roleKey: undefined,
    roleSort: 0,
    status: '0',
  }
  expandAll.value = false
  checkStrictly.value = false
  allChecked.value = false
  treeRef.value!.setCheckedKeys([], false)
  proxy.resetForm('formRef')
}
//更新选中行
function handleSelect(t) {
  selected.value = t
}
//编辑
function handleEdit(row) {
  if (row) {
    form.value = { ...row }
  } else {
    form.value = { ...selected.value[0] }
  }
  open.value = true
  title.value = '编辑角色'
  //回显菜单，使用默认选中属性，tree的
  defaultCheckedKeys.value = form.value.menuIds
  menuTreeSelect().then((res) => {
    menuTree.value = res.data
  })
}
//改变状态
function changeStatus(row) {
  const title = row.status === '0' ? '启用' : '停用'
  ElMessageBox.alert(`确认是否${title}该角色【${row.roleName}】`, '提示', {
    confirmButtonText: '是的',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    changeRoleStatus(row).then((res) => {
      getList()
      ElMessage({
        message: '状态修改成功！',
        type: 'success',
      })
    })
  })
}
function deleteRoles(row) {
  const ids = []
  if (row.roleId) {
    ids.push(row.roleId)
  } else {
    //获取选中的ids
    selected.value.forEach((s) => {
      ids.push(s.roleId)
    })
  }
  ElMessageBox.alert(`确认是否删除该角色【${ids}】`, '提示', {
    confirmButtonText: '是的',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      //发送请求
      deleteRole(ids).then((res) => {
        ElMessage({
          message: '删除成功！',
          type: 'success',
        })
        getList()
      })
    })
    .catch(() => {})
}

//导出
async function handleExport() {
  let res = await exportExcel(proxy.addDateRange(searchForm.value, dateRange.value))
  //下载
  //data中包含下载的blob数据，header包含文件名等信息
  const blob = res.data
  //获取文件名
  const contentDisposition = res.headers['content-disposition']
  let fileName = proxy.getFileNameFromContentDisposition(contentDisposition)
  const downloadUrl = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = downloadUrl
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  window.URL.revokeObjectURL(downloadUrl)
  document.body.removeChild(link)
}

function handleSizeChange(val) {
  searchForm.value.pageSize = val
  getList()
}
function handleCurrentChange(val) {
  searchForm.value.pageNum = val
  getList()
}
//跳转授权用户页面
function handleRoleAuth(row) {
  const roleId = row.roleId
  router.push('/system/role-auth/user/' + roleId)
}
//重置查询表单
function resetQuery() {
  dateRange.value = []
  proxy.resetForm('searchRoleRef')
  getList()
}
//展开/折叠
function handleCheckedTreeExpand(e) {
  let treeList = menuTree.value
  for (let i = 0; i < treeList.length; i++) {
    treeRef.value.store.nodesMap[treeList[i].id].expanded = e
  }
}
getList()
</script>
<style scoped>
.form-menu-container {
  width: 400px;
  border: 1px solid #e4e7ed;
}
</style>
