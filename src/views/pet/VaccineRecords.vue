<template>
  <div class="vaccine-records">
    <div class="header">
      <h2>疫苗记录管理</h2>
      <el-button type="primary" @click="handleAddVaccine">
        <el-icon><Plus /></el-icon>添加疫苗记录
      </el-button>
    </div>

    <!-- 宠物选择器和搜索 -->
    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true" label-width="80px">
        <el-form-item label="宠物名称">
          <el-select 
            v-model="searchForm.petId" 
            placeholder="请选择宠物" 
            filterable 
            @change="handlePetChange"
          >
            <el-option
              v-for="pet in pets"
              :key="pet.id"
              :label="`${pet.name} (${pet.breed})`"
              :value="pet.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="疫苗状态">
          <el-select v-model="searchForm.vaccineStatus" placeholder="请选择疫苗状态">
            <el-option label="全部" value="" />
            <el-option label="已接种" value="completed" />
            <el-option label="待接种" value="pending" />
            <el-option label="已过期" value="expired" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 疫苗状态统计卡片 -->
    <div class="stats-cards" v-if="currentPet">
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ stats.total }}</div>
          <div class="stat-label">总疫苗记录</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number pending">{{ stats.pending }}</div>
          <div class="stat-label">待接种</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number expired">{{ stats.expired }}</div>
          <div class="stat-label">已过期</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number completed">{{ stats.completed }}</div>
          <div class="stat-label">已完成</div>
        </div>
      </el-card>
    </div>

    <!-- 疫苗记录列表 -->
    <el-card v-if="currentPet" class="records-card">
      <template #header>
        <div class="card-header">
          <span>{{ currentPet.name }} 的疫苗记录</span>
          <div class="header-actions">
            <el-button size="small" @click="handleExportRecords">导出记录</el-button>
            <el-button size="small" type="primary" @click="handleRemindUpcoming">提醒即将到期</el-button>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="filteredVaccineRecords"
        style="width: 100%"
        border
      >
        <el-table-column prop="vaccineName" label="疫苗名称" width="180" />
        <el-table-column prop="lastVaccineDate" label="上次接种日期" width="160">
          <template #default="scope">
            {{ formatDate(scope.row.lastVaccineDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="nextVaccineDate" label="下次接种日期" width="160">
          <template #default="scope">
            {{ formatDate(scope.row.nextVaccineDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="120">
          <template #default="scope">
            <el-tag 
              :type="getStatusTag(scope.row.status)"
              size="small"
            >
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remainingDays" label="剩余天数" width="120">
          <template #default="scope">
            <span 
              :class="{
                'text-danger': scope.row.remainingDays < 0,
                'text-warning': scope.row.remainingDays >= 0 && scope.row.remainingDays <= 7
              }"
            >
              {{ scope.row.remainingDays < 0 ? `已逾期${Math.abs(scope.row.remainingDays)}天` : `${scope.row.remainingDays}天` }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="hospital" label="接种医院" />
        <el-table-column prop="doctor" label="医生" width="100" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button 
              type="primary" 
              size="small" 
              @click="handleEditVaccine(scope.row)"
              style="margin-right: 5px"
            >
              编辑
            </el-button>
            <el-button 
              type="danger" 
              size="small" 
              @click="handleDeleteVaccine(scope.row.id)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="filteredVaccineRecords.length === 0 && !loading" class="empty-records">
        <el-empty description="暂无疫苗记录" />
      </div>
    </el-card>

    <!-- 疫苗接种日历视图 -->
    <el-card v-if="currentPet" class="calendar-card">
      <template #header>
        <div class="card-header">
          <span>疫苗接种日历</span>
        </div>
      </template>
      
      <div class="calendar-wrapper">
        <el-calendar v-model="selectedDate">
          <template #dateCell="{ data }">
            <div class="calendar-cell">
              <span class="cell-date">{{ data.day.split('-').slice(1).join('/') }}</span>
              <div v-if="getVaccineEventsOnDate(data.day).length > 0" class="cell-events">
                <el-tag
                  v-for="(event, index) in getVaccineEventsOnDate(data.day).slice(0, 2)"
                  :key="index"
                  size="small"
                  :type="getStatusTag(event.status)"
                  style="margin: 2px 0; display: block"
                >
                  {{ event.vaccineName }}
                </el-tag>
                <el-tag
                  v-if="getVaccineEventsOnDate(data.day).length > 2"
                  size="small"
                  type="info"
                  style="margin: 2px 0; display: block"
                >
                  还有{{ getVaccineEventsOnDate(data.day).length - 2 }}项...
                </el-tag>
              </div>
            </div>
          </template>
        </el-calendar>
      </div>
    </el-card>

    <!-- 添加/编辑疫苗记录对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEditMode ? '编辑疫苗记录' : '添加疫苗记录'"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form
        ref="vaccineFormRef"
        :model="vaccineForm"
        :rules="vaccineFormRules"
        label-width="100px"
      >
        <el-form-item label="疫苗名称" prop="vaccineName">
          <el-input v-model="vaccineForm.vaccineName" placeholder="请输入疫苗名称" />
        </el-form-item>
        
        <el-form-item label="疫苗类型" prop="vaccineType">
          <el-select v-model="vaccineForm.vaccineType" placeholder="请选择疫苗类型">
            <el-option label="狂犬疫苗" value="rabies" />
            <el-option label="犬瘟疫苗" value="distemper" />
            <el-option label="细小疫苗" value="parvovirus" />
            <el-option label="猫三联" value="feline_triple" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="上次接种日期" prop="lastVaccineDate">
          <el-date-picker
            v-model="vaccineForm.lastVaccineDate"
            type="date"
            placeholder="选择日期"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="下次接种日期" prop="nextVaccineDate">
          <el-date-picker
            v-model="vaccineForm.nextVaccineDate"
            type="date"
            placeholder="选择日期"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="接种医院" prop="hospital">
          <el-input v-model="vaccineForm.hospital" placeholder="请输入接种医院" />
        </el-form-item>
        
        <el-form-item label="接种医生" prop="doctor">
          <el-input v-model="vaccineForm.doctor" placeholder="请输入接种医生" />
        </el-form-item>
        
        <el-form-item label="疫苗编号" prop="batchNumber">
          <el-input v-model="vaccineForm.batchNumber" placeholder="请输入疫苗编号" />
        </el-form-item>
        
        <el-form-item label="接种状态" prop="status">
          <el-radio-group v-model="vaccineForm.status">
            <el-radio label="completed">已接种</el-radio>
            <el-radio label="pending">待接种</el-radio>
            <el-radio label="expired">已过期</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="不良反应">
          <el-input v-model="vaccineForm.adverseReaction" type="textarea" :rows="2" placeholder="如有不良反应请记录" />
        </el-form-item>
        
        <el-form-item label="备注">
          <el-input v-model="vaccineForm.notes" type="textarea" :rows="2" placeholder="请输入备注信息" />
        </el-form-item>
        
        <el-form-item label="提醒设置">
          <el-switch v-model="vaccineForm.remindEnabled" active-text="开启" inactive-text="关闭" />
          <el-select 
            v-model="vaccineForm.remindDays"
            style="width: 120px; margin-left: 15px"
            placeholder="提前天数"
            :disabled="!vaccineForm.remindEnabled"
          >
            <el-option label="当天" :value="0" />
            <el-option label="提前1天" :value="1" />
            <el-option label="提前3天" :value="3" />
            <el-option label="提前7天" :value="7" />
            <el-option label="提前14天" :value="14" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="handleDialogClose">取消</el-button>
        <el-button type="primary" @click="handleFormSubmit">提交</el-button>
      </template>
    </el-dialog>

    <!-- 即将到期疫苗提醒卡片 -->
    <el-card v-if="upcomingVaccines.length > 0" class="upcoming-reminder">
      <template #header>
        <div class="reminder-header">
          <el-icon><WarningFilled /></el-icon>
          <span>即将到期疫苗提醒</span>
        </div>
      </template>
      <div class="upcoming-list">
        <div 
          v-for="vaccine in upcomingVaccines"
          :key="vaccine.id"
          class="upcoming-item"
        >
          <div class="upcoming-info">
            <span class="pet-name">{{ getPetNameById(vaccine.petId) }}</span>
            <span class="vaccine-name">{{ vaccine.vaccineName }}</span>
            <span class="days-left">
              <el-tag 
                :type="vaccine.remainingDays < 0 ? 'danger' : 'warning'"
                size="small"
              >
                {{ vaccine.remainingDays < 0 ? `已逾期${Math.abs(vaccine.remainingDays)}天` : `还有${vaccine.remainingDays}天` }}
              </el-tag>
            </span>
          </div>
          <el-button size="small" type="primary" @click="sendReminder(vaccine.id)">发送提醒</el-button>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, ElEmpty } from 'element-plus'
import { Plus, WarningFilled } from '@element-plus/icons-vue'
import type { Pet } from '@/types/pet'

// 模拟宠物数据
const pets = ref<Pet[]>([
  { 
    id: 1, 
    name: '豆豆', 
    type: 'dog', 
    breed: '金毛', 
    age: 2, 
    gender: 'male', 
    weight: 25,
    color: '金黄色',
    healthStatus: 'healthy',
    customerName: '张三',
    customerPhone: '13800138001',
    avatar: ''
  },
  { 
    id: 2, 
    name: '咪咪', 
    type: 'cat', 
    breed: '英短', 
    age: 3, 
    gender: 'female', 
    weight: 4.5,
    color: '灰色',
    healthStatus: 'needs_attention',
    customerName: '李四',
    customerPhone: '13900139002',
    avatar: ''
  },
  { 
    id: 3, 
    name: '小白', 
    type: 'dog', 
    breed: '萨摩耶', 
    age: 1, 
    gender: 'male', 
    weight: 15,
    color: '白色',
    healthStatus: 'healthy',
    customerName: '王五',
    customerPhone: '13700137003',
    avatar: ''
  }
])

// 状态
const loading = ref(false)
const currentPet = ref<Pet | null>(null)
const dialogVisible = ref(false)
const isEditMode = ref(false)
const vaccineFormRef = ref()
const selectedDate = ref(new Date())

// 搜索表单
const searchForm = reactive({
  petId: 0,
  vaccineStatus: ''
})

// 疫苗记录类型定义
interface VaccineRecord {
  id: number
  petId: number
  vaccineName: string
  vaccineType: string
  lastVaccineDate: string
  nextVaccineDate: string
  hospital: string
  doctor: string
  batchNumber: string
  status: 'completed' | 'pending' | 'expired'
  adverseReaction: string
  notes: string
  remindEnabled: boolean
  remindDays: number
  remainingDays: number
}

// 疫苗记录表单
const vaccineForm = reactive<VaccineRecord>({
  id: 0,
  petId: 0,
  vaccineName: '',
  vaccineType: '',
  lastVaccineDate: '',
  nextVaccineDate: '',
  hospital: '',
  doctor: '',
  batchNumber: '',
  status: 'pending',
  adverseReaction: '',
  notes: '',
  remindEnabled: true,
  remindDays: 7,
  remainingDays: 0
})

// 表单验证规则
const vaccineFormRules = {
  vaccineName: [{ required: true, message: '请输入疫苗名称', trigger: 'blur' }],
  vaccineType: [{ required: true, message: '请选择疫苗类型', trigger: 'change' }],
  lastVaccineDate: [{ required: true, message: '请选择上次接种日期', trigger: 'change' }],
  nextVaccineDate: [{ required: true, message: '请选择下次接种日期', trigger: 'change' }],
  hospital: [{ required: true, message: '请输入接种医院', trigger: 'blur' }]
}

// 模拟疫苗记录数据
const vaccineRecords = ref<VaccineRecord[]>([])

// 过滤后的疫苗记录
const filteredVaccineRecords = computed(() => {
  if (!currentPet.value) return []
  
  return vaccineRecords.value.filter(record => {
    const statusMatch = !searchForm.vaccineStatus || record.status === searchForm.vaccineStatus
    return record.petId === currentPet.value?.id && statusMatch
  })
})

// 统计数据
const stats = computed(() => {
  if (!currentPet.value) {
    return { total: 0, completed: 0, pending: 0, expired: 0 }
  }
  
  const petRecords = vaccineRecords.value.filter(r => r.petId === currentPet.value?.id)
  return {
    total: petRecords.length,
    completed: petRecords.filter(r => r.status === 'completed').length,
    pending: petRecords.filter(r => r.status === 'pending').length,
    expired: petRecords.filter(r => r.status === 'expired').length
  }
})

// 即将到期的疫苗（7天内）
const upcomingVaccines = computed(() => {
  return vaccineRecords.value.filter(record => 
    record.remainingDays >= 0 && record.remainingDays <= 7 && record.remindEnabled
  )
})

// 初始化
onMounted(() => {
  // 设置默认宠物
  if (pets.value.length > 0) {
    searchForm.petId = pets.value[0].id
    handlePetChange(pets.value[0].id)
  }
})

// 计算剩余天数
const calculateRemainingDays = (nextDate: string): number => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const nextVaccineDate = new Date(nextDate)
  nextVaccineDate.setHours(0, 0, 0, 0)
  
  const diffTime = nextVaccineDate.getTime() - today.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  return diffDays
}

// 更新记录状态和剩余天数
const updateRecordsStatus = () => {
  vaccineRecords.value.forEach(record => {
    record.remainingDays = calculateRemainingDays(record.nextVaccineDate)
    
    // 更新状态
    if (record.remainingDays < 0) {
      record.status = 'expired'
    } else if (record.status === 'expired') {
      record.status = 'pending'
    }
  })
}

// 处理宠物选择变化
const handlePetChange = (petId: number) => {
  const pet = pets.value.find(p => p.id === petId)
  if (pet) {
    currentPet.value = pet
    loadPetVaccineRecords(petId)
  }
}

// 加载宠物疫苗记录
const loadPetVaccineRecords = (petId: number) => {
  loading.value = true
  
  // 模拟数据加载延迟
  setTimeout(() => {
    // 模拟数据
    vaccineRecords.value = [
      {
        id: 1,
        petId: petId,
        vaccineName: '狂犬疫苗',
        vaccineType: 'rabies',
        lastVaccineDate: '2023-07-10',
        nextVaccineDate: '2024-07-10',
        hospital: '宠物健康中心',
        doctor: '王医生',
        batchNumber: '20230701',
        status: 'completed',
        adverseReaction: '',
        notes: '无不良反应',
        remindEnabled: true,
        remindDays: 7,
        remainingDays: 0
      },
      {
        id: 2,
        petId: petId,
        vaccineName: '犬瘟疫苗',
        vaccineType: 'distemper',
        lastVaccineDate: '2023-06-15',
        nextVaccineDate: '2024-06-15',
        hospital: '宠物诊所',
        doctor: '李医生',
        batchNumber: '20230601',
        status: 'completed',
        adverseReaction: '轻微发热',
        notes: '2天后恢复正常',
        remindEnabled: true,
        remindDays: 3,
        remainingDays: 0
      },
      {
        id: 3,
        petId: petId,
        vaccineName: '细小疫苗',
        vaccineType: 'parvovirus',
        lastVaccineDate: '2023-08-20',
        nextVaccineDate: '2024-02-10', // 即将到期
        hospital: '宠物健康中心',
        doctor: '王医生',
        batchNumber: '20230801',
        status: 'pending',
        adverseReaction: '',
        notes: '需要按时接种',
        remindEnabled: true,
        remindDays: 7,
        remainingDays: 0
      }
    ]
    
    // 更新状态和剩余天数
    updateRecordsStatus()
    loading.value = false
  }, 300)
}

// 搜索
const handleSearch = () => {
  if (searchForm.petId) {
    loadPetVaccineRecords(searchForm.petId)
  }
}

// 重置
const handleReset = () => {
  searchForm.vaccineStatus = ''
  if (searchForm.petId) {
    loadPetVaccineRecords(searchForm.petId)
  }
}

// 添加疫苗记录
const handleAddVaccine = () => {
  if (!searchForm.petId) {
    ElMessage.warning('请先选择宠物')
    return
  }
  
  resetVaccineForm()
  vaccineForm.petId = searchForm.petId
  isEditMode.value = false
  dialogVisible.value = true
}

// 编辑疫苗记录
const handleEditVaccine = (record: VaccineRecord) => {
  Object.assign(vaccineForm, record)
  isEditMode.value = true
  dialogVisible.value = true
}

// 删除疫苗记录
const handleDeleteVaccine = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这条疫苗记录吗？', '删除记录', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error'
    })
    
    // 模拟删除
    vaccineRecords.value = vaccineRecords.value.filter(record => record.id !== id)
    ElMessage.success('疫苗记录删除成功')
  } catch (error) {
    // 用户取消操作
  }
}

