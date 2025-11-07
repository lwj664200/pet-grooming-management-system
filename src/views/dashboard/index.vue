<template>
  <div class="dashboard-container">
    <div class="dashboard-header">
      <h1>Hi {{ userName }}, 欢迎回来</h1>
      <p>这是您的店铺运营概览</p>
    </div>
    
    <!-- 数据卡片区域 -->
    <div class="stats-card-container">
      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :md="6">
          <el-card class="stats-card" shadow="hover">
            <div class="stats-content">
              <div class="stats-icon primary">
                <el-icon><el-icon-Pets /></el-icon>
              </div>
              <div class="stats-info">
                <p class="stats-label">今日预约</p>
                <h3 class="stats-value">{{ todayAppointments }}</h3>
                <p class="stats-change" :class="{ positive: appointmentChange > 0 }">
                  <el-icon v-if="appointmentChange > 0"><el-icon-CaretTop /></el-icon>
                  <el-icon v-else-if="appointmentChange < 0"><el-icon-CaretBottom /></el-icon>
                  <span>{{ Math.abs(appointmentChange) }}% 较昨日</span>
                </p>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <el-col :xs="24" :sm="12" :md="6">
          <el-card class="stats-card" shadow="hover">
            <div class="stats-content">
              <div class="stats-icon success">
                <el-icon><el-icon-Money /></el-icon>
              </div>
              <div class="stats-info">
                <p class="stats-label">今日收入</p>
                <h3 class="stats-value">¥{{ todayRevenue.toLocaleString() }}</h3>
                <p class="stats-change" :class="{ positive: revenueChange > 0 }">
                  <el-icon v-if="revenueChange > 0"><el-icon-CaretTop /></el-icon>
                  <el-icon v-else-if="revenueChange < 0"><el-icon-CaretBottom /></el-icon>
                  <span>{{ Math.abs(revenueChange) }}% 较昨日</span>
                </p>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <el-col :xs="24" :sm="12" :md="6">
          <el-card class="stats-card" shadow="hover">
            <div class="stats-content">
              <div class="stats-icon warning">
                <el-icon><el-icon-User /></el-icon>
              </div>
              <div class="stats-info">
                <p class="stats-label">今日客户</p>
                <h3 class="stats-value">{{ todayCustomers }}</h3>
                <p class="stats-detail">{{ newCustomers }} 位新客户</p>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <el-col :xs="24" :sm="12" :md="6">
          <el-card class="stats-card" shadow="hover">
            <div class="stats-content">
              <div class="stats-icon danger">
                <el-icon><el-icon-ShoppingCart /></el-icon>
              </div>
              <div class="stats-info">
                <p class="stats-label">商品销量</p>
                <h3 class="stats-value">{{ todaySales }}</h3>
                <p class="stats-detail">¥{{ salesRevenue.toLocaleString() }} 销售额</p>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
    
    <!-- 图表区域 -->
    <div class="charts-container">
      <el-row :gutter="20">
        <!-- 营收趋势图 -->
        <el-col :xs="24" :lg="12">
          <el-card class="chart-card" shadow="hover">
            <template #header>
              <div class="card-header">
                <span>营收趋势分析</span>
                <el-select v-model="timeRange" size="small" @change="handleTimeRangeChange">
                  <el-option label="近7天" value="7days" />
                  <el-option label="近30天" value="30days" />
                  <el-option label="近3个月" value="90days" />
                </el-select>
              </div>
            </template>
            <div class="chart-content">
              <div ref="revenueChartRef" class="chart" :style="{ height: '300px' }" />
            </div>
          </el-card>
        </el-col>
        
        <!-- 服务类型占比 -->
        <el-col :xs="24" :lg="12">
          <el-card class="chart-card" shadow="hover">
            <template #header>
              <div class="card-header">
                <span>服务类型占比</span>
                <el-button size="small" type="text">详情</el-button>
              </div>
            </template>
            <div class="chart-content">
              <div ref="serviceChartRef" class="chart" :style="{ height: '300px' }" />
            </div>
          </el-card>
        </el-col>
        
        <!-- 热门服务排行 -->
        <el-col :xs="24" :lg="12">
          <el-card class="chart-card" shadow="hover">
            <template #header>
              <div class="card-header">
                <span>热门服务排行</span>
                <el-button size="small" type="text">查看全部</el-button>
              </div>
            </template>
            <div class="chart-content">
              <div ref="hotServicesChartRef" class="chart" :style="{ height: '300px' }" />
            </div>
          </el-card>
        </el-col>
        
        <!-- 客户类型分布 -->
        <el-col :xs="24" :lg="12">
          <el-card class="chart-card" shadow="hover">
            <template #header>
              <div class="card-header">
                <span>客户类型分布</span>
                <el-button size="small" type="text">详情</el-button>
              </div>
            </template>
            <div class="chart-content">
              <div ref="customerTypeChartRef" class="chart" :style="{ height: '300px' }" />
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
    
    <!-- 最近活动区域 -->
    <div class="recent-activities">
      <el-card class="activity-card" shadow="hover">
        <template #header>
          <div class="card-header">
            <span>今日重要提醒</span>
            <el-button size="small" type="text">全部</el-button>
          </div>
        </template>
        <div class="activity-list">
          <div v-for="activity in activities" :key="activity.id" class="activity-item">
            <div class="activity-icon" :class="activity.type">
              <el-icon><component :is="activity.icon" /></el-icon>
            </div>
            <div class="activity-content">
              <p class="activity-title">{{ activity.title }}</p>
              <p class="activity-time">{{ activity.time }}</p>
            </div>
            <div class="activity-action">
              <el-button size="small" type="text" @click="handleActivityAction(activity)">
                {{ activity.action }}
              </el-button>
            </div>
          </div>
        </div>
      </el-card>
    </div>
    
    <!-- 今日预约列表 -->
    <div class="todays-appointments">
      <el-card class="appointment-card" shadow="hover">
        <template #header>
          <div class="card-header">
            <span>今日预约</span>
            <el-button type="primary" size="small" @click="navigateToAppointments">
              <el-icon><el-icon-Plus /></el-icon>
              新增预约
            </el-button>
          </div>
        </template>
        <el-table :data="todaysAppointmentList" style="width: 100%" stripe>
          <el-table-column prop="time" label="时间" width="100" />
          <el-table-column prop="petName" label="宠物" min-width="80">
            <template #default="scope">
              <div class="pet-info">
                <el-avatar :size="36" :src="scope.row.avatar || ''" class="pet-avatar">
                  {{ scope.row.petName.charAt(0) }}
                </el-avatar>
                <span>{{ scope.row.petName }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="services" label="服务项目" min-width="150" />
          <el-table-column prop="customerName" label="客户" min-width="100" />
          <el-table-column prop="staffName" label="美容师" min-width="100" />
          <el-table-column prop="status" label="状态" min-width="80">
            <template #default="scope">
              <el-tag :type="getStatusType(scope.row.status)">
                {{ getStatusText(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120" fixed="right">
            <template #default="scope">
              <el-button type="text" size="small" @click="handleViewAppointment(scope.row.id)">
                查看
              </el-button>
              <el-button type="text" size="small" @click="handleEditAppointment(scope.row.id)">
                编辑
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/modules/user'
import * as echarts from 'echarts'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

// 引入Element Plus图标
const ElIconPets = ElementPlusIconsVue.User
const ElIconMoney = ElementPlusIconsVue.Money
const ElIconUser = ElementPlusIconsVue.User
const ElIconShoppingCart = ElementPlusIconsVue.ShoppingCart
const ElIconCaretTop = ElementPlusIconsVue.CaretTop
const ElIconCaretBottom = ElementPlusIconsVue.CaretBottom
const ElIconPlus = ElementPlusIconsVue.Plus
const ElIconBell = ElementPlusIconsVue.Bell
const ElIconTimer = ElementPlusIconsVue.Timer
const ElIconWarning = ElementPlusIconsVue.Warning
const ElIconCheck = ElementPlusIconsVue.Check

const router = useRouter()
const userStore = useUserStore()

// 响应式数据
const timeRange = ref('7days')

// 图表引用
const revenueChartRef = ref<HTMLElement>()
const serviceChartRef = ref<HTMLElement>()
const hotServicesChartRef = ref<HTMLElement>()
const customerTypeChartRef = ref<HTMLElement>()

// 图表实例
let revenueChart: echarts.ECharts
let serviceChart: echarts.ECharts
let hotServicesChart: echarts.ECharts
let customerTypeChart: echarts.ECharts

// 计算属性
const userName = computed(() => userStore.userInfo?.name || '管理员')

// 模拟数据
const todayAppointments = ref(15)
const appointmentChange = ref(23)
const todayRevenue = ref(14243)
const revenueChange = ref(28)
const todayCustomers = ref(45)
const newCustomers = ref(12)
const todaySales = ref(68)
const salesRevenue = ref(3650)

// 今日预约列表数据
const todaysAppointmentList = ref([
  {
    id: 1,
    time: '10:00',
    petName: '小白',
    petType: 'dog',
    avatar: '',
    services: '洗澡 + 剪毛 + SPA',
    customerName: '李先生',
    staffName: '王美容师',
    status: 'pending'
  },
  {
    id: 2,
    time: '11:00',
    petName: '咪咪',
    petType: 'cat',
    avatar: '',
    services: '洗澡 + 剪指甲',
    customerName: '张女士',
    staffName: '刘美容师',
    status: 'confirmed'
  },
  {
    id: 3,
    time: '14:00',
    petName: '旺财',
    petType: 'dog',
    avatar: '',
    services: '全身修剪 + 洗护',
    customerName: '赵先生',
    staffName: '王美容师',
    status: 'pending'
  },
  {
    id: 4,
    time: '15:30',
    petName: '球球',
    petType: 'dog',
    avatar: '',
    services: '洗澡 + 造型',
    customerName: '陈女士',
    staffName: '李美容师',
    status: 'pending'
  }
])

// 今日活动提醒
const activities = ref([
  {
    id: 1,
    title: '客户张先生的宠物需要接种疫苗',
    time: '10:30',
    type: 'warning',
    icon: ElIconWarning,
    action: '处理'
  },
  {
    id: 2,
    title: '李美容师请假申请待审批',
    time: '昨天',
    type: 'primary',
    icon: ElIconBell,
    action: '审批'
  },
  {
    id: 3,
    title: '宠物沐浴露库存不足',
    time: '2小时前',
    type: 'danger',
    icon: ElIconWarning,
    action: '补货'
  },
  {
    id: 4,
    title: '今日业绩目标已完成80%',
    time: '刚刚',
    type: 'success',
    icon: ElIconCheck,
    action: '查看'
  }
])

// 方法
// 获取预约状态对应的标签类型
const getStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: 'warning',
    confirmed: 'primary',
    in_service: 'info',
    completed: 'success',
    cancelled: 'danger'
  }
  return statusMap[status] || 'info'
}

// 获取预约状态文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待确认',
    confirmed: '已确认',
    in_service: '服务中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || status
}

// 处理时间范围变化
const handleTimeRangeChange = () => {
  // 更新图表数据
  updateRevenueChart()
}

// 处理活动操作
const handleActivityAction = (activity: any) => {
  console.log('Activity action:', activity)
  // 根据活动类型跳转到相应页面
  if (activity.type === 'warning' && activity.title.includes('疫苗')) {
    router.push('/pet')
  } else if (activity.type === 'primary' && activity.title.includes('请假')) {
    router.push('/schedule')
  } else if (activity.type === 'danger' && activity.title.includes('库存')) {
    router.push('/inventory')
  }
}

// 查看预约详情/编辑预约
const handleViewAppointment = (id: number) => {
  router.push(`/appointment?id=${id}&mode=detail`)
}

// 编辑预约
const handleEditAppointment = (id: number) => {
  router.push(`/appointment?id=${id}&mode=edit`)
}

// 跳转到预约管理页面
const navigateToAppointments = () => {
  router.push('/appointment')
}

// 初始化营收趋势图表
const initRevenueChart = () => {
  if (!revenueChartRef.value) return
  
  revenueChart = echarts.init(revenueChartRef.value)
  updateRevenueChart()
}

// 更新营收趋势图表
const updateRevenueChart = () => {
  // 根据时间范围生成不同的数据
  let dates: string[] = []
  let serviceRevenue: number[] = []
  let productRevenue: number[] = []
  
  if (timeRange.value === '7days') {
    dates = ['1/19', '1/20', '1/21', '1/22', '1/23', '1/24', '1/25']
    serviceRevenue = [8500, 9200, 10500, 9800, 12500, 13800, 14243]
    productRevenue = [2300, 2800, 3100, 2900, 3500, 3650, 3800]
  } else if (timeRange.value === '30days') {
    // 生成30天的数据
    dates = Array.from({ length: 30 }, (_, i) => `${1}/${20 + i}`)
    serviceRevenue = Array.from({ length: 30 }, () => Math.floor(Math.random() * 5000) + 8000)
    productRevenue = Array.from({ length: 30 }, () => Math.floor(Math.random() * 2000) + 2000)
  } else {
    // 生成90天的数据（简化为按周显示）
    dates = Array.from({ length: 13 }, (_, i) => `第${i + 1}周`)
    serviceRevenue = Array.from({ length: 13 }, () => Math.floor(Math.random() * 10000) + 40000)
    productRevenue = Array.from({ length: 13 }, () => Math.floor(Math.random() * 5000) + 15000)
  }
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['服务收入', '商品收入']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dates
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '¥{value}'
      }
    },
    series: [
      {
        name: '服务收入',
        type: 'line',
        stack: 'Total',
        smooth: true,
        data: serviceRevenue,
        lineStyle: {
          color: '#1890ff'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: 'rgba(24, 144, 255, 0.3)'
            },
            {
              offset: 1,
              color: 'rgba(24, 144, 255, 0.1)'
            }
          ])
        }
      },
      {
        name: '商品收入',
        type: 'line',
        stack: 'Total',
        smooth: true,
        data: productRevenue,
        lineStyle: {
          color: '#52c41a'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: 'rgba(82, 196, 26, 0.3)'
            },
            {
              offset: 1,
              color: 'rgba(82, 196, 26, 0.1)'
            }
          ])
        }
      }
    ]
  }
  
  revenueChart.setOption(option)
}

