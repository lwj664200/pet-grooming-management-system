<template>
  <div class="analytics-management">
    <!-- 头部操作区 -->
    <div class="header">
      <h1>数据分析</h1>
      <div class="header-actions">
        <el-button type="primary" @click="handleRefreshData">
          <el-icon><Refresh /></el-icon>
          刷新数据
        </el-button>
        <el-button @click="handleExportReport">
          <el-icon><Download /></el-icon>
          导出报告
        </el-button>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="width: 240px"
          @change="handleDateRangeChange"
        />
      </div>
    </div>

    <!-- 关键指标卡片 -->
    <div class="key-metrics">
      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon primary">
            <el-icon><Calendar /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ totalAppointments }}</div>
            <div class="metric-label">总预约数</div>
            <div class="metric-change" :class="{ positive: appointmentChange > 0, negative: appointmentChange < 0 }">
              <el-icon v-if="appointmentChange > 0"><CaretTop /></el-icon>
              <el-icon v-else-if="appointmentChange < 0"><CaretBottom /></el-icon>
              <span>{{ Math.abs(appointmentChange) }}% {{ appointmentChange > 0 ? '↑' : '↓' }}</span>
            </div>
          </div>
        </div>
      </el-card>
      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon success">
            <el-icon><User /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ totalCustomers }}</div>
            <div class="metric-label">总客户数</div>
            <div class="metric-change" :class="{ positive: customerChange > 0, negative: customerChange < 0 }">
              <el-icon v-if="customerChange > 0"><CaretTop /></el-icon>
              <el-icon v-else-if="customerChange < 0"><CaretBottom /></el-icon>
              <span>{{ Math.abs(customerChange) }}% {{ customerChange > 0 ? '↑' : '↓' }}</span>
            </div>
          </div>
        </div>
      </el-card>
      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon warning">
            <el-icon><ShoppingCart /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">¥{{ totalRevenue.toLocaleString() }}</div>
            <div class="metric-label">总收入</div>
            <div class="metric-change" :class="{ positive: revenueChange > 0, negative: revenueChange < 0 }">
              <el-icon v-if="revenueChange > 0"><CaretTop /></el-icon>
              <el-icon v-else-if="revenueChange < 0"><CaretBottom /></el-icon>
              <span>{{ Math.abs(revenueChange) }}% {{ revenueChange > 0 ? '↑' : '↓' }}</span>
            </div>
          </div>
        </div>
      </el-card>
      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-icon info">
            <el-icon><Star /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ avgRating.toFixed(1) }}/5</div>
            <div class="metric-label">平均评分</div>
            <div class="metric-rating">
              <el-rate
                :model-value="avgRating"
                disabled
                :max="5"
                :precision="0.1"
                size="small"
              />
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 数据图表区域 -->
    <div class="charts-container">
      <!-- 预约趋势图 -->
      <el-card class="chart-card">
        <template #header>
          <div class="chart-header">
            <span>预约趋势</span>
            <el-select v-model="chartTimeRange" @change="handleTimeRangeChange" style="width: 120px;">
              <el-option label="近7天" value="7days" />
              <el-option label="近30天" value="30days" />
              <el-option label="近90天" value="90days" />
              <el-option label="近1年" value="1year" />
            </el-select>
          </div>
        </template>
        <div class="chart-content">
          <canvas id="appointmentTrendChart" height="300"></canvas>
        </div>
      </el-card>

      <!-- 收入分析图 -->
      <el-card class="chart-card">
        <template #header>
          <div class="chart-header">
            <span>收入分析</span>
            <el-select v-model="revenueType" @change="handleRevenueTypeChange" style="width: 120px;">
              <el-option label="按日" value="daily" />
              <el-option label="按月" value="monthly" />
              <el-option label="按季度" value="quarterly" />
            </el-select>
          </div>
        </template>
        <div class="chart-content">
          <canvas id="revenueChart" height="300"></canvas>
        </div>
      </el-card>

      <!-- 客户增长和服务类型分布 -->
      <div class="chart-row">
        <el-card class="chart-card half-width">
          <template #header>
            <div class="chart-header">
              <span>客户增长</span>
            </div>
          </template>
          <div class="chart-content">
            <canvas id="customerGrowthChart" height="300"></canvas>
          </div>
        </el-card>
        <el-card class="chart-card half-width">
          <template #header>
            <div class="chart-header">
              <span>服务类型分布</span>
            </div>
          </template>
          <div class="chart-content">
            <canvas id="serviceTypeChart" height="300"></canvas>
          </div>
        </el-card>
      </div>

      <!-- 热门宠物和员工绩效 -->
      <div class="chart-row">
        <el-card class="chart-card half-width">
          <template #header>
            <div class="chart-header">
              <span>热门宠物类型</span>
            </div>
          </template>
          <div class="chart-content">
            <canvas id="popularPetsChart" height="300"></canvas>
          </div>
        </el-card>
        <el-card class="chart-card half-width">
          <template #header>
            <div class="chart-header">
              <span>员工绩效排名</span>
            </div>
          </template>
          <div class="chart-content">
            <canvas id="staffPerformanceChart" height="300"></canvas>
          </div>
        </el-card>
      </div>
    </div>

    <!-- 详细数据表格 -->
    <el-card class="table-card">
      <template #header>
        <div class="table-header">
          <span>最近交易明细</span>
        </div>
      </template>
      <el-table
        v-loading="transactionLoading"
        :data="transactionList"
        style="width: 100%"
      >
        <el-table-column prop="id" label="订单编号" width="180" />
        <el-table-column prop="date" label="交易日期" width="150" />
        <el-table-column prop="customerName" label="客户姓名" width="120" />
        <el-table-column prop="petName" label="宠物名称" width="120" />
        <el-table-column prop="serviceType" label="服务类型" width="120" />
        <el-table-column prop="staffName" label="服务员工" width="120" />
        <el-table-column prop="amount" label="交易金额" width="120">
          <template #default="scope">
            <span class="amount-text">¥{{ scope.row.amount.toLocaleString() }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="rating" label="客户评分" width="100">
          <template #default="scope">
            <div class="rating">
              <el-rate
                :model-value="scope.row.rating"
                disabled
                :max="5"
                size="small"
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="交易状态" width="100">
          <template #default="scope">
            <el-tag
              v-if="scope.row.status === 'completed'"
              type="success"
            >
              已完成
            </el-tag>
            <el-tag
              v-else-if="scope.row.status === 'pending'"
              type="warning"
            >
              进行中
            </el-tag>
            <el-tag
              v-else-if="scope.row.status === 'cancelled'"
              type="danger"
            >
              已取消
            </el-tag>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="transactionPagination.currentPage"
          v-model:page-size="transactionPagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="transactionPagination.total"
          @size-change="handleTransactionSizeChange"
          @current-change="handleTransactionCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue';
import { ElMessage } from 'element-plus';
import {
  Refresh,
  Download,
  Calendar,
  User,
  ShoppingCart,
  Star,
  CaretTop,
  CaretBottom
} from '@element-plus/icons-vue';
import Chart from 'chart.js/auto';

// 定义数据类型
interface Transaction {
  id: string;
  date: string;
  customerName: string;
  petName: string;
  serviceType: string;
  staffName: string;
  amount: number;
  rating: number;
  status: string;
}

// 状态定义
const loading = ref(false);
const transactionLoading = ref(false);
const dateRange = ref<string[]>([]);
const chartTimeRange = ref('30days');
const revenueType = ref('monthly');

// 图表实例
let appointmentTrendChart: Chart | null = null;
let revenueChart: Chart | null = null;
let customerGrowthChart: Chart | null = null;
let serviceTypeChart: Chart | null = null;
let popularPetsChart: Chart | null = null;
let staffPerformanceChart: Chart | null = null;

// 交易数据分页
const transactionPagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
});

