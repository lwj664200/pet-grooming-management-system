<template>
  <div class="business-analytics">
    <div class="header">
      <h2>经营数据分析</h2>
      <div class="header-actions">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="handleDateRangeChange"
          style="width: 300px; margin-right: 15px;"
        />
        <el-button type="primary" @click="handleRefresh">
          <el-icon><Refresh /></el-icon>刷新数据
        </el-button>
        <el-button @click="handleExportReport">
          <el-icon><Download /></el-icon>导出报表
        </el-button>
      </div>
    </div>

    <!-- 关键指标卡片 -->
    <div class="key-metrics">
      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-value" :class="getTrendClass('revenue')">
            <span class="value">{{ formatCurrency(totalRevenue) }}</span>
            <span class="trend" v-if="revenueTrend > 0">
              <el-icon><ArrowUp /></el-icon>{{ revenueTrend }}%
            </span>
            <span class="trend negative" v-else-if="revenueTrend < 0">
              <el-icon><ArrowDown /></el-icon>{{ Math.abs(revenueTrend) }}%
            </span>
          </div>
          <div class="metric-label">总营收</div>
          <div class="metric-detail">服务收入: {{ formatCurrency(serviceRevenue) }} | 商品收入: {{ formatCurrency(productRevenue) }}</div>
        </div>
      </el-card>
      
      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-value" :class="getTrendClass('orders')">
            <span class="value">{{ totalOrders }}</span>
            <span class="trend" v-if="ordersTrend > 0">
              <el-icon><ArrowUp /></el-icon>{{ ordersTrend }}%
            </span>
            <span class="trend negative" v-else-if="ordersTrend < 0">
              <el-icon><ArrowDown /></el-icon>{{ Math.abs(ordersTrend) }}%
            </span>
          </div>
          <div class="metric-label">订单数量</div>
          <div class="metric-detail">服务订单: {{ serviceOrders }} | 商品订单: {{ productOrders }}</div>
        </div>
      </el-card>
      
      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-value" :class="getTrendClass('customers')">
            <span class="value">{{ totalCustomers }}</span>
            <span class="trend" v-if="customersTrend > 0">
              <el-icon><ArrowUp /></el-icon>{{ customersTrend }}%
            </span>
            <span class="trend negative" v-else-if="customersTrend < 0">
              <el-icon><ArrowDown /></el-icon>{{ Math.abs(customersTrend) }}%
            </span>
          </div>
          <div class="metric-label">客流量</div>
          <div class="metric-detail">新客户: {{ newCustomers }} | 老客户: {{ repeatCustomers }}</div>
        </div>
      </el-card>
      
      <el-card class="metric-card">
        <div class="metric-content">
          <div class="metric-value" :class="getTrendClass('avgOrder')">
            <span class="value">{{ formatCurrency(avgOrderValue) }}</span>
            <span class="trend" v-if="avgOrderTrend > 0">
              <el-icon><ArrowUp /></el-icon>{{ avgOrderTrend }}%
            </span>
            <span class="trend negative" v-else-if="avgOrderTrend < 0">
              <el-icon><ArrowDown /></el-icon>{{ Math.abs(avgOrderTrend) }}%
            </span>
          </div>
          <div class="metric-label">平均客单价</div>
          <div class="metric-detail">人均消费金额</div>
        </div>
      </el-card>
    </div>

    <!-- 图表区域 -->
    <div class="charts-grid">
      <!-- 营收趋势图 -->
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>营收趋势分析</span>
            <el-select v-model="chartInterval" size="small" @change="handleChartIntervalChange">
              <el-option label="按日" value="day" />
              <el-option label="按周" value="week" />
              <el-option label="按月" value="month" />
            </el-select>
          </div>
        </template>
        <div class="chart-content">
          <div id="revenueTrendChart" ref="revenueTrendChartRef" style="width: 100%; height: 350px;"></div>
        </div>
      </el-card>

      <!-- 客流量统计 -->
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>客流量统计</span>
            <el-select v-model="customerChartType" size="small" @change="handleCustomerChartTypeChange">
              <el-option label="新老客户对比" value="newOld" />
              <el-option label="时段分布" value="hourly" />
            </el-select>
          </div>
        </template>
        <div class="chart-content">
          <div id="customerFlowChart" ref="customerFlowChartRef" style="width: 100%; height: 350px;"></div>
        </div>
      </el-card>

      <!-- 热门服务排行 -->
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>热门服务排行</span>
            <el-select v-model="serviceRankingType" size="small" @change="handleServiceRankingTypeChange">
              <el-option label="按订单量" value="orders" />
              <el-option label="按收入" value="revenue" />
            </el-select>
          </div>
        </template>
        <div class="chart-content">
          <div id="serviceRankingChart" ref="serviceRankingChartRef" style="width: 100%; height: 350px;"></div>
        </div>
      </el-card>

      <!-- 支付方式分布 -->
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>支付方式分布</span>
            <el-select v-model="paymentChartType" size="small" @change="handlePaymentChartTypeChange">
              <el-option label="占比" value="percentage" />
              <el-option label="金额" value="amount" />
            </el-select>
          </div>
        </template>
        <div class="chart-content">
          <div id="paymentMethodChart" ref="paymentMethodChartRef" style="width: 100%; height: 350px;"></div>
        </div>
      </el-card>
    </div>

    <!-- 详细分析表格 -->
    <div class="analysis-tables">
      <el-card class="table-card">
        <template #header>
          <div class="card-header">
            <span>收入明细分析</span>
            <el-select v-model="incomeDetailType" size="small" @change="handleIncomeDetailTypeChange">
              <el-option label="按服务类型" value="service" />
              <el-option label="按员工" value="employee" />
              <el-option label="按宠物类型" value="pet" />
            </el-select>
          </div>
        </template>
        <el-table
          :data="incomeDetails"
          style="width: 100%"
          border
          @row-click="handleRowClick"
          row-class-name="clickable-row"
        >
          <el-table-column prop="name" label="名称" width="180" />
          <el-table-column prop="quantity" label="数量" width="100" />
          <el-table-column prop="amount" label="收入金额" width="120" align="right">
            <template #default="scope">
              {{ formatCurrency(scope.row.amount) }}
            </template>
          </el-table-column>
          <el-table-column prop="percentage" label="占比" width="100" align="center">
            <template #default="scope">
              <div class="percentage-bar">
                <div 
                  class="percentage-fill"
                  :style="{ width: scope.row.percentage + '%' }"
                ></div>
                <span class="percentage-text">{{ scope.row.percentage.toFixed(1) }}%</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="avgAmount" label="平均金额" width="120" align="right">
            <template #default="scope">
              {{ formatCurrency(scope.row.avgAmount) }}
            </template>
          </el-table-column>
          <el-table-column prop="trend" label="环比变化" width="120" align="center">
            <template #default="scope">
              <span class="trend-value" :class="scope.row.trend >= 0 ? 'positive' : 'negative'">
                {{ scope.row.trend >= 0 ? '+' : '' }}{{ scope.row.trend.toFixed(1) }}%
              </span>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 数据预测 -->
    <el-card class="prediction-card">
      <template #header>
        <div class="card-header">
          <span>未来营收预测</span>
          <el-select v-model="predictionPeriod" size="small" @change="handlePredictionPeriodChange">
            <el-option label="未来7天" value="7" />
            <el-option label="未来30天" value="30" />
          </el-select>
        </div>
      </template>
      <div class="prediction-content">
        <div class="prediction-summary">
          <div class="prediction-item">
            <div class="prediction-label">预测总营收</div>
            <div class="prediction-value">{{ formatCurrency(predictedRevenue) }}</div>
            <div class="prediction-trend" :class="predictedTrend >= 0 ? 'positive' : 'negative'">
              {{ predictedTrend >= 0 ? '预计增长' : '预计下降' }}
              {{ Math.abs(predictedTrend).toFixed(1) }}%
            </div>
          </div>
          <div class="prediction-item">
            <div class="prediction-label">预计订单量</div>
            <div class="prediction-value">{{ predictedOrders }}</div>
          </div>
          <div class="prediction-item">
            <div class="prediction-label">预计客流量</div>
            <div class="prediction-value">{{ predictedCustomers }}</div>
          </div>
        </div>
        <div id="predictionChart" ref="predictionChartRef" style="width: 100%; height: 300px;"></div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh, Download, ArrowUp, ArrowDown } from '@element-plus/icons-vue'
