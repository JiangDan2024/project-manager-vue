<template>
  <div class="auth-container">
    <!-- 基本信息 -->
    <div class="base-container">
      <h4 class="view-title">基本信息</h4>
      <el-form :form="userForm">
        <el-row :gutter="20">
          <el-col :span="10">
            <el-form-item label="用户昵称" prop="userName">
              <el-input v-model="userForm.userName" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="登录账号" prop="loginName">
              <el-input v-model="userForm.loginName" disabled></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <!-- 角色信息 -->
    <div class="role-container">
      <h4 class="view-title">角色信息</h4>
      <el-table
        :data="roleList"
        @row-click="handleRowClick"
        ref="tableRef"
        @selection-change="handleSelectionChange"
        v-loading="loading"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="角色编号" prop="roleId"></el-table-column>
        <el-table-column label="角色名称" prop="roleName"></el-table-column>
        <el-table-column label="权限字符" prop="roleKey"></el-table-column>
        <el-table-column label="创建时间" prop="createTime"></el-table-column>
      </el-table>
      <div class="page-container">
        <el-pagination
          v-model:current-page="pageNum"
          v-model:page-size="pageSize"
          :page-sizes="[100, 200, 300, 400]"
          layout="total, sizes, prev, pager, next, jumper"
          background
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
    <div class="btn-container">
      <el-button type="primary" @click="handleSubmit">提交</el-button>
      <el-button @click="callback">返回</el-button>
    </div>
  </div>
</template>
<script setup lang="ts">
import { getInfo } from '@/api/system/user'
import { authRoles } from '@/api/system/user'
import { ElMessage, type TableInstance } from 'element-plus'

const route = useRoute()
const userId = route.params.userId
const userForm = ref({})
const roleList = ref([])
const total = ref(0)
const tableRef = ref<TableInstance>()
const router = useRouter()
const { proxy } = getCurrentInstance()
const loading = ref(false)
//获取用户信息
function getUserInfo() {
  loading.value = true
  getInfo(userId).then(async (res) => {
    roleList.value = res.data.roleList
    total.value = res.data.roleList.length
    userForm.value = { ...res.data }
    //渲染结束后，手动勾选多选表格
    await nextTick()
    if (tableRef.value && roleList.value.length > 0) {
      //先清空
      tableRef.value!.clearSelection()
      //再勾选
      roleList.value.forEach((row) => {
        let isSelected = res.data.roleIds.some((x) => String(x) === String(row.roleId))
        if (isSelected) {
          tableRef.value!.toggleRowSelection(row, true)
        }
      })
    }
    loading.value = false
  })
}
//当表格中某行被点击时
function handleRowClick(row, column, cell, e) {
  tableRef.value!.toggleRowSelection(row)
}
//提交
function handleSubmit() {
  authRoles(userForm.value).then((res) => {
    //返回
    callback()
    //提示授权成功
    ElMessage({
      message: '授权成功！',
      type: 'success',
    })
  })
}
//当选择变化时需要重新赋值roleIds
function handleSelectionChange(newSelection) {
  console.dir(newSelection)
  let roleIds = []
  newSelection.forEach((s) => {
    roleIds.push(s.roleId)
  })
  userForm.value.roleIds = roleIds
}
//返回
function callback() {
  let obj = { path: '/system/user' }
  proxy.$tab.closeCurrentTag(obj)
}
getUserInfo()
</script>
<style scoped>
.auth-container {
  margin: 25px;
}
.view-title {
  margin-bottom: 18px;
  padding-bottom: 10px;
}
.el-row {
  justify-content: space-around;
  font-weight: bolder;
}
.btn-conatiner {
  margin-top: 10px;
  justify-content: center;
}
</style>
