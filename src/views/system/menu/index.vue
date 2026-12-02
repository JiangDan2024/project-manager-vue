<template>
  <div class="total-container">
    <!-- 搜索区 -->
    <div class="search-container" v-if="showSearchForm">
      <el-form :inline="true" :model="searchForm" ref="queryRef">
        <el-form-item label="菜单名称" prop="menuName">
          <el-input
            v-model="searchForm.menuName"
            placeholder="请输入菜单名称"
            style="width: 240px"
          ></el-input>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="searchForm.status" placeholder="请选择菜单状态" style="width: 240px">
            <el-option
              v-for="option in statusOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            ></el-option>
          </el-select>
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
    <!-- 数据展示区 -->
    <div>
      <!-- 按钮区 -->
      <div class="btn-container">
        <el-row :gutter="10">
          <el-col :span="1.5">
            <el-button type="primary" plain @click="handleAdd"
              ><el-icon><Plus /></el-icon>新增</el-button
            >
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain @click="saveSort"
              ><el-icon><Check /></el-icon>保存排序</el-button
            >
          </el-col>
          <el-col :span="1.5">
            <el-button type="info" plain @click="expendAllOrNot"
              ><el-icon><Sort /></el-icon>展开/折叠</el-button
            >
          </el-col>
        </el-row>
        <!-- 右侧工具栏 -->
        <right-toolbar
          v-model:searchVisible="showSearchForm"
          storageKey="no"
          @queryTable="getList"
        ></right-toolbar>
      </div>
      <!-- 表格区 -->
      <div>
        <el-table
          :data="menuList"
          border
          row-key="menuId"
          :row-class-name="taskRowClass"
          :expand-row-keys="expandKeys"
          @expand-change="expandChange"
          v-loading="loading"
        >
          <el-table-column label="菜单名称" prop="menuName">
            <template #default="scope">
              <svg-icon :iconClass="scope.row.icon" width="15px" class="menu-icon"></svg-icon
              >{{ scope.row.menuName }}
            </template>
          </el-table-column>
          <el-table-column label="类型" prop="menuType" width="100px">
            <template #default="scope">
              <el-tag :type="selectTypeStyle(scope.row)">{{ selectTypeTag(scope.row) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="权限标识" prop="perms"></el-table-column>
          <el-table-column label="组件路径" prop="component"></el-table-column>
          <el-table-column label="状态" prop="status" width="100px">
            <template #default="scope">
              <el-tag :type="scope.row.status === '0' ? 'primary' : 'danger'">{{
                scope.row.status === '0' ? '正常' : '停用'
              }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作">
            <template #default="scope">
              <el-button type="primary" link @click="handleEdit(scope.row)"
                ><el-icon><Edit /></el-icon>修改</el-button
              >
              <el-button type="primary" link @click="addSubMenu(scope.row)"
                ><el-icon><Plus /></el-icon>新增</el-button
              >
              <el-button type="primary" link @click="deleteMenu(scope.row)"
                ><el-icon><Delete /></el-icon>删除</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    <!-- 添加、编辑弹窗 -->
    <el-dialog v-model="open" :title="title">
      <el-form :model="form" label-width="80px" :rules="rules" ref="menuRef">
        <el-row>
          <el-col :span="24">
            <el-form-item label="上级菜单" prop="parentId">
              <el-tree-select
                v-model="form.parentId"
                :data="menuOptions"
                :render-after-expand="false"
                :props="treeOptionProps"
                check-strictly="true"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="菜单类型" prop="menuType">
              <el-radio-group v-model="form.menuType">
                <el-radio
                  v-for="option in menuTypeOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}</el-radio
                >
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-show="form.menuType !== 'F'">
            <el-form-item label="菜单图标">
              <el-popover placement="bottom-start" :width="540" trigger="click">
                <template #reference>
                  <el-input
                    v-model="form.icon"
                    placeholder="点击选择图标"
                    @blur="showSelectIcon"
                    readonly
                  >
                    <template #prefix>
                      <svg-icon
                        v-if="form.icon"
                        :icon-class="form.icon"
                        class="el-input__icon"
                        style="height: 32px; width: 16px"
                      />
                      <el-icon v-else style="height: 32px; width: 16px"><search /></el-icon>
                    </template>
                  </el-input>
                </template>
                <icon-select ref="iconSelectRef" @selected="selected" :active-icon="form.icon" />
              </el-popover>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="显示顺序" prop="orderNum">
              <el-input-number v-model="form.orderNum" :min="0" controls-position="right" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="菜单名称" prop="menuName">
              <el-input v-model="form.menuName" placeholder="请输入菜单名称"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="form.menuType === 'C'">
            <el-form-item label="路由名称" prop="routeName">
              <el-input v-model="form.routeName" placeholder="请输入路由名称"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="form.menuType !== 'F'">
            <el-form-item label="是否外链" prop="isFrame">
              <el-radio-group v-model="form.isFrame">
                <el-radio value="0">是</el-radio>
                <el-radio value="1">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="form.menuType !== 'F'">
            <el-form-item label="路由地址" prop="path">
              <el-input v-model="form.path" placeholder="请输入路由地址"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="form.menuType === 'C'">
            <el-form-item label="组件路径" prop="component">
              <el-input v-model="form.component" placeholder="请输入组件路径"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="form.menuType !== 'M'">
            <el-form-item label="权限字符" prop="perms">
              <el-input v-model="form.perms" placeholder="请输入权限字符"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="form.menuType === 'C'">
            <el-form-item label="路由参数" prop="query">
              <el-input v-model="form.query" placeholder="请输入路由参数"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="form.menuType !== 'F'">
            <el-form-item label="显示状态" prop="visible">
              <el-radio-group v-model="form.visible">
                <el-radio value="0">显示</el-radio>
                <el-radio value="1">隐藏</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="菜单状态" prop="status">
              <el-radio-group v-model="form.status">
                <el-radio value="0">正常</el-radio>
                <el-radio value="1">停用</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="handleSubmit">确定</el-button>
          <el-button @click="cancel">取消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<script setup>
import { Search, Refresh, Plus, Check, Sort, Edit, Delete } from '@element-plus/icons-vue'
import { getMenuList, addMenu, editMenu, deleteMenuById, updateSort } from '@/api/system/menu'
import Sortable from 'sortablejs'
import IconSelect from '@/component/IconSelect/index.vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const searchForm = ref({})
const statusOptions = ref([
  { label: '正常', value: '0' },
  { label: '停用', value: '1' },
])
const menuList = ref([])
const lastId = ref('')
const expandKeys = ref([])
//增改的弹框开关
const open = ref(false)
const form = ref({
  parentId: '0',
  menuType: 'M',
  isFrame: '1',
  visible: '0',
  status: '0',
})
const title = ref('')
const menuOptions = ref([])
const treeOptionProps = ref({
  label: 'menuName',
  children: 'children',
  value: 'menuId',
})
const menuTypeOptions = ref([
  { label: '目录', value: 'M' },
  { label: '菜单', value: 'C' },
  { label: '按钮', value: 'F' },
])
const iconSelectRef = ref(null)
const rules = ref({
  menuName: [{ required: true, message: '菜单名称不能为空', trigger: 'blur' }],
  orderNum: [{ required: true, message: '显示顺序不能为空', trigger: 'blur' }],
  path: [{ required: true, message: '路由地址不能为空', trigger: 'blur' }],
})
const { proxy } = getCurrentInstance()
const showSearchForm = ref(true)
const loading = ref(false)
function getList() {
  loading.value = true
  getMenuList(searchForm.value).then((res) => {
    loading.value = false
    menuList.value = res.data
    addAllKeys(menuList.value)
  })
}
//设置目录类型的文字
function selectTypeTag(row) {
  switch (row.menuType) {
    case 'M':
      return '目录'
      break
    case 'C':
      return '菜单'
      break
    case 'F':
      return '按钮'
      break
    default:
      return '未知'
      break
  }
}
//设置目录类型的样式
function selectTypeStyle(row) {
  switch (row.menuType) {
    case 'M':
      return 'primary'
      break
    case 'C':
      return 'success'
      break
    case 'F':
      return 'warning'
      break
    default:
      return 'info'
      break
  }
}
//行拖拽的初始化，给容器加上指定规则
function rowDragInit() {
  //获取行容器
  const rowConatiner = document.querySelector('.el-table__body-wrapper tbody')
  //加上指定拖拽规则
  Sortable.create(rowConatiner, {
    animation: 500,
    group: 'nested',
    fallbackOnBody: true, // 拖拽克隆体挂载到 body 防止被遮挡
    draggable: '.el-table__row',
    onMove: ({ dragged, related }) => {
      const n_id = [...related.classList].find((x) => x.includes('index_'))?.replace('index_', '')
      const drag_pid = [...dragged.classList]
        .find((x) => x.includes('parent_'))
        ?.replace('parent_', '')
      const related_pid = [...related.classList]
        .find((x) => x.includes('parent_'))
        ?.replace('parent_', '')
      if (n_id) lastId.value = n_id
      return drag_pid === related_pid
    },
    onEnd(event) {
      let o_id = [...event.item.classList].find((x) => x.includes('index_')).replace('index_', '')
      //定位到该id所在的数组
      let currentArray = getCurrentArray(o_id, menuList.value)
      //交换
      let newIndex = currentArray.findIndex((x) => x.menuId === lastId.value)
      let oldIndex = currentArray.findIndex((x) => x.menuId === o_id)

      const current = currentArray.splice(oldIndex, 1)[0]
      currentArray.splice(newIndex, 0, current)
      //更新排序
      for (let i = 0; i < currentArray.length; i++) {
        currentArray[i].orderNum = i
      }
      const tempData = JSON.parse(JSON.stringify(menuList.value))
      menuList.value = []
      nextTick(() => {
        menuList.value = tempData
        rowDragInit()
      })
    },
  })
}
//为table的row设置class
function taskRowClass({ row, rowIndex }) {
  return `index_${row.menuId} parent_${row.parentId || 'root'}`
}

//根据id找到所在层级，返回所在的数组
function getCurrentArray(id, list) {
  if (!list || list.length === 0) return null // 防御性判空

  //先在第一层查找，找不到再去children
  const currentMenu = list.find((l) => l.menuId === id)

  if (currentMenu) {
    //找到了
    return list
  }

  for (let l of list) {
    if (l.children && l.children.length > 0) {
      const res = getCurrentArray(id, l.children)
      if (res) {
        return l.children
      }
    }
  }
}
//记录展开的目录
function expandChange(row, flag) {
  if (flag) {
    expandKeys.value.push(row.menuId)
  } else {
    const i = expandKeys.value.findIndex((x) => x === row.menuId)
    expandKeys.value.splice(i, 1)
  }
}
//展开所有或全部折叠
function expendAllOrNot() {
  if (expandKeys.value.length === 0) {
    //展开
    addAllKeys(menuList.value)
  } else {
    //折叠
    expandKeys.value = []
  }
}
//展开所有菜单
function addAllKeys(list) {
  list.forEach((x) => {
    addExpandKey(x.menuId)
    if (x.children && x.children.length > 0) {
      addAllKeys(x.children)
    }
  })
}
//新增一个展开的菜单
function addExpandKey(key) {
  const index = expandKeys.value.findIndex((x) => x === key)
  if (index === -1) {
    //不存在
    expandKeys.value.push(key)
  } else {
    //已存在，不添加
    return
  }
}
//打开新增弹框
function handleAdd() {
  open.value = true
  title.value = '添加菜单'
  getMenuList().then((res) => {
    let allMenu = [
      {
        menuId: '0',
        menuName: '总目录',
        children: res.data,
      },
    ]
    menuOptions.value = allMenu
    console.dir(menuOptions)
  })
}
/** 展示下拉图标 */
function showSelectIcon() {
  iconSelectRef.value.reset()
}
/** 选择图标 */
function selected(name) {
  form.value.icon = name
}
//提交表单
function handleSubmit() {
  proxy.$refs['menuRef'].validate((valid) => {
    if (valid) {
      if (form.value.menuId) {
        //编辑
        editMenu(form.value).then((res) => {
          //关闭表单
          cancel()
          //刷新数据
          getList()
          //提示修改成功！
          ElMessage({
            message: '修改成功！',
            type: 'success',
          })
        })
      } else {
        //新增
        addMenu(form.value).then((res) => {
          //关闭表单
          cancel()
          //刷新数据
          getList()
          //提示新增成功！
          ElMessage({
            message: '新增成功！',
            type: 'success',
          })
        })
      }
    }
  })
}
//取消 关闭重置表单
function cancel() {
  open.value = false
  form.value = {
    menuId: undefined,
    menuName: undefined,
    path: undefined,
    routeName: undefined,
    orderNum: undefined,
    icon: undefined,
    component: undefined,
    query: undefined,
    perms: undefined,
    parentId: '0',
    menuType: 'M',
    isFrame: '1',
    visible: '0',
    status: '0',
  }
  resetForm()
}
//重置表单
function resetForm() {
  proxy.resetForm('menuRef')
}
//为当前菜单新增子菜单
function addSubMenu(row) {
  form.value.parentId = row.menuId
  handleAdd()
}
//编辑菜单
function handleEdit(row) {
  form.value = { ...row }
  handleAdd()
}
//删除菜单，有子菜单无法删除
function deleteMenu(row) {
  ElMessageBox.alert(`请确认是否删除菜单【${row.menuName}】？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      if (row.children && row.children.length > 0) {
        ElMessage({
          message: '无法删除，仍存在子目录！',
          type: 'warning',
        })
      } else {
        deleteMenuById(row.menuId).then((res) => {
          ElMessage({
            message: '删除成功！',
            type: 'success',
          })
          getList()
        })
      }
    })
    .catch(() => {})
}
//保存排序
function saveSort() {
  updateSort(menuList.value).then((res) => {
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
  rowDragInit()
  getList()
  expendAllOrNot()
})
</script>
<style scoped>
.menu-icon {
  width: 15px;
  height: 15px;
  vertical-align: -2px;
  margin-right: 2px;
}
</style>
