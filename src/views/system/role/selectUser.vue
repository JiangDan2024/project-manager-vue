<template>
  <el-dialog v-model="visible" title="选择用户" width="800">
    <div class="select-user">
      <!-- 搜索区 -->
      <div class="search-container">
        <el-form :inline="true" :model="searchForm" ref="searchRef">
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
      <!-- 表格区 -->
      <div class="table-conatienr">
        <el-table :data="userList" @selection-change="handleSelectionChange" show-overflow-tooltip>
          <el-table-column type="selection" width="30" />
          <el-table-column label="用户名称" prop="loginName"></el-table-column>
          <el-table-column label="用户昵称" prop="userName"></el-table-column>
          <el-table-column label="邮箱" prop="email"></el-table-column>
          <el-table-column label="手机" prop="phoneNumber" width="130"></el-table-column>
          <el-table-column label="状态" prop="status">
            <template #default="scope">
              <el-tag type="primary" v-if="scope.row.status === '0'">正常</el-tag>
              <el-tag type="danger" v-else>停用</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="创建时间" prop="createTime" width="200"></el-table-column>
        </el-table>
        <!-- 分页 -->
        <div class="page-container">
          <el-pagination
            v-model:current-page="searchForm.pageNum"
            v-model:page-size="searchForm.pageSize"
            :page-sizes="[100, 200, 300, 400]"
            layout="total, sizes, prev, pager, next, jumper"
            background
            :total="total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
      <!-- 按钮 -->
    </div>
    <template #footer>
      <el-button type="primary" @click="handleSubmit">确定</el-button>
      <el-button @click="cancel">取消</el-button>
    </template>
  </el-dialog>
</template>
<script setup>
import { Search, Refresh } from '@element-plus/icons-vue'
import { unallocatedList, authUsers } from '@/api/system/role'
import { ElMessage } from 'element-plus'
const visible = ref(false)
const searchForm = ref({})
const userList = ref([])
const route = useRoute()
const roleId = route.params.roleId
const total = ref(0)
const selected = ref([])
const { proxy } = getCurrentInstance()
const emit = defineEmits()

function open() {
  visible.value = true
  getList()
}

function getList() {
  searchForm.value.roleId = roleId
  unallocatedList(searchForm.value).then((res) => {
    userList.value = res.data.records
    total.value = Number(res.data.total)
  })
}
//选择框变化时
function handleSelectionChange(newSelection) {
  selected.value = newSelection
}
//提交
function handleSubmit() {
  let userIds = []
  selected.value.forEach((x) => userIds.push(x.userId))
  const form = {
    roleId: roleId,
    userIds: [...userIds],
  }
  authUsers(form).then((res) => {
    ElMessage({
      message: '授权成功！',
      type: 'success',
    })
    cancel()
    //触发父元素的查询
    emit('updateAuthList')
  })
}
//重置搜索表单
function reset() {
  proxy.resetForm('searchRef')
  getList()
}
//取消
function cancel() {
  visible.value = false
  proxy.resetForm('searchRef')
}
function handleSizeChange(val) {
  searchForm.value.pageSize = val
  getList()
}
function handleCurrentChange(val) {
  searchForm.value.pageNum = val
  getList()
}
defineExpose({
  open,
})
</script>
<style scoped></style>