// 模拟数据
const totalAppointments = ref(258);
const totalCustomers = ref(186);
const totalRevenue = ref(89500);
const avgRating = ref(4.6);
const appointmentChange = ref(12.5);
const customerChange = ref(8.3);
const revenueChange = ref(15.8);

// 交易列表
const transactionList = ref<Transaction[]>([]);

// 生成日期数组
const generateDateArray = (days: number): string[] => {
  const dates: string[] = [];
  const today = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    dates.push(date.toLocaleDateString('zh-CN'));
  }
  
  return dates;
};

// 生成随机数据
const generateRandomData = (count: number, min: number, max: number): number[] => {
  return Array.from({ length: count }, () => 
    Math.floor(Math.random() * (max - min + 1)) + min
  );
};

// 初始化图表
const initCharts = () => {
  // 预约趋势图
  const appointmentCtx = document.getElementById('appointmentTrendChart') as HTMLCanvasElement;
  appointmentTrendChart = new Chart(appointmentCtx, {
    type: 'line',
    data: {
      labels: generateDateArray(30),
      datasets: [
        {
          label: '预约数量',
          data: generateRandomData(30, 5, 15),
          borderColor: '#409eff',
          backgroundColor: 'rgba(64, 158, 255, 0.1)',
          tension: 0.4,
          fill: true
        },
        {
          label: '实际到店',
          data: generateRandomData(30, 4, 12),
          borderColor: '#67c23a',
          backgroundColor: 'rgba(103, 194, 58, 0.1)',
          tension: 0.4,
          fill: true
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top'
        },
        tooltip: {
          mode: 'index',
          intersect: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 5
          }
        }
      }
    }
  });

  // 收入分析图
  const revenueCtx = document.getElementById('revenueChart') as HTMLCanvasElement;
  revenueChart = new Chart(revenueCtx, {
    type: 'bar',
    data: {
      labels: ['1月', '2月', '3月', '4月', '5月', '6月'],
      datasets: [
        {
          label: '美容服务',
          data: [12500, 14200, 16800, 15500, 17200, 19500],
          backgroundColor: 'rgba(64, 158, 255, 0.8)'
        },
        {
          label: '商品销售',
          data: [8500, 9200, 10500, 11200, 12800, 13500],
          backgroundColor: 'rgba(103, 194, 58, 0.8)'
        },
        {
          label: '其他服务',
          data: [3200, 3800, 4200, 4500, 4800, 5200],
          backgroundColor: 'rgba(245, 108, 108, 0.8)'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top'
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return '¥' + value.toLocaleString();
            }
          }
        }
      }
    }
  });

  // 客户增长图
  const customerCtx = document.getElementById('customerGrowthChart') as HTMLCanvasElement;
  customerGrowthChart = new Chart(customerCtx, {
    type: 'line',
    data: {
      labels: ['1月', '2月', '3月', '4月', '5月', '6月'],
      datasets: [
        {
          label: '新客户',
          data: [15, 22, 28, 35, 42, 38],
          borderColor: '#409eff',
          backgroundColor: 'rgba(64, 158, 255, 0.1)',
          tension: 0.4,
          fill: true
        },
        {
          label: '老客户',
          data: [45, 52, 60, 68, 75, 82],
          borderColor: '#67c23a',
          backgroundColor: 'rgba(103, 194, 58, 0.1)',
          tension: 0.4,
          fill: true
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top'
        }
      },
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  });

  // 服务类型分布图
  const serviceTypeCtx = document.getElementById('serviceTypeChart') as HTMLCanvasElement;
  serviceTypeChart = new Chart(serviceTypeCtx, {
    type: 'pie',
    data: {
      labels: ['基础洗护', '造型修剪', 'SPA护理', '健康检查', '其他服务'],
      datasets: [
        {
          data: [45, 25, 15, 10, 5],
          backgroundColor: [
            '#409eff',
            '#67c23a',
            '#e6a23c',
            '#f56c6c',
            '#909399'
          ],
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right'
        }
      }
    }
  });

  // 热门宠物类型图
  const popularPetsCtx = document.getElementById('popularPetsChart') as HTMLCanvasElement;
  popularPetsChart = new Chart(popularPetsCtx, {
    type: 'doughnut',
    data: {
      labels: ['泰迪', '金毛', '比熊', '柯基', '布偶猫', '英短猫', '其他'],
      datasets: [
        {
          data: [30, 20, 15, 10, 8, 7, 10],
          backgroundColor: [
            '#409eff',
            '#67c23a',
            '#e6a23c',
            '#f56c6c',
            '#909399',
            '#c0c4cc',
            '#dcdfe6'
          ],
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right'
        }
      }
    }
  });

  // 员工绩效排名图
  const staffPerformanceCtx = document.getElementById('staffPerformanceChart') as HTMLCanvasElement;
  staffPerformanceChart = new Chart(staffPerformanceCtx, {
    type: 'horizontalBar',
    data: {
      labels: ['李四', '赵六', '王五', '钱七'],
      datasets: [
        {
          label: '服务次数',
          data: [45, 38, 25, 15],
          backgroundColor: 'rgba(64, 158, 255, 0.8)'
        },
        {
          label: '平均评分×10',
          data: [48, 42, 45, 38],
          backgroundColor: 'rgba(103, 194, 58, 0.8)'
        }
      ]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top'
        }
      },
      scales: {
        x: {
          beginAtZero: true
        }
      }
    }
  });
};

