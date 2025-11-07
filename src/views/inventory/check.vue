<template>
  <div class="inventory-check">
    <!-- 页面标题和操作栏 -->
    <div class="page-header">
      <el-row :gutter="20">
        <el-col :span="16">
          <h1>库存盘点</h1>
        </el-col>
        <el-col :span="8" class="header-actions">
          <el-button type="primary" :icon="Plus" @click="handleCreateCheck">
            新建盘点
          </el-button>
          <el-button type="primary" :icon="Download" @click="handleExportReport">
            导出报告
          </el-button>
        </el-col>
      </el-row>
    </div>

    <!-- 搜索筛选区域 -->
    <el-card class="filter-card">
      <el-form :model="searchForm" layout="inline" :inline-message="false">
        <el-form-item label="盘点单号">
          <el-input
            v-model="searchForm.checkCode"
            placeholder="请输入盘点单号"
            clearable
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="未开始" value="pending" />
            <el-option label="进行中" value="in_progress" />
            <el-option label="已完成" value="completed" />
          </el-select>
        </el-form-item>
        <el-form-item label="盘点日期">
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
        <el-form-item label="负责人">
          <el-input
            v-model="searchForm.responsiblePerson"
            placeholder="请输入负责人"
            clearable
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 盘点列表 -->
    <el-card class="table-card">
      <div class="table-header">
        <span>盘点记录列表</span>
      </div>
      <el-table
        v-loading="loading"
        :data="checkList"
        style="width: 100%"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="checkCode" label="盘点单号" width="150" />
        <el-table-column prop="checkDate" label="盘点日期" width="150" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag
              v-if="row.status === 'pending'"
              type="info"
              size="small"
            >
              未开始
            </el-tag>
            <el-tag
              v-else-if="row.status === 'in_progress'"
              type="warning"
              size="small"
            >
              进行中
            </el-tag>
            <el-tag
              v-else-if="row.status === 'completed'"
              type="success"
              size="small"
            >
              已完成
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="totalProducts" label="盘点商品数" width="120" />
        <el-table-column prop="checkedProducts" label="已盘商品数" width="120" />
        <el-table-column prop="varianceProducts" label="差异商品数" width="120" />
        <el-table-column prop="varianceAmount" label="差异金额" width="120">
          <template #default="{ row }">
            <div :class="{ 'negative-amount': row.varianceAmount < 0, 'positive-amount': row.varianceAmount > 0 }">
              ¥{{ row.varianceAmount.toFixed(2) }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="responsiblePerson" label="负责人" width="100" />
        <el-table-column prop="remark" label="备注" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleViewDetail(row)">
              查看
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="success"
              size="small"
              @click="handleStartCheck(row)"
            >
              开始盘点
            </el-button>
            <el-button
              v-if="row.status === 'in_progress'"
              type="warning"
              size="small"
              @click="handleContinueCheck(row)"
            >
              继续盘点
            </el-button>
            <el-button
              v-if="row.status === 'in_progress'"
              type="primary"
              size="small"
              @click="handleCompleteCheck(row)"
            >
              完成盘点
            </el-button>
            <el-button type="danger" size="small" @click="handleDeleteCheck(row)">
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

    <!-- 新建盘点对话框 -->
    <el-dialog
      v-model="createDialogVisible"
      title="新建盘点计划"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="createFormRef"
        :model="createForm"
        :rules="createFormRules"
        label-width="100px"
      >
        <el-form-item label="盘点单号" prop="checkCode">
          <el-input v-model="createForm.checkCode" placeholder="系统自动生成" disabled />
        </el-form-item>
        <el-form-item label="盘点日期" prop="checkDate">
          <el-date-picker
            v-model="createForm.checkDate"
            type="date"
            placeholder="选择盘点日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="盘点范围" prop="checkScope">
          <el-radio-group v-model="createForm.checkScope">
            <el-radio value="all">全部商品</el-radio>
            <el-radio value="category">按分类盘点</el-radio>
            <el-radio value="manual">手动选择商品</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item
          v-if="createForm.checkScope === 'category'"
          label="选择分类"
          prop="selectedCategories"
        >
          <el-cascader
            v-model="createForm.selectedCategories"
            :options="categoryOptions"
            :props="{ expandTrigger: 'hover', multiple: true }"
            placeholder="请选择分类"
          />
        </el-form-item>
        <el-form-item
          v-if="createForm.checkScope === 'manual'"
          label="选择商品"
          prop="selectedProducts"
        >
          <el-select
            v-model="createForm.selectedProducts"
            placeholder="请选择商品"
            multiple
            filterable
            :filter-method="handleProductFilter"
            remote
            :remote-method="handleProductRemoteSearch"
            reserve-keyword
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
        <el-form-item label="负责人" prop="responsiblePerson">
          <el-input v-model="createForm.responsiblePerson" placeholder="请输入负责人姓名" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="createForm.remark"
            placeholder="请输入备注信息"
            type="textarea"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="createDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleCreateCheckSubmit">创建盘点计划</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 盘点执行对话框 -->
    <el-dialog
      v-model="checkExecuteDialogVisible"
      :title="`库存盘点 - ${currentCheck.checkCode}`"
      width="900px"
      :close-on-click-modal="false"
      fullscreen
    >
      <div class="check-execute-header">
        <div class="check-info">
          <div class="check-info-item">
            <span class="label">盘点单号：</span>
            <span class="value">{{ currentCheck.checkCode }}</span>
          </div>
          <div class="check-info-item">
            <span class="label">盘点日期：</span>
            <span class="value">{{ currentCheck.checkDate }}</span>
          </div>
          <div class="check-info-item">
            <span class="label">状态：</span>
            <el-tag
              v-if="currentCheck.status === 'pending'"
              type="info"
              size="small"
            >
              未开始
            </el-tag>
            <el-tag
              v-else-if="currentCheck.status === 'in_progress'"
              type="warning"
              size="small"
            >
              进行中
            </el-tag>
            <el-tag
              v-else-if="currentCheck.status === 'completed'"
              type="success"
              size="small"
            >
              已完成
            </el-tag>
          </div>
          <div class="check-info-item">
            <span class="label">负责人：</span>
            <span class="value">{{ currentCheck.responsiblePerson }}</span>
          </div>
          <div class="check-info-item">
            <span class="label">进度：</span>
            <span class="value">{{ currentCheck.checkedProducts }}/{{ currentCheck.totalProducts }}</span>
            <el-progress
              :percentage="(currentCheck.checkedProducts / currentCheck.totalProducts) * 100"
              :stroke-width="8"
              :show-text="false"
              class="progress-bar"
            />
          </div>
        </div>
      </div>

      <div class="check-execute-content">
        <el-input
          v-model="checkSearchText"
          placeholder="搜索商品名称或编号"
          prefix-icon="Search"
          class="search-input"
          clearable
        />
        
        <el-table
          v-loading="checkExecuteLoading"
          :data="checkItems"
          style="width: 100%"
          border
          highlight-current-row
        >
          <el-table-column
            prop="productInfo.name"
            label="商品名称"
            width="180"
          >
            <template #default="{ row }">
              <div class="product-info">
                <el-avatar :size="40" :src="row.productInfo.image" class="product-image">
                  {{ row.productInfo.name.substring(0, 1) }}
                </el-avatar>
                <div class="product-details">
                  <div class="product-name">{{ row.productInfo.name }}</div>
                  <div class="product-code">编号: {{ row.productInfo.code }}</div>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="productInfo.category" label="分类" width="150" />
          <el-table-column prop="theoreticalStock" label="系统库存" width="100">
            <template #default="{ row }">
              <div>{{ row.theoreticalStock }} {{ row.productInfo.unit }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="actualStock" label="实际库存" width="100" :editable="currentCheck.status === 'in_progress'">
            <template #default="{ row }">
              <div v-if="currentCheck.status === 'in_progress'">
                <el-input-number
                  v-model="row.actualStock"
                  :min="0"
                  :step="1"
                  size="small"
                  placeholder="请输入"
                  @change="handleActualStockChange(row)"
                />
              </div>
              <div v-else>{{ row.actualStock || '-' }} {{ row.productInfo.unit }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="variance" label="差异数量" width="100">
            <template #default="{ row }">
              <div :class="{ 'negative-variance': row.variance < 0, 'positive-variance': row.variance > 0 }">
                {{ row.variance || '-' }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="varianceAmount" label="差异金额" width="120">
            <template #default="{ row }">
              <div :class="{ 'negative-amount': row.varianceAmount < 0, 'positive-amount': row.varianceAmount > 0 }">
                {{ row.varianceAmount ? `¥${row.varianceAmount.toFixed(2)}` : '-' }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="checkBy" label="盘点人" width="100" />
          <el-table-column prop="checkTime" label="盘点时间" width="150" />
          <el-table-column prop="reason" label="差异原因" width="150">
            <template #default="{ row }">
              <el-input
                v-if="currentCheck.status === 'in_progress' && row.variance !== 0 && row.variance !== undefined"
                v-model="row.reason"
                placeholder="请输入差异原因"
                size="small"
                @change="handleReasonChange(row)"
              />
              <div v-else>{{ row.reason || '-' }}</div>
            </template>
          </el-table-column>
        </el-table>
        
        <div class="check-summary">
          <el-card class="summary-card">
            <div class="summary-item">
              <div class="summary-label">盘点总数：</div>
              <div class="summary-value">{{ currentCheck.totalProducts }} 件</div>
            </div>
            <div class="summary-item">
              <div class="summary-label">已盘数量：</div>
              <div class="summary-value">{{ currentCheck.checkedProducts }} 件</div>
            </div>
            <div class="summary-item">
              <div class="summary-label">差异数量：</div>
              <div class="summary-value">{{ currentCheck.varianceProducts }} 件</div>
            </div>
            <div class="summary-item">
              <div class="summary-label">差异金额：</div>
              <div class="summary-value" :class="{ 'negative-amount': currentCheck.varianceAmount < 0, 'positive-amount': currentCheck.varianceAmount > 0 }">
                ¥{{ currentCheck.varianceAmount.toFixed(2) }}
              </div>
            </div>
          </el-card>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="checkExecuteDialogVisible = false">关闭</el-button>
          <el-button
            v-if="currentCheck.status === 'pending'"
            type="primary"
            @click="handleConfirmStartCheck"
          >
            确认开始
          </el-button>
          <el-button
            v-if="currentCheck.status === 'in_progress'"
            type="primary"
            @click="handleConfirmCompleteCheck"
          >
            完成盘点
          </el-button>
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
const Search = ElementPlusIconsVue.Search

const loading = ref(false)
const checkExecuteLoading = ref(false)

// 搜索表单
const searchForm = reactive({
  checkCode: '',
  status: '',
  dateRange: [] as string[],
  responsiblePerson: ''
})

// 盘点列表数据（模拟数据）
const checkList = ref([])

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 对话框状态
const createDialogVisible = ref(false)
const checkExecuteDialogVisible = ref(false)

// 选中的记录
const selectedRecords = ref([])

// 表单引用
const createFormRef = ref<InstanceType<typeof ElForm>>()

// 新建盘点表单
const createForm = reactive({
  checkCode: '',
  checkDate: '',
  checkScope: 'all' as 'all' | 'category' | 'manual',
  selectedCategories: [] as string[],
  selectedProducts: [] as number[],
  responsiblePerson: '',
  remark: ''
})

// 当前盘点信息
const currentCheck = reactive({
  id: 0,
  checkCode: '',
  checkDate: '',
  status: 'pending' as 'pending' | 'in_progress' | 'completed',
  totalProducts: 0,
  checkedProducts: 0,
  varianceProducts: 0,
  varianceAmount: 0,
  responsiblePerson: '',
  remark: '',
  createTime: '',
  updateTime: ''
})

// 盘点项目
const checkItems = ref([])

// 盘点搜索
const checkSearchText = ref('')

// 分类选项
const categoryOptions = ref([
  {
    value: 'bath',
    label: '洗护类',
    children: [
      { value: 'shampoo', label: '沐浴露' },
      { value: 'conditioner', label: '护发素' },
      { value: 'dry_shampoo', label: '干洗粉' }
    ]
  },
  {
    value: 'tools',
    label: '工具类',
    children: [
      { value: 'comb', label: '梳子' },
      { value: 'scissors', label: '剪刀' },
      { value: 'clipper', label: '电推剪' }
    ]
  },
  {
    value: 'consumables',
    label: '耗材类',
    children: [
      { value: 'towels', label: '毛巾' },
      { value: 'disposable', label: '一次性用品' },
      { value: 'cleaning', label: '清洁用品' }
    ]
  },
  {
    value: 'health',
    label: '健康类',
    children: [
      { value: 'flea', label: '驱虫产品' },
      { value: 'ear', label: '耳朵清洁' },
      { value: 'nail', label: '指甲护理' }
    ]
  }
])

// 商品选项
const productOptions = ref([])

// 表单验证规则
const createFormRules = reactive({
  checkDate: [
    { required: true, message: '请选择盘点日期', trigger: 'blur' }
  ],
  checkScope: [
    { required: true, message: '请选择盘点范围', trigger: 'blur' }
  ],
  selectedCategories: [
    {
      required: computed(() => createForm.checkScope === 'category'),
      message: '请选择分类',
      trigger: 'change'
    }
  ],
  selectedProducts: [
    {
      required: computed(() => createForm.checkScope === 'manual'),
      message: '请选择商品',
      trigger: 'change'
    }
  ],
  responsiblePerson: [
    { required: true, message: '请输入负责人', trigger: 'blur' }
  ]
})

// 模拟数据 - 商品列表
const mockProducts = [
  {
    id: 1,
    code: 'PRD001',
    name: '宠物专用沐浴露',
    category: '洗护类 / 沐浴露',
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
    category: '工具类 / 梳子',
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
    category: '健康类 / 指甲护理',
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
    category: '耗材类 / 毛巾',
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
    category: '工具类 / 电推剪',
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
    category: '健康类 / 驱虫产品',
    unit: '盒',
    currentStock: 3,
    purchasePrice: 45.00,
    retailPrice: 88.00,
    image: 'https://picsum.photos/200/200?random=6'
  }
]

// 模拟数据 - 盘点记录
const mockCheckData = [
  {
    id: 1,
    checkCode: 'INV20240120001',
    checkDate: '2024-01-20',
    status: 'completed',
    totalProducts: 6,
    checkedProducts: 6,
    varianceProducts: 2,
    varianceAmount: -125.00,
    responsiblePerson: '张三',
    remark: '月度例行盘点',
    createTime: '2024-01-20 08:00:00',
    updateTime: '2024-01-20 10:30:00'
  },
  {
    id: 2,
    checkCode: 'INV20240115001',
    checkDate: '2024-01-15',
    status: 'in_progress',
    totalProducts: 4,
    checkedProducts: 2,
    varianceProducts: 1,
    varianceAmount: 35.00,
    responsiblePerson: '李四',
    remark: '工具类商品专项盘点',
    createTime: '2024-01-15 14:00:00',
    updateTime: '2024-01-15 15:00:00'
  },
  {
    id: 3,
    checkCode: 'INV20240110001',
    checkDate: '2024-01-10',
    status: 'pending',
    totalProducts: 3,
    checkedProducts: 0,
    varianceProducts: 0,
    varianceAmount: 0,
    responsiblePerson: '王五',
    remark: '健康类商品盘点计划',
    createTime: '2024-01-09 16:00:00',
    updateTime: '2024-01-09 16:00:00'
  }
]

// 方法
// 生成盘点单号
const generateCheckCode = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const random = String(Math.floor(Math.random() * 1000)).padStart(3, '0')
  return `INV${year}${month}${day}${random}`
}

// 查询盘点记录
const handleSearch = () => {
  loadCheckList()
}

// 重置搜索条件
const handleReset = () => {
  Object.assign(searchForm, {
    checkCode: '',
    status: '',
    dateRange: [],
    responsiblePerson: ''
  })
  pagination.currentPage = 1
  loadCheckList()
}

// 新建盘点
const handleCreateCheck = () => {
  Object.assign(createForm, {
    checkCode: generateCheckCode(),
    checkDate: new Date().toISOString().split('T')[0],
    checkScope: 'all',
    selectedCategories: [],
    selectedProducts: [],
    responsiblePerson: '',
    remark: ''
  })
  
  // 加载商品选项
  productOptions.value = mockProducts
  
  createDialogVisible.value = true
}

// 删除盘点记录
const handleDeleteCheck = async (row: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除盘点记录「${row.checkCode}」吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'danger'
    })
    
    loading.value = true
    // 实际项目中应该调用API删除记录
    setTimeout(() => {
      const index = checkList.value.findIndex(item => item.id === row.id)
      if (index !== -1) {
        checkList.value.splice(index, 1)
        pagination.total = checkList.value.length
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

// 查看盘点详情
const handleViewDetail = (row: any) => {
  loadCheckDetail(row.id)
}

// 开始盘点
const handleStartCheck = (row: any) => {
  loadCheckDetail(row.id)
}

// 继续盘点
const handleContinueCheck = (row: any) => {
  loadCheckDetail(row.id)
}

// 完成盘点
const handleCompleteCheck = async (row: any) => {
  try {
    await ElMessageBox.confirm(`确定要完成盘点「${row.checkCode}」吗？完成后将无法修改盘点数据。`, '完成确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    loading.value = true
    // 实际项目中应该调用API完成盘点
    setTimeout(() => {
      const index = checkList.value.findIndex(item => item.id === row.id)
      if (index !== -1) {
        checkList.value[index].status = 'completed'
        checkList.value[index].updateTime = new Date().toLocaleString('zh-CN')
      }
      ElMessage.success('盘点已完成')
      loading.value = false
    }, 500)
  } catch (error) {
    // 用户取消操作或发生错误
    if (error !== 'cancel') {
      console.error('操作失败:', error)
      ElMessage.error('操作失败，请重试')
    }
  }
}

// 导出报告
const handleExportReport = () => {
  // 实际项目中应该调用API导出报告
  ElMessage.info('导出报告功能待实现')
}

// 选择变更处理
const handleSelectionChange = (selection: any[]) => {
  selectedRecords.value = selection
}

// 分页大小变更
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  loadCheckList()
}

// 分页当前页变更
const handleCurrentChange = (current: number) => {
  pagination.currentPage = current
  loadCheckList()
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
    productOptions.value = mockProducts.filter(product => 
      product.name.toLowerCase().includes(query.toLowerCase()) || 
      product.code.toLowerCase().includes(query.toLowerCase())
    )
  } else {
    productOptions.value = mockProducts
  }
}

// 提交创建盘点表单
const handleCreateCheckSubmit = async () => {
  if (!createFormRef.value) return
  
  try {
    await createFormRef.value.validate()
    
    loading.value = true
    
    // 计算盘点商品数量
    let totalProducts = 0
    if (createForm.checkScope === 'all') {
      totalProducts = mockProducts.length
    } else if (createForm.checkScope === 'category') {
      // 这里简化处理，实际应该根据分类筛选
      totalProducts = Math.floor(mockProducts.length / 2)
    } else if (createForm.checkScope === 'manual') {
      totalProducts = createForm.selectedProducts.length
    }
    
    // 实际项目中应该调用API保存盘点计划
    setTimeout(() => {
      const newCheck = {
        id: Date.now(), // 模拟生成ID
        checkCode: createForm.checkCode,
        checkDate: createForm.checkDate,
        status: 'pending' as const,
        totalProducts,
        checkedProducts: 0,
        varianceProducts: 0,
        varianceAmount: 0,
        responsiblePerson: createForm.responsiblePerson,
        remark: createForm.remark,
        createTime: new Date().toLocaleString('zh-CN'),
        updateTime: new Date().toLocaleString('zh-CN')
      }
      
      checkList.value.unshift(newCheck)
      pagination.total = checkList.value.length
      
      ElMessage.success('盘点计划创建成功')
      createDialogVisible.value = false
      loading.value = false
    }, 500)
  } catch (error) {
    console.error('创建失败:', error)
    ElMessage.error('创建失败，请重试')
  }
}

// 加载盘点详情
const loadCheckDetail = (checkId: number) => {
  checkExecuteLoading.value = true
  
  // 实际项目中应该调用API获取盘点详情
  setTimeout(() => {
    // 查找盘点记录
    const checkRecord = mockCheckData.find(check => check.id === checkId) || mockCheckData[0]
    Object.assign(currentCheck, checkRecord)
    
    // 生成盘点项目（模拟）
    checkItems.value = mockProducts.slice(0, checkRecord.totalProducts).map(product => ({
      id: Date.now() + Math.random(),
      checkId: checkId,
      productId: product.id,
      productInfo: {
        ...product
      },
      theoreticalStock: product.currentStock,
      actualStock: checkRecord.status === 'completed' ? Math.floor(Math.random() * (product.currentStock + 5)) : undefined,
      variance: checkRecord.status === 'completed' ? Math.floor(Math.random() * 5) - 2 : undefined,
      varianceAmount: checkRecord.status === 'completed' ? (Math.floor(Math.random() * 100) - 50) : 0,
      checkBy: checkRecord.status === 'completed' ? '张三' : undefined,
      checkTime: checkRecord.status === 'completed' ? new Date().toLocaleString('zh-CN') : undefined,
      reason: checkRecord.status === 'completed' ? '盘盈：发现遗漏商品' : undefined
    }))
    
    checkExecuteDialogVisible.value = true
    checkExecuteLoading.value = false
  }, 500)
}

// 确认开始盘点
const handleConfirmStartCheck = async () => {
  try {
    await ElMessageBox.confirm('确定要开始盘点吗？', '开始确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    checkExecuteLoading.value = true
    
    // 实际项目中应该调用API开始盘点
    setTimeout(() => {
      currentCheck.status = 'in_progress'
      currentCheck.updateTime = new Date().toLocaleString('zh-CN')
      
      // 更新列表中的状态
      const index = checkList.value.findIndex(item => item.id === currentCheck.id)
      if (index !== -1) {
        checkList.value[index].status = 'in_progress'
        checkList.value[index].updateTime = currentCheck.updateTime
      }
      
      ElMessage.success('盘点已开始')
      checkExecuteLoading.value = false
    }, 500)
  } catch (error) {
    // 用户取消操作或发生错误
    if (error !== 'cancel') {
      console.error('操作失败:', error)
      ElMessage.error('操作失败，请重试')
    }
  }
}

// 确认完成盘点
const handleConfirmCompleteCheck = async () => {
  // 检查是否所有商品都已盘点
  const uncheckedItems = checkItems.value.filter(item => item.actualStock === undefined)
  if (uncheckedItems.length > 0) {
    ElMessage.warning(`还有 ${uncheckedItems.length} 件商品未盘点，请完成所有盘点后再提交`)
    return
  }
  
  try {
    await ElMessageBox.confirm(`确定要完成盘点「${currentCheck.checkCode}」吗？完成后将无法修改盘点数据。`, '完成确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    checkExecuteLoading.value = true
    
    // 计算差异统计
    let varianceProducts = 0
    let varianceAmount = 0
    
    checkItems.value.forEach(item => {
      item.variance = item.actualStock! - item.theoreticalStock
      item.varianceAmount = item.variance * item.productInfo.purchasePrice
      
      if (item.variance !== 0) {
        varianceProducts++
        varianceAmount += item.varianceAmount
      }
      
      item.checkBy = '当前用户' // 模拟当前登录用户
      item.checkTime = new Date().toLocaleString('zh-CN')
    })
    
    // 实际项目中应该调用API完成盘点
    setTimeout(() => {
      currentCheck.status = 'completed'
      currentCheck.checkedProducts = currentCheck.totalProducts
      currentCheck.varianceProducts = varianceProducts
      currentCheck.varianceAmount = varianceAmount
      currentCheck.updateTime = new Date().toLocaleString('zh-CN')
      
      // 更新列表中的状态
      const index = checkList.value.findIndex(item => item.id === currentCheck.id)
      if (index !== -1) {
        checkList.value[index].status = 'completed'
        checkList.value[index].checkedProducts = currentCheck.checkedProducts
        checkList.value[index].varianceProducts = currentCheck.varianceProducts
        checkList.value[index].varianceAmount = currentCheck.varianceAmount
        checkList.value[index].updateTime = currentCheck.updateTime
      }
      
      ElMessage.success('盘点已完成')
      checkExecuteLoading.value = false
    }, 500)
  } catch (error) {
    // 用户取消操作或发生错误
    if (error !== 'cancel') {
      console.error('操作失败:', error)
      ElMessage.error('操作失败，请重试')
    }
  }
}

// 实际库存变更处理
const handleActualStockChange = (row: any) => {
  if (row.actualStock !== undefined) {
    row.variance = row.actualStock - row.theoreticalStock
    row.varianceAmount = row.variance * row.productInfo.purchasePrice
    row.checkBy = '当前用户' // 模拟当前登录用户
    row.checkTime = new Date().toLocaleString('zh-CN')
    
    // 更新盘点进度
    updateCheckProgress()
  }
}

// 差异原因变更处理
const handleReasonChange = (row: any) => {
  // 可以在这里保存差异原因
}

// 更新盘点进度
const updateCheckProgress = () => {
  const checkedItems = checkItems.value.filter(item => item.actualStock !== undefined)
  const varianceItems = checkItems.value.filter(item => item.variance !== 0 && item.variance !== undefined)
  let varianceAmount = 0
  
  checkItems.value.forEach(item => {
    if (item.varianceAmount) {
      varianceAmount += item.varianceAmount
    }
  })
  
  currentCheck.checkedProducts = checkedItems.length
  currentCheck.varianceProducts = varianceItems.length
  currentCheck.varianceAmount = varianceAmount
}

// 过滤盘点列表
const filterCheckList = (list: any[]) => {
  return list.filter(item => {
    // 盘点单号过滤
    if (searchForm.checkCode && !item.checkCode.includes(searchForm.checkCode)) {
      return false
    }
    // 状态过滤
    if (searchForm.status && item.status !== searchForm.status) {
      return false
    }
    // 日期范围过滤
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      if (item.checkDate < searchForm.dateRange[0] || item.checkDate > searchForm.dateRange[1]) {
        return false
      }
    }
    // 负责人过滤
    if (searchForm.responsiblePerson && !item.responsiblePerson.includes(searchForm.responsiblePerson)) {
      return false
    }
    return true
  })
}

// 加载盘点列表
const loadCheckList = () => {
  loading.value = true
  
  // 实际项目中应该调用API获取数据
  setTimeout(() => {
    const filteredList = filterCheckList(mockCheckData)
    
    // 计算分页
    const start = (pagination.currentPage - 1) * pagination.pageSize
    const end = start + pagination.pageSize
    
    checkList.value = filteredList.slice(start, end)
    pagination.total = filteredList.length
    
    loading.value = false
  }, 500)
}

// 生命周期
onMounted(() => {
  loadCheckList()
})
</script>

<style scoped>
.inventory-check {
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

.table-card {
  margin-bottom: 20px;
}

.table-header {
  margin-bottom: 16px;
  font-weight: 600;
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

/* 盘点执行页面样式 */
.check-execute-header {
  margin-bottom: 20px;
}

.check-info {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  padding: 16px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.check-info-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.check-info-item .label {
  font-weight: 500;
  color: #606266;
}

.check-info-item .value {
  color: #303133;
  font-size: 14px;
}

.progress-bar {
  margin-left: 10px;
  width: 120px;
}

.check-execute-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-input {
  width: 300px;
  margin-bottom: 16px;
}

.product-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-image {
  background-color: #f0f2f5;
}

.product-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.product-name {
  font-weight: 500;
  color: #303133;
}

.product-code {
  font-size: 12px;
  color: #909399;
}

.check-summary {
  margin-top: 20px;
}

.summary-card {
  display: flex;
  justify-content: space-around;
  align-items: center;
}

.summary-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.summary-label {
  font-size: 14px;
  color: #606266;
}

.summary-value {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

/* 金额和差异样式 */
.negative-amount, .negative-variance {
  color: #f56c6c;
}

.positive-amount, .positive-variance {
  color: #67c23a;
}

/* 响应式设计 */
@media screen and (max-width: 768px) {
  .inventory-check {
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
  
  .pagination-container {
    justify-content: center;
  }
  
  .check-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .search-input {
    width: 100%;
  }
  
  .summary-card {
    flex-direction: column;
    gap: 16px;
  }
}
</style>