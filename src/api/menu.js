import request from '@/utils/request'

//获取路由
export const getRouters = () => {
  return request({
    url: '/sys/auth/getRoute',
    method: 'get',
  })
}
