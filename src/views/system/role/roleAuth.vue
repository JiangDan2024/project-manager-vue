<template>
  <div class="role-auth-container">
    <!-- 搜索区 -->
    <div class="search-container" v-if="searchVisible">
      <el-form :model="searchForm" :inline="true" ref="searchRef">
        <el-form-item label="用户名称" prop="keyword">
          <el-input v-model="searchForm.keyword" placeholder="请输入用户名称"></el-input>
        </el-form-item>
        <el-form-item label="手机号码" prop="phoneNumber">
          <el-input v-model="searchForm.phoneNumber" placeholder="请输入手机号码"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="getList"
            ><el-icon><Search /></el-icon>搜索</el-button
          >
          <el-button @click="reset"
            ><el-icon><Refresh /></el-icon>重置</el-button
          >
        </el-form-item>
      </el-form>
    </div>
    <!-- 数据区 -->
    <div class="users-container">
      <!-- 按钮区 -->
      <div class="btn-container">
        <el-button plain type="primary" @click="openSelectUser"
          ><el-icon><Plus /></el-icon>添加用户</el-button
        >
        <el-button plain type="danger" @click="handleBatchCancelAuth"
          ><el-icon><CircleClose /></el-icon>批量取消授权</el-button
        >
        <right-toolbar
          v-model:searchVisible="searchVisible"
          :storageKey="no"
          @queryTable="getList"
        ></right-toolbar>
      </div>
      <!-- 表格 -->
      <div class="table-container">
        <el-table
          :data="userList"
          @selection-change="handleSelectionChange"
          show-overflow-tooltip
          v-loading="loading"
        >
          <el-table-column type="selection"></el-table-column>
          <el-table-column label="用户名称" prop="loginName"></el-table-column>
          <el-table-column label="用户昵称" prop="userName"></el-table-column>
          <el-table-column label="邮箱" prop="email"></el-table-column>
          <el-table-column label="手机" prop="phoneNumber"></el-table-column>
          <el-table-column label="状态" prop="status">
            <template #default="scope">
              <el-tag type="primary" v-if="scope.row.status === '0'">正常</el-tag>
              <el-tag type="danger" v-else>停用</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="创建时间" prop="createTime"></el-table-column>
          <el-table-column label="操作">
            <template #default="scope">
              <el-button type="primary" link @click="handleCancelAuth(scope.row)"
                ><el-icon><CircleClose /></el-icon>取消授权</el-button
              >
            </template>
          </el-table-column>
        </el-table>
        <!-- 分页 -->
        <div class="page-container">
          <el-pagination
            v-model:current-page="searchForm.pageNum"
            v-model:page-size="searchForm.pageSize"
            :page-sizes="[100, 200, 300, 400]"
            layout="total, sizes, prev, pager, next, jumper"
            background
            :total="0"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </div>
    <select-user ref="selectRef" @updateAuthList="getList"></select-user>
  </div>
</template>
<script setup>
import { Search, Refresh, Plus, CircleClose } from '@element-plus/icons-vue'
import { allocatedList, cancelAuth, cancelAllAuth } from '@/api/system/role'
import selectUser from './selectUser.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import RightToolber from '@/component/RightToolbar/index.vue'

const searchForm = ref({})
const userList = ref([])
const route = useRoute()
const roleId = route.params.roleId
const total = ref(0)
const visible = ref(false)
const selectRef = ref(null)
const selected = ref([])
const { proxy } = getCurrentInstance()
const searchVisible = ref(true)
const loading = ref(false)

//获取授权的用户
function getList() {
  loading.value = true
  searchForm.value.roleId = roleId
  allocatedList(searchForm.value).then((res) => {
    loading.value = false
    userList.value = res.data?.records
    total.value = res.data?.total
  })
}
//打开用户弹框
function openSelectUser() {
  selectRef.value.open()
}
//取消授权
function handleCancelAuth(row) {
  ElMessageBox.confirm(`确认要取消该用户${row.userName}角色吗`, '系统提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    const form = {
      roleId: roleId,
      userId: row.userId,
    }
    cancelAuth(form).then((res) => {
      ElMessage({
        message: '取消成功！',
        type: 'success',
      })
      getList()
    })
  })
}
//批量取消授权
function handleBatchCancelAuth() {
  let userNames = []
  let userIds = []
  selected.value.forEach((x) => {
    userIds.push(x.userId)
    userNames.push(x.userName)
  })
  ElMessageBox.confirm(`请确认是否取消用户【${userNames}】的角色授权？`, '系统提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    const form = {
      roleId: roleId,
      userIds: [...userIds],
    }
    cancelAllAuth(form).then((res) => {
      ElMessage({
        message: '取消成功！',
        type: 'success',
      })
      getList()
    })
  })
}
//选择变化时
function handleSelectionChange(newSelection) {
  selected.value = newSelection
}
//重置表单
function reset() {
  proxy.resetForm('searchRef')
  getList()
}
getList()
</script>
<style scoped>
.role-auth-container {
  margin: 20px;
}
</style>
