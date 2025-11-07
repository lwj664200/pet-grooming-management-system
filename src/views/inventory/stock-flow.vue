<template>
  <div class="stock-flow-management">
    <!-- 页面标题和操作栏 -->
    <div class="page-header">
      <el-row :gutter="20">
        <el-col :span="16">
          <h1>出入库管理</h1>
        </el-col>
        <el-col :span="8" class="header-actions">
          <el-button type="primary" :icon="Plus" @click="handleAddStockFlow('in')">
            入库
          </el-button>
          <el-button type="primary" :icon="Plus" @click="handleAddStockFlow('out')">
            出库
          </el-button>
          <el-button type="primary" :icon="Download" @click="handleExportStockFlow">
            导出记录
          </el-button>
        </el-col>
      </el-row>
    </div>

    <!-- 搜索筛选区域 -->
    <el-card class="filter-card">
      <el-form :model="searchForm" layout="inline" :inline-message="false">
        <el-form-item label="商品名称">
          <el-input
            v-model="searchForm.productName"
            placeholder="请输入商品名称"
            clearable
          />
        </el-form-item>
        <el-form-item label="商品编号">
          <el-input
            v-model="searchForm.productCode"
            placeholder="请输入商品编号"
            clearable
          />
        </el-form-item>
        <el-form-item label="操作类型">
          <el-select v-model="searchForm.type" placeholder="请选择类型" clearable>
            <el-option label="入库" value="in" />
            <el-option label="出库" value="out" />
          </el-select>
        </el-form-item>
        <el-form-item label="操作日期">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            clearable
          />
        </el-form-item>
        <el-form-item label="操作人">
          <el-input
            v-model="searchForm.operator"
            placeholder="请输入操作人"
            clearable
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-number">{{ stats.totalInQuantity }}</div>
            <div class="stat-label">本期入库总量</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-number">{{ stats.totalOutQuantity }}</div>
            <div class="stat-label">本期出库总量</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-number">¥{{ stats.totalInAmount.toLocaleString() }}</div>
            <div class="stat-label">本期入库总额</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-number">¥{{ stats.totalOutAmount.toLocaleString() }}</div>
            <div class="stat-label">本期出库总额</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 出入库记录列表 -->
    <el-card class="table-card">
      <div class="table-header">
        <span>出入库记录列表</span>
      </div>
      <el-table
        v-loading="loading"
        :data="stockFlowList"
        style="width: 100%"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="flowType" label="操作类型" width="100">
          <template #default="{ row }">
            <el-tag
              v-if="row.flowType === 'in'"
              type="success"
              size="small"
            >
              入库
            </el-tag>
            <el-tag
              v-else-if="row.flowType === 'out'"
              type="warning"
              size="small"
            >
              出库
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="productInfo.name" label="商品名称" width="150" />
        <el-table-column prop="productInfo.code" label="商品编号" width="120" />
        <el-table-column prop="quantity" label="数量" width="100">
          <template #default="{ row }">
            <div :class="{ 'out-quantity': row.flowType === 'out' }">
              {{ row.flowType === 'out' ? '-' : '+' }}{{ row.quantity }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="unitPrice" label="单价" width="100">
          <template #default="{ row }">
            <div>¥{{ row.unitPrice.toFixed(2) }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="totalAmount" label="金额" width="120">
          <template #default="{ row }">
            <div>¥{{ row.totalAmount.toFixed(2) }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="flowDate" label="操作日期" width="150" />
        <el-table-column prop="operator" label="操作人" width="100" />
        <el-table-column prop="flowReason" label="操作原因" width="180" />
        <el-table-column prop="relatedOrderId" label="关联单号" width="120">
          <template #default="{ row }">
            <el-link type="primary" :underline="false" v-if="row.relatedOrderId" @click="handleViewRelatedOrder(row)">
              {{ row.relatedOrderId }}
            </el-link>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" width="150" />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleViewDetail(row)">
              详情
            </el-button>
            <el-button type="danger" size="small" @click="handleDeleteRecord(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页控件 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 出入库对话框 -->
    <el-dialog
      v-model="stockFlowDialogVisible"
      :title="stockFlowType === 'in' ? '商品入库' : '商品出库'"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="stockFlowFormRef"
        :model="stockFlowForm"
        :rules="stockFlowFormRules"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="商品" prop="productId">
              <el-select
                v-model="stockFlowForm.productId"
                placeholder="请选择商品"
                filterable
                :filter-method="handleProductFilter"
                remote
                :remote-method="handleProductRemoteSearch"
                reserve-keyword
                clearable
                @change="handleProductChange"
              >
                <el-option
                  v-for="product in productOptions"
                  :key="product.id"
                  :label="`${product.name} (${product.code})`"
                  :value="product.id"
                >
                  <div class="option-item">
                    <div class="option-main">
                      <el-avatar :size="30" :src="product.image" class="option-avatar">
                        {{ product.name.substring(0, 1) }}
                      </el-avatar>
                      <div class="option-content">
                        <div class="option-name">{{ product.name }}</div>
                        <div class="option-code">编号: {{ product.code }}</div>
                      </div>
                    </div>
                    <div class="option-stock">当前库存: {{ product.currentStock }} {{ product.unit }}</div>
                  </div>
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="数量" prop="quantity">
              <el-input-number
                v-model="stockFlowForm.quantity"
                :min="1"
                :max="stockFlowType === 'out' ? selectedProduct.currentStock : undefined"
                :step="1"
                placeholder="请输入数量"
              />
            </el-form-item>
            <el-form-item label="单价" prop="unitPrice">
              <el-input-number
                v-model="stockFlowForm.unitPrice"
                :min="0"
                :step="0.01"
                placeholder="请输入单价"
                prefix-icon="¥"
              />
            </el-form-item>
            <el-form-item label="操作日期" prop="flowDate">
              <el-date-picker
                v-model="stockFlowForm.flowDate"
                type="datetime"
                placeholder="选择日期时间"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="操作人" prop="operator">
              <el-input v-model="stockFlowForm.operator" placeholder="请输入操作人" />
            </el-form-item>
            <el-form-item label="操作原因" prop="flowReason">
              <el-select
                v-model="stockFlowForm.flowReason"
                placeholder="请选择操作原因"
                :options="stockFlowType === 'in' ? inReasonOptions : outReasonOptions"
                clearable
              />
            </el-form-item>
            <el-form-item
              v-if="stockFlowForm.flowReason === 'service_use' || stockFlowForm.flowReason === 'sale'"
              label="关联单号"
              prop="relatedOrderId"
            >
              <el-input v-model="stockFlowForm.relatedOrderId" placeholder="请输入关联单号" />
            </el-form-item>
            <el-form-item label="供应商" v-if="stockFlowType === 'in'">
              <el-input v-model="stockFlowForm.supplier" placeholder="请输入供应商" />
            </el-form-item>
            <el-form-item label="领用人" v-if="stockFlowType === 'out'">
              <el-input v-model="stockFlowForm.recipient" placeholder="请输入领用人" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注">
          <el-input
            v-model="stockFlowForm.remark"
            placeholder="请输入备注"
            type="textarea"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="stockFlowDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleStockFlowSubmit">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox, ElForm } from 'element-plus'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

// 引入Element Plus图标
const Plus = ElementPlusIconsVue.Plus
const Download = ElementPlusIconsVue.Download

const loading = ref(false)

// 搜索表单
const searchForm = reactive({
  productName: '',
  productCode: '',
  type: '',
  dateRange: [] as string[],
  operator: ''
})

// 统计数据
const stats = ref({
  totalInQuantity: 0,
  totalOutQuantity: 0,
  totalInAmount: 0,
  totalOutAmount: 0
})

// 出入库记录列表数据（模拟数据）
const stockFlowList = ref([])

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 对话框状态
const stockFlowDialogVisible = ref(false)
const stockFlowType = ref<'in' | 'out'>('in')

// 选中的记录
const selectedRecords = ref([])

// 表单引用
const stockFlowFormRef = ref<InstanceType<typeof ElForm>>()

// 表单数据
const stockFlowForm = reactive({
  id: 0,
  flowType: 'in' as 'in' | 'out',
  productId: 0,
  quantity: 1,
  unitPrice: 0,
  totalAmount: 0,
  unit: '',
  flowDate: '',
  operator: '',
  flowReason: '',
  relatedOrderId: '',
  supplier: '',
  recipient: '',
  remark: ''
})

// 选中的商品信息
const selectedProduct = reactive({
  id: 0,
  name: '',
  code: '',
  currentStock: 0,
  unit: '',
  purchasePrice: 0,
  retailPrice: 0,
  image: ''
})

// 商品选项
const productOptions = ref([])

// 入库原因选项
const inReasonOptions = [
  { label: '采购入库', value: 'purchase' },
  { label: '退货入库', value: 'return' },
  { label: '调库入库', value: 'transfer_in' },
  { label: '其他入库', value: 'other_in' }
]

// 出库原因选项
const outReasonOptions = [
  { label: '服务使用', value: 'service_use' },
  { label: '销售出库', value: 'sale' },
  { label: '调库出库', value: 'transfer_out' },
  { label: '报废出库', value: 'scrap' },
  { label: '其他出库', value: 'other_out' }
]

// 表单验证规则
const stockFlowFormRules = reactive({
  productId: [
    { required: true, message: '请选择商品', trigger: 'blur' }
  ],
  quantity: [
    { required: true, message: '请输入数量', trigger: 'blur' },
    {
      validator: (rule: any, value: number, callback: any) => {
        if (stockFlowType.value === 'out' && value > selectedProduct.currentStock) {
          callback(new Error('出库数量不能大于当前库存'))
        } else {
          callback()
        }
      },
      trigger: ['blur', 'change']
    }
  ],
  unitPrice: [
    { required: true, message: '请输入单价', trigger: 'blur' }
  ],
  flowDate: [
    { required: true, message: '请选择操作日期', trigger: 'blur' }
  ],
  operator: [
    { required: true, message: '请输入操作人', trigger: 'blur' }
  ],
  flowReason: [
    { required: true, message: '请选择操作原因', trigger: 'blur' }
  ],
  relatedOrderId: [
    {
      required: computed(() => {
        return stockFlowForm.flowReason === 'service_use' || stockFlowForm.flowReason === 'sale'
      }),
      message: '请输入关联单号',
      trigger: 'blur'
    }
  ]
})

// 模拟数据 - 商品列表
const mockProducts = [
  {
    id: 1,
    code: 'PRD001',
    name: '宠物专用沐浴露',
    unit: '瓶',
    currentStock: 12,
    purchasePrice: 35.00,
    retailPrice: 68.00,
    image: 'https://picsum.photos/200/200?random=1'
  },
  {
    id: 2,
    code: 'PRD002',
    name: '宠物梳子套装',
    unit: '套',
    currentStock: 2,
    purchasePrice: 25.00,
    retailPrice: 48.00,
    image: 'https://picsum.photos/200/200?random=2'
  },
  {
    id: 3,
    code: 'PRD003',
    name: '宠物指甲剪',
    unit: '个',
    currentStock: 0,
    purchasePrice: 15.00,
    retailPrice: 29.90,
    image: 'https://picsum.photos/200/200?random=3'
  },
  {
    id: 4,
    code: 'PRD004',
    name: '宠物毛巾',
    unit: '条',
    currentStock: 15,
    purchasePrice: 12.00,
    retailPrice: 25.00,
    image: 'https://picsum.photos/200/200?random=4'
  },
  {
    id: 5,
    code: 'PRD005',
    name: '电推剪',
    unit: '台',
    currentStock: 3,
    purchasePrice: 180.00,
    retailPrice: 328.00,
    image: 'https://picsum.photos/200/200?random=5'
  },
  {
    id: 6,
    code: 'PRD006',
    name: '体外驱虫药',
    unit: '盒',
    currentStock: 3,
    purchasePrice: 45.00,
    retailPrice: 88.00,
    image: 'https://picsum.photos/200/200?random=6'
  }
]

// 模拟数据 - 出入库记录
const mockStockFlowData = [
  {
    id: 1,
    flowType: 'in',
    productId: 1,
    productInfo: {
      name: '宠物专用沐浴露',
      code: 'PRD001'
    },
    quantity: 20,
    unit: '瓶',
    unitPrice: 35.00,
    totalAmount: 700.00,
    flowDate: '2024-01-20 10:30:00',
    operator: '张三',
    flowReason: 'purchase',
    relatedOrderId: '',
    supplier: '宠物护理用品公司',
    recipient: '',
    remark: '本月采购'
  },
  {
    id: 2,
    flowType: 'out',
    productId: 1,
    productInfo: {
      name: '宠物专用沐浴露',
      code: 'PRD001'
    },
    quantity: 5,
    unit: '瓶',
    unitPrice: 35.00,
    totalAmount: 175.00,
    flowDate: '2024-01-20 14:20:00',
    operator: '李四',
    flowReason: 'service_use',
    relatedOrderId: 'APT00001',
    supplier: '',
    recipient: '王五',
    remark: '服务使用'
  },
  {
    id: 3,
    flowType: 'in',
    productId: 2,
    productInfo: {
      name: '宠物梳子套装',
      code: 'PRD002'
    },
    quantity: 10,
    unit: '套',
    unitPrice: 25.00,
    totalAmount: 250.00,
    flowDate: '2024-01-19 09:15:00',
    operator: '张三',
    flowReason: 'purchase',
    relatedOrderId: '',
    supplier: '宠物工具厂',
    recipient: '',
    remark: '新品采购'
  },
  {
    id: 4,
    flowType: 'out',
    productId: 2,
    productInfo: {
      name: '宠物梳子套装',
      code: 'PRD002'
    },
    quantity: 8,
    unit: '套',
    unitPrice: 25.00,
    totalAmount: 200.00,
    flowDate: '2024-01-19 16:30:00',
    operator: '李四',
    flowReason: 'service_use',
    relatedOrderId: 'APT00002',
    supplier: '',
    recipient: '王五',
    remark: '多日服务使用'
  },
  {
    id: 5,
    flowType: 'in',
    productId: 4,
    productInfo: {
      name: '宠物毛巾',
      code: 'PRD004'
    },
    quantity: 30,
    unit: '条',
    unitPrice: 12.00,
    totalAmount: 360.00,
    flowDate: '2024-01-18 11:45:00',
    operator: '张三',
    flowReason: 'purchase',
    relatedOrderId: '',
    supplier: '家居用品批发商',
    recipient: '',
    remark: '批量采购'
  },
  {
    id: 6,
    flowType: 'out',
    productId: 4,
    productInfo: {
      name: '宠物毛巾',
      code: 'PRD004'
    },
    quantity: 15,
    unit: '条',
    unitPrice: 12.00,
    totalAmount: 180.00,
    flowDate: '2024-01-18 15:20:00',
    operator: '李四',
    flowReason: 'service_use',
    relatedOrderId: 'APT00003',
    supplier: '',
    recipient: '王五',
    remark: '日常服务使用'
  },
  {
    id: 7,
    flowType: 'out',
    productId: 5,
    productInfo: {
      name: '电推剪',
      code: 'PRD005'
    },
    quantity: 1,
    unit: '台',
    unitPrice: 328.00,
    totalAmount: 328.00,
    flowDate: '2024-01-17 16:30:00',
    operator: '李四',
    flowReason: 'sale',
    relatedOrderId: 'ORD00001',
    supplier: '',
    recipient: '客户：赵六',
    remark: '客户购买'
  },
  {
    id: 8,
    flowType: 'in',
    productId: 6,
    productInfo: {
      name: '体外驱虫药',
      code: 'PRD006'
    },
    quantity: 15,
    unit: '盒',
    unitPrice: 45.00,
    totalAmount: 675.00,
    flowDate: '2024-01-16 10:00:00',
    operator: '张三',
    flowReason: 'purchase',
    relatedOrderId: '',
    supplier: '宠物医药公司',
    recipient: '',
    remark: '常规补货'
  }
]

// 方法
// 查询出入库记录
const handleSearch = () => {
  loadStockFlowList()
}

// 重置搜索条件
const handleReset = () => {
  Object.assign(searchForm, {
    productName: '',
    productCode: '',
    type: '',
    dateRange: [],
    operator: ''
  })
  pagination.currentPage = 1
  loadStockFlowList()
}

// 添加出入库记录
const handleAddStockFlow = (type: 'in' | 'out') => {
  stockFlowType.value = type
  Object.assign(stockFlowForm, {
    id: 0,
    flowType: type,
    productId: 0,
    quantity: 1,
    unitPrice: 0,
    totalAmount: 0,
    unit: '',
    flowDate: new Date().toISOString().slice(0, 16).replace('T', ' '),
    operator: '',
    flowReason: '',
    relatedOrderId: '',
    supplier: '',
    recipient: '',
    remark: ''
  })
  
  // 清空选中商品信息
  Object.assign(selectedProduct, {
    id: 0,
    name: '',
    code: '',
    currentStock: 0,
    unit: '',
    purchasePrice: 0,
    retailPrice: 0,
    image: ''
  })
  
  // 加载商品选项
  productOptions.value = mockProducts.filter(product => {
    // 出库时过滤掉库存为0的商品
    return type === 'in' || product.currentStock > 0
  })
  
  stockFlowDialogVisible.value = true
}

// 删除记录
const handleDeleteRecord = async (row: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除这条${row.flowType === 'in' ? '入库' : '出库'}记录吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'danger'
    })
    
    loading.value = true
    // 实际项目中应该调用API删除记录
    setTimeout(() => {
      const index = stockFlowList.value.findIndex(item => item.id === row.id)
      if (index !== -1) {
        stockFlowList.value.splice(index, 1)
        pagination.total = stockFlowList.value.length
        updateStats()
      }
      ElMessage.success('删除成功')
      loading.value = false
    }, 500)
  } catch (error) {
    // 用户取消操作或发生错误
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败，请重试')
    }
  }
}