// 销毁图表
const destroyCharts = () => {
  appointmentTrendChart?.destroy();
  revenueChart?.destroy();
  customerGrowthChart?.destroy();
  serviceTypeChart?.destroy();
  popularPetsChart?.destroy();
  staffPerformanceChart?.destroy();
};

// 加载交易数据
const loadTransactionData = () => {
  transactionLoading.value = true;
  
  // 模拟API调用
  setTimeout(() => {
    transactionList.value = [
      {
        id: 'TXN20230615001',
        date: '2023-06-15 10:30',
        customerName: '张先生',
        petName: '贝贝',
        serviceType: '造型修剪',
        staffName: '李四',
        amount: 280,
        rating: 5,
        status: 'completed'
      },
      {
        id: 'TXN20230615002',
        date: '2023-06-15 11:15',
        customerName: '李女士',
        petName: '豆豆',
        serviceType: '基础洗护',
        staffName: '赵六',
        amount: 120,
        rating: 4,
        status: 'completed'
      },
      {
        id: 'TXN20230615003',
        date: '2023-06-15 14:00',
        customerName: '王先生',
        petName: '毛毛',
        serviceType: 'SPA护理',
        staffName: '李四',
        amount: 380,
        rating: 5,
        status: 'completed'
      },
      {
        id: 'TXN20230615004',
        date: '2023-06-15 15:30',
        customerName: '陈女士',
        petName: '咪咪',
        serviceType: '健康检查',
        staffName: '王五',
        amount: 150,
        rating: 4,
        status: 'completed'
      },
      {
        id: 'TXN20230615005',
        date: '2023-06-15 16:45',
        customerName: '刘先生',
        petName: '多多',
        serviceType: '造型修剪',
        staffName: '赵六',
        amount: 260,
        rating: 5,
        status: 'completed'
      },
      {
        id: 'TXN20230616001',
        date: '2023-06-16 09:30',
        customerName: '张先生',
        petName: '贝贝',
        serviceType: '商品购买',
        staffName: '王五',
        amount: 180,
        rating: 0,
        status: 'completed'
      },
      {
        id: 'TXN20230616002',
        date: '2023-06-16 10:30',
        customerName: '杨女士',
        petName: '小白',
        serviceType: '基础洗护',
        staffName: '李四',
        amount: 120,
        rating: 0,
        status: 'pending'
      },
      {
        id: 'TXN20230616003',
        date: '2023-06-16 11:30',
        customerName: '黄先生',
        petName: '大黄',
        serviceType: '造型修剪',
        staffName: '赵六',
        amount: 280,
        rating: 0,
        status: 'pending'
      },
      {
        id: 'TXN20230616004',
        date: '2023-06-16 13:30',
        customerName: '周女士',
        petName: '花花',
        serviceType: 'SPA护理',
        staffName: '李四',
        amount: 380,
        rating: 0,
        status: 'pending'
      },
      {
        id: 'TXN20230616005',
        date: '2023-06-16 15:00',
        customerName: '郑先生',
        petName: '小黑',
        serviceType: '基础洗护',
        staffName: '赵六',
        amount: 120,
        rating: 0,
        status: 'cancelled'
      }
    ];
    
    transactionPagination.total = transactionList.value.length;
    transactionLoading.value = false;
  }, 500);
};

