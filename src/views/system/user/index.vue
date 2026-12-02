<template>
  <div>
    <!-- 组织架构 -->
    <div class="dept-container">
      <group-tree @closeSide="closeSide" @clickDept="clickDept"></group-tree>
    </div>
    <div class="user-container" :class="{ deptClosed: !deptTreeOpen }">
      <!-- 搜索 -->
      <div class="search-container" v-if="searchVisible">
        <el-form
          :inline="true"
          :model="searchForm"
          class="search-form"
          label-width="68px"
          ref="queryRef"
        >
          <el-form-item label="用户名称" prop="keyword">
            <el-input
              v-model="searchForm.keyword"
              placeholder="请输入用户名称"
              clearable
              style="width: 240px"
            />
          </el-form-item>
          <el-form-item label="手机号码" prop="phoneNumber">
            <el-input
              v-model="searchForm.phoneNumber"
              placeholder="请输入手机号码"
              clearable
              style="width: 240px"
            />
          </el-form-item>
          <el-form-item label="状态" prop="status">
            <el-select
              v-model="searchForm.status"
              placeholder="请选择用户状态"
              clearable
              style="width: 240px"
            >
              <el-option
                v-for="item in statusOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="创建时间">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="-"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD HH:mm:ss"
              :size="size"
              style="width: 240px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="getList"
              ><el-icon><Search /></el-icon>搜索</el-button
            >
            <el-button @click="resetSearchhForm"
              ><el-icon><Refresh /></el-icon>重置</el-button
            >
          </el-form-item>
        </el-form>
      </div>
      <!-- 用户列表 -->
      <div class="list-table">
        <!-- 功能按键 -->
        <div class="btn-container" style="display: flex">
          <el-row :gutter="10">
            <el-col :span="1.5">
              <el-button type="primary" plain @click="handleAdd"
                ><el-icon><Plus /></el-icon>新增</el-button
              >
            </el-col>
            <el-col :span="1.5">
              <el-button
                type="success"
                plain
                :disabled="selectionList.length !== 1"
                @click="handleEdit"
                ><el-icon><Edit /></el-icon>修改</el-button
              >
            </el-col>
            <el-col :span="1.5">
              <el-button
                type="danger"
                plain
                :disabled="selectionList.length === 0"
                @click="handleDelete"
                ><el-icon><Delete /></el-icon>删除</el-button
              >
            </el-col>
            <el-col :span="1.5">
              <el-button type="info" plain @click="openImport"
                ><el-icon><Upload /></el-icon>导入</el-button
              >
            </el-col>
            <el-col :span="1.5">
              <el-button type="warning" plain @click="handleExport"
                ><el-icon><Download /></el-icon>导出</el-button
              >
            </el-col>
          </el-row>
          <!-- 右侧工具栏 -->
          <right-toolbar
            class="right-toolbar"
            v-model:columns="columns"
            v-model:searchVisible="searchVisible"
            storageKey="project-man-user-table-config"
            ref="right-toolbar"
            @queryTable="getList"
          />
        </div>
        <!-- 表格 -->
        <div class="table-container">
          <el-table
            :data="userList"
            border
            style="width: 100%"
            @selection-change="handleSelectionChange"
            @header-dragend="handleHeaderDragend"
            v-loading="loading"
          >
            <el-table-column type="selection" width="40" />
            <el-table-column
              v-for="(item, index) in visibleColumns"
              :prop="item.columnValue"
              :key="item.columnValue"
              :width="item.width"
              show-overflow-tooltip
            >
              <template #header>
                <span class="column-header" v-if="item.visible">{{ item.columnName }}</span>
              </template>
              <template #default="scope">
                <a
                  v-if="item.columnValue === 'loginName'"
                  style="cursor: pointer; color: #337ab7"
                  @click.prevent="getUserInfo(scope.row.userId)"
                  >{{ scope.row.loginName }}</a
                >
                <el-switch
                  v-else-if="item.columnValue === 'status'"
                  v-model="scope.row.status"
                  active-value="0"
                  inactive-value="1"
                  @change="handleStatusChange(scope.row)"
                />
                <span v-else-if="item.columnValue === 'deptName'">{{
                  scope.row.dept?.deptName
                }}</span>
                <span v-else>{{ scope.row[item.columnValue] }}</span>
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
                  <el-button type="primary" link @click="handleDelete(scope.row)">
                    <el-icon><Delete /></el-icon>
                  </el-button>
                </el-tooltip>
                <el-tooltip class="box-item" effect="dark" content="重置密码" placement="top">
                  <el-button type="primary" link disabled>
                    <el-icon><Key /></el-icon>
                  </el-button>
                </el-tooltip>
                <el-tooltip class="box-item" effect="dark" content="分配角色" placement="top">
                  <el-button type="primary" link @click="handleAuthRole(scope.row)">
                    <el-icon><CircleCheck /></el-icon>
                  </el-button>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>
          <div class="page-container">
            <el-pagination
              :current-page="searchForm.pageNum"
              :page-size="searchForm.pageSize"
              :page-sizes="[100, 200, 300, 400]"
              :size="searchForm.pageSize"
              layout="total, sizes, prev, pager, next, jumper"
              :total="total"
              background
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </div>
      </div>

      <!-- 用户信息 -->
      <user-view-drawer ref="userViewRef" />
    </div>

    <!-- 新增/编辑用户弹窗 -->
    <el-dialog v-model="open" :title="title" width="600">
      <el-form
        :model="form"
        label-width="auto"
        style="max-width: 600px"
        :rules="rules"
        ref="userRef"
        class="add-dialog"
      >
        <el-row>
          <el-col :span="12">
            <el-form-item label="用户昵称" prop="userName">
              <el-input v-model="form.userName" placeholder="请输入用户昵称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="归属部门" prop="deptId">
              <el-select v-model="form.deptId" placeholder="请选择归属部门">
                <el-tree-select
                  v-model="form.deptId"
                  :data="enabledDeptOptions"
                  :render-after-expand="false"
                  style="width: 240px"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="手机号码" prop="phoneNumber">
              <el-input v-model="form.phoneNumber" placeholder="请输入手机号"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="form.email" placeholder="请输入邮箱"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="用户名" prop="loginName">
              <el-input v-model="form.loginName" placeholder="请输入用户名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item v-if="form.id === undefined" label="用户密码" prop="password">
              <el-input
                v-model="form.password"
                style="width: 240px"
                type="password"
                placeholder="请输入密码"
                show-password
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="用户性别" prop="sex">
              <el-select v-model="form.sex" placeholder="请选择性别">
                <el-option
                  v-for="item in sexOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-radio-group v-model="form.status">
                <el-radio value="0">正常</el-radio>
                <el-radio value="1">停用</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="角色" prop="roleIds">
              <el-select v-model="form.roleIds" multiple>
                <el-option
                  v-for="item in roleOptions"
                  :key="item.roleId"
                  :label="item.roleName"
                  :value="item.roleId"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="备注" prop="remark">
              <el-input v-model="form.remark" placeholder="请输入内容"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 导入表格弹框 -->
    <el-dialog v-model="importVisible" title="用户导入" width="500">
      <el-upload
        class="upload-demo"
        :class="{ 'hidden-upload': !uploadIconVisible }"
        :drag="uploadIconVisible"
        action
        :file-list="fileList"
        show-file-list
        :http-request="uploadFile"
        :on-remove="handleRemove"
      >
        <el-icon v-if="uploadIconVisible" class="el-icon--upload"><upload-filled /></el-icon>
        <div v-if="uploadIconVisible" class="el-upload__text">
          把文件拖到此处，或 <em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip" v-if="uploadIconVisible">
            仅允许导入xls、xlsx格式的文件。 <a @click.prevent="downloadTemplate">下载模版</a>
          </div>
        </template>
      </el-upload>
      <div class="upload-btn">
        <el-button type="primary" @click="handleUpload">确定</el-button>
        <el-button @click="cancelUpload">取消</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import {
  Plus,
  Edit,
  Delete,
  Upload,
  Download,
  Search,
  Refresh,
  Key,
  CircleCheck,
  UploadFilled,
} from '@element-plus/icons-vue'
import {
  queryByPage,
  changeStatus,
  getInfo,
  update,
  add,
  deleteUsers,
  importExcel,
  exportExcel,
} from '@/api/system/user'
import { ElMessage, ElMessageBox } from 'element-plus'
import UserViewDrawer from './view.vue'
import GroupTree from './groupTree.vue'
const statusOptions = ref([
  { value: '0', label: '正常' },
  { value: '1', label: '停用' },
])