// 初始化服务类型占比图表
const initServiceChart = () => {
  if (!serviceChartRef.value) return
  
  serviceChart = echarts.init(serviceChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle'
    },
    series: [
      {
        name: '服务类型',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['60%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: '18',
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: 35, name: '洗澡', itemStyle: { color: '#1890ff' } },
          { value: 25, name: '剪毛', itemStyle: { color: '#52c41a' } },
          { value: 15, name: 'SPA', itemStyle: { color: '#faad14' } },
          { value: 10, name: '造型', itemStyle: { color: '#f5222d' } },
          { value: 15, name: '其他', itemStyle: { color: '#722ed1' } }
        ]
      }
    ]
  }
  
  serviceChart.setOption(option)
}

// 初始化热门服务排行图表
const initHotServicesChart = () => {
  if (!hotServicesChartRef.value) return
  
  hotServicesChart = echarts.init(hotServicesChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}单'
      }
    },
    yAxis: {
      type: 'category',
      data: ['全身洗护', '基础洗澡', '精剪造型', '宠物SPA', '指甲护理']
    },
    series: [
      {
        name: '订单量',
        type: 'bar',
        data: [186, 235, 158, 95, 78],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        },
        label: {
          show: true,
          position: 'right',
          formatter: '{c}单'
        }
      }
    ]
  }
  
  hotServicesChart.setOption(option)
}

