<template>
  <div class="service-management">
    <div class="page-header">
      <div class="header-left">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="'/dashboard'">首页</el-breadcrumb-item>
          <el-breadcrumb-item>服务管理</el-breadcrumb-item>
        </el-breadcrumb>
        <h1>服务管理</h1>
      </div>
      <div class="header-actions">
        <el-button
          type="primary"
          icon="el-icon-Plus"
          @click="handleAddService"
        >
          新增服务
        </el-button>
        <el-button
          type="success"
          icon="el-icon-download"
          @click="exportServices"
        >
          导出服务
        </el-button>
        <el-upload
          class="upload-btn"
          :show-file-list="false"
          accept=".xlsx, .xls"
          :on-change="handleImport"
          :auto-upload="false"
        >
          <el-button type="info" icon="el-icon-upload">导入服务</el-button>
        </el-upload>
      </div>
    </div>
    
    <!-- 搜索筛选区域 -->
    <el-card shadow="hover" class="search-card">
      <div class="search-content">
        <div class="search-row">
          <el-input
            v-model="searchParams.name"
            placeholder="服务名称"
            prefix-icon="el-icon-search"
            clearable
            class="search-input"
          />
          
          <el-select
            v-model="searchParams.category"
            placeholder="服务分类"
            clearable
            class="search-select"
          >
            <el-option label="洗护美容" value="grooming" />
            <el-option label="医疗保健" value="medical" />
            <el-option label="寄养服务" value="boarding" />
            <el-option label="训练课程" value="training" />
            <el-option label="商品销售" value="product" />
          </el-select>
          
          <el-select
            v-model="searchParams.status"
            placeholder="服务状态"
            clearable
            class="search-select"
          >
            <el-option label="启用" value="active" />
            <el-option label="停用" value="inactive" />
          </el-select>
          
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </div>
        
        <div class="search-row" v-if="searchParams.category === 'grooming' || searchParams.category === 'medical'">
          <el-checkbox-group v-model="searchParams.petTypes" class="pet-type-group">
            <el-checkbox label="dog">狗狗</el-checkbox>
            <el-checkbox label="cat">猫咪</el-checkbox>
            <el-checkbox label="other">其他宠物</el-checkbox>
          </el-checkbox-group>
        </div>
      </div>
    </el-card>
    
    <!-- 服务统计信息 -->
    <div class="stats-container">
      <el-card shadow="hover" class="stat-card">
        <div class="stat-content">
          <div class="stat-icon service-icon">
            <el-icon><i-ep-Service /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.totalServices }}</div>
            <div class="stat-label">总服务数</div>
          </div>
        </div>
      </el-card>
      
      <el-card shadow="hover" class="stat-card">
        <div class="stat-content">
          <div class="stat-icon active-icon">
            <el-icon><i-ep-SuccessFilled /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.activeServices }}</div>
            <div class="stat-label">启用服务</div>
          </div>
        </div>
      </el-card>
      
      <el-card shadow="hover" class="stat-card">
        <div class="stat-content">
          <div class="stat-icon category-icon">
            <el-icon><i-ep-Collection /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.categoryCount }}</div>
            <div class="stat-label">服务类别</div>
          </div>
        </div>
      </el-card>
      
      <el-card shadow="hover" class="stat-card">
        <div class="stat-content">
          <div class="stat-icon popular-icon">
            <el-icon><i-ep-Fire /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.popularServices }}</div>
            <div class="stat-label">热门服务</div>
          </div>
        </div>
      </el-card>
    </div>
    
    <!-- 服务列表 -->
    <el-card shadow="hover" class="table-card">
      <div class="table-header">
        <h3>服务列表</h3>
        <div class="table-actions">
          <el-button
            type="danger"
            icon="el-icon-Delete"
            @click="handleBatchDelete"
            :disabled="selectedServiceIds.length === 0"
          >
            批量删除
          </el-button>
          <el-select
            v-model="sortBy"
            placeholder="排序方式"
            class="sort-select"
            @change="handleSort"
          >
            <el-option label="默认排序" value="default" />
            <el-option label="价格从低到高" value="price_asc" />
            <el-option label="价格从高到低" value="price_desc" />
            <el-option label="创建时间倒序" value="created_desc" />
            <el-option label="创建时间正序" value="created_asc" />
          </el-select>
        </div>
      </div>
      
      <el-table
        v-loading="servicesLoading"
        :data="paginatedServices"
        style="width: 100%"
        stripe
        @row-click="handleRowClick"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="服务ID" width="80" />
        <el-table-column prop="name" label="服务名称" min-width="180">
          <template #default="scope">
            <div class="service-name-cell">
              <el-image
                v-if="scope.row.image"
                :src="scope.row.image"
                fit="cover"
                class="service-image"
                :preview-src-list="[scope.row.image]"
              />
              <span class="service-name">{{ scope.row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="服务分类" width="120">
          <template #default="scope">
            <el-tag :type="getCategoryTag(scope.row.category)">
              {{ getCategoryText(scope.row.category) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="price" label="价格(元)" width="100" align="right">
          <template #default="scope">
            <span class="price">{{ formatPrice(scope.row.price) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="适用宠物" width="120">
          <template #default="scope">
            <div class="pet-types">
              <el-tag size="small" v-for="type in scope.row.petTypes" :key="type" :type="getPetTypeTag(type)">
                {{ getPetTypeText(type) }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="duration" label="服务时长" width="100">
          <template #default="scope">
            <span>{{ formatDuration(scope.row.duration) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="salesCount" label="销售数量" width="100" align="center" />
        <el-table-column prop="rating" label="评分" width="80" align="center">
          <template #default="scope">
            <div class="rating">
              <el-rate v-model="scope.row.rating" disabled show-score />
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="scope">
            <el-switch
              v-model="scope.row.status"
              active-value="active"
              inactive-value="inactive"
              @change="handleStatusChange(scope.row)"
              :active-text="'启用'"
              :inactive-text="'停用'"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button type="primary" text size="small" @click="handleViewService(scope.row)">
              详情
            </el-button>
            <el-button type="success" text size="small" @click="handleEditService(scope.row)">
              编辑
            </el-button>
            <el-button type="danger" text size="small" @click="handleDeleteService(scope.row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination-container">
        <div class="pagination-info">
          共 {{ pagination.total }} 条记录，当前显示第 {{ pagination.startIndex }}-{{ pagination.endIndex }} 条
        </div>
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
    
    <!-- 服务信息对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="serviceFormRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="服务名称" prop="name">
              <el-input v-model="formData.name" placeholder="请输入服务名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="服务分类" prop="category">
              <el-select v-model="formData.category" placeholder="请选择服务分类">
                <el-option label="洗护美容" value="grooming" />
                <el-option label="医疗保健" value="medical" />
                <el-option label="寄养服务" value="boarding" />
                <el-option label="训练课程" value="training" />
                <el-option label="商品销售" value="product" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="价格(元)" prop="price">
              <el-input-number
                v-model="formData.price"
                :min="0"
                :precision="2"
                :step="0.01"
                style="width: 100%"
                placeholder="请输入价格"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="服务时长(分钟)" prop="duration">
              <el-input-number
                v-model="formData.duration"
                :min="1"
                style="width: 100%"
                placeholder="请输入服务时长"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="适用宠物" prop="petTypes">
              <el-checkbox-group v-model="formData.petTypes">
                <el-checkbox label="dog">狗狗</el-checkbox>
                <el-checkbox label="cat">猫咪</el-checkbox>
                <el-checkbox label="other">其他宠物</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="服务状态" prop="status">
              <el-radio-group v-model="formData.status">
                <el-radio value="active">启用</el-radio>
                <el-radio value="inactive">停用</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="服务图片" prop="image">
              <el-upload
                v-model:file-list="uploadFileList"
                :action="'/api/upload'"
                :on-success="handleUploadSuccess"
                :on-error="handleUploadError"
                :limit="1"
                :before-upload="handleBeforeUpload"
                list-type="picture-card"
                accept="image/*"
              >
                <el-icon><i-ep-Plus /></el-icon>
                <template #file="{file}">
                  <img :src="file.url || file.thumbUrl" class="upload-image" />
                  <div class="el-upload-list__item-actions">
                    <span class="el-upload-list__item-preview" @click="handlePreview(file)">
                      <el-icon><i-ep-ZoomIn /></el-icon>
                    </span>
                    <span class="el-upload-list__item-delete" @click="handleRemoveImage">
                      <el-icon><i-ep-Delete /></el-icon>
                    </span>
                  </div>
                </template>
              </el-upload>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="服务描述" prop="description">
              <el-input
                v-model="formData.description"
                type="textarea"
                rows="4"
                placeholder="请详细描述服务内容、效果、注意事项等"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="服务详情" prop="details">
              <el-input
                v-model="formData.details"
                type="textarea"
                rows="6"
                placeholder="请输入详细的服务流程、包含项目等信息"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">
            {{ dialogType === 'add' ? '添加' : '更新' }}
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 服务详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="服务详情"
      width="800px"
    >
      <div v-if="selectedService" class="service-detail">
        <div class="detail-header">
          <div class="service-main-info">
            <el-image
              v-if="selectedService.image"
              :src="selectedService.image"
              fit="cover"
              class="detail-image"
              :preview-src-list="[selectedService.image]"
            />
            <div class="service-info">
              <h2>{{ selectedService.name }}</h2>
              <div class="service-meta">
                <el-tag :type="getCategoryTag(selectedService.category)">
                  {{ getCategoryText(selectedService.category) }}
                </el-tag>
                <span class="price-tag">¥{{ formatPrice(selectedService.price) }}</span>
                <span class="duration-tag">时长: {{ formatDuration(selectedService.duration) }}</span>
                <el-tag :type="selectedService.status === 'active' ? 'success' : 'danger'">
                  {{ selectedService.status === 'active' ? '启用' : '停用' }}
                </el-tag>
              </div>
              <div class="service-stats">
                <div class="stat-item">
                  <span class="stat-value">{{ selectedService.salesCount }}</span>
                  <span class="stat-label">已售</span>
                </div>
                <div class="stat-item">
                  <el-rate v-model="selectedService.rating" disabled show-score />
                  <span class="stat-label">评分</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">适用宠物:</span>
                  <div class="pet-type-tags">
                    <el-tag size="small" v-for="type in selectedService.petTypes" :key="type" :type="getPetTypeTag(type)">
                      {{ getPetTypeText(type) }}
                    </el-tag>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <el-divider />
        
        <div class="detail-content">
          <h3>服务描述</h3>
          <div class="description-content">{{ selectedService.description || '-' }}</div>
          
          <h3>服务详情</h3>
          <div class="details-content">{{ selectedService.details || '-' }}</div>
          
          <div class="detail-meta">
            <span class="meta-item">创建时间: {{ formatDateTime(selectedService.createdAt) }}</span>
            <span class="meta-item">更新时间: {{ formatDateTime(selectedService.updatedAt) }}</span>
          </div>
        </div>
      </div>
    </el-dialog>
    
    <!-- 服务分类管理对话框 -->
    <el-dialog
      v-model="categoryDialogVisible"
      title="管理服务分类"
      width="500px"
    >
      <div class="category-dialog">
        <div class="category-list">
          <div
            v-for="category in serviceCategories"
            :key="category.value"
            class="category-item"
          >
            <div class="category-info">
              <el-tag :type="getCategoryTag(category.value)">
                {{ category.label }}
              </el-tag>
              <span class="category-count">({{ getServicesByCategory(category.value).length }})</span>
            </div>
            <div class="category-actions">
              <el-button type="warning" text size="small" @click="editCategory(category)">
                编辑
              </el-button>
              <el-button type="danger" text size="small" @click="deleteCategory(category.value)">
                删除
              </el-button>
            </div>
          </div>
        </div>
        
        <el-divider />
        
        <div class="add-category">
          <h4>添加新分类</h4>
          <el-form :model="categoryForm" :rules="categoryFormRules" ref="categoryFormRef">
            <el-form-item label="分类名称" prop="name">
              <el-input v-model="categoryForm.name" placeholder="请输入分类名称" />
            </el-form-item>
            <el-form-item label="分类标识" prop="value">
              <el-input v-model="categoryForm.value" placeholder="请输入分类标识（英文小写，无空格）" />
            </el-form-item>
            <el-form-item label="分类颜色" prop="type">
              <el-select v-model="categoryForm.type" placeholder="请选择分类颜色">
                <el-option label="蓝色" value="primary" />
                <el-option label="绿色" value="success" />
                <el-option label="橙色" value="warning" />
                <el-option label="红色" value="danger" />
                <el-option label="紫色" value="info" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="addCategory">添加分类</el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from '@element-plus/components/form'
import type { UploadFile } from '@element-plus/components/upload'
import { format } from 'date-fns'

// 类型定义
interface Service {
  id: number
  name: string
  category: string
  price: number
  duration: number
  petTypes: string[]
  description: string
  details: string
  image?: string
  status: string
  salesCount: number
  rating: number
  createdAt: string
  updatedAt: string
}

interface ServiceCategory {
  label: string
  value: string
  type?: string
}

interface SearchParams {
  name: string
  category: string
  status: string
  petTypes: string[]
}

interface Pagination {
  currentPage: number
  pageSize: number
  total: number
  startIndex: number
  endIndex: number
}

interface FormData extends Omit<Service, 'id' | 'salesCount' | 'rating' | 'createdAt' | 'updatedAt'> {}

interface CategoryForm {
  name: string
  value: string
  type: string
}

interface ServiceStats {
  totalServices: number
  activeServices: number
  categoryCount: number
  popularServices: number
}

// 响应式数据
const services = ref<Service[]>([])
const servicesLoading = ref(false)
const selectedServiceIds = ref<number[]>([])
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const categoryDialogVisible = ref(false)
const dialogType = ref<'add' | 'edit'>('add')
const dialogTitle = computed(() => dialogType.value === 'add' ? '新增服务' : '编辑服务')
const selectedService = ref<Service | null>(null)
const serviceFormRef = ref<FormInstance>()
const categoryFormRef = ref<FormInstance>()
const sortBy = ref('default')

// 搜索参数
const searchParams = reactive<SearchParams>({
  name: '',
  category: '',
  status: '',
  petTypes: []
})

// 分页配置
const pagination = reactive<Pagination>({
  currentPage: 1,
  pageSize: 10,
  total: 0,
  startIndex: 1,
  endIndex: 10
})

// 表单数据
const formData = reactive<FormData>({
  name: '',
  category: 'grooming',
  price: 0,
  duration: 30,
  petTypes: [],
  description: '',
  details: '',
  image: '',
  status: 'active'
})

// 文件上传相关
const uploadFileList = ref<UploadFile[]>([])

// 分类表单数据
const categoryForm = reactive<CategoryForm>({
  name: '',
  value: '',
  type: 'primary'
})

// 服务分类
const serviceCategories = ref<ServiceCategory[]>([
  { label: '洗护美容', value: 'grooming', type: 'primary' },
  { label: '医疗保健', value: 'medical', type: 'success' },
  { label: '寄养服务', value: 'boarding', type: 'warning' },
  { label: '训练课程', value: 'training', type: 'info' },
  { label: '商品销售', value: 'product', type: 'danger' }
])

// 表单验证规则
const formRules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入服务名称', trigger: 'blur' },
    { min: 1, max: 100, message: '服务名称长度在 1 到 100 个字符', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择服务分类', trigger: 'change' }
  ],
  price: [
    { required: true, message: '请输入服务价格', trigger: 'blur' },
    { type: 'number', min: 0, message: '价格不能为负数', trigger: 'blur' }
  ],
  duration: [
    { required: true, message: '请输入服务时长', trigger: 'blur' },
    { type: 'number', min: 1, message: '时长不能少于1分钟', trigger: 'blur' }
  ],
  petTypes: [
    { required: true, message: '请至少选择一种适用宠物', trigger: 'change' }
  ]
})

// 分类表单验证规则
const categoryFormRules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入分类名称', trigger: 'blur' }
  ],
  value: [
    { required: true, message: '请输入分类标识', trigger: 'blur' },
    { pattern: /^[a-z]+$/, message: '分类标识只能包含小写字母', trigger: 'blur' }
  ]
})

// 计算属性
// 服务统计信息
const stats = computed<ServiceStats>(() => {
  const filtered = filteredServices.value
  const active = filtered.filter(service => service.status === 'active').length
  const categories = new Set(filtered.map(service => service.category))
  const popular = filtered.filter(service => service.salesCount > 100).length
  
  return {
    totalServices: filtered.length,
    activeServices: active,
    categoryCount: categories.size,
    popularServices: popular
  }
})

// 筛选后的服务列表
const filteredServices = computed(() => {
  let filtered = [...services.value]
  
  // 名称搜索
  if (searchParams.name) {
    const keyword = searchParams.name.toLowerCase()
    filtered = filtered.filter(service => service.name.toLowerCase().includes(keyword))
  }
  
  // 分类筛选
  if (searchParams.category) {
    filtered = filtered.filter(service => service.category === searchParams.category)
  }
  
  // 状态筛选
  if (searchParams.status) {
    filtered = filtered.filter(service => service.status === searchParams.status)
  }
  
  // 宠物类型筛选
  if (searchParams.petTypes.length > 0) {
    filtered = filtered.filter(service => 
      service.petTypes.some(type => searchParams.petTypes.includes(type))
    )
  }
  
  return filtered
})

// 排序后的服务列表
const sortedServices = computed(() => {
  const sorted = [...filteredServices.value]
  
  switch (sortBy.value) {
    case 'price_asc':
      sorted.sort((a, b) => a.price - b.price)
      break
    case 'price_desc':
      sorted.sort((a, b) => b.price - a.price)
      break
    case 'created_asc':
      sorted.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      break
    case 'created_desc':
      sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      break
    default:
      // 默认排序：ID倒序
      sorted.sort((a, b) => b.id - a.id)
  }
  
  return sorted
})

// 分页后的服务列表
const paginatedServices = computed(() => {
  pagination.total = sortedServices.value.length
  
  const startIndex = (pagination.currentPage - 1) * pagination.pageSize
  const endIndex = startIndex + pagination.pageSize
  
  // 更新分页信息
  pagination.startIndex = pagination.total > 0 ? startIndex + 1 : 0
  pagination.endIndex = Math.min(endIndex, pagination.total)
  
  return sortedServices.value.slice(startIndex, endIndex)
})

// 方法
// 获取分类文本
const getCategoryText = (category: string): string => {
  const found = serviceCategories.value.find(cat => cat.value === category)
  return found ? found.label : category
}

// 获取分类标签类型
const getCategoryTag = (category: string): string => {
  const found = serviceCategories.value.find(cat => cat.value === category)
  return found?.type || 'primary'
}

// 获取宠物类型文本
const getPetTypeText = (petType: string): string => {
  const typeMap: Record<string, string> = {
    dog: '狗狗',
    cat: '猫咪',
    other: '其他宠物'
  }
  return typeMap[petType] || petType
}

// 获取宠物类型标签类型
const getPetTypeTag = (petType: string): string => {
  const typeMap: Record<string, string> = {
    dog: 'primary',
    cat: 'success',
    other: 'info'
  }
  return typeMap[petType] || 'default'
}

// 格式化价格
const formatPrice = (price: number): string => {
  return price.toFixed(2)
}

// 格式化时长
const formatDuration = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes}分钟`
  } else {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
  }
}

// 格式化日期时间
const formatDateTime = (dateString: string): string => {
  return format(new Date(dateString), 'yyyy-MM-dd HH:mm:ss')
}

// 搜索处理
const handleSearch = () => {
  pagination.currentPage = 1
}

// 重置搜索
const resetSearch = () => {
  Object.assign(searchParams, {
    name: '',
    category: '',
    status: '',
    petTypes: []
  })
  pagination.currentPage = 1
  sortBy.value = 'default'
}

// 排序处理
const handleSort = () => {
  // 排序变更时，重置到第一页
  pagination.currentPage = 1
}

// 选择变更
const handleSelectionChange = (selection: any[]) => {
  selectedServiceIds.value = selection.map(item => item.id)
}

// 行点击
const handleRowClick = (row: Service, column: any, event: Event) => {
  // 如果点击的不是选择框区域，则打开详情
  if (!column || column.type !== 'selection') {
    handleViewService(row)
  }
}

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.currentPage = 1
}

// 当前页变化
const handleCurrentChange = (current: number) => {
  pagination.currentPage = current
}

// 添加服务
const handleAddService = () => {
  dialogType.value = 'add'
  // 重置表单
  Object.assign(formData, {
    name: '',
    category: 'grooming',
    price: 0,
    duration: 30,
    petTypes: [],
    description: '',
    details: '',
    image: '',
    status: 'active'
  })
  uploadFileList.value = []
  dialogVisible.value = true
}

// 编辑服务
const handleEditService = (service: Service) => {
  dialogType.value = 'edit'
  // 填充表单数据
  Object.assign(formData, {
    name: service.name,
    category: service.category,
    price: service.price,
    duration: service.duration,
    petTypes: [...service.petTypes],
    description: service.description,
    details: service.details,
    image: service.image || '',
    status: service.status
  })
  // 设置上传文件列表
  uploadFileList.value = service.image ? [{ name: '服务图片', url: service.image }] : []
  dialogVisible.value = true
}

// 查看服务详情
const handleViewService = (service: Service) => {
  selectedService.value = { ...service }
  detailDialogVisible.value = true
}

// 删除服务
const handleDeleteService = (service: Service) => {
  ElMessageBox.confirm(`确定要删除服务「${service.name}」吗？此操作不可撤销。`, '确认删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 模拟删除操作
    const index = services.value.findIndex(item => item.id === service.id)
    if (index > -1) {
      services.value.splice(index, 1)
      ElMessage.success('服务删除成功')
    }
  }).catch(() => {
    // 取消删除
  })
}

// 批量删除服务
const handleBatchDelete = () => {
  if (selectedServiceIds.value.length === 0) {
    ElMessage.warning('请先选择要删除的服务')
    return
  }
  
  ElMessageBox.confirm(`确定要删除选中的 ${selectedServiceIds.value.length} 个服务吗？此操作不可撤销。`, '确认删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 模拟批量删除操作
    services.value = services.value.filter(service => !selectedServiceIds.value.includes(service.id))
    selectedServiceIds.value = []
    ElMessage.success('服务删除成功')
  }).catch(() => {
    // 取消删除
  })
}

// 导出服务
const exportServices = () => {
  ElMessage.success('服务数据导出成功')
  // 实际项目中这里应该实现数据导出逻辑
}

// 导入服务
const handleImport = (file: UploadFile) => {
  ElMessage.success('服务数据导入成功')
  // 实际项目中这里应该实现文件解析和数据导入逻辑
}

// 状态变更
const handleStatusChange = (service: Service) => {
  const newStatus = service.status
  ElMessage.success(`服务状态已更新为${newStatus === 'active' ? '启用' : '停用'}`)
  // 实际项目中这里应该发送API请求更新状态
}

// 文件上传前
const handleBeforeUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2
  
  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB!')
    return false
  }
  
  return true
}

// 文件上传成功
const handleUploadSuccess = (response: any, uploadFile: UploadFile) => {
  // 模拟上传成功，实际项目中应该使用response中的URL
  formData.image = uploadFile.url || ''
  ElMessage.success('图片上传成功')
}

// 文件上传失败
const handleUploadError = () => {
  ElMessage.error('图片上传失败，请重试')
}

// 预览图片
const handlePreview = (file: UploadFile) => {
  // Element Plus的upload组件自带预览功能
}

// 移除图片
const handleRemoveImage = () => {
  uploadFileList.value = []
  formData.image = ''
}

// 提交表单
const handleSubmit = async () => {
  if (!serviceFormRef.value) return
  
  try {
    await serviceFormRef.value.validate()
    
    if (dialogType.value === 'add') {
      // 模拟新增
      const newService: Service = {
        id: Date.now(),
        name: formData.name,
        category: formData.category,
        price: formData.price,
        duration: formData.duration,
        petTypes: [...formData.petTypes],
        description: formData.description,
        details: formData.details,
        image: formData.image || undefined,
        status: formData.status,
        salesCount: 0,
        rating: 5,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      services.value.unshift(newService)
      ElMessage.success('服务添加成功')
    } else {
      // 模拟编辑
      const index = services.value.findIndex(item => item.id === formData.id)
      if (index > -1) {
        services.value[index] = {
          ...services.value[index],
          name: formData.name,
          category: formData.category,
          price: formData.price,
          duration: formData.duration,
          petTypes: [...formData.petTypes],
          description: formData.description,
          details: formData.details,
          image: formData.image || undefined,
          status: formData.status,
          updatedAt: new Date().toISOString()
        }
        ElMessage.success('服务更新成功')
      }
    }
    
    dialogVisible.value = false
  } catch (error) {
    // 表单验证失败
    console.error('表单验证失败:', error)
  }
}

// 根据分类获取服务
const getServicesByCategory = (category: string): Service[] => {
  return services.value.filter(service => service.category === category)
}

// 编辑分类
const editCategory = (category: ServiceCategory) => {
  ElMessage.info('编辑分类功能待实现')
  // 实际项目中应该实现分类编辑功能
}

// 删除分类
const deleteCategory = (categoryValue: string) => {
  const categoryCount = getServicesByCategory(categoryValue).length
  if (categoryCount > 0) {
    ElMessage.error('该分类下还有服务，无法删除')
    return
  }
  
  ElMessageBox.confirm('确定要删除该分类吗？', '确认删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = serviceCategories.value.findIndex(cat => cat.value === categoryValue)
    if (index > -1) {
      serviceCategories.value.splice(index, 1)
      ElMessage.success('分类删除成功')
    }
  }).catch(() => {
    // 取消删除
  })
}

// 添加分类
const addCategory = async () => {
  if (!categoryFormRef.value) return
  
  try {
    await categoryFormRef.value.validate()
    
    // 检查分类标识是否已存在
    const existing = serviceCategories.value.find(cat => cat.value === categoryForm.value)
    if (existing) {
      ElMessage.error('分类标识已存在')
      return
    }
    
    serviceCategories.value.push({
      label: categoryForm.name,
      value: categoryForm.value,
      type: categoryForm.type
    })
    
    // 重置表单
    Object.assign(categoryForm, {
      name: '',
      value: '',
      type: 'primary'
    })
    
    ElMessage.success('分类添加成功')
  } catch (error) {
    // 表单验证失败
    console.error('表单验证失败:', error)
  }
}

// 初始化服务数据
const initServices = () => {
  const mockServices: Service[] = [
    {
      id: 1,
      name: '全身洗护套餐',
      category: 'grooming',
      price: 128.00,
      duration: 120,
      petTypes: ['dog', 'cat'],
      description: '为您的爱宠提供专业的全身清洁、洗浴、吹干和梳理服务，让宠物焕然一新。',
      details: '包含：基础洗浴、毛发梳理、指甲修剪、耳道清洁、肛门腺清理、芳香喷雾',
      image: 'https://picsum.photos/id/237/400/300',
      status: 'active',
      salesCount: 186,
      rating: 4.8,
      createdAt: '2024-01-01T09:00:00Z',
      updatedAt: '2024-01-01T09:00:00Z'
    },
    {
      id: 2,
      name: '基础洗澡',
      category: 'grooming',
      price: 68.00,
      duration: 60,
      petTypes: ['dog', 'cat'],
      description: '提供基础的洗澡和吹干服务，让宠物保持清洁和舒适。',
      details: '包含：基础洗浴、吹干、简单梳理',
      image: 'https://picsum.photos/id/169/400/300',
      status: 'active',
      salesCount: 235,
      rating: 4.6,
      createdAt: '2024-01-01T09:30:00Z',
      updatedAt: '2024-01-01T09:30:00Z'
    },
    {
      id: 3,
      name: '宠物寄养',
      category: 'boarding',
      price: 50.00,
      duration: 1440,
      petTypes: ['dog', 'cat', 'other'],
      description: '为您外出时提供专业的宠物寄养服务，让您的爱宠得到细心照料。',
      details: '包含：日常喂养、清洁、运动玩耍、基础健康检查',
      image: 'https://picsum.photos/id/40/400/300',
      status: 'active',
      salesCount: 98,
      rating: 4.9,
      createdAt: '2024-01-02T10:00:00Z',
      updatedAt: '2024-01-02T10:00:00Z'
    },
    {
      id: 4,
      name: '疫苗接种',
      category: 'medical',
      price: 180.00,
      duration: 30,
      petTypes: ['dog', 'cat'],
      description: '提供宠物疫苗接种服务，预防各类传染病，保障宠物健康。',
      details: '包含：疫苗注射、健康检查、接种记录、后续观察',
      image: 'https://picsum.photos/id/659/400/300',
      status: 'active',
      salesCount: 156,
      rating: 4.7,
      createdAt: '2024-01-02T14:00:00Z',
      updatedAt: '2024-01-02T14:00:00Z'
    },
    {
      id: 5,
      name: '狗狗训练课程',
      category: 'training',
      price: 380.00,
      duration: 90,
      petTypes: ['dog'],
      description: '专业的狗狗训练课程，帮助您的爱宠养成良好的行为习惯。',
      details: '包含：基础服从训练、社交训练、行为纠正、主人指导',
      image: 'https://picsum.photos/id/1025/400/300',
      status: 'active',
      salesCount: 78,
      rating: 4.9,
      createdAt: '2024-01-03T10:30:00Z',
      updatedAt: '2024-01-03T10:30:00Z'
    },
    {
      id: 6,
      name: '专业美容修剪',
      category: 'grooming',
      price: 228.00,
      duration: 180,
      petTypes: ['dog'],
      description: '根据宠物品种特点提供专业的美容修剪服务，让您的爱宠更加时尚可爱。',
      details: '包含：基础洗护、造型修剪、精细美容、指甲美容、宠物香水',
      image: 'https://picsum.photos/id/1062/400/300',
      status: 'active',
      salesCount: 123,
      rating: 4.8,
      createdAt: '2024-01-03T15:00:00Z',
      updatedAt: '2024-01-03T15:00:00Z'
    },
    {
      id: 7,
      name: '宠物基础体检',
      category: 'medical',
      price: 98.00,
      duration: 45,
      petTypes: ['dog', 'cat', 'other'],
      description: '为您的爱宠提供全面的基础健康检查，及早发现潜在健康问题。',
      details: '包含：体温测量、体重检查、眼耳口鼻检查、皮肤检查、听诊',
      image: 'https://picsum.photos/id/659/400/300',
      status: 'active',
      salesCount: 201,
      rating: 4.7,
      createdAt: '2024-01-04T09:00:00Z',
      updatedAt: '2024-01-04T09:00:00Z'
    },
    {
      id: 8,
      name: '宠物零食礼包',
      category: 'product',
      price: 59.90,
      duration: 10,
      petTypes: ['dog', 'cat'],
      description: '精选多种健康美味的宠物零食，让您的爱宠享受美味。',
      details: '包含：多种口味零食组合、健康营养、无添加剂',
      image: 'https://picsum.photos/id/1024/400/300',
      status: 'active',
      salesCount: 326,
      rating: 4.8,
      createdAt: '2024-01-04T11:00:00Z',
      updatedAt: '2024-01-04T11:00:00Z'
    },
    {
      id: 9,
      name: '猫咪寄养',
      category: 'boarding',
      price: 60.00,
      duration: 1440,
      petTypes: ['cat'],
      description: '为猫咪提供安静舒适的寄养环境，专业人员照顾，让您外出无忧。',
      details: '包含：独立空间、日常喂养、清洁、玩耍互动、基础健康检查',
      image: 'https://picsum.photos/id/40/400/300',
      status: 'active',
      salesCount: 145,
      rating: 4.9,
      createdAt: '2024-01-05T10:00:00Z',
      updatedAt: '2024-01-05T10:00:00Z'
    },
    {
      id: 10,
      name: '深层清洁除味',
      category: 'grooming',
      price: 168.00,
      duration: 150,
      petTypes: ['dog', 'cat'],
      description: '深度清洁去除宠物身上的异味，让您的爱宠清新舒适。',
      details: '包含：深层清洁洗浴、去异味处理、毛发护理、皮肤护理、芳香spa',
      image: 'https://picsum.photos/id/237/400/300',
      status: 'active',
      salesCount: 89,
      rating: 4.6,
      createdAt: '2024-01-05T14:30:00Z',
      updatedAt: '2024-01-05T14:30:00Z'
    }
  ]
  
  // 生成更多模拟数据
  const categories = ['grooming', 'medical', 'boarding', 'training', 'product']
  const petTypeCombinations = [
    ['dog'], ['cat'], ['other'],
    ['dog', 'cat'], ['dog', 'other'], ['cat', 'other'],
    ['dog', 'cat', 'other']
  ]
  
  for (let i = 11; i <= 50; i++) {
    const category = categories[Math.floor(Math.random() * categories.length)]
    const petTypes = petTypeCombinations[Math.floor(Math.random() * petTypeCombinations.length)]
    const basePrice = [68, 98, 128, 168, 198, 228, 298, 380, 480, 580][Math.floor(Math.random() * 10)]
    const price = basePrice + (Math.random() > 0.5 ? 0.5 : 0)
    const duration = [30, 45, 60, 90, 120, 150, 180, 240, 360, 1440][Math.floor(Math.random() * 10)]
    const salesCount = Math.floor(Math.random() * 300) + 10
    const rating = Number((4 + Math.random()).toFixed(1))
    
    // 根据分类生成服务名称
    let name = ''
    switch (category) {
      case 'grooming':
        name = ['高级洗浴', '专业修剪', '毛发护理', '芳香SPA', '除毛服务', '指甲美容', '口腔护理'][Math.floor(Math.random() * 7)]
        break
      case 'medical':
        name = ['全面体检', '驱虫服务', '疾病诊疗', '伤口处理', '口腔检查', '皮肤检查', '特殊护理'][Math.floor(Math.random() * 7)]
        break
      case 'boarding':
        name = ['豪华寄养', '日常寄养', '特别照顾', '临时照顾', '长期寄养', '特殊宠物寄养'][Math.floor(Math.random() * 6)]
        break
      case 'training':
        name = ['基础训练', '行为纠正', '社交训练', '服从训练', '技能训练', '敏捷训练'][Math.floor(Math.random() * 6)]
        break
      case 'product':
        name = ['宠物食品', '玩具套装', '日用品套装', '清洁用品', '营养补充', '宠物服饰'][Math.floor(Math.random() * 6)]
        break
    }
    
    // 生成创建时间（过去3个月内）
    const today = new Date()
    const createdDate = new Date()
    createdDate.setMonth(today.getMonth() - Math.floor(Math.random() * 3))
    createdDate.setDate(Math.floor(Math.random() * 30) + 1)
    createdDate.setHours(Math.floor(Math.random() * 24))
    createdDate.setMinutes(Math.floor(Math.random() * 60))
    
    mockServices.push({
      id: i,
      name: name,
      category: category,
      price: price,
      duration: duration,
      petTypes: petTypes,
      description: '这是一项专业的宠物服务，为您的爱宠提供优质的照顾和呵护。',
      details: '包含专业的服务流程和优质的服务体验，让您的爱宠享受最好的待遇。',
      image: `https://picsum.photos/id/${(i * 10) % 1000}/400/300`,
      status: Math.random() > 0.1 ? 'active' : 'inactive',
      salesCount: salesCount,
      rating: rating,
      createdAt: createdDate.toISOString(),
      updatedAt: createdDate.toISOString()
    })
  }
  
  services.value = mockServices
}

