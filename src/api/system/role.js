import request from '@/utils/request'

//分页查询
export function queryByPage(query) {
  return request({
    url: '/sys/role/list',
    method: 'get',
    params: query,
  })
}

//新增角色
export function addRole(data) {
  return request({
    url: '/sys/role/add',
    method: 'post',
    data: data,
  })
}

//编辑角色
export function editRole(data) {
  return request({
    url: '/sys/role/edit',
    method: 'put',
    data: data,
  })
}

//修改角色状态
export function changeRoleStatus(data) {
  return request({
    url: '/sys/role/changeStatus',
    method: 'put',
    data: data,
  })
}

//删除角色
export function deleteRole(idsList) {
  return request({
    url: '/sys/role/delete',
    method: 'DELETE',
    params: {
      ids: idsList.join(','),
    },
  })
}

//导出表格
export function exportExcel(data) {
  return request({
    url: '/sys/role/exportExcel',
    method: 'post',
    data: data,
    responseType: 'blob',
  })
}

//获取授权的用户
export function allocatedList(query) {
  return request({
    url: '/sys/role/authUser/allocatedList',
    method: 'get',
    params: query,
  })
}

//获得未授权的用户
export function unallocatedList(query) {
  return request({
    url: '/sys/role/authUser/unallocatedList',
    method: 'get',
    params: query,
  })
}
//批量授权用户
export function authUsers(data) {
  return request({
    url: '/sys/role/authUser/selectAll',
    method: 'post',
    data: data,
  })
}

//取消某个用户授权
export function cancelAuth(data) {
  return request({
    url: '/sys/role/authUser/cancel',
    method: 'put',
    data: data,
  })
}
//批量取消授权
export function cancelAllAuth(data) {
  return request({
    url: '/sys/role/authUser/cancelAll',
    method: 'put',
    data: data,
  })
}
