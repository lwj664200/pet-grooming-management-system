import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { UploadFile } from 'element-plus'
import Layout from '@/layout/index.vue'
import ClientAppointment from '@/views/client/appointment/index.vue'
import { useUserStore } from '@/store/modules/user'

// 定义路由类型
const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'Layout',
    component: Layout,
    redirect: '/dashboard',
    children: [
      // 仪表盘
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: {
          title: '仪表盘',
          icon: 'el-icon-data-line',
          roles: ['admin', 'staff', 'customer']
        }
      },
      // 宠物信息管理
      {
        path: 'pet',
        name: 'Pet',
        component: () => import('@/views/pet/index.vue'),
        meta: {
          title: '宠物信息管理',
          icon: 'el-icon-pets',
          roles: ['admin', 'staff']
        }
      },
      // 预约服务系统
      {
        path: 'appointment',
        name: 'Appointment',
        component: () => import('@/views/appointment/index.vue'),
        meta: {
          title: '预约服务系统',
          icon: 'el-icon-date',
          roles: ['admin', 'staff', 'customer']
        }
      },
      // 美容流程跟踪
      {
        path: 'grooming',
        name: 'Grooming',
        component: () => import('../views/grooming/index.vue'),
        meta: {
          title: '美容流程跟踪',
          icon: 'el-icon-time',
          roles: ['admin', 'staff']
        }
      },
      // 库存管理系统
      {
        path: 'inventory',
        name: 'Inventory',
        component: () => import('../views/inventory/index.vue'),
        meta: {
          title: '库存管理系统',
          icon: 'el-icon-box',
          roles: ['admin', 'staff']
        }
      },
      // 结账管理系统
      {
        path: 'checkout',
        name: 'Checkout',
        component: () => import('../views/checkout/index.vue'),
        meta: {
          title: '结账管理',
          icon: 'el-icon-cashier',
          roles: ['admin', 'staff']
        }
      },
      // 财务管理模块
      {
        path: 'finance',
        name: 'Finance',
        component: () => import('../views/finance/index.vue'),
        meta: {
          title: '财务管理',
          icon: 'el-icon-money',
          roles: ['admin']
        }
      },
      // 员工管理系统
      {
        path: 'staff',
        name: 'Staff',
        component: () => import('../views/staff/index.vue'),
        meta: {
          title: '员工管理',
          icon: 'el-icon-user',
          roles: ['admin']
        }
      },
      // 排班管理
      {
        path: 'schedule',
        name: 'Schedule',
        component: () => import('../views/schedule/index.vue'),
        meta: {
          title: '排班管理',
          icon: 'el-icon-calendar',
          roles: ['admin', 'staff']
        }
      },
      // 客户评价系统
      {
        path: 'feedback',
        name: 'Review',
        component: () => import('../views/feedback/ReviewManagement.vue'),
        meta: {
          title: '客户评价系统',
          icon: 'el-icon-star-on',
          roles: ['admin', 'staff', 'customer']
        }
      },
      // 数据分析
      {
        path: 'analytics',
        name: 'Analytics',
        component: () => import('../views/analytics/index.vue'),
        meta: {
          title: '数据分析',
          icon: 'el-icon-chart-pie',
          roles: ['admin', 'staff']
        }
      },
      // 权限管理
      {
        path: 'permissions',
        name: 'Permissions',
        component: () => import('../views/permissions/index.vue'),
        meta: {
          title: '权限管理',
          icon: 'el-icon-lock',
          roles: ['admin']
        }
      },
      // 系统设置
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('../views/settings/index.vue'),
        meta: {
          title: '系统设置',
          icon: 'el-icon-setting',
          roles: ['admin']
        }
      },
      // 个人中心
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/profile/index.vue'),
        meta: {
          title: '个人中心',
          icon: 'el-icon-user-solid',
          roles: ['admin', 'staff']
        }
      }
    ]
  },
  // 登录页面
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: {
      title: '登录',
      requiresAuth: false
    }
  },
  // 健康记录页面（支持外部访问）
  {
    path: '/pets/health-records/:petId?',
    name: 'HealthRecords',
    component: () => import('@/views/pet/health-records.vue'),
    meta: {
      title: '健康记录',
      requiresAuth: true,
      roles: ['admin', 'staff', 'customer']
    }
  },
  // 疫苗记录页面（支持外部访问）
  {
    path: '/pets/vaccine-records/:petId?',
    name: 'VaccineRecords',
    component: () => import('@/views/pet/vaccine-records.vue'),
    meta: {
      title: '疫苗记录',
      requiresAuth: true,
      roles: ['admin', 'staff', 'customer']
    }
  },
  // 404页面
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/404.vue'),
    meta: {
      title: '404',
      requiresAuth: false
    }
  },
  // 客户端页面路由
  {
    path: '/client',
    name: 'ClientHome',
    component: () => import('@/views/client/index.vue'),
    meta: {
      title: '客户端首页',
      requiresAuth: true,
      roles: ['customer']
    }
  },
  {
      path: '/client/appointment',
      name: 'ClientAppointment',
      component: ClientAppointment,
      meta: {
        title: '在线预约',
        requiresAuth: true,
        roles: ['customer']
      }
    },
  {
    path: '/client/pets',
    name: 'ClientPets',
    component: () => import('@/views/client/pets/index.vue'),
    meta: {
      title: '宠物档案',
      requiresAuth: true,
      roles: ['customer']
    }
  },
  {
    path: '/client/orders',
    name: 'ClientOrders',
    component: () => import('@/views/client/orders/index.vue'),
    meta: {
      title: '我的订单',
      requiresAuth: true,
      roles: ['customer']
    }
  },
  {
    path: '/client/consultation',
    name: 'ClientConsultation',
    component: () => import('@/views/client/consultation/index.vue'),
    meta: {
      title: '在线咨询',
      requiresAuth: true,
      roles: ['customer']
    }
  },
  {
    path: '/client/info',
    name: 'ClientInfo',
    component: () => import('@/views/client/info/index.vue'),
    meta: {
      title: '信息查询',
      requiresAuth: true,
      roles: ['customer']
    }
  },
  {
    path: '/client/profile',
    name: 'ClientProfile',
    component: () => import('@/views/client/profile/index.vue'),
    meta: {
      title: '个人中心',
      requiresAuth: true,
      roles: ['customer']
    }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫，进行权限控制
router.beforeEach((to, from, next) => {
  // 设置页面标题
  document.title = `${to.meta.title || '宠物美容店管理系统'} - 宠物美容店管理系统`
  
  const requiresAuth = to.meta.requiresAuth !== false
  const allowedRoles = to.meta.roles as string[] || []
  
  // 判断是否需要登录
  if (requiresAuth) {
    try {
      // 直接从localStorage获取用户信息，避免在路由守卫中调用useStore
      const userInfo = localStorage.getItem('userInfo')
      const currentUser = userInfo ? JSON.parse(userInfo) : null
      const token = localStorage.getItem('token')
      
      // 检查是否已登录
      if (!token || !currentUser) {
        // 未登录重定向到登录页
        ElMessage.warning('请先登录')
        next({
          path: '/login',
          query: { redirect: to.fullPath }
        })
        return
      }
      
      // 检查权限角色
      if (allowedRoles.length > 0 && currentUser.role && !allowedRoles.includes(currentUser.role)) {
        ElMessage.error('没有权限访问该页面')
        // 根据用户角色重定向到不同的首页
        if (currentUser.role === 'customer') {
          // 客户角色重定向到客户端首页
          next('/client')
        } else {
          // 其他角色重定向到仪表盘
          next('/dashboard')
        }
        return
      }
    } catch (error) {
      console.error('路由守卫错误:', error)
      ElMessage.error('用户信息读取失败，请重新登录')
      next('/login')
      return
    }
  }
  
  next()
})

// 路由后置守卫
router.afterEach((to, from) => {
  // 页面切换后的操作，如滚动到顶部
  window.scrollTo(0, 0)
})

// 导出路由实例
export default router

// 导出路由配置，供应用初始化时使用
export { routes }