// 初始化客户类型分布图表
const initCustomerTypeChart = () => {
  if (!customerTypeChartRef.value) return
  
  customerTypeChart = echarts.init(customerTypeChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      bottom: '0%',
      left: 'center'
    },
    series: [
      {
        name: '客户类型',
        type: 'pie',
        radius: ['50%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: true,
          formatter: '{b}\n{d}%'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: '20',
            fontWeight: 'bold'
          }
        },
        data: [
          { value: 45, name: '普通会员', itemStyle: { color: '#1890ff' } },
          { value: 30, name: '银卡会员', itemStyle: { color: '#52c41a' } },
          { value: 15, name: '金卡会员', itemStyle: { color: '#faad14' } },
          { value: 10, name: '钻石会员', itemStyle: { color: '#f5222d' } }
        ]
      }
    ]
  }
  
  customerTypeChart.setOption(option)
}

// 处理窗口大小变化
const handleResize = () => {
  revenueChart?.resize()
  serviceChart?.resize()
  hotServicesChart?.resize()
  customerTypeChart?.resize()
}

// 生命周期
onMounted(async () => {
  await nextTick()
  
  // 初始化图表
  initRevenueChart()
  initServiceChart()
  initHotServicesChart()
  initCustomerTypeChart()
  
  // 添加窗口大小变化监听
  window.addEventListener('resize', handleResize)
})