// 表单提交
const handleFormSubmit = async () => {
  if (!vaccineFormRef.value) return
  
  try {
    await vaccineFormRef.value.validate()
    
    // 计算剩余天数
    vaccineForm.remainingDays = calculateRemainingDays(vaccineForm.nextVaccineDate)
    
    if (isEditMode.value) {
      // 模拟更新
      const index = vaccineRecords.value.findIndex(r => r.id === vaccineForm.id)
      if (index > -1) {
        vaccineRecords.value[index] = { ...vaccineForm }
      }
      ElMessage.success('疫苗记录更新成功')
    } else {
      // 模拟创建
      const newRecord: VaccineRecord = {
        ...vaccineForm,
        id: Date.now()
      }
      vaccineRecords.value.push(newRecord)
      ElMessage.success('疫苗记录添加成功')
    }
    
    handleDialogClose()
  } catch (error) {
    ElMessage.error(isEditMode.value ? '更新疫苗记录失败' : '添加疫苗记录失败')
  }
}

// 关闭对话框
const handleDialogClose = () => {
  dialogVisible.value = false
  if (vaccineFormRef.value) {
    vaccineFormRef.value.resetFields()
  }
  resetVaccineForm()
}

// 重置疫苗表单
const resetVaccineForm = () => {
  const today = new Date()
  const nextDate = new Date()
  nextDate.setDate(today.getDate() + 30) // 默认30天后
  
  Object.assign(vaccineForm, {
    id: 0,
    petId: searchForm.petId || 0,
    vaccineName: '',
    vaccineType: '',
    lastVaccineDate: today.toISOString().split('T')[0],
    nextVaccineDate: nextDate.toISOString().split('T')[0],
    hospital: '',
    doctor: '',
    batchNumber: '',
    status: 'pending',
    adverseReaction: '',
    notes: '',
    remindEnabled: true,
    remindDays: 7,
    remainingDays: 0
  })
}