const searchForm = ref({})
const dateRange = ref([])
const { proxy } = getCurrentInstance()
const userList = ref([])
const open = ref(false)
const title = ref('')
const form = ref({})
const enabledDeptOptions = ref([])
const sexOptions = ref([
  { value: '0', label: '男' },
  { value: '1', label: '女' },
  { value: '2', label: '未知' },
])
const roleOptions = ref([])

const rules = {
  loginName: [
    { required: true, message: '用户名不能为空', trigger: 'blur' },
    { min: 2, max: 20, message: '用户名长度必须介于2和20之间', trigger: 'blur' },
  ],
  userName: [{ required: true, message: '用户昵称不能为空', trigger: 'blur' }],
  email: [{ type: 'email', message: '请输入正确的邮箱地址', trigger: ['blur', 'change'] }],
  phoneNumber: [
    { pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/, message: '请输入正确的手机号码', trigger: 'blur' },
  ],
}

const selectionList = ref([])

const total = ref(1)
const importVisible = ref(false)
const fileList = ref([])
const uploadIconVisible = ref(true)

const searchVisible = ref(true)
const columns = ref([
  { columnValue: 'userId', columnName: '用户编号', visible: true, width: 200, sort: 0 },
  { columnValue: 'loginName', columnName: '用户名称', visible: true, width: 200, sort: 1 },
  { columnValue: 'userName', columnName: '用户昵称', visible: true, width: 200, sort: 2 },
  { columnValue: 'deptName', columnName: '部门', visible: true, width: 200, sort: 3 },
  { columnValue: 'phoneNumber', columnName: '电话号码', visible: true, width: 200, sort: 4 },
  { columnValue: 'status', columnName: '状态', visible: true, width: 200, sort: 5 },
  { columnValue: 'createTime', columnName: '创建时间', visible: true, width: 200, sort: 6 },
])