// 查看记录详情
const handleViewDetail = (row: any) => {
  // 实际项目中应该跳转到详情页面或打开详情对话框
  ElMessage.info(`查看${row.flowType === 'in' ? '入库' : '出库'}记录「${row.id}」的详情`)
}

// 查看关联订单
const handleViewRelatedOrder = (row: any) => {
  // 实际项目中应该跳转到相关订单页面
  ElMessage.info(`查看关联订单「${row.relatedOrderId}」`)
}

// 导出记录
const handleExportStockFlow = () => {
  // 实际项目中应该调用API导出数据
  ElMessage.info('导出记录功能待实现')
}

// 选择变更处理
const handleSelectionChange = (selection: any[]) => {
  selectedRecords.value = selection
}

// 分页大小变更
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  loadStockFlowList()
}

// 分页当前页变更
const handleCurrentChange = (current: number) => {
  pagination.currentPage = current
  loadStockFlowList()
}

// 商品筛选
const handleProductFilter = (query: string, option: any) => {
  if (!option || !option.label) return false
  return option.label.toLowerCase().includes(query.toLowerCase())
}

// 商品远程搜索
const handleProductRemoteSearch = (query: string) => {
  // 实际项目中应该调用API搜索商品
  if (query) {
    productOptions.value = mockProducts.filter(product => {
      const canUse = stockFlowType.value === 'in' || product.currentStock > 0
      const matchesQuery = product.name.toLowerCase().includes(query.toLowerCase()) || 
                           product.code.toLowerCase().includes(query.toLowerCase())
      return canUse && matchesQuery
    })
  } else {
    productOptions.value = mockProducts.filter(product => {
      return stockFlowType.value === 'in' || product.currentStock > 0
    })
  }
}