// 导出记录
const handleExportRecords = () => {
  ElMessage.success('导出功能开发中')
}

// 提醒即将到期的疫苗
const handleRemindUpcoming = () => {
  const upcoming = vaccineRecords.value.filter(record => 
    record.petId === currentPet.value?.id && 
    record.remainingDays >= 0 && 
    record.remainingDays <= 7
  )
  
  if (upcoming.length === 0) {
    ElMessage.info('当前没有即将到期的疫苗记录')
    return
  }
  
  ElMessageBox.confirm(`确定要为${upcoming.length}项即将到期的疫苗记录发送提醒吗？`, '发送提醒', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('提醒已发送')
  }).catch(() => {
    // 用户取消操作
  })
}

// 发送提醒
const sendReminder = (id: number) => {
  const record = vaccineRecords.value.find(r => r.id === id)
  if (record) {
    const pet = pets.value.find(p => p.id === record.petId)
    ElMessage.success(`已为宠物${pet?.name}的疫苗${record.vaccineName}发送提醒给客户${pet?.customerName}`)
  }
}

// 获取指定日期的疫苗事件
const getVaccineEventsOnDate = (date: string) => {
  if (!currentPet.value) return []
  
  return vaccineRecords.value.filter(record => 
    record.petId === currentPet.value?.id && 
    record.nextVaccineDate === date
  )
}