// 刷新数据
const handleRefreshData = () => {
  loading.value = true;
  
  // 模拟数据刷新
  setTimeout(() => {
    // 更新关键指标
    totalAppointments.value += Math.floor(Math.random() * 10);
    totalCustomers.value += Math.floor(Math.random() * 5);
    totalRevenue.value += Math.floor(Math.random() * 5000);
    avgRating.value = Math.min(5, avgRating.value + (Math.random() - 0.5) * 0.2);
    
    // 重新加载图表和交易数据
    destroyCharts();
    initCharts();
    loadTransactionData();
    
    ElMessage.success('数据刷新成功');
    loading.value = false;
  }, 800);
};

// 导出报告
const handleExportReport = () => {
  ElMessage.info('导出报告功能开发中');
};

// 日期范围变化
const handleDateRangeChange = () => {
  // 根据日期范围筛选数据
  ElMessage.info('日期筛选功能开发中');
};

// 时间范围变化
const handleTimeRangeChange = () => {
  // 更新预约趋势图
  if (appointmentTrendChart) {
    let days = 30;
    if (chartTimeRange.value === '7days') days = 7;
    else if (chartTimeRange.value === '90days') days = 90;
    else if (chartTimeRange.value === '1year') days = 365;
    
    appointmentTrendChart.data.labels = generateDateArray(days);
    appointmentTrendChart.data.datasets[0].data = generateRandomData(days, 5, 15);
    appointmentTrendChart.data.datasets[1].data = generateRandomData(days, 4, 12);
    appointmentTrendChart.update();
  }
};

