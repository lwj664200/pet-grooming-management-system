import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { UserInfo } from '@/types/user'
import axios from '@/utils/request'

export const useUserStore = defineStore('user', () => {
  // 状态
  const userInfo = ref<UserInfo | null>(null)
  const token = ref<string>('')
  const loading = ref<boolean>(false)
  
  // 计算属性
  const isLoggedIn = computed(() => !!token.value && !!userInfo.value)
  const userRole = computed(() => userInfo.value?.role || '')
  const permissions = computed(() => userInfo.value?.permissions || [])
  
  // 方法
  // 登录参数类型定义
  interface LoginRequest {
    username: string
    password: string
  }

  // 用户登录
  const login = async (userData: LoginRequest): Promise<boolean> => {
    loading.value = true
    try {
      console.log('开始登录，请求数据:', userData)
      // 调用后端登录API - 注意：响应拦截器会处理非200状态码，返回Promise.reject
      const data = await axios.post('/users/login', userData)
      console.log('登录API响应完整数据:', JSON.stringify(data))
      
      // 由于响应拦截器已经处理了错误情况，这里直接处理成功情况
      // 检查响应数据中是否包含必要的token字段
      // 考虑不同的响应数据结构
      let tokenValue = null
      let userInfoValue = null
      
      // 尝试多种可能的token位置
      if (data && typeof data === 'object') {
        // 标准结构
        if (data.token) {
          tokenValue = data.token
          userInfoValue = data.userInfo || null
        }
        // 可能的其他结构
        else if (data.data && data.data.token) {
          tokenValue = data.data.token
          userInfoValue = data.data.userInfo || null
        }
        // 检查是否有其他可能的token字段名
        else if (data.access_token) {
          tokenValue = data.access_token
          userInfoValue = data.user_info || data.user || null
        }
      }
      
      if (tokenValue) {
        console.log('登录成功，获取到token:', tokenValue)
        // 保存登录状态
        token.value = tokenValue
        userInfo.value = userInfoValue
        
        // 本地存储
        localStorage.setItem('token', tokenValue)
        if (userInfoValue) {
          localStorage.setItem('userInfo', JSON.stringify(userInfoValue))
        }
        
        return true
      } else {
        console.log('登录失败：未获取到有效token，响应数据:', JSON.stringify(data))
        // 提供更详细的错误信息
        const errorMsg = data ? `登录失败：后端返回数据中未包含token，响应数据: ${JSON.stringify(data)}` : '登录失败：后端未返回数据'
        ElMessage.error(errorMsg)
        throw new Error(errorMsg)
      }
    } catch (error: any) {
      console.error('登录失败捕获到异常:', error)
      console.error('异常详细信息:', JSON.stringify(error.response?.data) || error.message)
      // 如果错误是我们抛出的，不需要重复显示
      if (!error.message.includes('未获取到有效token')) {
        // 显示更友好的错误信息
        const errorMsg = error.response?.data?.message || error.message || '登录失败，请检查用户名和密码是否正确'
        ElMessage.error(errorMsg)
      }
      return false
    } finally {
      loading.value = false
    }
  }
  
  // 登出
  const logout = async () => {
    try {
      // 调用后端登出接口
      await axios.post('/users/logout')
    } catch (error) {
      console.error('登出失败:', error)
      // 静默处理错误，不抛出异常
    } finally {
      // 无论成功失败，都清除前端状态
      token.value = ''
      userInfo.value = null
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
    }
  }
  
  // 获取用户信息
  const getUserInfo = async () => {
    if (!token.value) return
    
    loading.value = true
    try {
      // 调用后端获取用户信息接口
      const data = await axios.get('/users/info')
      
      // 直接使用响应拦截器处理后的数据
      userInfo.value = data
      
      localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
      
      return data
    } catch (error: any) {
      console.error('获取用户信息失败:', error)
      // 清除无效的token和用户信息
      token.value = ''
      userInfo.value = null
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
      
      // 显示错误信息
      ElMessage.error(error.message || '获取用户信息失败')
      throw error
    } finally {
      loading.value = false
    }
  }
  
  // 从本地存储恢复状态
  const restoreState = () => {
    const savedToken = localStorage.getItem('token')
    const savedUserInfo = localStorage.getItem('userInfo')
    
    if (savedToken) {
      token.value = savedToken
    }
    
    if (savedUserInfo) {
      try {
        userInfo.value = JSON.parse(savedUserInfo)
      } catch (error) {
        console.error('解析用户信息失败:', error)
      }
    }
  }

  // 更新用户信息
  const updateUserInfo = async (updates: Partial<UserInfo>): Promise<boolean> => {
    try {
      loading.value = true
      
      // 调用后端更新用户信息接口
      const data = await axios.put('/users/info', updates)
      
      // 更新用户信息
      userInfo.value = data
      
      // 更新本地存储
      localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
      
      ElMessage.success('更新成功')
      return true
    } catch (error: any) {
      console.error('更新用户信息失败:', error)
      
      // 显示错误信息
      ElMessage.error(error.message || '更新失败')
      return false
    } finally {
      loading.value = false
    }
  }

  // 检查权限
  const hasPermission = (permission: string): boolean => {
    return permissions.value.includes(permission)
  }

  // 初始化用户状态
  const initUserState = (): void => {
    restoreState()
  }
  
  return {
    // 状态
    userInfo,
    token,
    loading,
    
    // 计算属性
    isLoggedIn,
    userRole,
    permissions,
    
    // 方法
    login,
    logout,
    getUserInfo,
    restoreState,
    updateUserInfo,
    hasPermission,
    initUserState
  }
})