// 商品选择变更
const handleProductChange = (productId: number) => {
  if (productId) {
    const product = mockProducts.find(p => p.id === productId)
    if (product) {
      Object.assign(selectedProduct, product)
      stockFlowForm.unit = product.unit
      // 根据类型设置默认单价
      stockFlowForm.unitPrice = stockFlowType.value === 'in' ? product.purchasePrice : product.retailPrice
      // 计算总金额
      stockFlowForm.totalAmount = stockFlowForm.quantity * stockFlowForm.unitPrice
    }
  } else {
    // 清空选中商品信息
    Object.assign(selectedProduct, {
      id: 0,
      name: '',
      code: '',
      currentStock: 0,
      unit: '',
      purchasePrice: 0,
      retailPrice: 0,
      image: ''
    })
    stockFlowForm.unit = ''
    stockFlowForm.unitPrice = 0
    stockFlowForm.totalAmount = 0
  }
}

// 提交出入库表单
const handleStockFlowSubmit = async () => {
  if (!stockFlowFormRef.value) return
  
  try {
    await stockFlowFormRef.value.validate()
    
    loading.value = true
    
    // 计算总金额
    stockFlowForm.totalAmount = stockFlowForm.quantity * stockFlowForm.unitPrice
    
    // 实际项目中应该调用API保存记录
    setTimeout(() => {
      // 构建新记录
      const newRecord = {
        ...stockFlowForm,
        id: Date.now(), // 模拟生成ID
        productInfo: {
          name: selectedProduct.name,
          code: selectedProduct.code
        }
      }
      
      // 添加到列表
      stockFlowList.value.unshift(newRecord)
      
      // 更新商品库存（模拟）
      const productIndex = mockProducts.findIndex(p => p.id === stockFlowForm.productId)
      if (productIndex !== -1) {
        if (stockFlowType.value === 'in') {
          mockProducts[productIndex].currentStock += stockFlowForm.quantity
        } else {
          mockProducts[productIndex].currentStock -= stockFlowForm.quantity
          if (mockProducts[productIndex].currentStock < 0) {
            mockProducts[productIndex].currentStock = 0
          }
        }
      }
      
      pagination.total = stockFlowList.value.length
      updateStats()
      
      ElMessage.success(`${stockFlowType.value === 'in' ? '入库' : '出库'}操作成功`)
      stockFlowDialogVisible.value = false
      loading.value = false
    }, 500)
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败，请重试')
  }
}

