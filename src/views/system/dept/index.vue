<template>
  <div class="total-container">
    <!-- 搜索区 -->
    <div class="search-container">
      <el-form :model="searchForm" :inline="true">
        <el-form-item label="部门名称" prop="deptName">
          <el-input v-model="searchForm.deptForm" placeholder="请输入部门名称"></el-input>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="searchForm.status" placeholder="请选择部门状态" style="width: 240px">
            <el-option
              v-for="option in placeholder"
              :value="option.value"
              :label="option.label"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary"
            ><el-icon><Search /></el-icon>查询</el-button
          >
          <el-button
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
            <el-button plain type="primary"
              ><el-icon><Plus /></el-icon>新增</el-button
            >
          </el-col>
          <el-col :span="1.5">
            <el-button plain type="warning"
              ><el-icon><Check /></el-icon>保存排序</el-button
            >
          </el-col>
          <el-col :span="1.5">
            <el-button plain type="info"
              ><el-icon><Sort /></el-icon>展开/折叠</el-button
            >
          </el-col>
        </el-row>
      </div>
      <!-- 数据区 -->
      <el-table :data="deptList">
        <el-table-column label="部门名称" prop="deptName"></el-table-column>
        <el-table-column label="状态" prop="status"></el-table-column>
        <el-table-column label="创建时间" prop="createTime"></el-table-column>
        <el-table-column label="操作"></el-table-column>
      </el-table>
    </div>
    <!-- 新增、编辑弹框 -->
    <el-dialog></el-dialog>
  </div>
</template>
<script setup>
import { Search, Refresh, Plus, Check, Sort } from '@element-plus/icons-vue'
const statusOptions = ref([
  { label: '正常', value: '0' },
  { label: '停用', value: '1' },
])
const searchForm = ref({})
const deptList = ref([])
</script>
<style scoped></style>
