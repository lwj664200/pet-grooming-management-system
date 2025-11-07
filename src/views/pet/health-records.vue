<template>
  <div class="health-records">
    <div class="page-header">
      <div class="header-left">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="'/pet'">宠物管理</el-breadcrumb-item>
          <el-breadcrumb-item>健康记录</el-breadcrumb-item>
        </el-breadcrumb>
        <h1>宠物健康记录</h1>
      </div>
      <div class="header-actions">
        <el-button
          type="primary"
          icon="el-icon-Plus"
          @click="handleAddRecord"
          :disabled="!selectedPet"
        >
          新增记录
        </el-button>
        <el-button
          type="info"
          icon="el-icon-download"
          @click="exportHealthRecords"
          :disabled="!selectedPet"
        >
          导出记录
        </el-button>
      </div>
    </div>
    
    <!-- 宠物选择区域 -->
    <el-card shadow="hover" class="pet-selection-card">
      <div class="selection-content">
        <div class="pet-search">
          <el-input
            v-model="petSearchQuery"
            placeholder="搜索宠物名称/主人姓名"
            prefix-icon="el-icon-search"
            clearable
            @keyup.enter="handlePetSearch"
          />
          <el-button type="primary" @click="handlePetSearch">搜索</el-button>
        </div>
        
        <!-- 宠物选择列表 -->
        <el-select
          v-model="selectedPetId"
          placeholder="请选择要查看健康记录的宠物"
          filterable
          remote
          reserve-keyword
          :remote-method="handlePetSearch"
          :loading="petSearchLoading"
          @change="onPetChange"
          style="width: 100%"
        >
          <el-option
            v-for="pet in searchResults"
            :key="pet.id"
            :label="`${pet.name} (${pet.breed}) - 主人: ${pet.ownerName}`"
            :value="pet.id"
          />
        </el-select>
      </div>
    </el-card>
    
    <!-- 宠物基本信息卡片 -->
    <el-card shadow="hover" class="pet-info-card" v-if="selectedPet">
      <div class="pet-basic-info">
        <el-avatar :size="80" :src="selectedPet.avatar || ''" class="pet-avatar">
          {{ selectedPet.name.charAt(0) }}
        </el-avatar>
        <div class="pet-details">
          <h2>{{ selectedPet.name }}</h2>
          <div class="pet-meta">
            <span>{{ getPetTypeText(selectedPet.petType) }}</span>
            <span>·</span>
            <span>{{ selectedPet.breed }}</span>
            <span>·</span>
            <span>{{ selectedPet.age }}</span>
            <span>·</span>
            <el-tag :type="selectedPet.gender === 'male' ? 'primary' : 'success'">
              {{ selectedPet.gender === 'male' ? '公' : '母' }}
            </el-tag>
          </div>
          <div class="pet-owner">
            <span>主人: {{ selectedPet.ownerName }}</span>
            <span>·</span>
            <span>电话: {{ selectedPet.ownerPhone }}</span>
          </div>
          <div class="health-status">
            <span class="label">健康状态:</span>
            <el-tag :type="selectedPet.healthStatus === 'healthy' ? 'success' : 'warning'">
              {{ selectedPet.healthStatus === 'healthy' ? '健康' : '需注意' }}
            </el-tag>
          </div>
        </div>
      </div>
      
      <!-- 健康统计信息 -->
      <div class="health-stats">
        <div class="stat-item">
          <div class="stat-value">{{ healthStats.totalRecords }}</div>
          <div class="stat-label">总记录数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ healthStats.vaccineRecords }}</div>
          <div class="stat-label">疫苗次数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ healthStats.checkupRecords }}</div>
          <div class="stat-label">体检次数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ healthStats.treatmentRecords }}</div>
          <div class="stat-label">治疗次数</div>
        </div>
      </div>
    </el-card>
    
    <!-- 健康记录列表 -->
    <el-card shadow="hover" class="records-card" v-if="selectedPet">
      <!-- 记录搜索筛选 -->
      <div class="records-filter">
        <el-select
          v-model="filterOptions.recordType"
          placeholder="记录类型"
          clearable
          class="filter-select"
          @change="handleFilter"
        >
          <el-option label="疫苗接种" value="vaccine" />
          <el-option label="常规体检" value="checkup" />
          <el-option label="疾病治疗" value="treatment" />
          <el-option label="美容护理" value="grooming" />
          <el-option label="其他" value="other" />
        </el-select>
        
        <el-date-picker
          v-model="filterOptions.dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="filter-date"
          @change="handleFilter"
        />
        
        <el-button @click="resetFilters">重置筛选</el-button>
      </div>
      
      <!-- 记录表格 -->
      <el-table
        v-loading="recordsLoading"
        :data="filteredRecords"
        style="width: 100%"
        stripe
        @row-click="handleRowClick"
      >
        <el-table-column prop="id" label="记录ID" width="80" />
        <el-table-column prop="recordType" label="记录类型" width="120">
          <template #default="scope">
            <el-tag :type="getRecordTypeTag(scope.row.recordType)">
              {{ getRecordTypeText(scope.row.recordType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" min-width="200" />
        <el-table-column prop="date" label="记录日期" width="120" />
        <el-table-column prop="veterinarian" label="医生" width="100" />
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'completed' ? 'success' : 'warning'">
              {{ scope.row.status === 'completed' ? '已完成' : '待跟进' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="nextFollowUp" label="下次跟进" width="120">
          <template #default="scope">
            <span v-if="scope.row.nextFollowUp" :class="{ 'expired': isDateExpired(scope.row.nextFollowUp) }">
              {{ scope.row.nextFollowUp }}
            </span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button type="primary" text size="small" @click="handleViewRecord(scope.row)">
              详情
            </el-button>
            <el-button type="success" text size="small" @click="handleEditRecord(scope.row)">
              编辑
            </el-button>
            <el-button type="danger" text size="small" @click="handleDeleteRecord(scope.row.id)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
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
    
    <!-- 空状态 -->
    <div v-if="!selectedPet" class="empty-state">
      <el-empty description="请选择一只宠物查看健康记录" />
    </div>
    
    <!-- 健康记录对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="recordFormRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="记录类型" prop="recordType">
              <el-select v-model="formData.recordType" placeholder="请选择记录类型">
                <el-option label="疫苗接种" value="vaccine" />
                <el-option label="常规体检" value="checkup" />
                <el-option label="疾病治疗" value="treatment" />
                <el-option label="美容护理" value="grooming" />
                <el-option label="其他" value="other" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="标题" prop="title">
              <el-input v-model="formData.title" placeholder="请输入记录标题" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="记录日期" prop="date">
              <el-date-picker
                v-model="formData.date"
                type="date"
                placeholder="请选择记录日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="医生" prop="veterinarian">
              <el-input v-model="formData.veterinarian" placeholder="请输入医生姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-radio-group v-model="formData.status">
                <el-radio label="completed">已完成</el-radio>
                <el-radio label="follow_up">待跟进</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="下次跟进" prop="nextFollowUp">
              <el-date-picker
                v-model="formData.nextFollowUp"
                type="date"
                placeholder="请选择下次跟进日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="症状描述" prop="symptoms">
              <el-input
                v-model="formData.symptoms"
                type="textarea"
                placeholder="请描述宠物症状"
                rows="3"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="诊断结果" prop="diagnosis">
              <el-input
                v-model="formData.diagnosis"
                type="textarea"
                placeholder="请输入诊断结果"
                rows="3"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="治疗方案" prop="treatment">
              <el-input
                v-model="formData.treatment"
                type="textarea"
                placeholder="请输入治疗方案或建议"
                rows="4"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="用药记录" prop="medications">
              <el-input
                v-model="formData.medications"
                type="textarea"
                placeholder="请记录使用的药物和剂量"
                rows="3"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注" prop="notes">
              <el-input
                v-model="formData.notes"
                type="textarea"
                placeholder="请输入其他备注信息"
                rows="2"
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
    
    <!-- 健康记录详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="健康记录详情"
      width="800px"
    >
      <div v-if="selectedRecord" class="record-detail">
        <div class="detail-header">
          <h2>{{ selectedRecord.title }}</h2>
          <div class="detail-meta">
            <el-tag :type="getRecordTypeTag(selectedRecord.recordType)">
              {{ getRecordTypeText(selectedRecord.recordType) }}
            </el-tag>
            <span class="meta-item">{{ selectedRecord.date }}</span>
            <span class="meta-item">{{ selectedRecord.veterinarian }}</span>
            <el-tag :type="selectedRecord.status === 'completed' ? 'success' : 'warning'">
              {{ selectedRecord.status === 'completed' ? '已完成' : '待跟进' }}
            </el-tag>
          </div>
        </div>
        
        <el-divider />
        
        <div class="detail-section">
          <h3>症状描述</h3>
          <p>{{ selectedRecord.symptoms || '-' }}</p>
        </div>
        
        <div class="detail-section">
          <h3>诊断结果</h3>
          <p>{{ selectedRecord.diagnosis || '-' }}</p>
        </div>
        
        <div class="detail-section">
          <h3>治疗方案</h3>
          <p>{{ selectedRecord.treatment || '-' }}</p>
        </div>
        
        <div class="detail-section">
          <h3>用药记录</h3>
          <p>{{ selectedRecord.medications || '-' }}</p>
        </div>
        
        <div class="detail-section">
          <h3>下次跟进</h3>
          <p v-if="selectedRecord.nextFollowUp" :class="{ 'expired': isDateExpired(selectedRecord.nextFollowUp) }">
            {{ selectedRecord.nextFollowUp }}
          </p>
          <p v-else>-</p>
        </div>
        
        <div class="detail-section">
          <h3>备注</h3>
          <p>{{ selectedRecord.notes || '-' }}</p>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox, ElEmpty } from 'element-plus'
import type { FormInstance, FormRules } from '@element-plus/components/form'
import { useRoute } from 'vue-router'

// 类型定义
interface Pet {
  id: number
  name: string
  petType: string
  breed: string
  gender: string
  age: string
  ownerName: string
  ownerPhone: string
  healthStatus: string
  avatar?: string
}

interface HealthRecord {
  id: number
  petId: number
  recordType: string
  title: string
  date: string
  veterinarian: string
  status: string
  nextFollowUp?: string
  symptoms?: string
  diagnosis?: string
  treatment?: string
  medications?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

interface FilterOptions {
  recordType: string
  dateRange: [string, string] | null
}

interface Pagination {
  currentPage: number
  pageSize: number
  total: number
}

interface HealthStats {
  totalRecords: number
  vaccineRecords: number
  checkupRecords: number
  treatmentRecords: number
}

interface FormData extends Omit<HealthRecord, 'id' | 'petId' | 'createdAt' | 'updatedAt'> {}

const route = useRoute()

// 响应式数据
const selectedPetId = ref<number | null>(null)
const selectedPet = ref<Pet | null>(null)
const petSearchQuery = ref('')
const petSearchLoading = ref(false)
const searchResults = ref<Pet[]>([])
const records = ref<HealthRecord[]>([])
const recordsLoading = ref(false)
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const dialogType = ref<'add' | 'edit'>('add')
const dialogTitle = computed(() => dialogType.value === 'add' ? '新增健康记录' : '编辑健康记录')
const selectedRecord = ref<HealthRecord | null>(null)
const recordFormRef = ref<FormInstance>()

// 筛选选项
const filterOptions = reactive<FilterOptions>({
  recordType: '',
  dateRange: null
})

// 分页配置
const pagination = reactive<Pagination>({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 表单数据
const formData = reactive<FormData>({
  recordType: 'checkup',
  title: '',
  date: '',
  veterinarian: '',
  status: 'completed',
  nextFollowUp: '',
  symptoms: '',
  diagnosis: '',
  treatment: '',
  medications: '',
  notes: ''
})

// 表单验证规则
const formRules = reactive<FormRules>({
  recordType: [
    { required: true, message: '请选择记录类型', trigger: 'change' }
  ],
  title: [
    { required: true, message: '请输入记录标题', trigger: 'blur' },
    { min: 1, max: 100, message: '标题长度在 1 到 100 个字符', trigger: 'blur' }
  ],
  date: [
    { required: true, message: '请选择记录日期', trigger: 'change' }
  ],
  veterinarian: [
    { required: true, message: '请输入医生姓名', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
})

// 计算属性
// 健康统计信息
const healthStats = computed<HealthStats>(() => {
  if (!selectedPetId.value) {
    return {
      totalRecords: 0,
      vaccineRecords: 0,
      checkupRecords: 0,
      treatmentRecords: 0
    }
  }
  
  const petRecords = records.value.filter(record => record.petId === selectedPetId.value)
  return {
    totalRecords: petRecords.length,
    vaccineRecords: petRecords.filter(r => r.recordType === 'vaccine').length,
    checkupRecords: petRecords.filter(r => r.recordType === 'checkup').length,
    treatmentRecords: petRecords.filter(r => r.recordType === 'treatment').length
  }
})

// 筛选后的记录列表
const filteredRecords = computed(() => {
  if (!selectedPetId.value) return []
  
  let filtered = records.value.filter(record => record.petId === selectedPetId.value)
  
  // 记录类型筛选
  if (filterOptions.recordType) {
    filtered = filtered.filter(record => record.recordType === filterOptions.recordType)
  }
  
  // 日期范围筛选
  if (filterOptions.dateRange && filterOptions.dateRange[0] && filterOptions.dateRange[1]) {
    const startDate = new Date(filterOptions.dateRange[0])
    const endDate = new Date(filterOptions.dateRange[1])
    endDate.setHours(23, 59, 59, 999)
    
    filtered = filtered.filter(record => {
      const recordDate = new Date(record.date)
      return recordDate >= startDate && recordDate <= endDate
    })
  }
  
  // 按日期倒序排序
  filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  
  // 更新总数
  pagination.total = filtered.length
  
  // 分页
  const startIndex = (pagination.currentPage - 1) * pagination.pageSize
  const endIndex = startIndex + pagination.pageSize
  
  return filtered.slice(startIndex, endIndex)
})

// 方法
// 获取宠物类型文本
const getPetTypeText = (petType: string): string => {
  const typeMap: Record<string, string> = {
    dog: '狗狗',
    cat: '猫咪',
    other: '其他'
  }
  return typeMap[petType] || petType
}

// 获取记录类型文本
const getRecordTypeText = (recordType: string): string => {
  const typeMap: Record<string, string> = {
    vaccine: '疫苗接种',
    checkup: '常规体检',
    treatment: '疾病治疗',
    grooming: '美容护理',
    other: '其他'
  }
  return typeMap[recordType] || recordType
}

// 获取记录类型对应的标签类型
const getRecordTypeTag = (recordType: string): string => {
  const tagMap: Record<string, string> = {
    vaccine: 'primary',
    checkup: 'success',
    treatment: 'warning',
    grooming: 'info',
    other: 'default'
  }
  return tagMap[recordType] || 'default'
}

// 检查日期是否过期
const isDateExpired = (dateString: string): boolean => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const targetDate = new Date(dateString)
  return targetDate < today
}

// 宠物搜索
const handlePetSearch = (query?: string) => {
  const searchText = query || petSearchQuery.value
  petSearchLoading.value = true
  
  // 模拟搜索延迟
  setTimeout(() => {
    // 模拟从所有宠物中搜索
    const filtered = mockPets.filter(pet => 
      pet.name.toLowerCase().includes(searchText.toLowerCase()) ||
      pet.ownerName.toLowerCase().includes(searchText.toLowerCase())
    )
    searchResults.value = filtered
    petSearchLoading.value = false
  }, 300)
}

// 宠物选择变化
const onPetChange = (petId: number) => {
  selectedPetId.value = petId
  // 查找并设置选中的宠物信息
  const pet = mockPets.find(p => p.id === petId)
  if (pet) {
    selectedPet.value = { ...pet }
  }
  // 重置分页
  pagination.currentPage = 1
}

// 筛选处理
const handleFilter = () => {
  pagination.currentPage = 1
}

// 重置筛选
const resetFilters = () => {
  filterOptions.recordType = ''
  filterOptions.dateRange = null
  pagination.currentPage = 1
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

// 行点击
const handleRowClick = (row: HealthRecord) => {
  handleViewRecord(row)
}

// 添加健康记录
const handleAddRecord = () => {
  if (!selectedPetId.value) {
    ElMessage.warning('请先选择一只宠物')
    return
  }
  
  dialogType.value = 'add'
  // 重置表单
  Object.assign(formData, {
    recordType: 'checkup',
    title: '',
    date: new Date().toISOString().split('T')[0],
    veterinarian: '',
    status: 'completed',
    nextFollowUp: '',
    symptoms: '',
    diagnosis: '',
    treatment: '',
    medications: '',
    notes: ''
  })
  dialogVisible.value = true
}

// 编辑健康记录
const handleEditRecord = (record: HealthRecord) => {
  dialogType.value = 'edit'
  // 填充表单数据
  Object.assign(formData, {
    recordType: record.recordType,
    title: record.title,
    date: record.date,
    veterinarian: record.veterinarian,
    status: record.status,
    nextFollowUp: record.nextFollowUp || '',
    symptoms: record.symptoms || '',
    diagnosis: record.diagnosis || '',
    treatment: record.treatment || '',
    medications: record.medications || '',
    notes: record.notes || ''
  })
  // 保存当前记录ID（用于更新）
  formData.id = record.id
  dialogVisible.value = true
}

// 查看健康记录详情
const handleViewRecord = (record: HealthRecord) => {
  selectedRecord.value = { ...record }
  detailDialogVisible.value = true
}

// 删除健康记录
const handleDeleteRecord = (id: number) => {
  ElMessageBox.confirm('确定要删除这条健康记录吗？此操作不可撤销。', '确认删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 模拟删除操作
    const index = records.value.findIndex(item => item.id === id)
    if (index > -1) {
      records.value.splice(index, 1)
      ElMessage.success('健康记录删除成功')
    }
  }).catch(() => {
    // 取消删除
  })
}

// 导出健康记录
const exportHealthRecords = () => {
  if (!selectedPetId.value) {
    ElMessage.warning('请先选择一只宠物')
    return
  }
  
  ElMessage.success('健康记录导出成功')
  // 实际项目中这里应该实现数据导出逻辑
}

// 提交表单
const handleSubmit = async () => {
  if (!recordFormRef.value) return
  
  try {
    await recordFormRef.value.validate()
    
    if (dialogType.value === 'add') {
      // 模拟新增
      const newRecord: HealthRecord = {
        id: Date.now(),
        petId: selectedPetId.value!,
        recordType: formData.recordType,
        title: formData.title,
        date: formData.date,
        veterinarian: formData.veterinarian,
        status: formData.status,
        nextFollowUp: formData.nextFollowUp || undefined,
        symptoms: formData.symptoms || undefined,
        diagnosis: formData.diagnosis || undefined,
        treatment: formData.treatment || undefined,
        medications: formData.medications || undefined,
        notes: formData.notes || undefined,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      records.value.push(newRecord)
      ElMessage.success('健康记录添加成功')
    } else {
      // 模拟编辑
      const index = records.value.findIndex(item => item.id === formData.id)
      if (index > -1) {
        records.value[index] = {
          ...records.value[index],
          recordType: formData.recordType,
          title: formData.title,
          date: formData.date,
          veterinarian: formData.veterinarian,
          status: formData.status,
          nextFollowUp: formData.nextFollowUp || undefined,
          symptoms: formData.symptoms || undefined,
          diagnosis: formData.diagnosis || undefined,
          treatment: formData.treatment || undefined,
          medications: formData.medications || undefined,
          notes: formData.notes || undefined,
          updatedAt: new Date().toISOString()
        }
        ElMessage.success('健康记录更新成功')
      }
    }
    
    dialogVisible.value = false
  } catch (error) {
    // 表单验证失败
    console.error('表单验证失败:', error)
  }
}

// 模拟宠物数据
const mockPets: Pet[] = [
  {
    id: 1,
    name: '小白',
    petType: 'dog',
    breed: '金毛',
    gender: 'male',
    age: '2岁',
    ownerName: '张三',
    ownerPhone: '13800138001',
    healthStatus: 'healthy'
  },
  {
    id: 2,
    name: '咪咪',
    petType: 'cat',
    breed: '英短蓝猫',
    gender: 'female',
    age: '1岁8个月',
    ownerName: '李四',
    ownerPhone: '13900139002',
    healthStatus: 'healthy'
  },
  {
    id: 3,
    name: '旺财',
    petType: 'dog',
    breed: '柯基',
    gender: 'male',
    age: '1岁',
    ownerName: '王五',
    ownerPhone: '13700137003',
    healthStatus: 'needs_attention'
  },
  {
    id: 4,
    name: '球球',
    petType: 'cat',
    breed: '布偶猫',
    gender: 'female',
    age: '8个月',
    ownerName: '赵六',
    ownerPhone: '13600136004',
    healthStatus: 'healthy'
  },
  {
    id: 5,
    name: '豆豆',
    petType: 'dog',
    breed: '泰迪',
    gender: 'male',
    age: '2岁3个月',
    ownerName: '孙七',
    ownerPhone: '13500135005',
    healthStatus: 'healthy'
  }
]

// 初始化健康记录数据
const initHealthRecords = () => {
  const mockRecords: HealthRecord[] = [
    {
      id: 1,
      petId: 1,
      recordType: 'vaccine',
      title: '年度疫苗接种',
      date: '2024-01-15',
      veterinarian: '李医生',
      status: 'completed',
      nextFollowUp: '2025-01-15',
      symptoms: '',
      diagnosis: '健康，适合接种疫苗',
      treatment: '接种了狂犬病疫苗和犬瘟热疫苗',
      medications: '狂犬病疫苗 1剂，犬瘟热疫苗 1剂',
      notes: '接种后观察30分钟，无不良反应',
      createdAt: '2024-01-15T09:30:00Z',
      updatedAt: '2024-01-15T09:30:00Z'
    },
    {
      id: 2,
      petId: 1,
      recordType: 'checkup',
      title: '常规体检',
      date: '2023-12-10',
      veterinarian: '王医生',
      status: 'completed',
      nextFollowUp: '2024-06-10',
      symptoms: '',
      diagnosis: '体重正常，毛发健康，牙齿良好',
      treatment: '建议继续保持现有饮食和运动习惯',
      medications: '',
      notes: '主人反映宠物食欲良好，精神状态佳',
      createdAt: '2023-12-10T14:20:00Z',
      updatedAt: '2023-12-10T14:20:00Z'
    },
    {
      id: 3,
      petId: 2,
      recordType: 'treatment',
      title: '感冒治疗',
      date: '2024-01-20',
      veterinarian: '张医生',
      status: 'completed',
      nextFollowUp: '',
      symptoms: '咳嗽、流鼻涕、精神萎靡',
      diagnosis: '上呼吸道感染',
      treatment: '口服抗生素和止咳药，建议保暖休息',
      medications: '阿莫西林 50mg/次，每日2次，连续5天',
      notes: '主人需注意观察，如果症状加重立即复诊',
      createdAt: '2024-01-20T10:15:00Z',
      updatedAt: '2024-01-20T10:15:00Z'
    },
    {
      id: 4,
      petId: 3,
      recordType: 'grooming',
      title: '美容修剪',
      date: '2024-01-18',
      veterinarian: '美容师小王',
      status: 'completed',
      nextFollowUp: '2024-02-18',
      symptoms: '',
      diagnosis: '',
      treatment: '洗澡、修剪毛发、修剪指甲',
      medications: '',
      notes: '宠物比较活跃，建议下次美容提前预约',
      createdAt: '2024-01-18T16:45:00Z',
      updatedAt: '2024-01-18T16:45:00Z'
    },
    {
      id: 5,
      petId: 4,
      recordType: 'vaccine',
      title: '猫三联疫苗接种',
      date: '2024-01-12',
      veterinarian: '李医生',
      status: 'completed',
      nextFollowUp: '2024-04-12',
      symptoms: '',
      diagnosis: '健康，适合接种疫苗',
      treatment: '接种猫三联疫苗',
      medications: '猫三联疫苗 1剂',
      notes: '接种后轻微食欲不振，属正常反应',
      createdAt: '2024-01-12T11:30:00Z',
      updatedAt: '2024-01-12T11:30:00Z'
    },
    {
      id: 6,
      petId: 5,
      recordType: 'checkup',
      title: '绝育后复查',
      date: '2024-01-25',
      veterinarian: '王医生',
      status: 'completed',
      nextFollowUp: '',
      symptoms: '',
      diagnosis: '伤口愈合良好，无感染迹象',
      treatment: '继续观察，避免剧烈运动',
      medications: '',
      notes: '建议调整饮食，避免肥胖',
      createdAt: '2024-01-25T15:20:00Z',
      updatedAt: '2024-01-25T15:20:00Z'
    }
  ]
  
  // 生成更多模拟数据
  const recordTypes = ['vaccine', 'checkup', 'treatment', 'grooming', 'other']
  const titles = {
    vaccine: ['疫苗接种', '年度疫苗', '加强针接种', '狂犬疫苗'],
    checkup: ['常规体检', '健康检查', '年度体检', '全面检查'],
    treatment: ['感冒治疗', '皮肤治疗', '肠胃治疗', '外伤处理'],
    grooming: ['美容修剪', '洗澡护理', '指甲修剪', '毛发修剪'],
    other: ['咨询服务', '行为训练', '营养指导', '其他服务']
  }
  const veterinarians = ['李医生', '王医生', '张医生', '刘医生', '陈医生']
  
  for (let i = 7; i <= 50; i++) {
    const petId = Math.floor(Math.random() * 5) + 1
    const recordType = recordTypes[Math.floor(Math.random() * recordTypes.length)]
    const titleOptions = titles[recordType as keyof typeof titles]
    const title = titleOptions[Math.floor(Math.random() * titleOptions.length)]
    
    // 生成随机日期（过去6个月内）
    const today = new Date()
    const pastDate = new Date(today)
    pastDate.setMonth(today.getMonth() - Math.floor(Math.random() * 6))
    const dateStr = `${pastDate.getFullYear()}-${String(pastDate.getMonth() + 1).padStart(2, '0')}-${String(pastDate.getDate()).padStart(2, '0')}`
    
    // 生成随机下次跟进日期（未来1-6个月）
    const nextFollowDate = new Date(pastDate)
    nextFollowDate.setMonth(pastDate.getMonth() + Math.floor(Math.random() * 6) + 1)
    const nextFollowStr = `${nextFollowDate.getFullYear()}-${String(nextFollowDate.getMonth() + 1).padStart(2, '0')}-${String(nextFollowDate.getDate()).padStart(2, '0')}`
    
    mockRecords.push({
      id: i,
      petId: petId,
      recordType: recordType,
      title: title,
      date: dateStr,
      veterinarian: veterinarians[Math.floor(Math.random() * veterinarians.length)],
      status: Math.random() > 0.2 ? 'completed' : 'follow_up',
      nextFollowUp: Math.random() > 0.3 ? nextFollowStr : undefined,
      symptoms: recordType === 'treatment' ? '轻微不适' : '',
      diagnosis: recordType === 'treatment' || recordType === 'checkup' ? '健康状况良好' : '',
      treatment: recordType === 'treatment' ? '常规治疗' : recordType === 'grooming' ? '常规美容服务' : '',
      medications: recordType === 'treatment' ? '药物治疗' : '',
      notes: '宠物配合度良好',
      createdAt: pastDate.toISOString(),
      updatedAt: pastDate.toISOString()
    })
  }
  
  records.value = mockRecords
}

// 监听路由参数
watch(() => route.params.petId, (petId) => {
  if (petId) {
    const id = Number(petId)
    selectedPetId.value = id
    // 查找并设置选中的宠物信息
    const pet = mockPets.find(p => p.id === id)
    if (pet) {
      selectedPet.value = { ...pet }
    }
  }
}, { immediate: true })

// 生命周期
onMounted(() => {
  initHealthRecords()
  // 初始化搜索结果
  searchResults.value = [...mockPets]
})
</script>

<style scoped>
.health-records {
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
}

.pet-selection-card {
  margin-bottom: 20px;
}

.selection-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.pet-search {
  display: flex;
  gap: 12px;
}

.pet-search .el-input {
  flex: 1;
  max-width: 400px;
}

.pet-info-card {
  margin-bottom: 20px;
}

.pet-basic-info {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.pet-avatar {
  background-color: #f0f2f5;
}

.pet-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.pet-details h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.pet-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: #606266;
}

.pet-owner {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: #606266;
}

.health-status {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.health-status .label {
  color: #606266;
}

.health-stats {
  display: flex;
  justify-content: space-around;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #409eff;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #606266;
}

.records-card {
  margin-bottom: 20px;
}

.records-filter {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #ebeef5;
}

.filter-select {
  width: 150px;
}

.filter-date {
  width: 280px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.empty-state {
  margin: 40px 0;
  text-align: center;
}

.expired {
  color: #f56c6c;
  font-weight: 500;
}

/* 详情页样式 */
.record-detail {
  padding: 10px 0;
}

.detail-header {
  margin-bottom: 20px;
}

.detail-header h2 {
  margin: 0 0 10px 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.detail-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.meta-item {
  font-size: 14px;
  color: #606266;
}

.detail-section {
  margin-bottom: 24px;
}

.detail-section h3 {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  padding-bottom: 8px;
  border-bottom: 1px solid #ebeef5;
}

.detail-section p {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: #606266;
  white-space: pre-wrap;
}

/* 响应式设计 */
@media screen and (max-width: 1200px) {
  .pet-search .el-input {
    max-width: 300px;
  }
  
  .filter-select {
    width: 120px;
  }
  
  .filter-date {
    width: 220px;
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
  }
  
  .pet-search {
    flex-direction: column;
  }
  
  .pet-search .el-input {
    max-width: none;
  }
  
  .pet-basic-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .pet-avatar {
    align-self: center;
  }
  
  .health-stats {
    flex-wrap: wrap;
    gap: 16px;
  }
  
  .stat-item {
    flex: 1;
    min-width: 100px;
  }
  
  .records-filter {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-select,
  .filter-date {
    width: 100%;
  }
  
  .pagination-container {
    justify-content: center;
  }
  
  .detail-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}

@media screen and (max-width: 480px) {
  .health-records {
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