// 更新统计数据
const updateStats = () => {
  const filteredList = filterStockFlowList(stockFlowList.value)
  
  stats.value.totalInQuantity = filteredList
    .filter(item => item.flowType === 'in')
    .reduce((sum, item) => sum + item.quantity, 0)
    
  stats.value.totalOutQuantity = filteredList
    .filter(item => item.flowType === 'out')
    .reduce((sum, item) => sum + item.quantity, 0)
    
  stats.value.totalInAmount = filteredList
    .filter(item => item.flowType === 'in')
    .reduce((sum, item) => sum + item.totalAmount, 0)
    
  stats.value.totalOutAmount = filteredList
    .filter(item => item.flowType === 'out')
    .reduce((sum, item) => sum + item.totalAmount, 0)
}

// 过滤出入库列表
const filterStockFlowList = (list: any[]) => {
  return list.filter(item => {
    // 商品名称过滤
    if (searchForm.productName && !item.productInfo.name.includes(searchForm.productName)) {
      return false
    }
    // 商品编号过滤
    if (searchForm.productCode && !item.productInfo.code.includes(searchForm.productCode)) {
      return false
    }
    // 操作类型过滤
    if (searchForm.type && item.flowType !== searchForm.type) {
      return false
    }
    // 操作日期过滤
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      const flowDate = new Date(item.flowDate).toISOString().split('T')[0]
      if (flowDate < searchForm.dateRange[0] || flowDate > searchForm.dateRange[1]) {
        return false
      }
    }
    // 操作人过滤
    if (searchForm.operator && !item.operator.includes(searchForm.operator)) {
      return false
    }
    return true
  })
}

