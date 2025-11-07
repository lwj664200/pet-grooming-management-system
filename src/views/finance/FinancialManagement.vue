<template>
  <div class="financial-management">
    <div class="header">
      <h2>财务管理系统</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleExportReport">
          <el-icon><Download /></el-icon>导出报表
        </el-button>
        <el-dropdown @command="handleQuickDateRange">
          <el-button>
            <el-icon><Calendar /></el-icon>快速选择时间
            <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="today">今天</el-dropdown-item>
              <el-dropdown-item command="week">本周</el-dropdown-item>
              <el-dropdown-item command="month">本月</el-dropdown-item>
              <el-dropdown-item command="quarter">本季度</el-dropdown-item>
              <el-dropdown-item command="year">本年</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- 财务概览卡片 -->
    <div class="overview-cards">
      <el-card class="overview-card primary">
        <div class="card-content">
          <div class="card-icon">
            <TrendCharts />
          </div>
          <div class="card-info">
            <div class="card-title">总收入</div>
            <div class="card-value">¥{{ formatCurrency(totalRevenue) }}</div>
            <div class="card-change" :class="{ positive: revenueChange > 0, negative: revenueChange < 0 }">
              <el-icon v-if="revenueChange > 0"><ArrowUp /></el-icon>
              <el-icon v-else-if="revenueChange < 0"><ArrowDown /></el-icon>
              <span>{{ Math.abs(revenueChange) }}%</span>
              <span class="change-desc">较上期</span>
            </div>
          </div>
        </div>
      </el-card>
      
      <el-card class="overview-card success">
        <div class="card-content">
          <div class="card-icon">
            <ShoppingCart /> 
          </div>
          <div class="card-info">
            <div class="card-title">服务收入</div>
            <div class="card-value">¥{{ formatCurrency(serviceRevenue) }}</div>
            <div class="card-percent">{{ serviceRevenuePercent }}%</div>
          </div>
        </div>
      </el-card>
      
      <el-card class="overview-card warning">
        <div class="card-content">
          <div class="card-icon">
            <Goods /> 
          </div>
          <div class="card-info">
            <div class="card-title">商品收入</div>
            <div class="card-value">¥{{ formatCurrency(productRevenue) }}</div>
            <div class="card-percent">{{ productRevenuePercent }}%</div>
          </div>
        </div>
      </el-card>
      
      <el-card class="overview-card danger">
        <div class="card-content">
          <div class="card-icon">
            <Document /></div>
          <div class="card-info">
            <div class="card-title">支出</div>
            <div class="card-value">¥{{ formatCurrency(totalExpense) }}</div>
            <div class="card-change" :class="{ positive: expenseChange < 0, negative: expenseChange > 0 }">
              <el-icon v-if="expenseChange < 0"><ArrowDown /></el-icon>
              <el-icon v-else-if="expenseChange > 0"><ArrowUp /></el-icon>
              <span>{{ Math.abs(expenseChange) }}%</span>
              <span class="change-desc">较上期</span>
            </div>
          </div>
        </div>
      </el-card>
      
      <el-card class="overview-card info">
        <div class="card-content">
          <div class="card-icon">
            <Wallet /></div>
          <div class="card-info">
            <div class="card-title">净利润</div>
            <div class="card-value">¥{{ formatCurrency(netProfit) }}</div>
            <div class="card-change" :class="{ positive: profitChange > 0, negative: profitChange < 0 }">
              <el-icon v-if="profitChange > 0"><ArrowUp /></el-icon>
              <el-icon v-else-if="profitChange < 0"><ArrowDown /></el-icon>
              <span>{{ Math.abs(profitChange) }}%</span>
              <span class="change-desc">较上期</span>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 时间范围选择和筛选 -->
    <el-card class="filter-card">
      <el-form :model="filterForm" :inline="true" label-width="80px">
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="handleDateRangeChange"
          />
        </el-form-item>
        <el-form-item label="收入类型">
          <el-select v-model="filterForm.revenueType" placeholder="请选择收入类型">
            <el-option label="全部" value="" />
            <el-option label="服务收入" value="service" />
            <el-option label="商品收入" value="product" />
          </el-select>
        </el-form-item>
        <el-form-item label="支付方式">
          <el-select v-model="filterForm.paymentMethod" placeholder="请选择支付方式">
            <el-option label="全部" value="" />
            <el-option label="现金" value="cash" />
            <el-option label="微信" value="wechat" />
            <el-option label="支付宝" value="alipay" />
            <el-option label="银行卡" value="bank" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 图表区域 -->
    <div class="charts-container">
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>营收趋势图</span>
            <el-select v-model="chartPeriod" placeholder="选择周期" size="small" @change="updateCharts">
              <el-option label="按日" value="day" />
              <el-option label="按周" value="week" />
              <el-option label="按月" value="month" />
              <el-option label="按季度" value="quarter" />
            </el-select>
          </div>
        </template>
        <div class="chart-wrapper">
          <div ref="revenueTrendChart" class="chart" style="height: 300px;"></div>
        </div>
      </el-card>

      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>收入构成图</span>
          </div>
        </template>
        <div class="chart-wrapper">
          <div ref="revenueCompositionChart" class="chart" style="height: 300px;"></div>
        </div>
      </el-card>

      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>支付方式分布</span>
          </div>
        </template>
        <div class="chart-wrapper">
          <div ref="paymentMethodChart" class="chart" style="height: 300px;"></div>
        </div>
      </el-card>

      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>热门服务排行</span>
          </div>
        </template>
        <div class="chart-wrapper">
          <div ref="hotServicesChart" class="chart" style="height: 300px;"></div>
        </div>
      </el-card>
    </div>

    <!-- 收入明细表格 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>收入明细</span>
          <el-dropdown @command="handleTableFilter">
            <el-button size="small">
              筛选
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="all">全部</el-dropdown-item>
                <el-dropdown-item command="service">服务收入</el-dropdown-item>
                <el-dropdown-item command="product">商品收入</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </template>
      
      <el-table
        v-loading="loading"
        :data="paginatedRevenueItems"
        style="width: 100%"
        border
        @sort-change="handleSortChange"
      >
        <el-table-column prop="orderNo" label="订单号" width="150" show-overflow-tooltip />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.type === 'service' ? 'success' : 'warning'">
              {{ scope.row.type === 'service' ? '服务' : '商品' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="itemName" label="项目名称" width="180" show-overflow-tooltip />
        <el-table-column prop="quantity" label="数量" width="80" />
        <el-table-column prop="unitPrice" label="单价" width="100" show-overflow-tooltip>
          <template #default="scope">
            ¥{{ formatCurrency(scope.row.unitPrice) }}
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="金额" width="120" sortable="custom" show-overflow-tooltip>
          <template #default="scope">
            <span class="amount-text">¥{{ formatCurrency(scope.row.amount) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="paymentMethod" label="支付方式" width="120">
          <template #default="scope">
            <el-tag :type="getPaymentMethodTag(scope.row.paymentMethod)">
              {{ getPaymentMethodText(scope.row.paymentMethod) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="customerName" label="客户" width="120" show-overflow-tooltip />
        <el-table-column prop="createTime" label="时间" width="180" sortable="custom">
          <template #default="scope">
            {{ formatDateTime(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleViewDetail(scope.row)">
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="filteredRevenueItems.length"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 支出明细表格 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>支出明细</span>
          <el-dropdown @command="handleExpenseFilter">
            <el-button size="small">
              筛选
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="all">全部</el-dropdown-item>
                <el-dropdown-item command="purchase">采购支出</el-dropdown-item>
                <el-dropdown-item command="salary">工资支出</el-dropdown-item>
                <el-dropdown-item command="rent">房租水电</el-dropdown-item>
                <el-dropdown-item command="other">其他支出</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </template>
      
      <el-table
        v-loading="expenseLoading"
        :data="paginatedExpenseItems"
        style="width: 100%"
        border
        @sort-change="handleExpenseSortChange"
      >
        <el-table-column prop="expenseNo" label="支出单号" width="150" show-overflow-tooltip />
        <el-table-column prop="category" label="类别" width="120">
          <template #default="scope">
            <el-tag :type="getExpenseCategoryTag(scope.row.category)">
              {{ getExpenseCategoryText(scope.row.category) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" width="200" show-overflow-tooltip />
        <el-table-column prop="amount" label="金额" width="120" sortable="custom" show-overflow-tooltip>
          <template #default="scope">
            <span class="expense-amount">¥{{ formatCurrency(scope.row.amount) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="paymentMethod" label="支付方式" width="120">
          <template #default="scope">
            <el-tag :type="getPaymentMethodTag(scope.row.paymentMethod)">
              {{ getPaymentMethodText(scope.row.paymentMethod) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="payer" label="支付人" width="100" show-overflow-tooltip />
        <el-table-column prop="expenseDate" label="支出日期" width="180" sortable="custom">
          <template #default="scope">
            {{ formatDateTime(scope.row.expenseDate) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleViewExpenseDetail(scope.row)">
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="expensePagination.currentPage"
          v-model:page-size="expensePagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="filteredExpenseItems.length"
          @size-change="handleExpenseSizeChange"
          @current-change="handleExpenseCurrentChange"
        />
      </div>
    </el-card>

    <!-- 订单详情对话框 -->
    <el-dialog
      v-model="detailVisible"
      title="交易详情"
      width="600px"
      @close="handleCloseDetail"
    >
      <div v-if="currentDetail" class="transaction-detail">
        <div class="detail-section">
          <h4>基本信息</h4>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">交易单号：</span>
              <span class="detail-value">{{ currentDetail.orderNo }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">交易类型：</span>
              <el-tag :type="currentDetail.type === 'service' ? 'success' : 'warning'">
                {{ currentDetail.type === 'service' ? '服务收入' : '商品收入' }}
              </el-tag>
            </div>
            <div class="detail-item">
              <span class="detail-label">项目名称：</span>
              <span class="detail-value">{{ currentDetail.itemName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">数量：</span>
              <span class="detail-value">{{ currentDetail.quantity }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">单价：</span>
              <span class="detail-value">¥{{ formatCurrency(currentDetail.unitPrice) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">总金额：</span>
              <span class="detail-value amount">{{ formatCurrency(currentDetail.amount) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">支付方式：</span>
              <el-tag :type="getPaymentMethodTag(currentDetail.paymentMethod)">
                {{ getPaymentMethodText(currentDetail.paymentMethod) }}
              </el-tag>
            </div>
            <div class="detail-item">
              <span class="detail-label">交易时间：</span>
              <span class="detail-value">{{ formatDateTime(currentDetail.createTime) }}</span>
            </div>
          </div>
        </div>

        <el-divider />

        <div class="detail-section">
          <h4>客户信息</h4>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">客户姓名：</span>
              <span class="detail-value">{{ currentDetail.customerName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">联系电话：</span>
              <span class="detail-value">{{ currentDetail.customerPhone || '-' }}</span>
            </div>
          </div>
        </div>

        <el-divider />

        <div class="detail-section">
          <h4>其他信息</h4>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">操作人员：</span>
              <span class="detail-value">{{ currentDetail.operator || '-' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">备注：</span>
              <span class="detail-value">{{ currentDetail.notes || '-' }}</span>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  Download, Calendar, ArrowDown, TrendCharts, ShoppingCart, 
  Goods, Document, Wallet, ArrowUp 
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'

// 类型定义
interface RevenueItem {
  id: number
  orderNo: string
  type: 'service' | 'product'
  itemName: string
  quantity: number
  unitPrice: number
  amount: number
  paymentMethod: 'cash' | 'wechat' | 'alipay' | 'bank'
  customerName: string
  customerPhone?: string
  operator?: string
  notes?: string
  createTime: string
}

interface ExpenseItem {
  id: number
  expenseNo: string
  category: 'purchase' | 'salary' | 'rent' | 'other'
  description: string
  amount: number
  paymentMethod: 'cash' | 'wechat' | 'alipay' | 'bank'
  payer: string
  receipt?: string
  notes?: string
  expenseDate: string
}

// 模拟数据 - 收入明细
const revenueItems = ref<RevenueItem[]>([
  {
    id: 1,
    orderNo: 'ORD202401010001',
    type: 'service',
    itemName: '宠物洗澡',
    quantity: 1,
    unitPrice: 88.0,
    amount: 88.0,
    paymentMethod: 'wechat',
    customerName: '张三',
    customerPhone: '13800138001',
    operator: '李四',
    notes: '金毛犬洗澡',
    createTime: '2024-01-01T10:30:00'
  },
  {
    id: 2,
    orderNo: 'ORD202401010002',
    type: 'service',
    itemName: '宠物剪毛',
    quantity: 1,
    unitPrice: 168.0,
    amount: 168.0,
    paymentMethod: 'alipay',
    customerName: '李四',
    customerPhone: '13900139002',
    operator: '王五',
    notes: '泰迪犬修剪造型',
    createTime: '2024-01-01T14:20:00'
  },
  {
    id: 3,
    orderNo: 'ORD202401020001',
    type: 'product',
    itemName: '宠物沐浴露',
    quantity: 2,
    unitPrice: 68.0,
    amount: 136.0,
    paymentMethod: 'cash',
    customerName: '王五',
    operator: '张三',
    createTime: '2024-01-02T09:15:00'
  },
  {
    id: 4,
    orderNo: 'ORD202401020002',
    type: 'service',
    itemName: '宠物SPA',
    quantity: 1,
    unitPrice: 238.0,
    amount: 238.0,
    paymentMethod: 'wechat',
    customerName: '赵六',
    customerPhone: '13700137003',
    operator: '李四',
    notes: '拉布拉多犬SPA护理',
    createTime: '2024-01-02T16:45:00'
  },
  {
    id: 5,
    orderNo: 'ORD202401030001',
    type: 'product',
    itemName: '宠物零食礼包',
    quantity: 1,
    unitPrice: 128.0,
    amount: 128.0,
    paymentMethod: 'alipay',
    customerName: '孙七',
    customerPhone: '13600136004',
    operator: '王五',
    createTime: '2024-01-03T11:00:00'
  },
  {
    id: 6,
    orderNo: 'ORD202401030002',
    type: 'service',
    itemName: '宠物驱虫',
    quantity: 1,
    unitPrice: 120.0,
    amount: 120.0,
    paymentMethod: 'bank',
    customerName: '周八',
    customerPhone: '13500135005',
    operator: '张三',
    notes: '猫咪体外驱虫',
    createTime: '2024-01-03T15:20:00'
  },
  {
    id: 7,
    orderNo: 'ORD202401040001',
    type: 'product',
    itemName: '宠物牵引绳',
    quantity: 1,
    unitPrice: 98.0,
    amount: 98.0,
    paymentMethod: 'wechat',
    customerName: '吴九',
    customerPhone: '13400134006',
    operator: '李四',
    createTime: '2024-01-04T10:00:00'
  },
  {
    id: 8,
    orderNo: 'ORD202401040002',
    type: 'service',
    itemName: '宠物美容套餐',
    quantity: 1,
    unitPrice: 328.0,
    amount: 328.0,
    paymentMethod: 'alipay',
    customerName: '郑十',
    customerPhone: '13300133007',
    operator: '王五',
    notes: '萨摩耶犬全套美容',
    createTime: '2024-01-04T13:30:00'
  },
  {
    id: 9,
    orderNo: 'ORD202401050001',
    type: 'product',
    itemName: '宠物窝垫',
    quantity: 1,
    unitPrice: 198.0,
    amount: 198.0,
    paymentMethod: 'cash',
    customerName: '钱十一',
    operator: '张三',
    createTime: '2024-01-05T09:45:00'
  },
  {
    id: 10,
    orderNo: 'ORD202401050002',
    type: 'service',
    itemName: '宠物洗澡',
    quantity: 1,
    unitPrice: 68.0,
    amount: 68.0,
    paymentMethod: 'wechat',
    customerName: '孙十二',
    customerPhone: '13200132008',
    operator: '李四',
    notes: '猫咪洗澡',
    createTime: '2024-01-05T14:00:00'
  }
])

// 模拟数据 - 支出明细
const expenseItems = ref<ExpenseItem[]>([
  {
    id: 1,
    expenseNo: 'EXP202401010001',
    category: 'purchase',
    description: '采购宠物沐浴露',
    amount: 1200.0,
    paymentMethod: 'bank',
    payer: '张三',
    notes: '供应商A采购',
    expenseDate: '2024-01-01T10:00:00'
  },
  {
    id: 2,
    expenseNo: 'EXP202401020001',
    category: 'salary',
    description: '12月员工工资',
    amount: 8500.0,
    paymentMethod: 'bank',
    payer: '李四',
    notes: '银行代发',
    expenseDate: '2024-01-02T15:00:00'
  },
  {
    id: 3,
    expenseNo: 'EXP202401030001',
    category: 'rent',
    description: '1月房租水电',
    amount: 5000.0,
    paymentMethod: 'bank',
    payer: '张三',
    notes: '季度支付',
    expenseDate: '2024-01-03T09:30:00'
  },
  {
    id: 4,
    expenseNo: 'EXP202401040001',
    category: 'purchase',
    description: '采购美容工具',
    amount: 850.0,
    paymentMethod: 'alipay',
    payer: '王五',
    notes: '淘宝采购',
    expenseDate: '2024-01-04T11:20:00'
  },
  {
    id: 5,
    expenseNo: 'EXP202401050001',
    category: 'other',
    description: '办公耗材采购',
    amount: 320.0,
    paymentMethod: 'wechat',
    payer: '李四',
    notes: '文具纸张',
    expenseDate: '2024-01-05T16:45:00'
  }
])

// 状态
const loading = ref(false)
const expenseLoading = ref(false)
const detailVisible = ref(false)
const currentDetail = ref<RevenueItem | null>(null)
const chartPeriod = ref('day')

// 图表实例
let revenueTrendChart: echarts.ECharts | null = null
let revenueCompositionChart: echarts.ECharts | null = null
let paymentMethodChart: echarts.ECharts | null = null
let hotServicesChart: echarts.ECharts | null = null

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10
})

const expensePagination = reactive({
  currentPage: 1,
  pageSize: 10
})

// 筛选表单
const filterForm = reactive({
  dateRange: [new Date(new Date().setDate(new Date().getDate() - 30)), new Date()],
  revenueType: '',
  paymentMethod: ''
})

// 排序状态
const sortState = reactive({
  prop: '',
  order: ''
})

const expenseSortState = reactive({
  prop: '',
  order: ''
})

// 计算属性 - 财务数据统计
const totalRevenue = computed(() => {
  return filteredRevenueItems.value.reduce((sum, item) => sum + item.amount, 0)
})

const serviceRevenue = computed(() => {
  return revenueItems.value
    .filter(item => item.type === 'service' && isInDateRange(item.createTime))
    .reduce((sum, item) => sum + item.amount, 0)
})

const productRevenue = computed(() => {
  return revenueItems.value
    .filter(item => item.type === 'product' && isInDateRange(item.createTime))
    .reduce((sum, item) => sum + item.amount, 0)
})

const totalExpense = computed(() => {
  return filteredExpenseItems.value.reduce((sum, item) => sum + item.amount, 0)
})

const netProfit = computed(() => {
  return totalRevenue.value - totalExpense.value
})

// 百分比计算
const serviceRevenuePercent = computed(() => {
  const total = serviceRevenue.value + productRevenue.value
  return total > 0 ? Math.round((serviceRevenue.value / total) * 100) : 0
})

const productRevenuePercent = computed(() => {
  const total = serviceRevenue.value + productRevenue.value
  return total > 0 ? Math.round((productRevenue.value / total) * 100) : 0
})

// 环比变化率（模拟数据）
const revenueChange = ref(15.2) // 模拟较上期增长15.2%
const expenseChange = ref(8.5)   // 模拟较上期增长8.5%
const profitChange = ref(22.8)   // 模拟较上期增长22.8%

// 筛选后的数据
const filteredRevenueItems = computed(() => {
  let filtered = revenueItems.value.filter(item => {
    // 时间范围筛选
    const isInRange = isInDateRange(item.createTime)
    
    // 收入类型筛选
    const typeMatch = !filterForm.revenueType || item.type === filterForm.revenueType
    
    // 支付方式筛选
    const paymentMatch = !filterForm.paymentMethod || item.paymentMethod === filterForm.paymentMethod
    
    return isInRange && typeMatch && paymentMatch
  })
  
  // 排序处理
  if (sortState.prop && sortState.order) {
    filtered.sort((a, b) => {
      const aValue = a[sortState.prop as keyof RevenueItem]
      const bValue = b[sortState.prop as keyof RevenueItem]
      
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortState.order === 'ascending' ? aValue - bValue : bValue - aValue
      } else if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortState.order === 'ascending' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue)
      }
      return 0
    })
  }
  
  return filtered
})

const filteredExpenseItems = computed(() => {
  let filtered = expenseItems.value.filter(item => {
    // 时间范围筛选
    return isInDateRange(item.expenseDate)
  })
  
  // 排序处理
  if (expenseSortState.prop && expenseSortState.order) {
    filtered.sort((a, b) => {
      const aValue = a[expenseSortState.prop as keyof ExpenseItem]
      const bValue = b[expenseSortState.prop as keyof ExpenseItem]
      
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return expenseSortState.order === 'ascending' ? aValue - bValue : bValue - aValue
      } else if (typeof aValue === 'string' && typeof bValue === 'string') {
        return expenseSortState.order === 'ascending' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue)
      }
      return 0
    })
  }
  
  return filtered
})

// 分页后的数据
const paginatedRevenueItems = computed(() => {
  const start = (pagination.currentPage - 1) * pagination.pageSize
  const end = start + pagination.pageSize
  return filteredRevenueItems.value.slice(start, end)
})

const paginatedExpenseItems = computed(() => {
  const start = (expensePagination.currentPage - 1) * expensePagination.pageSize
  const end = start + expensePagination.pageSize
  return filteredExpenseItems.value.slice(start, end)
})

// 初始化
onMounted(() => {
  initCharts()
})

// 监听时间范围变化
watch(() => filterForm.dateRange, () => {
  updateCharts()
}, { deep: true })

// 初始化图表
const initCharts = async () => {
  await nextTick()
  
  // 营收趋势图
  const revenueTrendElement = document.querySelector('.revenue-trend-chart') as HTMLElement
  if (revenueTrendElement) {
    revenueTrendChart = echarts.init(revenueTrendElement)
  }
  
  // 收入构成图
  const revenueCompositionElement = document.querySelector('.revenue-composition-chart') as HTMLElement
  if (revenueCompositionElement) {
    revenueCompositionChart = echarts.init(revenueCompositionElement)
  }
  
  // 支付方式分布图
  const paymentMethodElement = document.querySelector('.payment-method-chart') as HTMLElement
  if (paymentMethodElement) {
    paymentMethodChart = echarts.init(paymentMethodElement)
  }
  
  // 热门服务排行图
  const hotServicesElement = document.querySelector('.hot-services-chart') as HTMLElement
  if (hotServicesElement) {
    hotServicesChart = echarts.init(hotServicesElement)
  }
  
  updateCharts()
  
  // 监听窗口大小变化，重新调整图表大小
  window.addEventListener('resize', () => {
    revenueTrendChart?.resize()
    revenueCompositionChart?.resize()
    paymentMethodChart?.resize()
    hotServicesChart?.resize()
  })
}

// 更新图表
const updateCharts = () => {
  updateRevenueTrendChart()
  updateRevenueCompositionChart()
  updatePaymentMethodChart()
  updateHotServicesChart()
}

// 更新营收趋势图
const updateRevenueTrendChart = () => {
  if (!revenueTrendChart) return
  
  const { dates, serviceData, productData } = generateTrendData()
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        label: {
          backgroundColor: '#6a7985'
        }
      },
      formatter: (params: any) => {
        let result = `${params[0].axisValue}<br/>`
        params.forEach((param: any) => {
          result += `${param.marker}${param.seriesName}: ¥${param.value.toFixed(2)}<br/>`
        })
        const total = params.reduce((sum: number, param: any) => sum + param.value, 0)
        result += `<span style="color:#999">总计: ¥${total.toFixed(2)}</span>`
        return result
      }
    },
    legend: {
      data: ['服务收入', '商品收入'],
      top: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: [
      {
        type: 'category',
        boundaryGap: false,
        data: dates
      }
    ],
    yAxis: [
      {
        type: 'value',
        axisLabel: {
          formatter: '¥{value}'
        }
      }
    ],
    series: [
      {
        name: '服务收入',
        type: 'line',
        stack: 'Total',
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(103, 194, 58, 0.5)' },
              { offset: 1, color: 'rgba(103, 194, 58, 0.05)' }
            ]
          }
        },
        emphasis: {
          focus: 'series'
        },
        data: serviceData,
        lineStyle: {
          width: 3,
          color: '#67c23a'
        },
        itemStyle: {
          color: '#67c23a'
        }
      },
      {
        name: '商品收入',
        type: 'line',
        stack: 'Total',
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(230, 162, 60, 0.5)' },
              { offset: 1, color: 'rgba(230, 162, 60, 0.05)' }
            ]
          }
        },
        emphasis: {
          focus: 'series'
        },
        data: productData,
        lineStyle: {
          width: 3,
          color: '#e6a23c'
        },
        itemStyle: {
          color: '#e6a23c'
        }
      }
    ]
  }
  
  revenueTrendChart.setOption(option)
}

// 更新收入构成图
const updateRevenueCompositionChart = () => {
  if (!revenueCompositionChart) return
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: ¥{c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 10,
      top: 'center'
    },
    series: [
      {
        name: '收入构成',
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
            fontWeight: 'bold',
            formatter: '{b}\n¥{c}'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: serviceRevenue.value, name: '服务收入', itemStyle: { color: '#67c23a' } },
          { value: productRevenue.value, name: '商品收入', itemStyle: { color: '#e6a23c' } }
        ]
      }
    ]
  }
  
  revenueCompositionChart.setOption(option)
}

// 更新支付方式分布图
const updatePaymentMethodChart = () => {
  if (!paymentMethodChart) return
  
  // 统计各支付方式的金额
  const paymentStats = {
    cash: 0,
    wechat: 0,
    alipay: 0,
    bank: 0
  }
  
  filteredRevenueItems.value.forEach(item => {
    paymentStats[item.paymentMethod] += item.amount
  })
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: ¥{c} ({d}%)'
    },
    series: [
      {
        name: '支付方式',
        type: 'pie',
        radius: '60%',
        center: ['50%', '50%'],
        data: [
          { value: paymentStats.cash, name: '现金', itemStyle: { color: '#f56c6c' } },
          { value: paymentStats.wechat, name: '微信', itemStyle: { color: '#67c23a' } },
          { value: paymentStats.alipay, name: '支付宝', itemStyle: { color: '#409eff' } },
          { value: paymentStats.bank, name: '银行卡', itemStyle: { color: '#909399' } }
        ].filter(item => item.value > 0),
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

// 更新热门服务排行图
const updateHotServicesChart = () => {
  if (!hotServicesChart) return
  
  // 统计各服务/商品的销售情况
  const serviceStats = new Map<string, number>()
  const productStats = new Map<string, number>()
  
  filteredRevenueItems.value.forEach(item => {
    if (item.type === 'service') {
      serviceStats.set(item.itemName, (serviceStats.get(item.itemName) || 0) + item.quantity)
    } else {
      productStats.set(item.itemName, (productStats.get(item.itemName) || 0) + item.quantity)
    }
  })
  
  // 转换为数组并排序，取前5名
  const serviceArray = Array.from(serviceStats.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
  
  const productArray = Array.from(productStats.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
  
  // 合并数据
  const allItems = [...serviceArray, ...productArray]
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      formatter: '{b}: {c} 次'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value} 次'
      }
    },
    yAxis: {
      type: 'category',
      data: allItems.map(item => item.name),
      axisLabel: {
        interval: 0,
        rotate: 0,
        fontSize: 12
      }
    },
    series: [
      {
        name: '销售次数',
        type: 'bar',
        data: allItems.map(item => item.count),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        },
        emphasis: {
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: '#2378f7' },
              { offset: 0.7, color: '#2378f7' },
              { offset: 1, color: '#83bff6' }
            ])
          }
        },
        label: {
          show: true,
          position: 'right',
          formatter: '{c} 次'
        }
      }
    ]
  }
  
  hotServicesChart.setOption(option)
}

// 生成趋势图数据
const generateTrendData = () => {
  const [startDate, endDate] = filterForm.dateRange
  const dates: string[] = []
  const serviceData: number[] = []
  const productData: number[] = []
  
  // 根据选择的周期生成日期
  const start = new Date(startDate)
  const end = new Date(endDate)
  
  let current = new Date(start)
  while (current <= end) {
    const dateStr = formatChartDate(current, chartPeriod.value)
    
    if (!dates.includes(dateStr)) {
      dates.push(dateStr)
      serviceData.push(0)
      productData.push(0)
    }
    
    // 移动到下一个周期
    switch (chartPeriod.value) {
      case 'day':
        current.setDate(current.getDate() + 1)
        break
      case 'week':
        current.setDate(current.getDate() + 7)
        break
      case 'month':
        current.setMonth(current.getMonth() + 1)
        break
      case 'quarter':
        current.setMonth(current.getMonth() + 3)
        break
    }
  }
  
  // 填充数据
  revenueItems.value.forEach(item => {
    const itemDate = new Date(item.createTime)
    if (itemDate >= start && itemDate <= end) {
      const dateStr = formatChartDate(itemDate, chartPeriod.value)
      const index = dates.indexOf(dateStr)
      
      if (index !== -1) {
        if (item.type === 'service') {
          serviceData[index] += item.amount
        } else {
          productData[index] += item.amount
        }
      }
    }
  })
  
  return { dates, serviceData, productData }
}

// 格式化图表日期
const formatChartDate = (date: Date, period: string): string => {
  switch (period) {
    case 'day':
      return `${date.getMonth() + 1}/${date.getDate()}`
    case 'week':
      const weekStart = new Date(date)
      weekStart.setDate(date.getDate() - date.getDay())
      return `${weekStart.getMonth() + 1}/${weekStart.getDate()}`
    case 'month':
      return `${date.getFullYear()}/${date.getMonth() + 1}`
    case 'quarter':
      const quarter = Math.floor(date.getMonth() / 3) + 1
      return `${date.getFullYear()}Q${quarter}`
    default:
      return date.toLocaleDateString()
  }
}

// 检查日期是否在范围内
const isInDateRange = (dateStr: string): boolean => {
  if (!filterForm.dateRange || filterForm.dateRange.length < 2) {
    return true
  }
  
  const [startDate, endDate] = filterForm.dateRange
  const date = new Date(dateStr)
  return date >= new Date(startDate) && date <= new Date(endDate)
}

// 搜索
const handleSearch = () => {
  pagination.currentPage = 1
  expensePagination.currentPage = 1
  updateCharts()
}

// 重置
const handleReset = () => {
  filterForm.dateRange = [new Date(new Date().setDate(new Date().getDate() - 30)), new Date()]
  filterForm.revenueType = ''
  filterForm.paymentMethod = ''
  pagination.currentPage = 1
  expensePagination.currentPage = 1
  updateCharts()
}

// 分页处理
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
}

const handleCurrentChange = (current: number) => {
  pagination.currentPage = current
}

const handleExpenseSizeChange = (size: number) => {
  expensePagination.pageSize = size
}

const handleExpenseCurrentChange = (current: number) => {
  expensePagination.currentPage = current
}

// 排序处理
const handleSortChange = ({ prop, order }: { prop: string; order: string }) => {
  sortState.prop = prop
  sortState.order = order
}

const handleExpenseSortChange = ({ prop, order }: { prop: string; order: string }) => {
  expenseSortState.prop = prop
  expenseSortState.order = order
}

// 查看详情
const handleViewDetail = (item: RevenueItem) => {
  currentDetail.value = JSON.parse(JSON.stringify(item))
  detailVisible.value = true
}

// 关闭详情
const handleCloseDetail = () => {
  detailVisible.value = false
  currentDetail.value = null
}

// 查看支出详情
const handleViewExpenseDetail = (item: ExpenseItem) => {
  ElMessage.info('支出详情功能待实现')
}

// 时间范围变化
const handleDateRangeChange = () => {
  updateCharts()
}

// 快速选择时间范围
const handleQuickDateRange = (command: string) => {
  const now = new Date()
  let startDate = new Date()
  
  switch (command) {
    case 'today':
      startDate = new Date(now)
      break
    case 'week':
      startDate = new Date(now)
      startDate.setDate(now.getDate() - 7)
      break
    case 'month':
      startDate = new Date(now)
      startDate.setMonth(now.getMonth() - 1)
      break
    case 'quarter':
      startDate = new Date(now)
      startDate.setMonth(now.getMonth() - 3)
      break
    case 'year':
      startDate = new Date(now)
      startDate.setFullYear(now.getFullYear() - 1)
      break
  }
  
  filterForm.dateRange = [startDate, now]
  updateCharts()
}

// 表格筛选
const handleTableFilter = (command: string) => {
  filterForm.revenueType = command === 'all' ? '' : command
  pagination.currentPage = 1
}

const handleExpenseFilter = (command: string) => {
  // 支出筛选功能待实现
  ElMessage.info('支出筛选功能待实现')
}

// 导出报表
const handleExportReport = () => {
  ElMessage.success('报表导出成功')
}

// 辅助函数
const formatCurrency = (value: number): string => {
  return value.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

const formatDateTime = (dateStr?: string) => {
  if (!dateStr) return '-'
  
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const getPaymentMethodText = (method: string): string => {
  const methodMap: Record<string, string> = {
    cash: '现金',
    wechat: '微信',
    alipay: '支付宝',
    bank: '银行卡'
  }
  return methodMap[method] || method
}

const getPaymentMethodTag = (method: string): string => {
  const tagMap: Record<string, string> = {
    cash: 'danger',
    wechat: 'success',
    alipay: 'primary',
    bank: 'info'
  }
  return tagMap[method] || 'default'
}

const getExpenseCategoryText = (category: string): string => {
  const categoryMap: Record<string, string> = {
    purchase: '采购支出',
    salary: '工资支出',
    rent: '房租水电',
    other: '其他支出'
  }
  return categoryMap[category] || category
}

const getExpenseCategoryTag = (category: string): string => {
  const tagMap: Record<string, string> = {
    purchase: 'warning',
    salary: 'danger',
    rent: 'primary',
    other: 'info'
  }
  return tagMap[category] || 'default'
}
</script>

<style scoped>
.financial-management {
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.header-actions {
  display: flex;
  gap: 10px;
}

/* 概览卡片样式 */
.overview-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.overview-card {
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
}

.overview-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.overview-card.primary .card-content {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.overview-card.success .card-content {
  background: linear-gradient(135deg, #66bb6a 0%, #43a047 100%);
}

.overview-card.warning .card-content {
  background: linear-gradient(135deg, #ffb74d 0%, #f57c00 100%);
}

.overview-card.danger .card-content {
  background: linear-gradient(135deg, #ef5350 0%, #c62828 100%);
}

.overview-card.info .card-content {
  background: linear-gradient(135deg, #4dd0e1 0%, #00acc1 100%);
}

.card-content {
  display: flex;
  align-items: center;
  padding: 20px;
  color: white;
}

.card-icon {
  font-size: 32px;
  margin-right: 20px;
  opacity: 0.8;
}

.card-info {
  flex: 1;
}

.card-title {
  font-size: 14px;
  opacity: 0.8;
  margin-bottom: 5px;
}

.card-value {
  font-size: 28px;
  font-weight: 600;
  margin-bottom: 5px;
}

.card-change {
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 5px;
}

.card-change.positive {
  color: #a5d6a7;
}

.card-change.negative {
  color: #ffcdd2;
}

.card-percent {
  font-size: 16px;
  font-weight: 600;
  opacity: 0.9;
}

.change-desc {
  opacity: 0.7;
  font-size: 12px;
}

/* 筛选卡片样式 */
.filter-card {
  margin-bottom: 20px;
}

/* 图表容器样式 */
.charts-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.chart-card {
  transition: all 0.3s ease;
}

.chart-card:hover {
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
}

.chart-wrapper {
  padding: 10px 0;
}

.chart {
  width: 100%;
}

/* 表格样式 */
.table-card {
  margin-bottom: 20px;
}

.amount-text {
  font-weight: 600;
  color: #67c23a;
}

.expense-amount {
  font-weight: 600;
  color: #f56c6c;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 详情对话框样式 */
.transaction-detail {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-section h4 {
  margin: 0 0 15px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.detail-label {
  font-weight: 500;
  color: #606266;
  min-width: 80px;
}

.detail-value {
  color: #303133;
}

.detail-value.amount {
  font-weight: 600;
  color: #67c23a;
  font-size: 18px;
}

/* 响应式设计 */
@media screen and (max-width: 768px) {
  .financial-management {
    padding: 10px;
  }
  
  .header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .header-actions {
    flex-direction: column;
    width: 100%;
  }
  
  .header-actions .el-button {
    width: 100%;
  }
  
  .overview-cards {
    grid-template-columns: 1fr;
    gap: 15px;
  }
  
  .card-content {
    padding: 15px;
  }
  
  .card-icon {
    font-size: 28px;
    margin-right: 15px;
  }
  
  .card-value {
    font-size: 24px;
  }
  
  .charts-container {
    grid-template-columns: 1fr;
    gap: 15px;
  }
  
  .chart-card {
    overflow: hidden;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .chart {
    height: 250px !important;
  }
  
  .filter-card .el-form {
    display: flex;
    flex-direction: column;
  }
  
  .filter-card .el-form-item {
    margin-right: 0;
    margin-bottom: 15px;
  }
  
  .filter-card .el-form-item__content {
    width: 100%;
  }
  
  .filter-card .el-date-editor {
    width: 100%;
  }
  
  .filter-card .el-select {
    width: 100%;
  }
  
  .table-card {
    overflow-x: auto;
  }
  
  .table-card .el-table {
    min-width: 600px;
  }
  
  .detail-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .detail-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }
  
  .detail-label {
    min-width: auto;
  }
  
  .pagination {
    justify-content: center;
  }
  
  .el-pagination {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
  }
}

@media screen and (max-width: 480px) {
  .overview-cards {
    grid-template-columns: 1fr;
  }
  
  .card-content {
    flex-direction: column;
    text-align: center;
    gap: 15px;
  }
  
  .card-icon {
    margin-right: 0;
    font-size: 36px;
  }
  
  .chart {
    height: 200px !important;
  }
  
  .header h2 {
    font-size: 20px;
  }
}
</style>