// 组件卸载时清理
const cleanup = () => {
  window.removeEventListener('resize', handleResize)
  revenueChart?.dispose()
  serviceChart?.dispose()
  hotServicesChart?.dispose()
  customerTypeChart?.dispose()
}

// 导出清理函数供组件卸载时使用
defineExpose({
  cleanup
})
</script>

<style scoped>
.dashboard-container {
  padding: 0;
}

.dashboard-header {
  margin-bottom: 24px;
}

.dashboard-header h1 {
  margin: 0 0 8px 0;
  font-size: 28px;
  font-weight: 600;
  color: #333;
}

.dashboard-header p {
  margin: 0;
  font-size: 16px;
  color: #666;
}

/* 统计卡片样式 */
.stats-card-container {
  margin-bottom: 24px;
}

.stats-card {
  height: 100%;
  transition: all 0.3s ease;
}

.stats-card:hover {
  transform: translateY(-5px);
}

.stats-content {
  display: flex;
  align-items: center;
}

.stats-icon {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  margin-right: 16px;
}

.stats-icon.primary {
  background-color: rgba(24, 144, 255, 0.1);
  color: #1890ff;
}

.stats-icon.success {
  background-color: rgba(82, 196, 26, 0.1);
  color: #52c41a;
}

.stats-icon.warning {
  background-color: rgba(250, 173, 20, 0.1);
  color: #faad14;
}

