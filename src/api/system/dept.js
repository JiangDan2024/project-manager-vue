import request from '@/utils/request'

export function getDeptList(query) {
  return request({
    url: '/sys/dept/treeList',
    method: 'get',
    params: query,
  })
}
//添加部门
export function addDept(data) {
  return request({
    url: '/sys/dept/add',
    method: 'post',
    data: data,
  })
}
//更新部门
export function editDept(data) {
  return request({
    url: '/sys/dept/edit',
    method: 'put',
    data: data,
  })
}
//删除部门
export function deleteDept(idList) {
  return request({
    url: '/sys/dept/delete',
    method: 'delete',
    params: {
      ids: idList.join(','),
    },
  })
}
//更新排序
export function saveSort(data) {
  return request({
    url: '/sys/dept/save/sort',
    method: 'put',
    data: data,
  })
}