// 生命周期
onMounted(() => {
  initServices()
})
</script>

<style scoped>
.service-management {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header-left {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.header-left h1 {
  font-size: 24px;
  font-weight: 600;
  margin: 0;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.upload-btn {
  display: inline-flex;
}

.search-card {
  margin-bottom: 20px;
}

.search-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.search-input {
  width: 280px;
}

.search-select {
  width: 180px;
}

.pet-type-group {
  display: flex;
  gap: 12px;
}

.stats-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  transition: transform 0.3s, box-shadow 0.3s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-size: 28px;
}

.service-icon {
  background-color: #ecf5ff;
  color: #409eff;
}

.active-icon {
  background-color: #f0f9ff;
  color: #67c23a;
}

.category-icon {
  background-color: #fdf6ec;
  color: #e6a23c;
}

.popular-icon {
  background-color: #fef0f0;
  color: #f56c6c;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #303133;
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
  margin-bottom: 20px;
}

.table-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.table-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.sort-select {
  width: 160px;
}

.service-name-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.service-image {
  width: 40px;
  height: 40px;
  border-radius: 4px;
}

.service-name {
  flex: 1;
}

.pet-types {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.price {
  font-weight: 600;
  color: #f56c6c;
}

.rating {
  display: flex;
  justify-content: center;
}

.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
}

.pagination-info {
  font-size: 14px;
  color: #606266;
}

/* 详情页样式 */
.service-detail {
  padding: 10px 0;
}

.detail-header {
  margin-bottom: 20px;
}

.service-main-info {
  display: flex;
  gap: 20px;
}

.detail-image {
  width: 200px;
  height: 150px;
  border-radius: 8px;
}

.service-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.service-info h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.service-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.price-tag {
  font-size: 20px;
  font-weight: 600;
  color: #f56c6c;
}

.duration-tag {
  font-size: 14px;
  color: #606266;
}

.service-stats {
  display: flex;
  gap: 24px;
  align-items: center;
  flex-wrap: wrap;
}

.service-stats .stat-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.service-stats .stat-value {
  font-size: 20px;
  font-weight: 600;
  color: #409eff;
}

.service-stats .stat-label {
  font-size: 14px;
  color: #606266;
}

.pet-type-tags {
  display: flex;
  gap: 4px;
  margin-left: 4px;
}

.detail-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-content h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  border-left: 4px solid #409eff;
  padding-left: 12px;
}

.description-content,
.details-content {
  font-size: 14px;
  line-height: 1.6;
  color: #606266;
  white-space: pre-wrap;
}

.detail-meta {
  display: flex;
  gap: 20px;
  font-size: 14px;
  color: #909399;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

/* 分类对话框样式 */
.category-dialog {
  padding: 10px 0;
}

.category-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.category-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.category-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.category-count {
  font-size: 14px;
  color: #909399;
}

.add-category h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

/* 响应式设计 */
@media screen and (max-width: 1200px) {
  .search-input {
    width: 220px;
  }
  
  .search-select {
    width: 150px;
  }
  
  .stats-container {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media screen and (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
  
  .header-actions {
    justify-content: center;
    flex-wrap: wrap;
  }
  
  .search-row {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-input,
  .search-select {
    width: 100%;
  }
  
  .pet-type-group {
    justify-content: center;
  }
  
  .stats-container {
    grid-template-columns: 1fr;
  }
  
  .table-header {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
  
  .table-actions {
    justify-content: center;
    flex-wrap: wrap;
  }
  
  .service-main-info {
    flex-direction: column;
  }
  
  .detail-image {
    width: 100%;
    height: auto;
  }
  
  .pagination-container {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }
  
  .pagination-info {
    text-align: center;
  }
  
  .service-stats {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
  
  .detail-meta {
    flex-direction: column;
    gap: 8px;
    align-items: stretch;
  }
}

@media screen and (max-width: 480px) {
  .service-management {
    padding: 12px;
  }
  
  .header-left h1 {
    font-size: 20px;
  }
  
  .stat-value {
    font-size: 24px;
  }
  
  .dialog-footer {
    display: flex;
    justify-content: center;
    gap: 12px;
  }
}
</style>