// 这里应该导入 ECharts，但由于是模拟环境，我们先使用占位符
// import * as echarts from 'echarts'

// 类型定义
interface DateRange {
  start: Date | null
  end: Date | null
}

interface IncomeDetail {
  name: string
  quantity: number
  amount: number
  percentage: number
  avgAmount: number
  trend: number
}

// 响应式数据
const dateRange = ref<[Date, Date]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
  new Date()
])

const chartInterval = ref('day')
const customerChartType = ref('newOld')
const serviceRankingType = ref('orders')
const paymentChartType = ref('percentage')
const incomeDetailType = ref('service')
const predictionPeriod = ref('7')

// 图表引用
const revenueTrendChartRef = ref<HTMLElement>()
const customerFlowChartRef = ref<HTMLElement>()
const serviceRankingChartRef = ref<HTMLElement>()
const paymentMethodChartRef = ref<HTMLElement>()
const predictionChartRef = ref<HTMLElement>()

// 模拟数据 - 关键指标
const totalRevenue = ref(156800)
const serviceRevenue = ref(125000)
const productRevenue = ref(31800)
const revenueTrend = ref(12.5)

const totalOrders = ref(420)
const serviceOrders = ref(350)
const productOrders = ref(70)
const ordersTrend = ref(8.3)

