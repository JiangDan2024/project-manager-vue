import request from '@/utils/request'

export function menuTreeSelect(query) {
  return request({
    url: '/sys/menu/treeselect',
    method: 'get',
    query: query,
  })
}

//查询菜单列表
export function getMenuList(query) {
  return request({
    url: '/sys/menu/list',
    method: 'get',
    params: query,
  })
}

//新增目录
export function addMenu(data) {
  return request({
    url: '/sys/menu/add',
    method: 'post',
    data: data,
  })
}

//修改目录
export function editMenu(data) {
  return request({
    url: '/sys/menu/edit',
    method: 'put',
    data: data,
  })
}
//删除目录
export function deleteMenuById(id) {
  return request({
    url: '/sys/menu/delete/' + id,
    method: 'delete',
  })
}

//更新排序
export function updateSort(data) {
  return request({
    url: '/sys/menu/updateSort',
    method: 'put',
    data: data,
  })
}
