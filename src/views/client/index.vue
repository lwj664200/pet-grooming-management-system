<template>
  <div class="client-home">
    <!-- 头部导航 -->
    <header class="client-header">
      <div class="header-content">
        <!-- Logo -->
        <div class="logo">
          <h1>文嘉宠物管家</h1>
        </div>
        
        <!-- 桌面导航菜单 -->
        <nav class="nav-menu">
          <router-link to="/client" class="nav-item active">首页</router-link>
          <router-link to="/client/appointment" class="nav-item" @click="goToAppointment">预约服务</router-link>
          <router-link to="/client/pets" class="nav-item" @click="goToPets">宠物档案</router-link>
          <router-link to="/client/orders" class="nav-item" @click="goToOrders">订单中心</router-link>
          <router-link to="/client/consultation" class="nav-item" @click="goToFeedback">互动咨询</router-link>
        </nav>
        
        <!-- 用户操作 -->
        <div class="user-actions">
          <el-dropdown>
            <div class="user-avatar">
              <el-avatar :size="40" :src="userInfo.avatar || 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'">
                {{ userInfo.name?.charAt(0) || '?' }}
              </el-avatar>
              <span class="user-name">{{ userInfo.name || '客户' }}</span>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="goToProfile">
                  <el-icon><User /></el-icon> 个人信息
                </el-dropdown-item>
                <el-dropdown-item divided @click="logout">
                  <el-icon><SwitchButton /></el-icon>
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <!-- 移动端菜单按钮 -->
          <div class="mobile-menu-btn" @click.stop="toggleMobileMenu">
            <el-icon><Menu /></el-icon>
          </div>
        </div>
      </div>
      
      <!-- 移动端导航菜单 -->
        <div v-if="showMobileMenu" class="mobile-nav-menu" @click.stop>
        <router-link to="/client" class="nav-item active" @click="toggleMobileMenu">首页</router-link>
        <router-link to="/client/appointment" class="nav-item" @click="toggleMobileMenu">预约服务</router-link>
        <router-link to="/client/pets" class="nav-item" @click="toggleMobileMenu">宠物档案</router-link>
        <router-link to="/client/orders" class="nav-item" @click="toggleMobileMenu">订单中心</router-link>
        <router-link to="/client/consultation" class="nav-item" @click="toggleMobileMenu">互动咨询</router-link>
        <router-link to="/client/info" class="nav-item" @click="toggleMobileMenu">信息查询</router-link>
      </div>
    </header>

    <!-- 主内容区 -->
    <main class="main-content">
      <!-- 欢迎横幅 -->
      <section class="welcome-banner">
        <div class="banner-content">
          <h2>欢迎回来，{{ userInfo.name }}</h2>
          <p>您的爱宠值得最好的呵护</p>
          <el-button type="primary" size="large" @click="goToAppointment">立即预约</el-button>
        </div>
        <div class="banner-image">
          <img src="/src/assets/vue.svg" alt="宠物美容服务" />
        </div>
      </section>

      <!-- 快速功能卡片 -->
      <section class="feature-cards">
        <div class="feature-grid">
          <!-- 预约服务卡片 -->
          <el-card class="feature-card" @click="goToAppointment">
            <div class="card-content">
              <div class="card-icon appointment-icon">
                <el-icon><Calendar /></el-icon>
              </div>
              <h3>预约服务</h3>
              <p>在线预约洗澡、美容、驱虫等服务</p>
              <el-button type="primary" size="small">立即预约</el-button>
            </div>
          </el-card>

          <!-- 宠物档案卡片 -->
          <el-card class="feature-card" @click="goToPets">
            <div class="card-content">
              <div class="card-icon pet-icon">
                <el-icon><Star /></el-icon>
              </div>
              <h3>宠物档案</h3>
              <p>管理宠物信息和健康记录</p>
              <el-button type="primary" size="small">查看档案</el-button>
            </div>
          </el-card>

          <!-- 订单管理卡片 -->
          <el-card class="feature-card" @click="goToOrders">
            <div class="card-content">
              <div class="card-icon order-icon">
                <el-icon><ShoppingCart /></el-icon>
              </div>
              <h3>订单中心</h3>
              <p>查看历史订单和会员积分</p>
              <el-button type="primary" size="small">查看订单</el-button>
            </div>
          </el-card>

          <!-- 在线咨询卡片 -->
          <el-card class="feature-card" @click="goToFeedback">
            <div class="card-content">
              <div class="card-icon feedback-icon">
                <el-icon><Comment /></el-icon>
              </div>
              <h3>在线咨询</h3>
              <p>向美容师咨询护理问题</p>
              <el-button type="primary" size="small">立即咨询</el-button>
            </div>
          </el-card>
        </div>
      </section>

      <!-- 最近动态 -->
      <section class="recent-activities">
        <div class="section-header">
          <h3>最近动态</h3>
          <router-link to="/client/orders" class="view-more">查看更多</router-link>
        </div>
        <el-card>
          <el-table :data="recentActivities" style="width: 100%">
            <el-table-column prop="type" label="类型" width="120">
              <template #default="scope">
                <el-tag :type="getTagType(scope.row.type)">{{ getTypeText(scope.row.type) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="title" label="标题" min-width="200"></el-table-column>
            <el-table-column prop="time" label="时间" width="180"></el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getStatusType(scope.row.status)">{{ scope.row.status }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100" fixed="right">
              <template #default="scope">
                <el-button type="text" @click="viewActivity(scope.row)">查看</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </section>

      <!-- 健康提醒 -->
      <section class="health-reminders">
        <div class="section-header">
          <h3>健康提醒</h3>
          <router-link to="/client/pets" class="view-more">全部宠物</router-link>
        </div>
        <div class="reminder-grid">
          <el-card v-for="pet in petsWithReminders" :key="pet.id" class="reminder-card">
            <div class="pet-info">
              <el-avatar :src="pet.avatar || ''" :size="60">
                {{ pet.name?.charAt(0) || '?' }}
              </el-avatar>
              <div class="pet-details">
                <h4>{{ pet.name }}</h4>
                <p>{{ pet.breed }} · {{ pet.age }}岁</p>
              </div>
            </div>
            <div class="reminder-content">
              <div class="reminder-item" v-for="(reminder, index) in pet.reminders" :key="index">
                <el-icon class="reminder-icon"><Warning /></el-icon>
                <span>{{ reminder }}</span>
                <el-button type="primary" size="small">处理</el-button>
              </div>
            </div>
          </el-card>
        </div>
      </section>

      <!-- 优惠活动 -->
      <section class="promotions">
        <div class="section-header">
          <h3>优惠活动</h3>
        </div>
        <div class="promo-grid">
          <el-card v-for="promo in promotions" :key="promo.id" class="promo-card">
            <div class="promo-content">
              <div class="promo-banner" :style="{ backgroundImage: `url(${promo.banner})` }"></div>
              <h4>{{ promo.title }}</h4>
              <p>{{ promo.description }}</p>
              <div class="promo-footer">
                <span class="promo-date">{{ promo.startDate }} - {{ promo.endDate }}</span>
                <el-button type="primary" size="small">立即领取</el-button>
              </div>
            </div>
          </el-card>
        </div>
      </section>
    </main>

    <!-- 底部信息 -->
    <footer class="client-footer">
      <div class="footer-content">
        <div class="footer-links">
          <div class="link-group">
            <h4>关于我们</h4>
            <a href="#">公司介绍</a>
            <a href="#">服务理念</a>
            <a href="#">加入我们</a>
          </div>
          <div class="link-group">
            <h4>客户服务</h4>
            <a href="#">帮助中心</a>
            <a href="#">常见问题</a>
            <a href="#">联系我们</a>
          </div>
          <div class="link-group">
            <h4>商务合作</h4>
            <a href="#">商家入驻</a>
            <a href="#">广告合作</a>
            <a href="#">品牌推广</a>
          </div>
        </div>
        <div class="footer-bottom">
          <p>© 2024 萌宠护理. 保留所有权利.</p>
          <div class="social-links">
            <a href="#">微信</a>
            <a href="#">微博</a>
            <a href="#">抖音</a>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/modules/user'
import { ElMessage } from 'element-plus'
import { User, Calendar, Star, ShoppingCart, Comment, Warning, Menu, SwitchButton } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

// 用户信息
const userInfo = reactive({...userStore.userInfo})
// 移动端菜单状态
const showMobileMenu = ref(false)

// 最近活动
const recentActivities = ref([
  {
    id: 1,
    type: 'appointment',
    title: '预约了宠物洗澡服务',
    time: '2024-01-20 14:30',
    status: '已完成'
  },
  {
    id: 2,
    type: 'order',
    title: '购买了宠物零食大礼包',
    time: '2024-01-18 10:20',
    status: '已支付'
  },
  {
    id: 3,
    type: 'appointment',
    title: '预约了宠物美容服务',
    time: '2024-01-25 16:00',
    status: '待确认'
  }
])

// 带健康提醒的宠物
const petsWithReminders = ref([
  {
    id: 1,
    name: '旺财',
    breed: '金毛犬',
    age: 3,
    avatar: '',
    reminders: ['疫苗即将到期', '需要驱虫']
  },
  {
    id: 2,
    name: '咪咪',
    breed: '英短猫',
    age: 2,
    avatar: '',
    reminders: ['需要洗澡']
  }
])

// 优惠活动
const promotions = ref([
  {
    id: 1,
    title: '新客户首次预约8折',
    description: '首次预约任何服务项目均可享受8折优惠',
    startDate: '2024-01-01',
    endDate: '2024-03-31',
    banner: '/src/assets/vue.svg'
  },
  {
    id: 2,
    title: '冬季洗护套餐',
    description: '洗澡+护理+修剪指甲，套餐价仅需199元',
    startDate: '2024-01-15',
    endDate: '2024-02-28',
    banner: '/src/assets/vue.svg'
  },
  {
    id: 3,
    title: '会员积分翻倍',
    description: '活动期间消费积分双倍累积',
    startDate: '2024-01-20',
    endDate: '2024-01-31',
    banner: '/src/assets/vue.svg'
  }
])

// 获取标签类型
const getTagType = (type: string) => {
  switch(type) {
    case 'appointment': return 'primary'
    case 'order': return 'success'
    case 'reminder': return 'warning'
    default: return 'info'
  }
}

// 获取类型文本
const getTypeText = (type: string) => {
  switch(type) {
    case 'appointment': return '预约'
    case 'order': return '订单'
    case 'reminder': return '提醒'
    default: return '其他'
  }
}

// 获取状态类型
const getStatusType = (status: string) => {
  switch(status) {
    case '已完成': return 'success'
    case '已支付': return 'primary'
    case '待确认': return 'warning'
    default: return 'info'
  }
}

// 移动端菜单切换
const toggleMobileMenu = () => {
  showMobileMenu.value = !showMobileMenu.value
  // 防止页面滚动
  if (showMobileMenu.value) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = 'auto'
  }
}

// 导航方法
const goToAppointment = () => {
  router.push('/client/appointment')
}

const goToPets = () => {
  router.push('/client/pets')
}

const goToOrders = () => {
  router.push('/client/orders')
}

const goToFeedback = () => {
  router.push('/client/consultation')
}

const goToProfile = () => {
  router.push('/client/profile')
}

const logout = () => {
  userStore.logout()
  router.push('/login')
}

// 点击外部关闭移动端菜单
const handleClickOutside = (event: MouseEvent) => {
  const target = event.target as HTMLElement
  if (!target.closest('.client-header') && showMobileMenu.value) {
    toggleMobileMenu()
  }
}

const viewActivity = (activity: any) => {
  if (activity.type === 'appointment') {
    router.push(`/client/appointment/detail/${activity.id}`)
  } else if (activity.type === 'order') {
    router.push(`/client/orders/detail/${activity.id}`)
  }
}

// 页面加载时获取数据
onMounted(() => {
  // 在实际应用中，这里会从API获取数据
  console.log('客户端首页加载完成')
  // 添加点击外部事件监听
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  // 移除事件监听
  document.removeEventListener('click', handleClickOutside)
  // 恢复页面滚动
  document.body.style.overflow = 'auto'
})
</script>

<style scoped>
.client-home {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 头部样式 */
.client-header {
  background-color: #fff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo h1 {
  color: #409eff;
  font-size: 24px;
  margin: 0;
}

/* 桌面导航 */
.nav-menu {
  display: flex;
  gap: 30px;
}

.nav-item {
  color: #606266;
  font-size: 16px;
  text-decoration: none;
  padding: 5px 0;
  position: relative;
  transition: color 0.3s ease;
}

.nav-item:hover,
.nav-item.active {
  color: #409eff;
}

.nav-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background-color: #409eff;
}

/* 移动端菜单按钮 */
.mobile-menu-btn {
  display: none;
  width: 40px;
  height: 40px;
  border-radius: 4px;
  background-color: #f0f0f0;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  font-size: 18px;
  transition: all 0.3s ease;
}

.mobile-menu-btn:hover {
  background-color: #e0e0e0;
}

/* 移动端导航菜单 */
.mobile-nav-menu {
  display: none;
  position: absolute;
  top: 80px;
  left: 0;
  right: 0;
  background-color: #ffffff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 999;
  padding: 10px 0;
  animation: slideDown 0.3s ease;
}

.mobile-nav-menu .nav-item {
  display: block;
  padding: 15px 20px;
  margin: 0;
  border-bottom: 1px solid #f5f5f5;
}

.mobile-nav-menu .nav-item:last-child {
  border-bottom: none;
}

.mobile-nav-menu .nav-item.active::after {
  display: none;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.user-actions {
  display: flex;
  align-items: center;
}

.user-avatar {
  display: flex;
  align-items: center;
  cursor: pointer;
  gap: 10px;
}

.user-name {
  font-size: 14px;
  color: #606266;
}

/* 主内容区 */
.main-content {
  flex: 1;
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
  width: 100%;
}

/* 欢迎横幅 */
.welcome-banner {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 12px;
  padding: 60px 40px;
  margin-bottom: 30px;
  text-align: center;
}

.welcome-banner h2 {
  font-size: 36px;
  margin-bottom: 10px;
}

.welcome-banner p {
  font-size: 18px;
  margin-bottom: 30px;
  opacity: 0.9;
}

/* 功能卡片 */
.feature-cards {
  margin-bottom: 30px;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.feature-card {
  cursor: pointer;
  transition: transform 0.3s ease;
}

.feature-card:hover {
  transform: translateY(-5px);
}

.card-content {
  text-align: center;
  padding: 20px 0;
}

.card-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  font-size: 32px;
}

.appointment-icon {
  background-color: #e6f4ff;
  color: #409eff;
}

.pet-icon {
  background-color: #f0f9eb;
  color: #67c23a;
}

.order-icon {
  background-color: #fdf6ec;
  color: #e6a23c;
}

.feedback-icon {
  background-color: #fef0f0;
  color: #f56c6c;
}

/* 最近动态 */
.recent-activities {
  margin-bottom: 30px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h3 {
  font-size: 20px;
  margin: 0;
}

.view-more {
  color: #409eff;
  text-decoration: none;
}

/* 健康提醒 */
.health-reminders {
  margin-bottom: 30px;
}

.reminder-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.reminder-card {
  background-color: #f8f9fa;
}

.pet-info {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.pet-details h4 {
  margin: 0 0 5px 0;
  font-size: 18px;
}

.pet-details p {
  margin: 0;
  color: #606266;
}

.reminder-item {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  padding: 10px;
  background-color: #fff3cd;
  border-radius: 4px;
}

.reminder-icon {
  color: #f39c12;
}

/* 优惠活动 */
.promotions {
  margin-bottom: 30px;
}

.promo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.promo-card {
  overflow: hidden;
}

.promo-banner {
  height: 150px;
  background-size: cover;
  background-position: center;
  margin-bottom: 15px;
}

.promo-content h4 {
  margin: 0 0 10px 0;
  font-size: 18px;
}

.promo-content p {
  margin: 0 0 15px 0;
  color: #606266;
  height: 44px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.promo-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
}

.promo-date {
  font-size: 12px;
  color: #909399;
}

/* 底部样式 */
.client-footer {
  background-color: #f8f9fa;
  padding: 40px 0;
  margin-top: auto;
}

.footer-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
}

.footer-links {
  display: flex;
  justify-content: space-around;
  margin-bottom: 30px;
}

.link-group h4 {
  margin: 0 0 15px 0;
  font-size: 16px;
  color: #303133;
}

.link-group a {
  display: block;
  margin-bottom: 10px;
  color: #606266;
  text-decoration: none;
}

.link-group a:hover {
  color: #409eff;
}

.footer-bottom {
  border-top: 1px solid #ebeef5;
  padding-top: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footer-bottom p {
  margin: 0;
  color: #909399;
}

.social-links a {
  margin-left: 20px;
  color: #606266;
  text-decoration: none;
}

.social-links a:hover {
  color: #409eff;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header-content {
    padding: 0 15px;
    height: 60px;
  }
  
  .logo h1 {
    font-size: 20px;
  }
  
  .nav-menu {
    display: none;
  }
  
  .mobile-menu-btn {
    display: flex;
  }
  
  .mobile-nav-menu {
    display: block;
    top: 60px;
  }
  
  .user-name {
    display: none;
  }
  
  .welcome-banner {
    padding: 40px 20px;
  }
  
  .welcome-banner h2 {
    font-size: 28px;
  }
  
  .banner-image {
    margin-top: 20px;
  }
  
  .banner-image img {
    width: 150px;
    height: auto;
  }
  
  .feature-grid,
  .reminder-grid,
  .promo-grid {
    grid-template-columns: 1fr;
  }
  
  .footer-links {
    flex-direction: column;
    gap: 20px;
  }
  
  .footer-bottom {
    flex-direction: column;
    gap: 10px;
  }
  
  .main-content {
    padding: 15px;
  }
}

@media (max-width: 480px) {
  .welcome-banner {
    padding: 30px 15px;
  }
  
  .welcome-banner h2 {
    font-size: 24px;
  }
  
  .welcome-banner p {
    font-size: 16px;
  }
  
  .card-icon {
    width: 60px;
    height: 60px;
    font-size: 24px;
  }
  
  .section-header h3 {
    font-size: 18px;
  }
}
</style>