const totalCustomers = ref(385)
const newCustomers = ref(96)
const repeatCustomers = ref(289)
const customersTrend = ref(5.7)

const avgOrderValue = ref(373.3)
const avgOrderTrend = ref(3.9)

// 模拟数据 - 收入明细
const serviceIncomeDetails = ref<IncomeDetail[]>([
  { name: '洗澡服务', quantity: 120, amount: 48000, percentage: 38.4, avgAmount: 400, trend: 15.2 },
  { name: '美容修剪', quantity: 85, amount: 34000, percentage: 27.2, avgAmount: 400, trend: 8.7 },
  { name: 'SPA护理', quantity: 65, amount: 22750, percentage: 18.2, avgAmount: 350, trend: 12.8 },
  { name: '驱虫服务', quantity: 50, amount: 12500, percentage: 10.0, avgAmount: 250, trend: 5.3 },
  { name: '其他服务', quantity: 30, amount: 7750, percentage: 6.2, avgAmount: 258.3, trend: -2.1 }
])

const employeeIncomeDetails = ref<IncomeDetail[]>([
  { name: '张三', quantity: 85, amount: 34000, percentage: 27.2, avgAmount: 400, trend: 12.5 },
  { name: '李四', quantity: 75, amount: 30000, percentage: 24.0, avgAmount: 400, trend: 8.3 },
  { name: '王五', quantity: 65, amount: 26000, percentage: 20.8, avgAmount: 400, trend: 15.7 },
  { name: '赵六', quantity: 55, amount: 22000, percentage: 17.6, avgAmount: 400, trend: 6.2 },
  { name: '孙七', quantity: 70, amount: 27000, percentage: 21.6, avgAmount: 385.7, trend: 9.8 }
])

const petTypeIncomeDetails = ref<IncomeDetail[]>([
  { name: '小型犬', quantity: 150, amount: 52500, percentage: 42.0, avgAmount: 350, trend: 10.5 },
  { name: '中型犬', quantity: 120, amount: 48000, percentage: 38.4, avgAmount: 400, trend: 8.2 },
  { name: '大型犬', quantity: 45, amount: 18000, percentage: 14.4, avgAmount: 400, trend: 5.7 },
  { name: '猫咪', quantity: 35, amount: 6500, percentage: 5.2, avgAmount: 185.7, trend: 15.3 }
])

// 预测数据
const predictedRevenue = ref(42500)
const predictedOrders = ref(115)
const predictedCustomers = ref(105)
const predictedTrend = ref(8.5)