// 根据ID获取宠物名称
const getPetNameById = (petId: number) => {
  const pet = pets.value.find(p => p.id === petId)
  return pet ? pet.name : '未知宠物'
}

// 格式化日期
const formatDate = (dateStr: string) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    completed: '已接种',
    pending: '待接种',
    expired: '已过期'
  }
  return statusMap[status] || status
}

// 获取状态标签颜色
const getStatusTag = (status: string) => {
  const statusMap: Record<string, string> = {
    completed: 'success',
    pending: 'primary',
    expired: 'danger'
  }
  return statusMap[status] || 'info'
}
</script>

<style scoped>
.vaccine-records {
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

.search-card {
  margin-bottom: 20px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.stat-card {
  text-align: center;
  border-radius: 8px;
}

.stat-content {
  padding: 15px 0;
}

.stat-number {
  font-size: 28px;
  font-weight: 600;
  margin-bottom: 5px;
  color: #303133;
}

.stat-number.pending {
  color: #e6a23c;
}

.stat-number.expired {
  color: #f56c6c;
}

.stat-number.completed {
  color: #67c23a;
}

.stat-label {
  font-size: 14px;
  color: #606266;
}

.records-card,
.calendar-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.calendar-wrapper {
  padding: 10px 0;
}

.calendar-cell {
  height: 100%;
  min-height: 80px;
  padding: 5px;
}

.cell-date {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 5px;
  display: block;
}

.cell-events {
  margin-top: 5px;
}

.empty-records {
  padding: 60px 0;
}

.upcoming-reminder {
  border-left: 4px solid #e6a23c;
}

.reminder-header {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #e6a23c;
  font-weight: 600;
}

.upcoming-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.upcoming-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  background-color: #fdf6ec;
  border-radius: 4px;
}

.upcoming-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.pet-name {
  font-weight: 600;
  color: #303133;
}

.vaccine-name {
  color: #606266;
}

.days-left {
  margin-left: auto;
}

/* 响应式设计 */
@media screen and (max-width: 768px) {
  .vaccine-records {
    padding: 10px;
  }
  
  .header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: space-between;
  }
  
  .upcoming-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .upcoming-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
    width: 100%;
  }
  
  .days-left {
    margin-left: 0;
  }
}
</style>