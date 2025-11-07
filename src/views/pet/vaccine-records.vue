<template>
  <div class="vaccine-records">
    <div class="page-header">
      <div class="header-left">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="'/pet'">宠物管理</el-breadcrumb-item>
          <el-breadcrumb-item>疫苗记录</el-breadcrumb-item>
        </el-breadcrumb>
        <h1>宠物疫苗记录</h1>
      </div>
      <div class="header-actions">
        <el-button
          type="primary"
          icon="el-icon-Plus"
          @click="handleAddRecord"
          :disabled="!selectedPet"
        >
          新增疫苗记录
        </el-button>
        <el-button
          type="success"
          icon="el-icon-Notification"
          @click="showVaccineReminders"
        >
          疫苗提醒
        </el-button>
        <el-button
          type="info"
          icon="el-icon-download"
          @click="exportVaccineRecords"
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
          placeholder="请选择要查看疫苗记录的宠物"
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
          <div class="next-vaccine" v-if="nextVaccineDate">
            <span class="label">下次疫苗:</span>
            <span class="date" :class="{ 'expired': isDateExpired(nextVaccineDate) }">
              {{ nextVaccineDate }} ({{ getDaysUntilVaccine(nextVaccineDate) }})
            </span>
          </div>
        </div>
      </div>
      
      <!-- 疫苗统计信息 -->
      <div class="vaccine-stats">
        <div class="stat-item">
          <div class="stat-value">{{ vaccineStats.totalVaccines }}</div>
          <div class="stat-label">总接种次数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ vaccineStats.completedVaccines }}</div>
          <div class="stat-label">已完成接种</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ vaccineStats.pendingVaccines }}</div>
          <div class="stat-label">待接种</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ vaccineStats.expiredVaccines }}</div>
          <div class="stat-label">逾期未接种</div>
        </div>
      </div>
    </el-card>
    
    <!-- 疫苗记录列表 -->
    <el-card shadow="hover" class="records-card" v-if="selectedPet">
      <!-- 记录搜索筛选 -->
      <div class="records-filter">
        <el-select
          v-model="filterOptions.vaccineType"
          placeholder="疫苗类型"
          clearable
          class="filter-select"
          @change="handleFilter"
        >
          <el-option label="狂犬病疫苗" value="rabies" />
          <el-option label="犬瘟热疫苗" value="distemper" />
          <el-option label="猫三联疫苗" value="feline_triple" />
          <el-option label="细小病毒疫苗" value="parvovirus" />
          <el-option label="其他疫苗" value="other" />
        </el-select>
        
        <el-select
          v-model="filterOptions.status"
          placeholder="接种状态"
          clearable
          class="filter-select"
          @change="handleFilter"
        >
          <el-option label="已接种" value="completed" />
          <el-option label="待接种" value="pending" />
          <el-option label="逾期" value="expired" />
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
        <el-table-column prop="vaccineType" label="疫苗类型" width="120">
          <template #default="scope">
            <el-tag :type="getVaccineTypeTag(scope.row.vaccineType)">
              {{ getVaccineTypeText(scope.row.vaccineType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="vaccineName" label="疫苗名称" min-width="150" />
        <el-table-column prop="inoculationDate" label="接种日期" width="120">
          <template #default="scope">
            <span>{{ scope.row.inoculationDate || '未接种' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="nextInoculationDate" label="下次接种" width="120">
          <template #default="scope">
            <span v-if="scope.row.nextInoculationDate" :class="{ 'expired': isDateExpired(scope.row.nextInoculationDate) }">
              {{ scope.row.nextInoculationDate }}
            </span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="veterinarian" label="接种医生" width="100" />
        <el-table-column prop="manufacturer" label="疫苗厂商" min-width="120" />
        <el-table-column label="接种状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusTag(scope.row)">
              {{ getStatusText(scope.row) }}
            </el-tag>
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
      <el-empty description="请选择一只宠物查看疫苗记录" />
    </div>
    
    <!-- 疫苗记录对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="recordFormRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="疫苗类型" prop="vaccineType">
              <el-select v-model="formData.vaccineType" placeholder="请选择疫苗类型">
                <el-option label="狂犬病疫苗" value="rabies" />
                <el-option label="犬瘟热疫苗" value="distemper" />
                <el-option label="猫三联疫苗" value="feline_triple" />
                <el-option label="细小病毒疫苗" value="parvovirus" />
                <el-option label="其他疫苗" value="other" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="疫苗名称" prop="vaccineName">
              <el-input v-model="formData.vaccineName" placeholder="请输入疫苗名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="接种日期" prop="inoculationDate">
              <el-date-picker
                v-model="formData.inoculationDate"
                type="date"
                placeholder="请选择接种日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="下次接种日期" prop="nextInoculationDate">
              <el-date-picker
                v-model="formData.nextInoculationDate"
                type="date"
                placeholder="请选择下次接种日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="接种医生" prop="veterinarian">
              <el-input v-model="formData.veterinarian" placeholder="请输入接种医生姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="疫苗厂商" prop="manufacturer">
              <el-input v-model="formData.manufacturer" placeholder="请输入疫苗厂商" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="批次号" prop="batchNumber">
              <el-input v-model="formData.batchNumber" placeholder="请输入疫苗批次号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="接种部位" prop="inoculationSite">
              <el-input v-model="formData.inoculationSite" placeholder="请输入接种部位" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="不良反应" prop="sideEffects">
              <el-input
                v-model="formData.sideEffects"
                type="textarea"
                placeholder="请记录接种后的不良反应，如无请填写'无'"
                rows="2"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注" prop="notes">
              <el-input
                v-model="formData.notes"
                type="textarea"
                placeholder="请输入其他备注信息"
                rows="3"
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
    
    <!-- 疫苗记录详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="疫苗记录详情"
      width="700px"
    >
      <div v-if="selectedRecord" class="record-detail">
        <div class="detail-header">
          <h2>{{ getVaccineTypeText(selectedRecord.vaccineType) }} - {{ selectedRecord.vaccineName }}</h2>
          <div class="detail-meta">
            <el-tag :type="getStatusTag(selectedRecord)">
              {{ getStatusText(selectedRecord) }}
            </el-tag>
            <span class="meta-item" v-if="selectedRecord.inoculationDate">接种日期: {{ selectedRecord.inoculationDate }}</span>
            <span class="meta-item" v-if="selectedRecord.veterinarian">医生: {{ selectedRecord.veterinarian }}</span>
          </div>
        </div>
        
        <el-divider />
        
        <div class="detail-content">
          <div class="detail-row">
            <span class="detail-label">疫苗类型：</span>
            <span class="detail-value">{{ getVaccineTypeText(selectedRecord.vaccineType) }}</span>
          </div>
          
          <div class="detail-row">
            <span class="detail-label">疫苗名称：</span>
            <span class="detail-value">{{ selectedRecord.vaccineName }}</span>
          </div>
          
          <div class="detail-row">
            <span class="detail-label">接种日期：</span>
            <span class="detail-value">{{ selectedRecord.inoculationDate || '未接种' }}</span>
          </div>
          
          <div class="detail-row">
            <span class="detail-label">下次接种：</span>
            <span class="detail-value" :class="{ 'expired': selectedRecord.nextInoculationDate && isDateExpired(selectedRecord.nextInoculationDate) }">
              {{ selectedRecord.nextInoculationDate || '-' }}
            </span>
          </div>
          
          <div class="detail-row">
            <span class="detail-label">接种医生：</span>
            <span class="detail-value">{{ selectedRecord.veterinarian || '-' }}</span>
          </div>
          
          <div class="detail-row">
            <span class="detail-label">疫苗厂商：</span>
            <span class="detail-value">{{ selectedRecord.manufacturer || '-' }}</span>
          </div>
          
          <div class="detail-row">
            <span class="detail-label">批次号：</span>
            <span class="detail-value">{{ selectedRecord.batchNumber || '-' }}</span>
          </div>
          
          <div class="detail-row">
            <span class="detail-label">接种部位：</span>
            <span class="detail-value">{{ selectedRecord.inoculationSite || '-' }}</span>
          </div>
          
          <div class="detail-row">
            <span class="detail-label">不良反应：</span>
            <span class="detail-value">{{ selectedRecord.sideEffects || '-' }}</span>
          </div>
          
          <div class="detail-row">
            <span class="detail-label">备注：</span>
            <span class="detail-value">{{ selectedRecord.notes || '-' }}</span>
          </div>
        </div>
      </div>
    </el-dialog>
    
    <!-- 疫苗提醒对话框 -->
    <el-dialog
      v-model="reminderDialogVisible"
      title="疫苗接种提醒"
      width="800px"
    >
      <div class="reminder-content">
        <div class="reminder-stats">
          <div class="reminder-stat">
            <div class="stat-number">{{ pendingVaccines.length }}</div>
            <div class="stat-label">即将到期</div>
          </div>
          <div class="reminder-stat">
            <div class="stat-number" style="color: #f56c6c;">{{ expiredVaccines.length }}</div>
            <div class="stat-label">已逾期</div>
          </div>
        </div>
        
        <el-tabs v-model="activeTab">
          <el-tab-pane label="即将到期" name="pending">
            <div v-if="pendingVaccines.length > 0" class="reminder-list">
              <div v-for="reminder in pendingVaccines" :key="reminder.id" class="reminder-item">
                <div class="reminder-info">
                  <div class="pet-name">{{ reminder.petName }}</div>
                  <div class="reminder-details">
                    <span>{{ getVaccineTypeText(reminder.vaccineType) }}</span>
                    <span>·</span>
                    <span>{{ reminder.vaccineName }}</span>
                    <span>·</span>
                    <span>到期日: {{ reminder.nextInoculationDate }}</span>
                    <span>·</span>
                    <span>{{ getDaysUntilVaccine(reminder.nextInoculationDate) }}</span>
                  </div>
                </div>
                <el-button type="primary" size="small" @click="contactOwner(reminder)">联系主人</el-button>
              </div>
            </div>
            <el-empty v-else description="暂无即将到期的疫苗" />
          </el-tab-pane>
          
          <el-tab-pane label="已逾期" name="expired">
            <div v-if="expiredVaccines.length > 0" class="reminder-list">
              <div v-for="reminder in expiredVaccines" :key="reminder.id" class="reminder-item expired">
                <div class="reminder-info">
                  <div class="pet-name">{{ reminder.petName }}</div>
                  <div class="reminder-details">
                    <span>{{ getVaccineTypeText(reminder.vaccineType) }}</span>
                    <span>·</span>
                    <span>{{ reminder.vaccineName }}</span>
                    <span>·</span>
                    <span>到期日: {{ reminder.nextInoculationDate }}</span>
                    <span>·</span>
                    <span class="overdue-days">{{ getDaysUntilVaccine(reminder.nextInoculationDate) }}</span>
                  </div>
                </div>
                <el-button type="danger" size="small" @click="contactOwner(reminder)">紧急联系</el-button>
              </div>
            </div>
            <el-empty v-else description="暂无逾期的疫苗" />
          </el-tab-pane>
        </el-tabs>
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

interface VaccineRecord {
  id: number
  petId: number
  vaccineType: string
  vaccineName: string
  inoculationDate?: string
  nextInoculationDate?: string
  veterinarian?: string
  manufacturer?: string
  batchNumber?: string
  inoculationSite?: string
  sideEffects?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

interface VaccineReminder {
  id: number
  petId: number
  petName: string
  ownerName: string
  ownerPhone: string
  vaccineType: string
  vaccineName: string
  nextInoculationDate: string
}

interface FilterOptions {
  vaccineType: string
  status: string
  dateRange: [string, string] | null
}

interface Pagination {
  currentPage: number
  pageSize: number
  total: number
}

interface VaccineStats {
  totalVaccines: number
  completedVaccines: number
  pendingVaccines: number
  expiredVaccines: number
}

interface FormData extends Omit<VaccineRecord, 'id' | 'petId' | 'createdAt' | 'updatedAt'> {}

const route = useRoute()

// 响应式数据
const selectedPetId = ref<number | null>(null)
const selectedPet = ref<Pet | null>(null)
const petSearchQuery = ref('')
const petSearchLoading = ref(false)
const searchResults = ref<Pet[]>([])
const records = ref<VaccineRecord[]>([])
const recordsLoading = ref(false)
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const reminderDialogVisible = ref(false)
const dialogType = ref<'add' | 'edit'>('add')
const dialogTitle = computed(() => dialogType.value === 'add' ? '新增疫苗记录' : '编辑疫苗记录')
const selectedRecord = ref<VaccineRecord | null>(null)
const recordFormRef = ref<FormInstance>()
const activeTab = ref('pending')

// 筛选选项
const filterOptions = reactive<FilterOptions>({
  vaccineType: '',
  status: '',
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
  vaccineType: 'rabies',
  vaccineName: '',
  inoculationDate: '',
  nextInoculationDate: '',
  veterinarian: '',
  manufacturer: '',
  batchNumber: '',
  inoculationSite: '',
  sideEffects: '',
  notes: ''
})

// 表单验证规则
const formRules = reactive<FormRules>({
  vaccineType: [
    { required: true, message: '请选择疫苗类型', trigger: 'change' }
  ],
  vaccineName: [
    { required: true, message: '请输入疫苗名称', trigger: 'blur' },
    { min: 1, max: 100, message: '疫苗名称长度在 1 到 100 个字符', trigger: 'blur' }
  ]
})

// 计算属性
// 疫苗统计信息
const vaccineStats = computed<VaccineStats>(() => {
  if (!selectedPetId.value) {
    return {
      totalVaccines: 0,
      completedVaccines: 0,
      pendingVaccines: 0,
      expiredVaccines: 0
    }
  }
  
  const petRecords = records.value.filter(record => record.petId === selectedPetId.value)
  const completed = petRecords.filter(r => r.inoculationDate).length
  const pending = petRecords.filter(r => !r.inoculationDate && r.nextInoculationDate && !isDateExpired(r.nextInoculationDate!)).length
  const expired = petRecords.filter(r => r.nextInoculationDate && isDateExpired(r.nextInoculationDate!)).length
  
  return {
    totalVaccines: petRecords.length,
    completedVaccines: completed,
    pendingVaccines: pending,
    expiredVaccines: expired
  }
})

// 下次疫苗日期
const nextVaccineDate = computed<string | null>(() => {
  if (!selectedPetId.value) return null
  
  const petRecords = records.value
    .filter(record => record.petId === selectedPetId.value && record.nextInoculationDate)
    .sort((a, b) => new Date(a.nextInoculationDate!).getTime() - new Date(b.nextInoculationDate!).getTime())
  
  return petRecords.length > 0 ? petRecords[0].nextInoculationDate! : null
})

// 待接种疫苗提醒列表（7天内到期）
const pendingVaccines = computed<VaccineReminder[]>(() => {
  const reminders: VaccineReminder[] = []
  const today = new Date()
  const sevenDaysLater = new Date()
  sevenDaysLater.setDate(today.getDate() + 7)
  
  records.value.forEach(record => {
    if (record.nextInoculationDate && !record.inoculationDate) {
      const nextDate = new Date(record.nextInoculationDate)
      // 检查是否在未来7天内到期
      if (nextDate >= today && nextDate <= sevenDaysLater) {
        const pet = mockPets.find(p => p.id === record.petId)
        if (pet) {
          reminders.push({
            id: record.id,
            petId: record.petId,
            petName: pet.name,
            ownerName: pet.ownerName,
            ownerPhone: pet.ownerPhone,
            vaccineType: record.vaccineType,
            vaccineName: record.vaccineName,
            nextInoculationDate: record.nextInoculationDate
          })
        }
      }
    }
  })
  
  // 按日期排序
  return reminders.sort((a, b) => new Date(a.nextInoculationDate).getTime() - new Date(b.nextInoculationDate).getTime())
})

// 已逾期疫苗提醒列表
const expiredVaccines = computed<VaccineReminder[]>(() => {
  const reminders: VaccineReminder[] = []
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  records.value.forEach(record => {
    if (record.nextInoculationDate && !record.inoculationDate) {
      const nextDate = new Date(record.nextInoculationDate)
      // 检查是否已逾期
      if (nextDate < today) {
        const pet = mockPets.find(p => p.id === record.petId)
        if (pet) {
          reminders.push({
            id: record.id,
            petId: record.petId,
            petName: pet.name,
            ownerName: pet.ownerName,
            ownerPhone: pet.ownerPhone,
            vaccineType: record.vaccineType,
            vaccineName: record.vaccineName,
            nextInoculationDate: record.nextInoculationDate
          })
        }
      }
    }
  })
  
  // 按逾期时间从长到短排序
  return reminders.sort((a, b) => new Date(a.nextInoculationDate).getTime() - new Date(b.nextInoculationDate).getTime())
})

// 筛选后的记录列表
const filteredRecords = computed(() => {
  if (!selectedPetId.value) return []
  
  let filtered = records.value.filter(record => record.petId === selectedPetId.value)
  
  // 疫苗类型筛选
  if (filterOptions.vaccineType) {
    filtered = filtered.filter(record => record.vaccineType === filterOptions.vaccineType)
  }
  
  // 状态筛选
  if (filterOptions.status) {
    if (filterOptions.status === 'completed') {
      filtered = filtered.filter(record => record.inoculationDate)
    } else if (filterOptions.status === 'pending') {
      filtered = filtered.filter(record => !record.inoculationDate && record.nextInoculationDate && !isDateExpired(record.nextInoculationDate!))
    } else if (filterOptions.status === 'expired') {
      filtered = filtered.filter(record => record.nextInoculationDate && isDateExpired(record.nextInoculationDate!))
    }
  }
  
  // 日期范围筛选
  if (filterOptions.dateRange && filterOptions.dateRange[0] && filterOptions.dateRange[1]) {
    const startDate = new Date(filterOptions.dateRange[0])
    const endDate = new Date(filterOptions.dateRange[1])
    endDate.setHours(23, 59, 59, 999)
    
    filtered = filtered.filter(record => {
      // 按接种日期或下次接种日期筛选
      const dateToCheck = record.inoculationDate || record.nextInoculationDate
      if (!dateToCheck) return false
      const recordDate = new Date(dateToCheck)
      return recordDate >= startDate && recordDate <= endDate
    })
  }
  
  // 按日期倒序排序（优先按接种日期，其次按下次接种日期）
  filtered.sort((a, b) => {
    const dateA = a.inoculationDate ? new Date(a.inoculationDate) : (a.nextInoculationDate ? new Date(a.nextInoculationDate) : new Date(0))
    const dateB = b.inoculationDate ? new Date(b.inoculationDate) : (b.nextInoculationDate ? new Date(b.nextInoculationDate) : new Date(0))
    return dateB.getTime() - dateA.getTime()
  })
  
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

// 获取疫苗类型文本
const getVaccineTypeText = (vaccineType: string): string => {
  const typeMap: Record<string, string> = {
    rabies: '狂犬病疫苗',
    distemper: '犬瘟热疫苗',
    feline_triple: '猫三联疫苗',
    parvovirus: '细小病毒疫苗',
    other: '其他疫苗'
  }
  return typeMap[vaccineType] || vaccineType
}

// 获取疫苗类型对应的标签类型
const getVaccineTypeTag = (vaccineType: string): string => {
  const tagMap: Record<string, string> = {
    rabies: 'primary',
    distemper: 'success',
    feline_triple: 'warning',
    parvovirus: 'info',
    other: 'default'
  }
  return tagMap[vaccineType] || 'default'
}

// 检查日期是否过期
const isDateExpired = (dateString: string): boolean => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const targetDate = new Date(dateString)
  return targetDate < today
}

// 获取距离疫苗到期的天数
const getDaysUntilVaccine = (dateString: string): string => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const targetDate = new Date(dateString)
  targetDate.setHours(0, 0, 0, 0)
  
  const diffTime = Math.abs(targetDate.getTime() - today.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  if (targetDate < today) {
    return `逾期 ${diffDays} 天`
  } else if (targetDate > today) {
    return `还有 ${diffDays} 天`
  } else {
    return '今天到期'
  }
}

// 获取记录状态文本
const getStatusText = (record: VaccineRecord): string => {
  if (record.inoculationDate) {
    return '已接种'
  } else if (record.nextInoculationDate) {
    return isDateExpired(record.nextInoculationDate) ? '逾期' : '待接种'
  }
  return '未安排'
}

// 获取记录状态对应的标签类型
const getStatusTag = (record: VaccineRecord): string => {
  if (record.inoculationDate) {
    return 'success'
  } else if (record.nextInoculationDate) {
    return isDateExpired(record.nextInoculationDate) ? 'danger' : 'warning'
  }
  return 'default'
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
  filterOptions.vaccineType = ''
  filterOptions.status = ''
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
const handleRowClick = (row: VaccineRecord) => {
  handleViewRecord(row)
}

// 添加疫苗记录
const handleAddRecord = () => {
  if (!selectedPetId.value) {
    ElMessage.warning('请先选择一只宠物')
    return
  }
  
  dialogType.value = 'add'
  // 重置表单
  Object.assign(formData, {
    vaccineType: 'rabies',
    vaccineName: '',
    inoculationDate: '',
    nextInoculationDate: '',
    veterinarian: '',
    manufacturer: '',
    batchNumber: '',
    inoculationSite: '',
    sideEffects: '',
    notes: ''
  })
  dialogVisible.value = true
}

// 编辑疫苗记录
const handleEditRecord = (record: VaccineRecord) => {
  dialogType.value = 'edit'
  // 填充表单数据
  Object.assign(formData, {
    vaccineType: record.vaccineType,
    vaccineName: record.vaccineName,
    inoculationDate: record.inoculationDate || '',
    nextInoculationDate: record.nextInoculationDate || '',
    veterinarian: record.veterinarian || '',
    manufacturer: record.manufacturer || '',
    batchNumber: record.batchNumber || '',
    inoculationSite: record.inoculationSite || '',
    sideEffects: record.sideEffects || '',
    notes: record.notes || ''
  })
  // 保存当前记录ID（用于更新）
  formData.id = record.id
  dialogVisible.value = true
}

// 查看疫苗记录详情
const handleViewRecord = (record: VaccineRecord) => {
  selectedRecord.value = { ...record }
  detailDialogVisible.value = true
}

// 删除疫苗记录
const handleDeleteRecord = (id: number) => {
  ElMessageBox.confirm('确定要删除这条疫苗记录吗？此操作不可撤销。', '确认删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 模拟删除操作
    const index = records.value.findIndex(item => item.id === id)
    if (index > -1) {
      records.value.splice(index, 1)
      ElMessage.success('疫苗记录删除成功')
    }
  }).catch(() => {
    // 取消删除
  })
}

// 导出疫苗记录
const exportVaccineRecords = () => {
  if (!selectedPetId.value) {
    ElMessage.warning('请先选择一只宠物')
    return
  }
  
  ElMessage.success('疫苗记录导出成功')
  // 实际项目中这里应该实现数据导出逻辑
}

// 显示疫苗提醒
const showVaccineReminders = () => {
  reminderDialogVisible.value = true
}

// 联系主人
const contactOwner = (reminder: VaccineReminder) => {
  ElMessage.info(`将拨打 ${reminder.ownerName} 的电话: ${reminder.ownerPhone}，提醒接种 ${getVaccineTypeText(reminder.vaccineType)}`)
}

// 提交表单
const handleSubmit = async () => {
  if (!recordFormRef.value) return
  
  try {
    await recordFormRef.value.validate()
    
    if (dialogType.value === 'add') {
      // 模拟新增
      const newRecord: VaccineRecord = {
        id: Date.now(),
        petId: selectedPetId.value!,
        vaccineType: formData.vaccineType,
        vaccineName: formData.vaccineName,
        inoculationDate: formData.inoculationDate || undefined,
        nextInoculationDate: formData.nextInoculationDate || undefined,
        veterinarian: formData.veterinarian || undefined,
        manufacturer: formData.manufacturer || undefined,
        batchNumber: formData.batchNumber || undefined,
        inoculationSite: formData.inoculationSite || undefined,
        sideEffects: formData.sideEffects || undefined,
        notes: formData.notes || undefined,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      records.value.push(newRecord)
      ElMessage.success('疫苗记录添加成功')
    } else {
      // 模拟编辑
      const index = records.value.findIndex(item => item.id === formData.id)
      if (index > -1) {
        records.value[index] = {
          ...records.value[index],
          vaccineType: formData.vaccineType,
          vaccineName: formData.vaccineName,
          inoculationDate: formData.inoculationDate || undefined,
          nextInoculationDate: formData.nextInoculationDate || undefined,
          veterinarian: formData.veterinarian || undefined,
          manufacturer: formData.manufacturer || undefined,
          batchNumber: formData.batchNumber || undefined,
          inoculationSite: formData.inoculationSite || undefined,
          sideEffects: formData.sideEffects || undefined,
          notes: formData.notes || undefined,
          updatedAt: new Date().toISOString()
        }
        ElMessage.success('疫苗记录更新成功')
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

// 初始化疫苗记录数据
const initVaccineRecords = () => {
  const mockRecords: VaccineRecord[] = [
    {
      id: 1,
      petId: 1,
      vaccineType: 'rabies',
      vaccineName: '狂犬病疫苗（进口）',
      inoculationDate: '2024-01-15',
      nextInoculationDate: '2025-01-15',
      veterinarian: '李医生',
      manufacturer: '默沙东',
      batchNumber: 'MSD20230601',
      inoculationSite: '右后腿',
      sideEffects: '无明显不良反应',
      notes: '接种后观察30分钟，宠物状态良好',
      createdAt: '2024-01-15T09:30:00Z',
      updatedAt: '2024-01-15T09:30:00Z'
    },
    {
      id: 2,
      petId: 1,
      vaccineType: 'distemper',
      vaccineName: '犬瘟热疫苗',
      inoculationDate: '2024-01-15',
      nextInoculationDate: '2024-07-15',
      veterinarian: '李医生',
      manufacturer: '英特威',
      batchNumber: 'INF20230805',
      inoculationSite: '左后腿',
      sideEffects: '轻微发热，次日恢复',
      notes: '主人需注意观察，如有异常及时联系',
      createdAt: '2024-01-15T09:40:00Z',
      updatedAt: '2024-01-15T09:40:00Z'
    },
    {
      id: 3,
      petId: 2,
      vaccineType: 'feline_triple',
      vaccineName: '猫三联疫苗',
      inoculationDate: '2024-01-12',
      nextInoculationDate: '2024-04-12',
      veterinarian: '王医生',
      manufacturer: '辉瑞',
      batchNumber: 'PFE20231101',
      inoculationSite: '背部皮下',
      sideEffects: '无',
      notes: '疫苗接种顺利',
      createdAt: '2024-01-12T11:30:00Z',
      updatedAt: '2024-01-12T11:30:00Z'
    },
    {
      id: 4,
      petId: 3,
      vaccineType: 'parvovirus',
      vaccineName: '细小病毒疫苗',
      inoculationDate: '2024-01-10',
      nextInoculationDate: '2024-07-10',
      veterinarian: '张医生',
      manufacturer: '科前生物',
      batchNumber: 'KQ20231201',
      inoculationSite: '右后腿',
      sideEffects: '无',
      notes: '宠物健康状况良好，适合接种',
      createdAt: '2024-01-10T15:20:00Z',
      updatedAt: '2024-01-10T15:20:00Z'
    },
    {
      id: 5,
      petId: 4,
      vaccineType: 'feline_triple',
      vaccineName: '猫三联疫苗加强针',
      inoculationDate: '',
      nextInoculationDate: '2024-02-28',
      veterinarian: '',
      manufacturer: '',
      batchNumber: '',
      inoculationSite: '',
      sideEffects: '',
      notes: '待接种',
      createdAt: '2024-01-20T10:00:00Z',
      updatedAt: '2024-01-20T10:00:00Z'
    },
    {
      id: 6,
      petId: 5,
      vaccineType: 'rabies',
      vaccineName: '狂犬病疫苗（国产）',
      inoculationDate: '2023-12-20',
      nextInoculationDate: '2024-12-20',
      veterinarian: '刘医生',
      manufacturer: '哈药集团',
      batchNumber: 'HY20230901',
      inoculationSite: '右前腿',
      sideEffects: '无',
      notes: '',
      createdAt: '2023-12-20T14:10:00Z',
      updatedAt: '2023-12-20T14:10:00Z'
    },
    {
      id: 7,
      petId: 2,
      vaccineType: 'rabies',
      vaccineName: '猫用狂犬病疫苗',
      inoculationDate: '',
      nextInoculationDate: '2024-01-30',
      veterinarian: '',
      manufacturer: '',
      batchNumber: '',
      inoculationSite: '',
      sideEffects: '',
      notes: '逾期未接种，需尽快安排',
      createdAt: '2024-01-15T16:30:00Z',
      updatedAt: '2024-01-15T16:30:00Z'
    }
  ]
  
  // 生成更多模拟数据
  const vaccineTypes = ['rabies', 'distemper', 'feline_triple', 'parvovirus', 'other']
  const vaccineNames: Record<string, string[]> = {
    rabies: ['狂犬病疫苗（进口）', '狂犬病疫苗（国产）', '猫用狂犬病疫苗'],
    distemper: ['犬瘟热疫苗', '犬瘟热联合疫苗', '犬瘟热细小二联苗'],
    feline_triple: ['猫三联疫苗', '猫三联疫苗加强针', '猫用多联疫苗'],
    parvovirus: ['细小病毒疫苗', '细小病毒单苗', '犬细小联合疫苗'],
    other: ['冠状病毒疫苗', '流感疫苗', '钩端螺旋体疫苗']
  }
  const manufacturers = ['默沙东', '英特威', '辉瑞', '科前生物', '哈药集团', '金宇生物']
  const veterinarians = ['李医生', '王医生', '张医生', '刘医生', '陈医生']
  const sites = ['右后腿', '左后腿', '右前腿', '左前腿', '背部皮下', '颈部皮下']
  
  for (let i = 8; i <= 40; i++) {
    const petId = Math.floor(Math.random() * 5) + 1
    const vaccineType = vaccineTypes[Math.floor(Math.random() * vaccineTypes.length)]
    const nameOptions = vaccineNames[vaccineType as keyof typeof vaccineNames]
    const vaccineName = nameOptions[Math.floor(Math.random() * nameOptions.length)]
    
    // 随机决定是否已接种
    const isInoculated = Math.random() > 0.3
    
    // 生成随机接种日期（过去1年内）
    const today = new Date()
    const pastDate = new Date(today)
    pastDate.setMonth(today.getMonth() - Math.floor(Math.random() * 12))
    const inoculationDateStr = isInoculated ? `${pastDate.getFullYear()}-${String(pastDate.getMonth() + 1).padStart(2, '0')}-${String(pastDate.getDate()).padStart(2, '0')}` : ''
    
    // 生成随机下次接种日期（接种后6-12个月或未来1个月内）
    const nextInoculationDate = new Date(isInoculated ? pastDate : today)
    nextInoculationDate.setMonth(nextInoculationDate.getMonth() + (isInoculated ? Math.floor(Math.random() * 6) + 6 : Math.floor(Math.random() * 30)))
    const nextInoculationDateStr = `${nextInoculationDate.getFullYear()}-${String(nextInoculationDate.getMonth() + 1).padStart(2, '0')}-${String(nextInoculationDate.getDate()).padStart(2, '0')}`
    
    mockRecords.push({
      id: i,
      petId: petId,
      vaccineType: vaccineType,
      vaccineName: vaccineName,
      inoculationDate: inoculationDateStr || undefined,
      nextInoculationDate: nextInoculationDateStr,
      veterinarian: isInoculated ? veterinarians[Math.floor(Math.random() * veterinarians.length)] : undefined,
      manufacturer: isInoculated ? manufacturers[Math.floor(Math.random() * manufacturers.length)] : undefined,
      batchNumber: isInoculated ? `${Math.random().toString(36).substring(2, 10).toUpperCase()}` : undefined,
      inoculationSite: isInoculated ? sites[Math.floor(Math.random() * sites.length)] : undefined,
      sideEffects: isInoculated && Math.random() > 0.7 ? '轻微不适' : '无',
      notes: isInoculated ? '接种顺利' : '待接种',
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
  initVaccineRecords()
  // 初始化搜索结果
  searchResults.value = [...mockPets]
})
</script>

<style scoped>
.vaccine-records {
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

.next-vaccine {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.next-vaccine .label {
  color: #606266;
}

.next-vaccine .date {
  font-weight: 500;
  color: #409eff;
}

.vaccine-stats {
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

.detail-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-row {
  display: flex;
  line-height: 1.6;
}

.detail-label {
  width: 100px;
  font-weight: 500;
  color: #606266;
  flex-shrink: 0;
}

.detail-value {
  flex: 1;
  color: #303133;
}

/* 疫苗提醒样式 */
.reminder-content {
  padding: 10px 0;
}

.reminder-stats {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.reminder-stat {
  flex: 1;
  text-align: center;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.stat-number {
  font-size: 32px;
  font-weight: 600;
  color: #409eff;
  margin-bottom: 8px;
}

.reminder-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.reminder-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background-color: #f5f7fa;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.reminder-item:hover {
  background-color: #ecf5ff;
}

.reminder-item.expired {
  background-color: #fef0f0;
}

.reminder-item.expired:hover {
  background-color: #fde2e2;
}

.reminder-info {
  flex: 1;
}

.pet-name {
  font-weight: 600;
  color: #303133;
  margin-bottom: 8px;
}

.reminder-details {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 14px;
  color: #606266;
}

.overdue-days {
  color: #f56c6c;
  font-weight: 500;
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
    flex-wrap: wrap;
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
  
  .vaccine-stats {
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
  
  .reminder-stats {
    flex-direction: column;
  }
  
  .reminder-item {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  
  .reminder-details {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
}

@media screen and (max-width: 480px) {
  .vaccine-records {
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