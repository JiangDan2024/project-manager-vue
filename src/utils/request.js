import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getToken } from './auth'
import { tansParams } from '@/utils/common'
import useUserStore from '@/stores/modules/user'
const service = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

service.interceptors.request.use(
  (config) => {
    // 按需加 Token，没有就删掉这段
    //   const token = localStorage.getItem('gulimall-token')
    //   if (token) {
    //     config.headers['Authorization'] = 'Bearer ' + token
    //   }
    //如果不用token就在请求体设置isToken为false，如果需要就不设，因此这个变量是用于判断是否禁用token
    const isToken = (config.headers || {}).isToken === false
    if (getToken() && !isToken) {
      config.headers['Authorization'] = 'Bearer' + getToken()
    }
    //get请求
    if (config.method === 'get' && config.params) {
      let url = config.url + '?' + tansParams(config.params)
      url = url.slice(0, -1)
      config.params = {}
      config.url = url
    }
    return config
  },
  (error) => Promise.reject(error),
)
//响应拦截器
service.interceptors.response.use(
  (res) => {
    const code = res.data.code || 200
    const msg = res.data.msg || '系统500异常'
    if (code !== 200) {
      if (code === 15005) {
        //token过期，重新登录或者留在原地
        ElMessageBox.confirm('登录状态已过期，您可以继续留在该页，或者重新登录', '系统提示', {
          confirmButtonText: '重新登录',
          cancelButtonText: '取消',
          type: 'warning',
        }).then(() => {
          useUserStore()
            .logOut()
            .then(() => {
              location.href = '/index'
            })
        })
      } else {
        ElMessage({ message: msg, type: 'error' })
      }
      return Promise.reject(new Error(msg))
    } else {
      if (res.config.responseType === 'blob') {
        return Promise.resolve({ data: res.data, headers: res.headers })
      }
      return Promise.resolve(res.data)
    }
  },
  (error) => {
    console.error('项目管理系统请求失败:', error)
    return Promise.reject(error)
  },
)

export default service
