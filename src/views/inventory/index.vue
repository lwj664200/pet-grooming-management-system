<template>
  <div class="inventory-management">
    <!-- 页面标题和操作栏 -->
    <div class="page-header">
      <el-row :gutter="20">
        <el-col :span="16">
          <h1>库存管理</h1>
        </el-col>
        <el-col :span="8" class="header-actions">
          <el-button type="primary" :icon="Plus" @click="handleAddProduct">
            添加商品
          </el-button>
          <el-button type="primary" :icon="Upload" @click="handleImportInventory">
            导入库存
          </el-button>
          <el-button type="primary" :icon="Download" @click="handleExportInventory">
            导出库存
          </el-button>
          <el-button type="primary" :icon="View" @click="handleInventoryCheck">
            盘点
          </el-button>
        </el-col>
      </el-row>
    </div>

    <!-- 搜索筛选区域 -->
    <el-card class="filter-card">
      <el-form :model="searchForm" layout="inline" :inline-message="false">
        <el-form-item label="商品名称">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入商品名称"
            clearable
          />
        </el-form-item>
        <el-form-item label="商品编号">
          <el-input
            v-model="searchForm.code"
            placeholder="请输入商品编号"
            clearable
          />
        </el-form-item>
        <el-form-item label="分类">
          <el-cascader
            v-model="searchForm.category"
            :options="categoryOptions"
            :props="{ expandTrigger: 'hover', multiple: false }"
            placeholder="请选择分类"
            clearable
          />
        </el-form-item>
        <el-form-item label="库存状态">
          <el-select v-model="searchForm.inventoryStatus" placeholder="请选择状态" clearable>
            <el-option label="正常" value="normal" />
            <el-option label="预警" value="warning" />
            <el-option label="缺货" value="out_of_stock" />
          </el-select>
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
            <div class="stat-number">{{ stats.totalProducts }}</div>
            <div class="stat-label">商品总数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-number">{{ stats.warningProducts }}</div>
            <div class="stat-label">预警商品</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-number">{{ stats.outOfStockProducts }}</div>
            <div class="stat-label">缺货商品</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-number">¥{{ stats.totalValue.toLocaleString() }}</div>
            <div class="stat-label">库存总值</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 库存列表表格 -->
    <el-card class="table-card">
      <div class="table-header">
        <span>库存列表</span>
        <el-button type="primary" size="small" :icon="Plus" @click="handleBatchOperation('add')">
          批量添加
        </el-button>
      </div>
      <el-table
        v-loading="loading"
        :data="inventoryList"
        style="width: 100%"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="code" label="商品编号" width="120" />
        <el-table-column prop="name" label="商品名称" width="180">
          <template #default="{ row }">
            <div class="product-info">
              <el-avatar :size="40" :src="row.image" class="product-image">
                {{ row.name.substring(0, 1) }}
              </el-avatar>
              <div class="product-name">{{ row.name }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="分类" width="150">
          <template #default="{ row }">
            <div>{{ getCategoryPath(row.category) }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="currentStock" label="当前库存" width="100" />
        <el-table-column prop="minStock" label="最低库存" width="100" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="purchasePrice" label="进价" width="100">
          <template #default="{ row }">
            <div>¥{{ row.purchasePrice.toFixed(2) }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="retailPrice" label="零售价" width="100">
          <template #default="{ row }">
            <div>¥{{ row.retailPrice.toFixed(2) }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="supplier" label="供应商" width="120" />
        <el-table-column prop="inventoryStatus" label="库存状态" width="100">
          <template #default="{ row }">
            <el-tag
              v-if="row.currentStock <= 0"
              type="danger"
              size="small"
            >
              缺货
            </el-tag>
            <el-tag
              v-else-if="row.currentStock <= row.minStock"
              type="warning"
              size="small"
            >
              预警
            </el-tag>
            <el-tag
              v-else
              type="success"
              size="small"
            >
              正常
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastUpdateTime" label="最后更新" width="150" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleViewDetail(row)">
              详情
            </el-button>
            <el-button type="success" size="small" @click="handleEditProduct(row)">
              编辑
            </el-button>
            <el-button type="warning" size="small" @click="handleAdjustInventory(row)">
              调整
            </el-button>
            <el-button type="danger" size="small" @click="handleDeleteProduct(row)">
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

    <!-- 添加/编辑商品对话框 -->
    <el-dialog
      v-model="productDialogVisible"
      :title="productDialogType === 'add' ? '添加商品' : '编辑商品'"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="productFormRef"
        :model="productForm"
        :rules="productFormRules"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="商品名称" prop="name">
              <el-input v-model="productForm.name" placeholder="请输入商品名称" />
            </el-form-item>
            <el-form-item label="商品编号" prop="code">
              <el-input v-model="productForm.code" placeholder="请输入商品编号" />
            </el-form-item>
            <el-form-item label="分类" prop="category">
              <el-cascader
                v-model="productForm.category"
                :options="categoryOptions"
                :props="{ expandTrigger: 'hover', multiple: false }"
                placeholder="请选择分类"
              />
            </el-form-item>
            <el-form-item label="单位" prop="unit">
              <el-input v-model="productForm.unit" placeholder="请输入单位" />
            </el-form-item>
            <el-form-item label="供应商" prop="supplier">
              <el-input v-model="productForm.supplier" placeholder="请输入供应商" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最低库存" prop="minStock">
              <el-input-number
                v-model="productForm.minStock"
                :min="0"
                :step="1"
                placeholder="请输入最低库存"
              />
            </el-form-item>
            <el-form-item label="当前库存" prop="currentStock" v-if="productDialogType === 'add'">
              <el-input-number
                v-model="productForm.currentStock"
                :min="0"
                :step="1"
                placeholder="请输入初始库存"
              />
            </el-form-item>
            <el-form-item label="进价" prop="purchasePrice">
              <el-input-number
                v-model="productForm.purchasePrice"
                :min="0"
                :step="0.01"
                placeholder="请输入进价"
                prefix-icon="¥"
              />
            </el-form-item>
            <el-form-item label="零售价" prop="retailPrice">
              <el-input-number
                v-model="productForm.retailPrice"
                :min="0"
                :step="0.01"
                placeholder="请输入零售价"
                prefix-icon="¥"
              />
            </el-form-item>
            <el-form-item label="商品图片">
              <el-upload
                class="avatar-uploader"
                :action="uploadUrl"
                :headers="{ Authorization: getToken() }"
                :on-success="handleImageUploadSuccess"
                :on-error="handleImageUploadError"
                :before-upload="handleBeforeUpload"
                :show-file-list="false"
                accept="image/*"
              >
                <el-avatar
                  v-if="productForm.image"
                  :src="productForm.image"
                  size="100"
                >
                  {{ productForm.name.substring(0, 1) || '?' }}
                </el-avatar>
                <div v-else class="avatar-uploader-icon">
                  <el-icon><Plus /></el-icon>
                  <div class="upload-text">上传图片</div>
                </div>
              </el-upload>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="商品描述" prop="description">
          <el-input
            v-model="productForm.description"
            placeholder="请输入商品描述"
            type="textarea"
            :rows="4"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="productDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleProductSubmit">确认</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 库存调整对话框 -->
    <el-dialog
      v-model="adjustDialogVisible"
      title="调整库存"
      width="500px"
      :close-on-click-modal="false"
    >
      <div class="adjust-product-info">
        <h3>{{ adjustProductInfo.name }}</h3>
        <p>当前库存：{{ adjustProductInfo.currentStock }} {{ adjustProductInfo.unit }}</p>
        <p>最低库存：{{ adjustProductInfo.minStock }} {{ adjustProductInfo.unit }}</p>
      </div>
      <el-form
        ref="adjustFormRef"
        :model="adjustForm"
        :rules="adjustFormRules"
        label-width="100px"
      >
        <el-form-item label="调整类型" prop="type">
          <el-radio-group v-model="adjustForm.type">
            <el-radio value="increase">增加库存</el-radio>
            <el-radio value="decrease">减少库存</el-radio>
            <el-radio value="set">直接设置</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="调整数量" prop="quantity">
          <el-input-number
            v-model="adjustForm.quantity"
            :min="adjustForm.type === 'decrease' ? 1 : 0"
            :max="adjustForm.type === 'decrease' ? adjustProductInfo.currentStock : undefined"
            :step="1"
            placeholder="请输入调整数量"
          />
        </el-form-item>
        <el-form-item label="调整原因" prop="reason">
          <el-input
            v-model="adjustForm.reason"
            placeholder="请输入调整原因"
            type="textarea"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="adjustDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleAdjustSubmit">确认调整</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 批量操作对话框 -->
    <el-dialog
      v-model="batchDialogVisible"
      :title="batchOperationType === 'add' ? '批量添加库存' : '批量调整库存'"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="batchFormRef"
        :model="batchForm"
        :rules="batchFormRules"
        label-width="100px"
      >
        <el-form-item label="调整类型" prop="type">
          <el-radio-group v-model="batchForm.type">
            <el-radio value="increase">增加库存</el-radio>
            <el-radio value="decrease">减少库存</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="调整数量" prop="quantity">
          <el-input-number
            v-model="batchForm.quantity"
            :min="1"
            :step="1"
            placeholder="请输入调整数量"
          />
        </el-form-item>
        <el-form-item label="调整原因" prop="reason">
          <el-input
            v-model="batchForm.reason"
            placeholder="请输入调整原因"
            type="textarea"
            :rows="3"
          />
        </el-form-item>
        <el-form-item label="选中商品">
          <div class="selected-products">
            <el-tag
              v-for="product in selectedProducts"
              :key="product.id"
              closable
              @close="handleRemoveSelectedProduct(product.id)"
            >
              {{ product.name }}
            </el-tag>
            <div v-if="selectedProducts.length === 0" class="no-selected">
              请先在列表中选择商品
            </div>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="batchDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleBatchSubmit">确认操作</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, ElForm } from 'element-plus'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

// 引入Element Plus图标
const Plus = ElementPlusIconsVue.Plus
const Upload = ElementPlusIconsVue.Upload
const Download = ElementPlusIconsVue.Download
const View = ElementPlusIconsVue.View

const loading = ref(false)

// 搜索表单
const searchForm = reactive({
  name: '',
  code: '',
  category: [],
  inventoryStatus: ''
})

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

// 统计数据
const stats = ref({
  totalProducts: 0,
  warningProducts: 0,
  outOfStockProducts: 0,
  totalValue: 0
})

// 库存列表数据（模拟数据）
const inventoryList = ref([])

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 对话框状态
const productDialogVisible = ref(false)
const adjustDialogVisible = ref(false)
const batchDialogVisible = ref(false)
const productDialogType = ref<'add' | 'edit'>('add')
const batchOperationType = ref<'add' | 'adjust'>('add')

// 选中的商品
const selectedProducts = ref([])

// 表单引用
const productFormRef = ref<InstanceType<typeof ElForm>>()
const adjustFormRef = ref<InstanceType<typeof ElForm>>()
const batchFormRef = ref<InstanceType<typeof ElForm>>()

// 表单数据
const productForm = reactive({
  id: 0,
  name: '',
  code: '',
  category: [],
  unit: '',
  minStock: 0,
  currentStock: 0,
  purchasePrice: 0,
  retailPrice: 0,
  supplier: '',
  image: '',
  description: ''
})

const adjustForm = reactive({
  type: 'increase',
  quantity: 1,
  reason: ''
})

const adjustProductInfo = reactive({
  id: 0,
  name: '',
  currentStock: 0,
  minStock: 0,
  unit: ''
})

const batchForm = reactive({
  type: 'increase',
  quantity: 1,
  reason: ''
})

// 表单验证规则
const productFormRules = reactive({
  name: [
    { required: true, message: '请输入商品名称', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入商品编号', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择商品分类', trigger: 'change' }
  ],
  unit: [
    { required: true, message: '请输入单位', trigger: 'blur' }
  ],
  minStock: [
    { required: true, message: '请输入最低库存', trigger: 'blur' }
  ],
  purchasePrice: [
    { required: true, message: '请输入进价', trigger: 'blur' }
  ],
  retailPrice: [
    { required: true, message: '请输入零售价', trigger: 'blur' }
  ]
})

const adjustFormRules = reactive({
  type: [
    { required: true, message: '请选择调整类型', trigger: 'change' }
  ],
  quantity: [
    { required: true, message: '请输入调整数量', trigger: 'blur' }
  ],
  reason: [
    { required: true, message: '请输入调整原因', trigger: 'blur' }
  ]
})

const batchFormRules = reactive({
  type: [
    { required: true, message: '请选择调整类型', trigger: 'change' }
  ],
  quantity: [
    { required: true, message: '请输入调整数量', trigger: 'blur' }
  ],
  reason: [
    { required: true, message: '请输入调整原因', trigger: 'blur' }
  ]
})

// 上传相关配置
const uploadUrl = '/api/upload/image' // 实际项目中应该配置真实的上传接口

// 模拟数据
const mockInventoryData = [
  {
    id: 1,
    code: 'PRD001',
    name: '宠物专用沐浴露',
    category: ['bath', 'shampoo'],
    unit: '瓶',
    minStock: 5,
    currentStock: 12,
    purchasePrice: 35.00,
    retailPrice: 68.00,
    supplier: '宠物护理用品公司',
    image: 'https://picsum.photos/200/200?random=1',
    description: '温和配方，不刺激宠物皮肤',
    inventoryStatus: 'normal',
    lastUpdateTime: '2024-01-20 10:30:00'
  },
  {
    id: 2,
    code: 'PRD002',
    name: '宠物梳子套装',
    category: ['tools', 'comb'],
    unit: '套',
    minStock: 3,
    currentStock: 2,
    purchasePrice: 25.00,
    retailPrice: 48.00,
    supplier: '宠物工具厂',
    image: 'https://picsum.photos/200/200?random=2',
    description: '包含开结梳、排梳、针梳三种',
    inventoryStatus: 'warning',
    lastUpdateTime: '2024-01-19 15:20:00'
  },
  {
    id: 3,
    code: 'PRD003',
    name: '宠物指甲剪',
    category: ['health', 'nail'],
    unit: '个',
    minStock: 5,
    currentStock: 0,
    purchasePrice: 15.00,
    retailPrice: 29.90,
    supplier: '宠物医疗用品厂',
    image: 'https://picsum.photos/200/200?random=3',
    description: '安全设计，防止剪到血线',
    inventoryStatus: 'out_of_stock',
    lastUpdateTime: '2024-01-18 09:15:00'
  },
  {
    id: 4,
    code: 'PRD004',
    name: '宠物毛巾',
    category: ['consumables', 'towels'],
    unit: '条',
    minStock: 10,
    currentStock: 15,
    purchasePrice: 12.00,
    retailPrice: 25.00,
    supplier: '家居用品批发商',
    image: 'https://picsum.photos/200/200?random=4',
    description: '超细纤维，吸水快干',
    inventoryStatus: 'normal',
    lastUpdateTime: '2024-01-20 11:45:00'
  },
  {
    id: 5,
    code: 'PRD005',
    name: '电推剪',
    category: ['tools', 'clipper'],
    unit: '台',
    minStock: 2,
    currentStock: 3,
    purchasePrice: 180.00,
    retailPrice: 328.00,
    supplier: '美容器材供应商',
    image: 'https://picsum.photos/200/200?random=5',
    description: '专业宠物电推剪，低噪音设计',
    inventoryStatus: 'normal',
    lastUpdateTime: '2024-01-17 16:30:00'
  },
  {
    id: 6,
    code: 'PRD006',
    name: '体外驱虫药',
    category: ['health', 'flea'],
    unit: '盒',
    minStock: 8,
    currentStock: 3,
    purchasePrice: 45.00,
    retailPrice: 88.00,
    supplier: '宠物医药公司',
    image: 'https://picsum.photos/200/200?random=6',
    description: '有效驱杀跳蚤、虱子等寄生虫',
    inventoryStatus: 'warning',
    lastUpdateTime: '2024-01-20 09:00:00'
  },
  {
    id: 7,
    code: 'PRD007',
    name: '专业美容剪刀',
    category: ['tools', 'scissors'],
    unit: '把',
    minStock: 3,
    currentStock: 5,
    purchasePrice: 120.00,
    retailPrice: 228.00,
    supplier: '宠物美容器材厂',
    image: 'https://picsum.photos/200/200?random=7',
    description: '专业级不锈钢剪刀，锋利耐用',
    inventoryStatus: 'normal',
    lastUpdateTime: '2024-01-19 14:20:00'
  },
  {
    id: 8,
    code: 'PRD008',
    name: '宠物干洗粉',
    category: ['bath', 'dry_shampoo'],
    unit: '瓶',
    minStock: 5,
    currentStock: 7,
    purchasePrice: 28.00,
    retailPrice: 58.00,
    supplier: '宠物护理用品公司',
    image: 'https://picsum.photos/200/200?random=8',
    description: '无需水洗，适合不便洗澡的宠物',
    inventoryStatus: 'normal',
    lastUpdateTime: '2024-01-18 11:30:00'
  }
]

// 方法
// 获取分类路径文本
const getCategoryPath = (category: string[]) => {
  if (!category || category.length === 0) return '未分类'
  
  let result = ''
  let currentOptions = categoryOptions.value
  
  for (let i = 0; i < category.length; i++) {
    const found = currentOptions.find(option => option.value === category[i])
    if (found) {
      result = result ? `${result} / ${found.label}` : found.label
      if (i < category.length - 1 && found.children) {
        currentOptions = found.children
      }
    }
  }
  
  return result
}

// 获取Token（实际项目中应该从store或localStorage获取）
const getToken = () => {
  return localStorage.getItem('token') || ''
}

// 查询库存列表
const handleSearch = () => {
  loadInventoryList()
}

// 重置搜索条件
const handleReset = () => {
  Object.assign(searchForm, {
    name: '',
    code: '',
    category: [],
    inventoryStatus: ''
  })
  pagination.currentPage = 1
  loadInventoryList()
}

// 添加商品
const handleAddProduct = () => {
  productDialogType.value = 'add'
  Object.assign(productForm, {
    id: 0,
    name: '',
    code: '',
    category: [],
    unit: '',
    minStock: 0,
    currentStock: 0,
    purchasePrice: 0,
    retailPrice: 0,
    supplier: '',
    image: '',
    description: ''
  })
  productDialogVisible.value = true
}

// 编辑商品
const handleEditProduct = (row: any) => {
  productDialogType.value = 'edit'
  Object.assign(productForm, {
    ...row
  })
  productDialogVisible.value = true
}

// 调整库存
const handleAdjustInventory = (row: any) => {
  Object.assign(adjustProductInfo, {
    id: row.id,
    name: row.name,
    currentStock: row.currentStock,
    minStock: row.minStock,
    unit: row.unit
  })
  Object.assign(adjustForm, {
    type: 'increase',
    quantity: 1,
    reason: ''
  })
  adjustDialogVisible.value = true
}

// 删除商品
const handleDeleteProduct = async (row: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除商品「${row.name}」吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'danger'
    })
    
    loading.value = true
    // 实际项目中应该调用API删除商品
    setTimeout(() => {
      const index = inventoryList.value.findIndex(item => item.id === row.id)
      if (index !== -1) {
        inventoryList.value.splice(index, 1)
        pagination.total = inventoryList.value.length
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

// 查看商品详情
const handleViewDetail = (row: any) => {
  // 实际项目中应该跳转到商品详情页面或打开详情对话框
  ElMessage.info(`查看商品「${row.name}」的详情`)
}

// 批量操作
const handleBatchOperation = (type: 'add' | 'adjust') => {
  if (selectedProducts.value.length === 0) {
    ElMessage.warning('请先在列表中选择商品')
    return
  }
  
  batchOperationType.value = type
  Object.assign(batchForm, {
    type: 'increase',
    quantity: 1,
    reason: ''
  })
  batchDialogVisible.value = true
}

// 导入库存
const handleImportInventory = () => {
  // 实际项目中应该打开文件选择器，导入CSV或Excel文件
  ElMessage.info('导入库存功能待实现')
}

// 导出库存
const handleExportInventory = () => {
  // 实际项目中应该调用API导出库存数据
  ElMessage.info('导出库存功能待实现')
}

// 库存盘点
const handleInventoryCheck = () => {
  // 实际项目中应该跳转到库存盘点页面
  ElMessage.info('库存盘点功能待实现')
}

// 选择变更处理
const handleSelectionChange = (selection: any[]) => {
  selectedProducts.value = selection
}

// 移除选中商品
const handleRemoveSelectedProduct = (productId: number) => {
  const index = selectedProducts.value.findIndex(product => product.id === productId)
  if (index !== -1) {
    selectedProducts.value.splice(index, 1)
  }
}

// 分页大小变更
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  loadInventoryList()
}

// 分页当前页变更
const handleCurrentChange = (current: number) => {
  pagination.currentPage = current
  loadInventoryList()
}

// 提交商品表单
const handleProductSubmit = async () => {
  if (!productFormRef.value) return
  
  try {
    await productFormRef.value.validate()
    
    loading.value = true
    
    // 实际项目中应该调用API保存商品
    setTimeout(() => {
      if (productDialogType.value === 'add') {
        // 添加新商品
        const newProduct = {
          ...productForm,
          id: Date.now(), // 模拟生成ID
          inventoryStatus: productForm.currentStock <= 0 ? 'out_of_stock' : 
                          productForm.currentStock <= productForm.minStock ? 'warning' : 'normal',
          lastUpdateTime: new Date().toLocaleString('zh-CN')
        }
        inventoryList.value.unshift(newProduct)
      } else {
        // 更新商品
        const index = inventoryList.value.findIndex(item => item.id === productForm.id)
        if (index !== -1) {
          inventoryList.value[index] = {
            ...inventoryList.value[index],
            ...productForm,
            inventoryStatus: productForm.currentStock <= 0 ? 'out_of_stock' : 
                            productForm.currentStock <= productForm.minStock ? 'warning' : 'normal',
            lastUpdateTime: new Date().toLocaleString('zh-CN')
          }
        }
      }
      
      pagination.total = inventoryList.value.length
      updateStats()
      
      ElMessage.success(`${productDialogType.value === 'add' ? '添加' : '更新'}成功`)
      productDialogVisible.value = false
      loading.value = false
    }, 500)
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败，请重试')
  }
}

// 提交调整表单
const handleAdjustSubmit = async () => {
  if (!adjustFormRef.value) return
  
  try {
    await adjustFormRef.value.validate()
    
    loading.value = true
    
    // 实际项目中应该调用API调整库存
    setTimeout(() => {
      const productIndex = inventoryList.value.findIndex(item => item.id === adjustProductInfo.id)
      if (productIndex !== -1) {
        let newStock = inventoryList.value[productIndex].currentStock
        
        if (adjustForm.type === 'increase') {
          newStock += adjustForm.quantity
        } else if (adjustForm.type === 'decrease') {
          newStock -= adjustForm.quantity
          if (newStock < 0) newStock = 0
        } else if (adjustForm.type === 'set') {
          newStock = adjustForm.quantity
        }
        
        inventoryList.value[productIndex].currentStock = newStock
        inventoryList.value[productIndex].inventoryStatus = newStock <= 0 ? 'out_of_stock' : 
                                                           newStock <= inventoryList.value[productIndex].minStock ? 'warning' : 'normal'
        inventoryList.value[productIndex].lastUpdateTime = new Date().toLocaleString('zh-CN')
        
        updateStats()
        ElMessage.success('库存调整成功')
        adjustDialogVisible.value = false
      }
      loading.value = false
    }, 500)
  } catch (error) {
    console.error('调整失败:', error)
    ElMessage.error('调整失败，请重试')
  }
}

// 提交批量操作
const handleBatchSubmit = async () => {
  if (!batchFormRef.value) return
  
  try {
    await batchFormRef.value.validate()
    
    loading.value = true
    
    // 实际项目中应该调用API批量处理
    setTimeout(() => {
      selectedProducts.value.forEach(selectedProduct => {
        const productIndex = inventoryList.value.findIndex(item => item.id === selectedProduct.id)
        if (productIndex !== -1) {
          let newStock = inventoryList.value[productIndex].currentStock
          
          if (batchForm.type === 'increase') {
            newStock += batchForm.quantity
          } else if (batchForm.type === 'decrease') {
            newStock -= batchForm.quantity
            if (newStock < 0) newStock = 0
          }
          
          inventoryList.value[productIndex].currentStock = newStock
          inventoryList.value[productIndex].inventoryStatus = newStock <= 0 ? 'out_of_stock' : 
                                                             newStock <= inventoryList.value[productIndex].minStock ? 'warning' : 'normal'
          inventoryList.value[productIndex].lastUpdateTime = new Date().toLocaleString('zh-CN')
        }
      })
      
      updateStats()
      ElMessage.success('批量操作成功')
      batchDialogVisible.value = false
      selectedProducts.value = []
      loading.value = false
    }, 500)
  } catch (error) {
    console.error('批量操作失败:', error)
    ElMessage.error('批量操作失败，请重试')
  }
}

// 图片上传前处理
const handleBeforeUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  if (!isImage) {
    ElMessage.error('请上传图片文件！')
    return false
  }
  const isLt5M = file.size / 1024 / 1024 < 5
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过 5MB！')
    return false
  }
  return true
}

// 图片上传成功处理
const handleImageUploadSuccess = (response: any) => {
  // 实际项目中应该根据API返回的数据处理
  // 这里简单模拟
  const imageUrl = URL.createObjectURL(new Blob(['dummy content'])) // 模拟URL
  productForm.image = imageUrl
}

// 图片上传失败处理
const handleImageUploadError = (error: any) => {
  console.error('图片上传失败:', error)
  ElMessage.error('图片上传失败，请重试')
}

// 更新统计数据
const updateStats = () => {
  const filteredList = filterInventoryList(inventoryList.value)
  
  stats.value.totalProducts = filteredList.length
  stats.value.warningProducts = filteredList.filter(item => item.inventoryStatus === 'warning').length
  stats.value.outOfStockProducts = filteredList.filter(item => item.inventoryStatus === 'out_of_stock').length
  stats.value.totalValue = filteredList.reduce((sum, item) => sum + (item.currentStock * item.purchasePrice), 0)
}

// 过滤库存列表
const filterInventoryList = (list: any[]) => {
  return list.filter(item => {
    // 名称过滤
    if (searchForm.name && !item.name.includes(searchForm.name)) {
      return false
    }
    // 编号过滤
    if (searchForm.code && !item.code.includes(searchForm.code)) {
      return false
    }
    // 分类过滤
    if (searchForm.category && searchForm.category.length > 0) {
      const categoryMatch = searchForm.category.every((cat, index) => {
        return item.category && item.category[index] === cat
      })
      if (!categoryMatch) return false
    }
    // 库存状态过滤
    if (searchForm.inventoryStatus && item.inventoryStatus !== searchForm.inventoryStatus) {
      return false
    }
    return true
  })
}

// 加载库存列表
const loadInventoryList = () => {
  loading.value = true
  
  // 实际项目中应该调用API获取数据
  setTimeout(() => {
    const filteredList = filterInventoryList(mockInventoryData)
    
    // 计算分页
    const start = (pagination.currentPage - 1) * pagination.pageSize
    const end = start + pagination.pageSize
    
    inventoryList.value = filteredList.slice(start, end)
    pagination.total = filteredList.length
    
    updateStats()
    loading.value = false
  }, 500)
}

// 生命周期
onMounted(() => {
  loadInventoryList()
})
</script>

<style scoped>
.inventory-management {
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
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  font-weight: 600;
}

.product-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.product-image {
  background-color: #f0f2f5;
}

.product-name {
  font-weight: 500;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.adjust-product-info {
  margin-bottom: 20px;
  padding: 16px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.adjust-product-info h3 {
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.adjust-product-info p {
  margin: 4px 0;
  font-size: 14px;
  color: #606266;
}

.selected-products {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 40px;
  padding: 8px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  transition: border-color 0.2s;
}

.selected-products:hover {
  border-color: #c0c4cc;
}

.no-selected {
  width: 100%;
  text-align: center;
  color: #909399;
  font-size: 14px;
}

.avatar-uploader-icon {
  width: 100px;
  height: 100px;
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  transition: border-color 0.3s;
}

.avatar-uploader-icon:hover {
  border-color: #409eff;
}

.upload-text {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

/* 响应式设计 */
@media screen and (max-width: 768px) {
  .inventory-management {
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
  
  .table-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .product-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }
  
  .pagination-container {
    justify-content: center;
  }
}
</style>