.stats-icon.danger {
  background-color: rgba(245, 34, 45, 0.1);
  color: #f5222d;
}

.stats-info .stats-label {
  font-size: 14px;
  color: #909399;
  margin: 0 0 4px 0;
}

.stats-info .stats-value {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0 0 4px 0;
}

.stats-change {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.stats-change.positive {
  color: #52c41a;
}

.stats-detail {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

/* 图表容器样式 */
.charts-container {
  margin-bottom: 24px;
}

.chart-card {
  height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-content {
  position: relative;
}

.chart {
  width: 100%;
}

/* 活动列表样式 */
.recent-activities {
  margin-bottom: 24px;
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.activity-item {
  display: flex;
  align-items: center;
  padding: 12px;
  background-color: #f5f7fa;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.activity-item:hover {
  background-color: #e6f7ff;
}

.activity-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  margin-right: 16px;
}

.activity-icon.primary {
  background-color: rgba(24, 144, 255, 0.1);
  color: #1890ff;
}

.activity-icon.success {
  background-color: rgba(82, 196, 26, 0.1);
  color: #52c41a;
}

.activity-icon.warning {
  background-color: rgba(250, 173, 20, 0.1);
  color: #faad14;
}

.activity-icon.danger {
  background-color: rgba(245, 34, 45, 0.1);
  color: #f5222d;
}

.activity-content {
  flex: 1;
}

.activity-title {
  font-size: 14px;
  color: #333;
  margin: 0 0 4px 0;
}

.activity-time {
  font-size: 12px;
  color: #909399;
  margin: 0;
}

.activity-action {
  margin-left: 16px;
}

/* 预约列表样式 */
.todays-appointments {
  margin-bottom: 24px;
}

.pet-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pet-avatar {
  background-color: #f0f2f5;
}

/* 响应式设计 */
@media screen and (max-width: 768px) {
  .dashboard-header h1 {
    font-size: 24px;
  }
  
  .stats-content {
    flex-direction: column;
    text-align: center;
  }
  
  .stats-icon {
    margin-right: 0;
    margin-bottom: 12px;
  }
  
  .activity-item {
    flex-direction: column;
    text-align: center;
    gap: 12px;
  }
  
  .activity-icon {
    margin-right: 0;
  }
  
  .activity-action {
    margin-left: 0;
  }
}
</style>