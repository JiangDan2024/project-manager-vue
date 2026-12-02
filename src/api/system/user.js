import request from '@/utils/request'
import { parseStrEmpty } from '@/utils/common'
//分页查询
export function queryByPage(query) {
  return request({
    url: '/sys/user/list',
    method: 'get',
    params: query,
  })
}

//修改用户状态
export function changeStatus(data) {
  return request({
    url: '/sys/user/changeStatus',
    method: 'put',
    data: data,
  })
}

//查询用户信息
export function getInfo(id) {
  return request({
    url: 'sys/user/info/' + parseStrEmpty(id),
    method: 'get',
  })
}

//新增
export function add(data) {
  return request({
    url: '/sys/user/add',
    method: 'post',
    data: data,
  })
}
//编辑用户
export function update(data) {
  return request({
    url: '/sys/user/edit',
    method: 'put',
    data: data,
  })
}
//删除用户
export function deleteUsers(idsList) {
  return request({
    url: '/sys/user/delete',
    method: 'DELETE',
    params: {
      ids: idsList.join(','),
    },
  })
}

//导出表格
export function importExcel(query) {
  return request({
    url: '/sys/user/export',
    method: 'POST',
    data: query,
    responseType: 'blob',
  })
}

//导入表格
export function exportExcel(data) {
  const formData = new FormData()
  formData.append('file', data[0])
  return request({
    url: '/sys/user/import',
    method: 'POST',
    data: formData,
  })
}
//为用户授权角色
export function authRoles(data) {
  return request({
    url: '/sys/user/authRoles',
    method: 'post',
    data: data,
  })
}