//计算出需要展示的列
const visibleColumns = computed(() => {
  let sortColumns = columns.value.sort((a, b) => a.sort - b.sort)
  return sortColumns.filter((col) => {
    return col.visible
  })
})
//表格的加载状态
const loading = ref(false)
//部门树展开状态
const deptTreeOpen = ref(true)
const route = useRoute()
const router = useRouter()

//重置查询表单
function resetSearchhForm() {
  dateRange.value = []
  proxy.resetForm('queryRef')
  getList()
}
//分页查询
function getList() {
  loading.value = true
  //参数要与时间范围合并处理
  queryByPage(proxy.addDateRange(searchForm.value, dateRange.value)).then((res) => {
    loading.value = false
    userList.value = res.data.records
    total.value = Number(res.data.total)
  })
}
//改变用户状态
function handleStatusChange(row) {
  //弹出消息确认框
  const msg = row.status === '0' ? '启用' : '停用'
  ElMessageBox.confirm(`确认要${msg}用户${row.loginName}吗?`, '系统提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      //确认后发送改变状态的请求
      changeStatus(row).then((res) => {
        ElMessage({
          type: 'success',
          message: `${msg}成功！`,
        })
        //成功后获取最新的list
        getList()
      })
    })
    .catch(() => {})
}

//获取用户详细信息
function getUserInfo(id) {
  proxy.$refs['userViewRef'].open(id)
}

//新增用户
function handleAdd() {
  open.value = true
  title.value = '添加用户'
  form.value = {
    password: '123456',
    status: '0',
  }
}

//提交表单
function submitForm() {
  proxy.$refs['userRef'].validate((valid) => {
    if (valid) {
      if (form.value.userId != undefined) {
        //编辑
        update(form.value).then((res) => {
          ElMessage({
            type: 'success',
            message: '编辑成功！',
          })
          cancel()
          getList()
        })
      } else {
        //新增
        add(form.value).then((res) => {
          ElMessage({
            type: 'success',
            message: '新增成功！',
          })
          cancel()
          getList()
        })
      }
    }
  })
}

//关闭表单
function cancel() {
  open.value = false
  //重置表单
  reset()
}

//重置表单
function reset() {
  form.value = {
    userId: undefined,
    deptId: undefined,
    userName: undefined,
    loginName: undefined,
    password: undefined,
    email: undefined,
    sex: undefined,
    status: '0',
    remark: undefined,
    roleIds: [],
  }
  proxy.resetForm('userRef')
}