// 收入类型变化
const handleRevenueTypeChange = () => {
  // 更新收入分析图
  if (revenueChart) {
    let labels: string[] = [];
    let data1: number[] = [];
    let data2: number[] = [];
    let data3: number[] = [];
    
    if (revenueType.value === 'daily') {
      labels = generateDateArray(7);
      data1 = generateRandomData(7, 1500, 3000);
      data2 = generateRandomData(7, 800, 1500);
      data3 = generateRandomData(7, 300, 800);
    } else if (revenueType.value === 'monthly') {
      labels = ['1月', '2月', '3月', '4月', '5月', '6月'];
      data1 = [12500, 14200, 16800, 15500, 17200, 19500];
      data2 = [8500, 9200, 10500, 11200, 12800, 13500];
      data3 = [3200, 3800, 4200, 4500, 4800, 5200];
    } else if (revenueType.value === 'quarterly') {
      labels = ['Q1', 'Q2', 'Q3', 'Q4'];
      data1 = [43500, 52500, 58000, 62000];
      data2 = [28200, 37500, 41000, 45000];
      data3 = [11200, 14500, 16000, 17500];
    }
    
    revenueChart.data.labels = labels;
    revenueChart.data.datasets[0].data = data1;
    revenueChart.data.datasets[1].data = data2;
    revenueChart.data.datasets[2].data = data3;
    revenueChart.update();
  }
};

// 交易分页处理
const handleTransactionSizeChange = (size: number) => {
  transactionPagination.pageSize = size;
  loadTransactionData();
};

const handleTransactionCurrentChange = (current: number) => {
  transactionPagination.currentPage = current;
  loadTransactionData();
};

// 组件挂载时初始化
onMounted(() => {
  initCharts();
  loadTransactionData();
  
  // 设置默认日期范围（近30天）
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 30);
  dateRange.value = [
    startDate.toISOString().split('T')[0],
    endDate.toISOString().split('T')[0]
  ];
});
</script>

<style scoped lang="scss">
.analytics-management {
  padding: 20px;
  
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    h1 {
      margin: 0;
      font-size: 24px;
    }
    
    .header-actions {
      display: flex;
      gap: 10px;
      align-items: center;
    }
  }
  
  .key-metrics {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 20px;
    margin-bottom: 20px;
  }
  
  .metric-card {
    .metric-content {
      display: flex;
      align-items: center;
      gap: 20px;
      
      .metric-icon {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        color: white;
        
        &.primary { background-color: #409eff; }
        &.success { background-color: #67c23a; }
        &.warning { background-color: #e6a23c; }
        &.info { background-color: #909399; }
      }
      
      .metric-info {
        flex: 1;
        
        .metric-value {
          font-size: 32px;
          font-weight: bold;
          color: #303133;
        }
        
        .metric-label {
          font-size: 14px;
          color: #606266;
          margin-top: 4px;
        }
        
        .metric-change {
          font-size: 12px;
          margin-top: 4px;
          
          &.positive { color: #67c23a; }
          &.negative { color: #f56c6c; }
        }
        
        .metric-rating {
          margin-top: 4px;
        }
      }
    }
  }
  
  .charts-container {
    display: flex;
    flex-direction: column;
    gap: 20px;
    margin-bottom: 20px;
  }
  
  .chart-card {
    .chart-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: bold;
    }
    
    .chart-content {
      height: 300px;
      position: relative;
    }
  }
  
  .chart-row {
    display: flex;
    gap: 20px;
    
    .half-width {
      flex: 1;
    }
  }
  
  .table-card {
    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: bold;
    }
    
    .amount-text {
      color: #e6a23c;
      font-weight: bold;
    }
    
    .rating {
      display: flex;
      justify-content: center;
    }
    
    .pagination-container {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .analytics-management {
    padding: 10px;
    
    .header {
      flex-direction: column;
      align-items: stretch;
      gap: 15px;
      
      .header-actions {
        flex-direction: column;
        align-items: stretch;
        
        .el-date-picker {
          width: 100%;
        }
      }
    }
    
    .key-metrics {
      grid-template-columns: 1fr;
    }
    
    .chart-row {
      flex-direction: column;
    }
    
    .chart-card {
      .chart-content {
        height: 250px;
      }
    }
  }
}
</style>