<template>
  <div class="finance-management">
    <!-- 页面标题和操作栏 -->
    <div class="page-header">
      <h1>财务管理</h1>
      <div class="header-actions">
        <el-button type="primary" :icon="Plus" @click="handleAddExpense">
          添加支出
        </el-button>
        <el-dropdown @command="handleExport">
          <el-button type="primary" plain :icon="Download">
            导出报表
            <el-icon class="el-icon--right"><el-icon-arrow-down /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="excel">导出Excel</el-dropdown-item>
              <el-dropdown-item command="pdf">导出PDF</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- 财务概览卡片 -->
    <div class="overview-cards">
      <el-card class="overview-card income-card">
        <div class="card-content">
          <div class="card-icon income-icon">
            <el-icon><el-icon-money /></el-icon>
          </div>
          <div class="card-info">
            <div class="card-label">总收入</div>
            <div class="card-value">¥{{ financeStore.totalRevenue.toFixed(2) }}</div>
            <div class="card-subtitle">服务收入: ¥{{ financeStore.revenueByType.service.toFixed(2) }}</div>
            <div class="card-subtitle">商品收入: ¥{{ financeStore.revenueByType.product.toFixed(2) }}</div>
          </div>
        </div>
      </el-card>
      
      <el-card class="overview-card expense-card">
        <div class="card-content">
          <div class="card-icon expense-icon">
            <el-icon><el-icon-cost-tag /></el-icon>
          </div>
          <div class="card-info">
            <div class="card-label">总支出</div>
            <div class="card-value">¥{{ financeStore.totalExpense.toFixed(2) }}</div>
            <div class="card-subtitle">本月累计</div>
          </div>
        </div>
      </el-card>
      
      <el-card class="overview-card profit-card" :class="{ negative: financeStore.totalProfit < 0 }">
        <div class="card-content">
          <div class="card-icon profit-icon">
            <el-icon><el-icon-trend-charts /></el-icon>
          </div>
          <div class="card-info">
            <div class="card-label">净利润</div>
            <div class="card-value">{{ financeStore.totalProfit < 0 ? '-' : '+' }}¥{{ Math.abs(financeStore.totalProfit).toFixed(2) }}</div>
            <div class="card-subtitle">{{ financeStore.totalProfit < 0 ? '亏损' : '盈利' }}</div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 图表区域 -->
    <div class="charts-container">
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>收入来源分析</span>
          </div>
        </template>
        <div class="chart-wrapper">
          <div id="revenueSourceChart" ref="revenueSourceChartRef" style="width: 100%; height: 300px;"></div>
        </div>
      </el-card>
      
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>支付方式分布</span>
          </div>
        </template>
        <div class="chart-wrapper">
          <div id="paymentMethodChart" ref="paymentMethodChartRef" style="width: 100%; height: 300px;"></div>
        </div>
      </el-card>
      
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>支出类型分析</span>
          </div>
        </template>
        <div class="chart-wrapper">
          <div id="expenseTypeChart" ref="expenseTypeChartRef" style="width: 100%; height: 300px;"></div>
        </div>
      </el-card>
    </div>

    <!-- 搜索和筛选区域 -->
    <el-card class="search-card">
      <el-form :model="searchForm" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="开始日期">
              <el-date-picker
                v-model="searchForm.startDate"
                type="date"
                placeholder="请选择开始日期"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="结束日期">
              <el-date-picker
                v-model="searchForm.endDate"
                type="date"
                placeholder="请选择结束日期"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="类型">
              <el-select v-model="searchForm.type" placeholder="请选择类型">
                <el-option label="全部" value="" />
                <el-option label="服务收入" value="service" />
                <el-option label="商品收入" value="product" />
                <el-option label="支出" value="expense" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="支付方式">
              <el-select v-model="searchForm.paymentMethod" placeholder="请选择支付方式">
                <el-option label="全部" value="" />
                <el-option label="现金" value="cash" />
                <el-option label="微信" value="wechat" />
                <el-option label="支付宝" value="alipay" />
                <el-option label="银行卡" value="card" />
                <el-option label="其他" value="other" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <div class="search-actions">
          <el-button type="primary" @click="handleSearch">
            搜索
          </el-button>
          <el-button @click="handleReset">
            重置
          </el-button>
        </div>
      </el-form>
    </el-card>

    <!-- 收入记录表格 -->
    <el-card class="table-card" v-if="activeTab === 'revenue'">
      <el-table
        v-loading="financeStore.loading"
        :data="financeStore.revenueList"
        style="width: 100%"
        stripe
      >
        <el-table-column prop="id" label="记录ID" width="80" />
        <el-table-column prop="orderId" label="订单号" width="100" />
        <el-table-column prop="customerName" label="客户名称" min-width="120" />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.type === 'service' ? 'primary' : 'success'">
              {{ scope.row.type === 'service' ? '服务' : '商品' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="itemName" label="项目名称" min-width="150" />
        <el-table-column prop="amount" label="金额(元)" width="120" />
        <el-table-column prop="quantity" label="数量" width="80" />
        <el-table-column prop="unitPrice" label="单价(元)" width="120" />
        <el-table-column prop="paymentMethod" label="支付方式" width="120">
          <template #default="scope">
            <el-tag :type="getPaymentMethodTag(scope.row.paymentMethod)">
              {{ getPaymentMethodText(scope.row.paymentMethod) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="paymentStatus" label="支付状态" width="100">
          <template #default="scope">
            <el-tag :type="getPaymentStatusTag(scope.row.paymentStatus)">
              {{ getPaymentStatusText(scope.row.paymentStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="transactionTime" label="交易时间" min-width="150" />
      </el-table>
    </el-card>

    <!-- 支出记录表格 -->
    <el-card class="table-card" v-if="activeTab === 'expense'">
      <el-table
        v-loading="financeStore.loading"
        :data="financeStore.expenseList"
        style="width: 100%"
        stripe
      >
        <el-table-column prop="id" label="记录ID" width="80" />
        <el-table-column prop="type" label="支出类型" width="120">
          <template #default="scope">
            <el-tag type="warning">{{ getExpenseTypeText(scope.row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" min-width="200" />
        <el-table-column prop="amount" label="金额(元)" width="120" />
        <el-table-column prop="paymentMethod" label="支付方式" width="120">
          <template #default="scope">
            <el-tag :type="getPaymentMethodTag(scope.row.paymentMethod)">
              {{ getPaymentMethodText(scope.row.paymentMethod) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="relatedParty" label="相关方" min-width="120" />
        <el-table-column prop="transactionTime" label="交易时间" min-width="150" />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleEditExpense(scope.row)">
              编辑
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 添加/编辑支出对话框 -->
    <el-dialog
      v-model="expenseDialogVisible"
      :title="isEditExpense ? '编辑支出记录' : '添加支出记录'"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="expenseFormRef"
        :model="expenseForm"
        :rules="expenseFormRules"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="支出类型" prop="type">
              <el-select v-model="expenseForm.type" placeholder="请选择支出类型">
                <el-option label="采购" value="purchase" />
                <el-option label="工资" value="salary" />
                <el-option label="租金" value="rent" />
                <el-option label="水电费" value="utilities" />
                <el-option label="其他" value="other" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="描述" prop="description">
              <el-input v-model="expenseForm.description" placeholder="请输入支出描述" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="金额(元)" prop="amount">
              <el-input v-model.number="expenseForm.amount" placeholder="请输入金额" type="number" step="0.01" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="支付方式" prop="paymentMethod">
              <el-select v-model="expenseForm.paymentMethod" placeholder="请选择支付方式">
                <el-option label="现金" value="cash" />
                <el-option label="微信" value="wechat" />
                <el-option label="支付宝" value="alipay" />
                <el-option label="银行卡" value="bank" />
                <el-option label="其他" value="other" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="相关方">
              <el-input v-model="expenseForm.relatedParty" placeholder="请输入相关方（如供应商、员工等）" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="expenseDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveExpense">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch, nextTick } from 'vue'
import { ElMessage, ElForm } from 'element-plus'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import { useFinanceStore } from '@/store/modules/finance'
import type { ExpenseRecord } from '@/types/finance'
import * as echarts from 'echarts'

// 引入Element Plus图标
const Plus = ElementPlusIconsVue.Plus
const Download = ElementPlusIconsVue.Download
const ElIconArrowDown = ElementPlusIconsVue.ArrowDown
const ElIconMoney = ElementPlusIconsVue.Money
const ElIconCostTag = ElementPlusIconsVue.PriceTag
const ElIconTrendCharts = ElementPlusIconsVue.TrendCharts

const financeStore = useFinanceStore()

// 响应式数据
const activeTab = ref('revenue')
const expenseDialogVisible = ref(false)
const isEditExpense = ref(false)
const expenseFormRef = ref<InstanceType<typeof ElForm>>()
const revenueSourceChartRef = ref<HTMLElement>()
const paymentMethodChartRef = ref<HTMLElement>()
const expenseTypeChartRef = ref<HTMLElement>()

// 图表实例
let revenueSourceChart: echarts.ECharts | null = null
let paymentMethodChart: echarts.ECharts | null = null
let expenseTypeChart: echarts.ECharts | null = null

// 搜索表单
const searchForm = reactive({
  startDate: '',
  endDate: '',
  type: '',
  paymentMethod: ''
})

// 支出表单
const expenseForm = reactive<Partial<ExpenseRecord>>({
  type: 'purchase',
  description: '',
  amount: 0,
  paymentMethod: 'cash',
  relatedParty: '',
  createdBy: 'admin'
})

// 表单验证规则
const expenseFormRules = reactive({
  type: [
    { required: true, message: '请选择支出类型', trigger: 'change' }
  ],
  description: [
    { required: true, message: '请输入支出描述', trigger: 'blur' },
    { min: 1, max: 200, message: '描述长度在 1 到 200 个字符', trigger: 'blur' }
  ],
  amount: [
    { required: true, message: '请输入金额', trigger: 'blur' },
    { type: 'number', min: 0.01, message: '金额必须大于0', trigger: 'blur' }
  ],
  paymentMethod: [
    { required: true, message: '请选择支付方式', trigger: 'change' }
  ]
})

// 方法
// 获取支付方式文本
const getPaymentMethodText = (method: string) => {
  const methodMap: Record<string, string> = {
    cash: '现金',
    wechat: '微信',
    alipay: '支付宝',
    card: '银行卡',
    bank: '银行卡',
    other: '其他'
  }
  return methodMap[method] || method
}

// 获取支付方式标签颜色
const getPaymentMethodTag = (method: string) => {
  const tagMap: Record<string, string> = {
    cash: 'warning',
    wechat: 'success',
    alipay: 'primary',
    card: 'info',
    bank: 'info',
    other: 'default'
  }
  return tagMap[method] || 'default'
}

// 获取支付状态文本
const getPaymentStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待支付',
    paid: '已支付',
    refunded: '已退款'
  }
  return statusMap[status] || status
}

// 获取支付状态标签颜色
const getPaymentStatusTag = (status: string) => {
  const tagMap: Record<string, string> = {
    pending: 'warning',
    paid: 'success',
    refunded: 'danger'
  }
  return tagMap[status] || 'default'
}

// 获取支出类型文本
const getExpenseTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    purchase: '采购',
    salary: '工资',
    rent: '租金',
    utilities: '水电费',
    other: '其他'
  }
  return typeMap[type] || type
}

// 处理搜索
const handleSearch = async () => {
  if (searchForm.type === 'service' || searchForm.type === 'product' || !searchForm.type) {
    await financeStore.fetchRevenueRecords(searchForm)
  }
  if (searchForm.type === 'expense' || !searchForm.type) {
    await financeStore.fetchExpenseRecords(searchForm)
  }
  updateCharts()
}

// 处理重置
const handleReset = () => {
  Object.assign(searchForm, {
    startDate: '',
    endDate: '',
    type: '',
    paymentMethod: ''
  })
}

// 处理添加支出
const handleAddExpense = () => {
  isEditExpense.value = false
  resetExpenseForm()
  expenseDialogVisible.value = true
}

// 处理编辑支出
const handleEditExpense = (expense: ExpenseRecord) => {
  isEditExpense.value = true
  expenseForm.id = expense.id
  expenseForm.type = expense.type
  expenseForm.description = expense.description
  expenseForm.amount = expense.amount
  expenseForm.paymentMethod = expense.paymentMethod
  expenseForm.relatedParty = expense.relatedParty
  expenseForm.createdBy = expense.createdBy
  expenseDialogVisible.value = true
}

// 处理保存支出
const handleSaveExpense = async () => {
  if (!expenseFormRef.value) return
  
  try {
    await expenseFormRef.value.validate()
    
    if (isEditExpense.value) {
      // 编辑支出（实际项目中应该调用更新接口）
      ElMessage.success('支出记录更新成功')
    } else {
      await financeStore.createExpense(expenseForm as Omit<ExpenseRecord, 'id' | 'transactionTime'>)
      ElMessage.success('支出记录添加成功')
    }
    
    expenseDialogVisible.value = false
    await financeStore.fetchExpenseRecords()
    updateCharts()
  } catch (error) {
    console.error('保存失败:', error)
  }
}

// 处理导出
const handleExport = async (type: string) => {
  try {
    const params = {
      startDate: searchForm.startDate || new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
      endDate: searchForm.endDate || new Date().toISOString().split('T')[0],
      type: type as 'excel' | 'pdf'
    }
    await financeStore.exportFinancialReport(params)
    ElMessage.success(`报表已导出为${type.toUpperCase()}格式`)
  } catch (error) {
    ElMessage.error('导出失败，请重试')
  }
}

// 重置支出表单
const resetExpenseForm = () => {
  if (expenseFormRef.value) {
    expenseFormRef.value.resetFields()
  }
  Object.assign(expenseForm, {
    type: 'purchase',
    description: '',
    amount: 0,
    paymentMethod: 'cash',
    relatedParty: '',
    createdBy: 'admin'
  })
}

// 初始化收入来源图表
const initRevenueSourceChart = () => {
  if (!revenueSourceChartRef.value) return
  
  revenueSourceChart = echarts.init(revenueSourceChartRef.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['服务收入', '商品收入']
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月']
    },
    yAxis: {
      type: 'value',
      name: '金额(元)'
    },
    series: [
      {
        name: '服务收入',
        type: 'bar',
        data: [8680, 9200, 8800, 9500, 10200, 11000],
        itemStyle: {
          color: '#1890ff'
        }
      },
      {
        name: '商品收入',
        type: 'bar',
        data: [7000, 7500, 7200, 8000, 8500, 9000],
        itemStyle: {
          color: '#52c41a'
        }
      }
    ]
  }
  
  revenueSourceChart.setOption(option)
}

// 初始化支付方式图表
const initPaymentMethodChart = () => {
  if (!paymentMethodChartRef.value) return
  
  paymentMethodChart = echarts.init(paymentMethodChartRef.value)
  const paymentData = Object.entries(financeStore.revenueByPaymentMethod)
    .map(([key, value]) => ({
      name: getPaymentMethodText(key),
      value
    }))
    .filter(item => item.value > 0)
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 10,
      data: paymentData.map(item => item.name)
    },
    series: [
      {
        name: '支付方式',
        type: 'pie',
        radius: '50%',
        data: paymentData,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  
  paymentMethodChart.setOption(option)
}

// 初始化支出类型图表
const initExpenseTypeChart = () => {
  if (!expenseTypeChartRef.value) return
  
  expenseTypeChart = echarts.init(expenseTypeChartRef.value)
  const expenseData = Object.entries(financeStore.expenseByType)
    .map(([key, value]) => ({
      name: getExpenseTypeText(key),
      value
    }))
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 10,
      data: expenseData.map(item => item.name)
    },
    series: [
      {
        name: '支出类型',
        type: 'pie',
        radius: '50%',
        data: expenseData,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  
  expenseTypeChart.setOption(option)
}

// 更新图表
const updateCharts = () => {
  nextTick(() => {
    initRevenueSourceChart()
    initPaymentMethodChart()
    initExpenseTypeChart()
  })
}

// 监听窗口大小变化
const handleResize = () => {
  revenueSourceChart?.resize()
  paymentMethodChart?.resize()
  expenseTypeChart?.resize()
}

// 生命周期
onMounted(async () => {
  // 设置默认日期范围为本月
  const now = new Date()
  searchForm.startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
  searchForm.endDate = now.toISOString().split('T')[0]
  
  // 初始加载数据
  await Promise.all([
    financeStore.fetchRevenueRecords(),
    financeStore.fetchExpenseRecords()
  ])
  
  // 初始化图表
  nextTick(() => {
    updateCharts()
  })
  
  window.addEventListener('resize', handleResize)
})

// 组件销毁时清理
onMounted(() => {
  return () => {
    window.removeEventListener('resize', handleResize)
    revenueSourceChart?.dispose()
    paymentMethodChart?.dispose()
    expenseTypeChart?.dispose()
  }
})
</script>

<style scoped>
.finance-management {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.overview-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.overview-card {
  height: 100%;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.overview-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.overview-card.income-card {
  border-left: 4px solid #52c41a;
}

.overview-card.expense-card {
  border-left: 4px solid #faad14;
}

.overview-card.profit-card {
  border-left: 4px solid #1890ff;
}

.overview-card.profit-card.negative {
  border-left-color: #f5222d;
}

.card-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.card-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
}

.income-icon {
  background-color: #f6ffed;
  color: #52c41a;
}

.expense-icon {
  background-color: #fff7e6;
  color: #faad14;
}

.profit-icon {
  background-color: #e6f7ff;
  color: #1890ff;
}

.card-info {
  flex: 1;
}

.card-label {
  font-size: 14px;
  color: #999;
  margin-bottom: 4px;
}

.card-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.card-subtitle {
  font-size: 12px;
  color: #666;
}

.charts-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.chart-card {
  height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-wrapper {
  margin-top: 20px;
}

.search-card {
  margin-bottom: 20px;
}

.search-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 16px;
}

.table-card {
  margin-bottom: 20px;
}

/* 响应式设计 */
@media screen and (max-width: 768px) {
  .finance-management {
    padding: 10px;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .header-actions {
    width: 100%;
    flex-wrap: wrap;
  }
  
  .overview-cards {
    grid-template-columns: 1fr;
  }
  
  .charts-container {
    grid-template-columns: 1fr;
  }
  
  .search-actions {
    justify-content: center;
  }
}
</style>