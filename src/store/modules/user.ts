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
    const response = await axios.post('/users/login', userData)
      console.log('登录API响应完整数据:', JSON.stringify(response))
      
      // 处理响应数据
      let tokenValue = null
      let userInfoValue = null
      
      if (response && typeof response === 'object') {
        // 首先检查是否有data字段（根据后端返回格式）
        if (response.data) {
          const data = response.data
          // 检查token位置
          tokenValue = data.token || data.access_token || ''
          // 获取用户信息
          userInfoValue = data.userInfo || data.user_info || data.user || null
        } else {
          // 直接从根级别查找
          tokenValue = response.token || response.access_token || ''
          userInfoValue = response.userInfo || response.user_info || response.user || null
        }
      }
      
      // 由于响应拦截器已经通过code=200验证了成功，即使没有token也可以认为登录成功
      // 保存获取到的状态
      if (tokenValue) {
        console.log('登录成功，获取到token:', tokenValue)
        token.value = tokenValue
        localStorage.setItem('token', tokenValue)
      }
      
      if (userInfoValue) {
        console.log('登录成功，获取到用户信息:', JSON.stringify(userInfoValue))
        userInfo.value = userInfoValue
        localStorage.setItem('userInfo', JSON.stringify(userInfoValue))
      }
      
      return true
    } catch (error: any) {
      console.error('登录失败捕获到异常:', error)
      console.error('异常详细信息:', JSON.stringify(error.response?.data) || error.message)
      
      // 显示错误信息
      const errorMsg = error.response?.data?.message || error.message || '登录失败，请检查用户名和密码是否正确'
      ElMessage.error(errorMsg)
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