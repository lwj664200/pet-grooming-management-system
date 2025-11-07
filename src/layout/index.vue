<template>
  <div class="layout-container">
    <!-- 侧边栏 -->
    <el-aside :width="isCollapse ? '64px' : '240px'" class="sidebar" :class="{ open: sidebarOpen && isMobile }">
      <div class="logo-container">
        <div class="logo" :class="{ collapsed: isCollapse }">
          <el-icon class="logo-icon"><el-icon-Platform /></el-icon>
          <span v-if="!isCollapse" class="logo-text">宠物美容店管理系统</span>
        </div>
      </div>
      
      <el-scrollbar class="scrollbar">
        <el-menu
          :collapse="isCollapse"
          :default-active="activeMenu"
          class="menu"
          router
          :unique-opened="true"
        >
          <template v-for="item in menuItems" :key="item.path">
            <el-menu-item
              v-if="!item.children"
              :index="item.path"
              :disabled="!hasPermission(item.meta.roles)"
              v-show="hasPermission(item.meta.roles)"
            >
              <el-icon><component :is="item.meta.icon" /></el-icon>
              <template #title>
                <span>{{ item.meta.title }}</span>
              </template>
            </el-menu-item>
          </template>
        </el-menu>
      </el-scrollbar>
    </el-aside>
    
    <!-- 主内容区 -->
    <el-container class="main-container">
      <!-- 顶部工具栏 -->
      <el-header class="header">
        <div class="header-left">
          <el-button
            @click="toggleSidebar"
            icon="el-icon-menu"
            circle
            class="sidebar-toggle-btn"
            size="small"
          />
          <div class="breadcrumb">
            <el-breadcrumb separator="/">
              <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
              <el-breadcrumb-item>{{ currentPageTitle }}</el-breadcrumb-item>
            </el-breadcrumb>
          </div>
        </div>
        
        <div class="header-right">
          <!-- 搜索框 -->
          <el-input
            v-model="searchQuery"
            placeholder="搜索..."
            class="search-input"
            :prefix-icon="ElIconSearch"
            size="small"
          />
          
          <!-- 消息通知 -->
          <el-dropdown placement="bottom" trigger="click">
            <el-button class="notification-btn" icon="el-icon-bell" circle size="small">
              <el-badge :value="notificationCount" class="notification-badge" />
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item disabled>通知消息</el-dropdown-item>
                <el-dropdown-item v-if="notifications.length === 0">暂无新消息</el-dropdown-item>
                <el-dropdown-item v-for="notification in notifications" :key="notification.id">
                  <div class="notification-item">
                    <span class="notification-title">{{ notification.title }}</span>
                    <span class="notification-time">{{ notification.time }}</span>
                  </div>
                </el-dropdown-item>
                <el-dropdown-item divided>
                  <span class="text-center w-full block">查看全部</span>
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          
          <!-- 用户信息 -->
          <el-dropdown placement="bottom" trigger="click">
            <div class="user-info">
              <el-avatar :size="36" :src="userAvatar">
                {{ userInitial }}
              </el-avatar>
              <span v-if="!isMobile" class="user-name">{{ userName }}</span>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item :to="'/profile'">
                  <el-icon><el-icon-User /></el-icon>
                  <span>个人中心</span>
                </el-dropdown-item>
                <el-dropdown-item :to="'/profile/settings'">
                  <el-icon><el-icon-Setting /></el-icon>
                  <span>设置</span>
                </el-dropdown-item>
                <el-dropdown-item divided @click="handleLogout">
                  <el-icon><el-icon-Logout /></el-icon>
                  <span>退出登录</span>
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      
      <!-- 内容区域 -->
      <el-main class="content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <keep-alive :include="keepAliveComponents">
              <component :is="Component" />
            </keep-alive>
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/store/modules/user'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

// 引入Element Plus图标
const ElIconSearch = ElementPlusIconsVue.Search
const ElIconPlatform = ElementPlusIconsVue.Platform
const ElIconUser = ElementPlusIconsVue.User
const ElIconSetting = ElementPlusIconsVue.Setting
const ElIconLogout = ElementPlusIconsVue.ArrowRight

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

// 响应式数据
const isCollapse = ref(false)
const searchQuery = ref('')
const notificationCount = ref(2)
const sidebarOpen = ref(false)
const notifications = ref([
  { id: 1, title: '新的预约请求', time: '2小时前' },
  { id: 2, title: '库存预警：宠物沐浴露不足', time: '4小时前' }
])

// 计算属性
const isMobile = computed(() => window.innerWidth < 768)
const userInfo = computed(() => userStore.userInfo)
const userName = computed(() => userInfo.value?.name || '未知用户')
const userAvatar = computed(() => userInfo.value?.avatar || '')
const userInitial = computed(() => userName.value.charAt(0))

