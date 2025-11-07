// 用户相关类型定义
export interface UserInfo {
  id: number
  username: string
  name: string
  role: 'admin' | 'staff' | 'customer'
  avatar: string
  phone: string
  email: string
  [key: string]: any
}