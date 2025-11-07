import axios from 'axios'
import { ElMessage } from 'element-plus'

// 创建axios实例
const service = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_API || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
service.interceptors.request.use(
  config => {
    // 从本地存储获取token
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  response => {
    const res = response.data
    
    // 根据后端约定的响应格式进行处理
    if (res.code !== 200) {
      // 错误提示
      ElMessage.error(res.message || '请求失败')
      
      // 处理token过期等情况
      if (res.code === 401) {
        // 清除登录状态
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
        // 跳转到登录页
        window.location.href = '/login'
      }
      
      return Promise.reject(new Error(res.message || '请求失败'))
    }
    
    return res
  },
  error => {
    console.error('响应错误:', error)
    console.error('错误详情:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      url: error.config?.url,
      method: error.config?.method,
      data: error.response?.data,
      headers: error.response?.headers
    })
    
    // 处理网络错误
    let errorMessage = '网络错误，请稍后重试'
    if (error.response) {
      switch (error.response.status) {
        case 400:
          errorMessage = '请求参数错误: ' + (error.response.data?.message || '')
          break
        case 401:
          errorMessage = '未授权，请重新登录'
          // 清除登录状态
          localStorage.removeItem('token')
          localStorage.removeItem('userInfo')
          // 跳转到登录页
          window.location.href = '/login'
          break
        case 403:
          errorMessage = '拒绝访问: ' + (error.response.data?.message || '权限不足')
          console.error('403错误详细信息:', JSON.stringify(error.response.data))
          break
        case 404:
          errorMessage = '请求的资源不存在: ' + error.config?.url
          break
        case 500:
          errorMessage = '服务器内部错误: ' + (error.response.data?.message || '')
          break
        default:
          errorMessage = error.response.data?.message || '请求失败'
      }
    }
    
    ElMessage.error(errorMessage)
    return Promise.reject(error)
  }
)

export default service