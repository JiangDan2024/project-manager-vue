<template>
  <el-drawer v-model="visible" title="用户信息详情" :before-close="handleClose" size="800px">
    <!-- 用户基本信息 -->
    <div v-loading="loading" class="drawer-content">
      <h4 class="view-title">基本信息</h4>
      <el-row :gutter="20">
        <el-col :span="12">
          <label>用户名称：</label>
          <span>{{ info.userName }}</span>
        </el-col>
        <el-col :span="12">
          <label>归属部门：</label>
          <span>{{ info.dept && info.dept.deptName }}</span>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <label>手机号码：</label>
          <span>{{ info.phoneNumber }}</span>
        </el-col>
        <el-col :span="12">
          <label>邮箱：</label>
          <span>{{ info.email }}</span>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <label>登录账号：</label>
          <span>{{ info.loginName }}</span>
        </el-col>
        <el-col :span="12">
          <label>用户状态：</label>
          <span>
            <el-tag :type="info.status === '0' ? 'success' : 'info'">{{
              info.status === '0' ? '正常' : '停用'
            }}</el-tag>
          </span>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <label>性别：</label>
          <span>{{ info.sex === '0' ? '男' : '女' }}</span>
        </el-col>
        <el-col :span="12">
          <label>角色：</label>
          <span>{{ roleNames || '无角色' }}</span>
        </el-col>
      </el-row>
      <h4 class="view-title">其他信息</h4>
      <el-row :gutter="20">
        <el-col :span="12">
          <label>创建者：</label>
          <span>{{ info.createBy }}</span>
        </el-col>
        <el-col :span="12">
          <label>创建时间：</label>
          <span>{{ info.createTime }}</span>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <label>更新者：</label>
          <span>{{ info.updateBy }}</span>
        </el-col>
        <el-col :span="12">
          <label>更新时间：</label>
          <span>{{ info.updateTime }}</span>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <label>备注：</label>
          <span>{{ info.remark }}</span>
        </el-col>
      </el-row>
    </div>
    <!-- 其他信息 -->
  </el-drawer>
</template>
<script setup>
import { getInfo } from '@/api/system/user'

const visible = ref(false)
const info = reactive({})
const roleOptions = ref([])
const loading = ref(false)
const roleNames = computed(() => {
  if (!roleOptions.value.length || !info.roleIds) return ''
  return (
    roleOptions.value
      .filter((r) => info.roleIds?.includes(r.roleId))
      .map((r) => r.roleName)
      .join('、') || ''
  )
})
const open = async (id) => {
  //打开抽屉
  visible.value = true
  loading.value = true
  //请求info数据
  try {
    const res = await getInfo(id)
    Object.assign(info, res.data || {})
    roleOptions.value = res.data.roleList || []
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}

function handleClose() {
  visible.value = false
}

defineExpose({
  open,
})
</script>
<style scoped>
.view-title {
  color: #6379bb;
  border-bottom: 1px solid #ddd;
  font-weight: 400;
}
.el-row {
  margin: 30px;
}
</style>