// 加载出入库列表
const loadStockFlowList = () => {
  loading.value = true
  
  // 实际项目中应该调用API获取数据
  setTimeout(() => {
    const filteredList = filterStockFlowList(mockStockFlowData)
    
    // 计算分页
    const start = (pagination.currentPage - 1) * pagination.pageSize
    const end = start + pagination.pageSize
    
    stockFlowList.value = filteredList.slice(start, end)
    pagination.total = filteredList.length
    
    updateStats()
    loading.value = false
  }, 500)
}

// 生命周期
onMounted(() => {
  loadStockFlowList()
})
</script>

<style scoped>
.stock-flow-management {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0 0 8px 0;
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.header-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
}

.filter-card {
  margin-bottom: 20px;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-content {
  text-align: center;
}

.stat-number {
  font-size: 28px;
  font-weight: 600;
  color: #1890ff;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #606266;
}

.table-card {
  margin-bottom: 20px;
}

.table-header {
  margin-bottom: 16px;
  font-weight: 600;
}

.out-quantity {
  color: #f56c6c;
  font-weight: 500;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 选择器选项样式 */
.option-item {
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.option-main {
  display: flex;
  align-items: center;
  gap: 8px;
}

.option-avatar {
  background-color: #f0f2f5;
}

.option-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.option-name {
  font-weight: 500;
  color: #303133;
}

.option-code {
  font-size: 12px;
  color: #909399;
}

.option-stock {
  font-size: 12px;
  color: #67c23a;
  text-align: right;
}

/* 响应式设计 */
@media screen and (max-width: 768px) {
  .stock-flow-management {
    padding: 10px;
  }
  
  .header-actions {
    justify-content: flex-start;
    flex-wrap: wrap;
  }
  
  .el-form--inline .el-form-item {
    display: block;
    width: 100%;
    margin-right: 0;
    margin-bottom: 12px;
  }
  
  .stats-row .el-col {
    width: 100%;
    margin-bottom: 16px;
  }
  
  .pagination-container {
    justify-content: center;
  }
}
</style>