// 计算属性
const incomeDetails = computed(() => {
  switch (incomeDetailType.value) {
    case 'employee':
      return employeeIncomeDetails.value
    case 'pet':
      return petTypeIncomeDetails.value
    case 'service':
    default:
      return serviceIncomeDetails.value
  }
})

// 方法
const formatCurrency = (value: number): string => {
  return '¥' + value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const getTrendClass = (type: string): string => {
  let trend = 0
  
  switch (type) {
    case 'revenue':
      trend = revenueTrend.value
      break
    case 'orders':
      trend = ordersTrend.value
      break
    case 'customers':
      trend = customersTrend.value
      break
    case 'avgOrder':
      trend = avgOrderTrend.value
      break
  }
  
  if (trend > 5) return 'trend-strong-up'
  if (trend > 0) return 'trend-up'
  if (trend < -5) return 'trend-strong-down'
  if (trend < 0) return 'trend-down'
  return 'trend-neutral'
}

// 事件处理
const handleDateRangeChange = () => {
  loadData()
}

const handleChartIntervalChange = () => {
  updateRevenueTrendChart()
}

const handleCustomerChartTypeChange = () => {
  updateCustomerFlowChart()
}

const handleServiceRankingTypeChange = () => {
  updateServiceRankingChart()
}

const handlePaymentChartTypeChange = () => {
  updatePaymentMethodChart()
}

const handleIncomeDetailTypeChange = () => {
  // 收入明细表格会通过计算属性自动更新
}

const handlePredictionPeriodChange = () => {
  updatePredictionChart()
}

const handleRefresh = () => {
  loadData()
  ElMessage.success('数据已刷新')
}

const handleExportReport = () => {
  ElMessage.success('报表导出成功')
}

const handleRowClick = (row: IncomeDetail) => {
  // 这里可以实现行点击后的详情查看逻辑
  ElMessage.info(`查看 ${row.name} 的详细数据`)
}

// 数据加载
const loadData = () => {
  // 模拟数据加载延迟
  setTimeout(() => {
    // 这里应该调用 API 获取实际数据，现在使用模拟数据
    // 可以根据 dateRange 调整数据
    
    // 更新图表
    updateAllCharts()
  }, 500)
}

// 图表更新方法
const updateAllCharts = () => {
  nextTick(() => {
    updateRevenueTrendChart()
    updateCustomerFlowChart()
    updateServiceRankingChart()
    updatePaymentMethodChart()
    updatePredictionChart()
  })
}

const updateRevenueTrendChart = () => {
  // 这里应该使用 ECharts 更新图表
  console.log('更新营收趋势图，时间间隔：', chartInterval.value)
}

const updateCustomerFlowChart = () => {
  // 这里应该使用 ECharts 更新图表
  console.log('更新客流量统计图，图表类型：', customerChartType.value)
}

const updateServiceRankingChart = () => {
  // 这里应该使用 ECharts 更新图表
  console.log('更新热门服务排行图，排序类型：', serviceRankingType.value)
}

const updatePaymentMethodChart = () => {
  // 这里应该使用 ECharts 更新图表
  console.log('更新支付方式分布图，图表类型：', paymentChartType.value)
}

const updatePredictionChart = () => {
  // 这里应该使用 ECharts 更新图表
  console.log('更新预测图表，预测周期：', predictionPeriod.value)
}

// 初始化
onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
.business-analytics {
  padding: 20px;
  
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    h2 {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
    }
    
    .header-actions {
      display: flex;
      align-items: center;
      gap: 10px;
    }
  }
  
  // 关键指标卡片样式
  .key-metrics {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    margin-bottom: 30px;
    
    .metric-card {
      .metric-content {
        padding: 15px 0;
      }
      
      .metric-value {
        font-size: 28px;
        font-weight: 700;
        margin-bottom: 8px;
        display: flex;
        align-items: center;
        gap: 10px;
        
        .value {
          transition: all 0.3s ease;
        }
        
        .trend {
          font-size: 14px;
          font-weight: 500;
          color: #67c23a;
          display: flex;
          align-items: center;
          gap: 2px;
          
          &.negative {
            color: #f56c6c;
          }
        }
      }
      
      .metric-label {
        font-size: 16px;
        font-weight: 500;
        color: #303133;
        margin-bottom: 5px;
      }
      
      .metric-detail {
        font-size: 13px;
        color: #909399;
      }
    }
    
    // 趋势颜色类
    .trend-strong-up .value {
      color: #67c23a;
    }
    
    .trend-up .value {
      color: #85ce61;
    }
    
    .trend-neutral .value {
      color: #606266;
    }
    
    .trend-down .value {
      color: #e6a23c;
    }
    
    .trend-strong-down .value {
      color: #f56c6c;
    }
  }
  
  // 图表网格布局
  .charts-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
    margin-bottom: 30px;
    
    .chart-card {
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 15px;
        font-size: 16px;
        font-weight: 500;
      }
      
      .chart-content {
        position: relative;
      }
    }
  }
  
  // 分析表格样式
  .analysis-tables {
    margin-bottom: 30px;
    
    .table-card {
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 15px;
        font-size: 16px;
        font-weight: 500;
      }
      
      .clickable-row {
        cursor: pointer;
        transition: background-color 0.2s;
        
        &:hover {
          background-color: #f5f7fa;
        }
      }
      
      .percentage-bar {
        width: 100%;
        height: 20px;
        background-color: #f0f2f5;
        border-radius: 10px;
        position: relative;
        overflow: hidden;
        
        .percentage-fill {
          height: 100%;
          background-color: #409eff;
          border-radius: 10px;
          transition: width 0.5s ease;
        }
        
        .percentage-text {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          font-size: 12px;
          font-weight: 500;
          color: #303133;
        }
      }
      
      .trend-value {
        font-weight: 500;
        
        &.positive {
          color: #67c23a;
        }
        
        &.negative {
          color: #f56c6c;
        }
      }
    }
  }
  
  // 预测卡片样式
  .prediction-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
      font-size: 16px;
      font-weight: 500;
    }
    
    .prediction-content {
      .prediction-summary {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 20px;
        margin-bottom: 20px;
        
        .prediction-item {
          text-align: center;
          padding: 15px;
          background-color: #f5f7fa;
          border-radius: 8px;
          
          .prediction-label {
            font-size: 14px;
            color: #606266;
            margin-bottom: 8px;
          }
          
          .prediction-value {
            font-size: 24px;
            font-weight: 700;
            color: #409eff;
            margin-bottom: 5px;
          }
          
          .prediction-trend {
            font-size: 13px;
            font-weight: 500;
            
            &.positive {
              color: #67c23a;
            }
            
            &.negative {
              color: #f56c6c;
            }
          }
        }
      }
    }
  }
}

// 响应式设计
@media (max-width: 1200px) {
  .business-analytics {
    .key-metrics {
      grid-template-columns: repeat(2, 1fr);
    }
    
    .charts-grid {
      grid-template-columns: 1fr;
    }
  }
}

@media (max-width: 768px) {
  .business-analytics {
    padding: 10px;
    
    .header {
      flex-direction: column;
      align-items: flex-start;
      gap: 15px;
      
      h2 {
        font-size: 20px;
      }
      
      .header-actions {
        width: 100%;
        flex-direction: column;
        
        .el-date-picker {
          width: 100% !important;
          margin-right: 0 !important;
          margin-bottom: 10px;
        }
        
        .el-button {
          width: 100%;
        }
      }
    }
    
    .key-metrics {
      grid-template-columns: 1fr;
      gap: 15px;
    }
    
    .prediction-content {
      .prediction-summary {
        grid-template-columns: 1fr;
        gap: 15px;
      }
    }
  }
}

@media (max-width: 480px) {
  .business-analytics {
    .metric-value {
      font-size: 22px !important;
    }
    
    .card-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
      
      .el-select {
        width: 100%;
      }
    }
    
    .prediction-item {
      .prediction-value {
        font-size: 20px !important;
      }
    }
  }
}
</style>