// 获取当前激活的菜单
const activeMenu = computed(() => {
  return route.path
})

// 获取当前页面标题
const currentPageTitle = computed(() => {
  const matched = route.matched
  if (matched && matched.length > 0) {
    return matched[matched.length - 1].meta.title || '宠物美容店管理系统'
  }
  return '宠物美容店管理系统'
})

// 获取可缓存的组件列表
const keepAliveComponents = computed(() => {
  return ['Dashboard', 'Pet', 'Appointment']
})

// 获取菜单项（根据路由生成）
const menuItems = computed(() => {
  return router.options.routes
    .find(route => route.name === 'Layout')?.children || []
})

// 方法
// 切换侧边栏折叠状态
const toggleSidebar = () => {
  if (isMobile.value) {
    sidebarOpen.value = !sidebarOpen.value
  } else {
    isCollapse.value = !isCollapse.value
  }
}

// 检查权限
const hasPermission = (roles?: string[]) => {
  if (!roles || roles.length === 0) {
    return true
  }
  return roles.includes(userInfo.value?.role || '')
}

// 处理退出登录
const handleLogout = async () => {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await userStore.logout()
    router.push('/login')
    ElMessage.success('退出登录成功')
  } catch (error) {
    // 取消退出
  }
}

// 监听窗口大小变化
const handleResize = () => {
  if (window.innerWidth < 1024) {
    isCollapse.value = true
    sidebarOpen.value = false
  } else {
    isCollapse.value = false
    sidebarOpen.value = false
  }
}

// 生命周期
onMounted(() => {
  window.addEventListener('resize', handleResize)
  handleResize() // 初始化时调用一次
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.layout-container {
  display: flex;
  height: 100vh;
}

/* 侧边栏样式 */
.sidebar {
  background-color: #001529;
  height: 100vh;
  transition: width 0.3s ease;
  overflow: hidden;
}

.logo-container {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 20px;
}

.logo {
  display: flex;
  align-items: center;
  color: #fff;
  transition: all 0.3s ease;
}

.logo.collapsed {
  justify-content: center;
}

.logo-icon {
  font-size: 24px;
  margin-right: 10px;
  color: #409eff;
}

.logo-text {
  font-size: 18px;
  font-weight: bold;
}

.scrollbar {
  height: calc(100% - 60px);
}

.menu {
  background-color: #001529;
  border-right: none;
}

.el-menu-item {
  color: rgba(255, 255, 255, 0.65);
  height: 50px;
  line-height: 50px;
  transition: all 0.3s ease;
}

.el-menu-item:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.el-menu-item.is-active {
  background-color: #1890ff;
  color: #fff;
}

/* 主容器样式 */
.main-container {
  display: flex;
  flex-direction: column;
  flex: 1;
  background-color: #f5f7fa;
}

/* 头部样式 */
.header {
  height: 60px;
  background-color: #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
}

.sidebar-toggle-btn {
  margin-right: 20px;
}

.breadcrumb {
  font-size: 14px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.search-input {
  width: 200px;
}

.notification-btn {
  position: relative;
}

.notification-badge {
  position: absolute;
  top: -5px;
  right: -5px;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 5px;
  border-radius: 4px;
  transition: background-color 0.3s ease;
}

.user-info:hover {
  background-color: #f0f0f0;
}

.user-name {
  margin-left: 8px;
  font-size: 14px;
}

.notification-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 300px;
}

.notification-title {
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 200px;
}

.notification-time {
  font-size: 12px;
  color: #909399;
}

/* 内容区域样式 */
.content {
  flex: 1;
  padding: 20px;
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 响应式设计 */
@media screen and (max-width: 1024px) {
  .header-right {
    gap: 10px;
  }
  
  .search-input {
    width: 150px;
  }
}

@media screen and (max-width: 768px) {
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    z-index: 1000;
    height: 100vh;
    transform: translateX(-100%);
    &.open {
      transform: translateX(0);
    }
  }
  
  .main-container {
    width: 100%;
  }
  
  .breadcrumb {
    display: none;
  }
  
  .search-input {
    width: 120px;
  }
  
  .content {
    padding: 10px;
  }
  
  .user-name {
    display: none;
  }
  
  .notification-item {
    width: 250px;
  }
  
  .notification-title {
    max-width: 150px;
  }
}

@media screen and (max-width: 480px) {
  .header {
    padding: 0 10px;
  }
  
  .header-right {
    gap: 5px;
  }
  
  .search-input {
    display: none;
  }
  
  .content {
    padding: 5px;
  }
}
</style>