//选中一条记录时更新
function handleSelectionChange(val) {
  selectionList.value = val
}

//触发更新，打开弹框，给form赋值选中的记录
function handleEdit(row) {
  if (row.userId) {
    form.value = row
  } else {
    form.value = selectionList.value[0]
  }
  open.value = true
  title.value = '编辑用户'
}

//删除用户
function handleDelete(row) {
  let userNames = ''
  let ids = []
  if (row.userId) {
    userNames = row.userName
    ids.push(row.userId)
  } else {
    userNames = selectionList.value.map((item) => item.loginName).join(',')
    ids = selectionList.value.map((item) => item.userId)
  }
  ElMessageBox.confirm(`确认要删除用户【${userNames}】吗?`, '系统提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      //确认后发送改变状态的请求
      deleteUsers(ids).then((res) => {
        ElMessage({
          type: 'success',
          message: '删除成功！',
        })
        //成功后获取最新的list
        getList()
      })
    })
    .catch(() => {})
}

//导出表格
async function handleExport() {
  //发送请求，后端没有返回值，但将文件信息写入到返回体response里了，前端接收response，并解析文件名称，和下载路径
  const response = await importExcel(proxy.addDateRange(searchForm.value, dateRange.value))
  //解析文件名和路径
  const contentDisposition = response.headers['content-disposition']
  let fileName = proxy.getFileNameFromContentDisposition(contentDisposition)

  //创建下载链接,blob类型
  const blob = response.data
  //创建链接
  const downloadUrl = window.URL.createObjectURL(blob)
  //创建超链接
  const link = document.createElement('a')
  //为超链接赋值链接
  link.href = downloadUrl
  //为超链接的download指定文件名
  link.download = fileName
  //超链接加入到当前的document中
  document.body.appendChild(link)
  //点击超链接
  link.click()
  //移除地址

  window.URL.revokeObjectURL(downloadUrl)
  //移除link
  document.body.removeChild(link)
}

//打开弹框
function openImport() {
  importVisible.value = true
}

//上传文件调用
function uploadFile(item) {
  uploadIconVisible.value = false
  if (item.file && item.file.size > 0) {
    fileList.value.push(item.file)
  }
}

//移除文件
function handleRemove(item) {
  ElMessageBox.confirm(`确认要移除文件${item.name}吗?`, '系统提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      const i = fileList.value.findIndex((f) => f.uid === item.uid)
      if (i != -1) {
        fileList.value.splice(i, 1)
      }
      ElMessage({
        type: 'success',
        message: '删除成功！',
      })
      uploadIconVisible.value = true
    })
    .catch(() => {})
}

//确认调用上传接口
function handleUpload() {
  exportExcel(fileList.value).then((res) => {
    console.dir(res)
    ElMessage({
      type: 'success',
      message: '导入成功！',
    })
    importVisible.value = false
  })
}

//取消上传
function cancelUpload() {
  fileList.value = []
  importVisible.value = false
  uploadIconVisible.value = true
}
//修改列宽
function handleHeaderDragend(newWidth, oldWidth, col, e) {
  const colValue = col.property
  columns.value.forEach((c) => {
    if (c.columnValue === colValue) {
      c.width = newWidth.toFixed(1)
    }
  })
  proxy.$refs['right-toolbar'].saveStorage()
}
//修改每页的数量
function handleSizeChange(val) {
  searchForm.value.pageSize = val
  getList()
}
//修改页码
function handleCurrentChange(val) {
  searchForm.value.pageNum = val
  getList()
}
//收起或展开部门树
function closeSide(val) {
  deptTreeOpen.value = val
}
//点击部门
function clickDept(id) {
  if (id !== undefined) {
    searchForm.value.deptId = id
    getList()
  }
}
//打开用户授权角色连接
function handleAuthRole(row) {
  const userId = row.userId
  router.push('/system/user-auth/role/' + userId)
}
onMounted(() => {
  //加载用户列表
  getList()
})
</script>
<style scoped>
.upload-demo.hidden-upload :deep(.el-upload) {
  display: none !important;
}
.upload-demo.hidden-upload :deep(.el-upload-list) {
  margin: 10px;
}
.user-container {
  margin-left: 250px;
  transition: margin-left 0.28s;
}
.user-container.deptClosed {
  margin-left: 25px;
  transition: margin-left 0.28s;
}
.search-container {
  padding-top: 20px;
}
</style>
