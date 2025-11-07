<template>
  <div class="process-tracking">
    <div class="header">
      <h2>美容流程跟踪</h2>
      <el-button type="primary" @click="handleCreateProcess">
        <el-icon><Plus /></el-icon>创建流程记录
      </el-button>
    </div>

    <!-- 搜索筛选区域 -->
    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true" label-width="80px">
        <el-form-item label="宠物名称">
          <el-input v-model="searchForm.petName" placeholder="请输入宠物名称" />
        </el-form-item>
        <el-form-item label="服务类型">
          <el-select v-model="searchForm.serviceType" placeholder="请选择服务类型">
            <el-option label="全部" value="" />
            <el-option label="洗澡" value="bath" />
            <el-option label="剪毛" value="haircut" />
            <el-option label="SPA" value="spa" />
            <el-option label="驱虫" value="deworm" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="流程状态">
          <el-select v-model="searchForm.processStatus" placeholder="请选择流程状态">
            <el-option label="全部" value="" />
            <el-option label="待开始" value="pending" />
            <el-option label="进行中" value="in_progress" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="美容师">
          <el-select v-model="searchForm.employeeId" placeholder="请选择美容师">
            <el-option label="全部" value="" />
            <el-option
              v-for="employee in employees"
              :key="employee.id"
              :label="employee.name"
              :value="employee.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 流程列表 -->
    <el-card class="process-list-card">
      <el-table
        v-loading="loading"
        :data="filteredProcesses"
        style="width: 100%"
        border
        @row-click="handleViewProcess"
      >
        <el-table-column prop="id" label="流程编号" width="120" />
        <el-table-column prop="pet.name" label="宠物名称" width="100">
          <template #default="scope">
            <div class="pet-info">
              <el-avatar 
                :size="32" 
                :src="scope.row.pet.avatar || ''" 
                class="pet-avatar"
              >
                {{ scope.row.pet.name.charAt(0) }}
              </el-avatar>
              <span>{{ scope.row.pet.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="pet.breed" label="品种" width="100" />
        <el-table-column prop="serviceType" label="服务类型" width="100">
          <template #default="scope">
            {{ getServiceTypeText(scope.row.serviceType) }}
          </template>
        </el-table-column>
        <el-table-column prop="employee.name" label="美容师" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusTag(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="progress" label="进度" width="180">
          <template #default="scope">
            <el-progress 
              :percentage="scope.row.progress" 
              :color="getProgressColor(scope.row.progress)"
              status="active"
            />
          </template>
        </el-table-column>
        <el-table-column prop="startTime" label="开始时间" width="160">
          <template #default="scope">
            {{ formatDateTime(scope.row.startTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="estimatedEndTime" label="预计结束时间" width="160">
          <template #default="scope">
            {{ formatDateTime(scope.row.estimatedEndTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button 
              type="primary" 
              size="small" 
              @click.stop="handleViewProcess(scope.row)"
              style="margin-right: 5px"
            >
              查看
            </el-button>
            <el-button 
              v-if="scope.row.status === 'pending' || scope.row.status === 'in_progress'"
              type="danger" 
              size="small" 
              @click.stop="handleCancelProcess(scope.row.id)"
            >
              取消
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="filteredProcesses.length === 0 && !loading" class="empty-processes">
        <el-empty description="暂无流程记录" />
      </div>
    </el-card>

    <!-- 流程详情对话框 -->
    <el-dialog
      v-model="processDetailVisible"
      title="美容流程详情"
      width="800px"
      @close="handleCloseProcessDetail"
    >
      <div v-if="currentProcess" class="process-detail">
        <!-- 基本信息 -->
        <el-card class="detail-section">
          <template #header>
            <div class="section-header">
              <span>基本信息</span>
            </div>
          </template>
          <div class="basic-info">
            <div class="info-left">
              <div class="info-group">
                <span class="info-label">流程编号：</span>
                <span class="info-value">{{ currentProcess.id }}</span>
              </div>
              <div class="info-group">
                <span class="info-label">宠物名称：</span>
                <span class="info-value">{{ currentProcess.pet.name }}</span>
              </div>
              <div class="info-group">
                <span class="info-label">品种：</span>
                <span class="info-value">{{ currentProcess.pet.breed }}</span>
              </div>
              <div class="info-group">
                <span class="info-label">服务类型：</span>
                <span class="info-value">{{ getServiceTypeText(currentProcess.serviceType) }}</span>
              </div>
            </div>
            <div class="info-right">
              <div class="info-group">
                <span class="info-label">美容师：</span>
                <span class="info-value">{{ currentProcess.employee.name }}</span>
              </div>
              <div class="info-group">
                <span class="info-label">当前状态：</span>
                <el-tag :type="getStatusTag(currentProcess.status)">
                  {{ getStatusText(currentProcess.status) }}
                </el-tag>
              </div>
              <div class="info-group">
                <span class="info-label">总进度：</span>
                <div class="progress-info">
                  <el-progress 
                    :percentage="currentProcess.progress" 
                    :color="getProgressColor(currentProcess.progress)"
                    status="active"
                    style="width: 150px; margin-left: 10px"
                  />
                  <span class="progress-text">{{ currentProcess.progress }}%</span>
                </div>
              </div>
            </div>
          </div>
        </el-card>

        <!-- 流程步骤 -->
        <el-card class="detail-section">
          <template #header>
            <div class="section-header">
              <span>流程步骤</span>
              <div v-if="currentProcess.status === 'pending'" class="header-actions">
                <el-button type="primary" size="small" @click="handleStartProcess">
                  开始流程
                </el-button>
              </div>
            </div>
          </template>
          
          <div class="process-steps">
            <el-timeline>
              <el-timeline-item
                v-for="(step, index) in currentProcess.steps"
                :key="step.id"
                :timestamp="step.startTime ? formatDateTime(step.startTime) : '未开始'"
                :type="getStepStatusType(step.status)"
                :placement="index % 2 === 0 ? 'top' : 'bottom'"
              >
                <el-card class="step-card">
                  <div class="step-header">
                    <h4>{{ step.name }}</h4>
                    <div class="step-status">
                      <el-tag :type="getStepStatusTag(step.status)">
                        {{ getStepStatusText(step.status) }}
                      </el-tag>
                    </div>
                  </div>
                  
                  <div class="step-content">
                    <div class="step-time-info">
                      <span v-if="step.startTime" class="time-item">
                        <el-icon><Clock /></el-icon>
                        开始：{{ formatDateTime(step.startTime) }}
                      </span>
                      <span v-if="step.endTime" class="time-item">
                        <el-icon><Timer /></el-icon>
                        结束：{{ formatDateTime(step.endTime) }}
                      </span>
                      <span v-if="step.startTime && step.endTime" class="time-item">
                        <el-icon><Stopwatch /></el-icon>
                        用时：{{ calculateDuration(step.startTime, step.endTime) }}
                      </span>
                    </div>
                    
                    <!-- 步骤操作按钮 -->
                    <div class="step-actions" v-if="currentProcess.status === 'in_progress'">
                      <el-button 
                        v-if="step.status === 'pending'"
                        type="primary" 
                        size="small" 
                        @click="handleStartStep(step.id)"
                      >
                        开始
                      </el-button>
                      <el-button 
                        v-else-if="step.status === 'in_progress'"
                        type="success" 
                        size="small" 
                        @click="handleCompleteStep(step.id)"
                      >
                        完成
                      </el-button>
                    </div>
                    
                    <!-- 步骤备注 -->
                    <div class="step-notes" v-if="step.notes">
                      <el-divider>备注</el-divider>
                      <p>{{ step.notes }}</p>
                    </div>
                    
                    <!-- 步骤照片 -->
                    <div class="step-photos" v-if="step.photos && step.photos.length > 0">
                      <el-divider>照片记录</el-divider>
                      <div class="photos-grid">
                        <el-image
                          v-for="(photo, idx) in step.photos"
                          :key="idx"
                          :src="photo.url"
                          :preview-src-list="step.photos.map(p => p.url)"
                          class="step-photo"
                          style="width: 100px; height: 100px"
                        >
                          <template #error>
                            <div class="image-fallback">加载失败</div>
                          </template>
                        </el-image>
                      </div>
                    </div>
                    
                    <!-- 拍照按钮 -->
                    <div v-if="currentProcess.status === 'in_progress' && (step.status === 'in_progress' || step.status === 'completed')" class="photo-action">
                      <el-button type="primary" size="small" @click="handleTakePhoto(step.id)">
                        <el-icon><Camera /></el-icon>拍照记录
                      </el-button>
                    </div>
                  </div>
                </el-card>
              </el-timeline-item>
            </el-timeline>
          </div>
        </el-card>

        <!-- 完成确认 -->
        <div v-if="currentProcess.isLastStepCompleted && currentProcess.status === 'in_progress'" class="complete-confirmation">
          <el-card class="confirmation-card">
            <div class="confirmation-content">
              <el-icon class="confirmation-icon"><Check /></el-icon>
              <div class="confirmation-text">
                <h3>所有步骤已完成！</h3>
                <p>请确认服务完成情况</p>
              </div>
              <div class="confirmation-actions">
                <el-button type="success" @click="handleProcessComplete">
                  <el-icon><Check /></el-icon>确认完成
                </el-button>
                <el-button @click="handleAddFinalNotes">
                  <el-icon><Edit /></el-icon>添加备注
                </el-button>
              </div>
            </div>
          </el-card>
        </div>

        <!-- 客户确认 -->
        <div v-if="currentProcess.status === 'completed' && !currentProcess.customerConfirmed" class="customer-confirmation">
          <el-card class="confirmation-card">
            <div class="confirmation-content">
              <el-icon class="confirmation-icon"><WarningFilled /></el-icon>
              <div class="confirmation-text">
                <h3>等待客户确认</h3>
                <p>请客户现场确认服务完成情况</p>
              </div>
              <div class="confirmation-actions">
                <el-button type="primary" @click="handleCustomerConfirm">
                  <el-icon><Check /></el-icon>客户已确认
                </el-button>
              </div>
            </div>
          </el-card>
        </div>

        <!-- 客户确认状态 -->
        <div v-if="currentProcess.status === 'completed' && currentProcess.customerConfirmed" class="confirmed-status">
          <el-card class="confirmation-card success">
            <div class="confirmation-content">
              <el-icon class="confirmation-icon"><SuccessFilled /></el-icon>
              <div class="confirmation-text">
                <h3>服务已完成并确认</h3>
                <p>客户确认时间：{{ formatDateTime(currentProcess.confirmationTime) }}</p>
              </div>
            </div>
          </el-card>
        </div>
      </div>
    </el-dialog>

    <!-- 拍照对话框 -->
    <el-dialog
      v-model="cameraDialogVisible"
      title="拍照记录"
      width="600px"
      @close="handleCloseCamera"
    >
      <div class="camera-container">
        <div v-if="!showPreview" class="camera-wrapper">
          <video ref="videoRef" autoplay width="100%" height="400"></video>
          <div class="camera-actions">
            <el-button type="danger" size="large" @click="handleCapture">
              <el-icon><Camera /></el-icon>拍照
            </el-button>
          </div>
        </div>
        <div v-else class="preview-wrapper">
          <img :src="capturedImage" alt="拍摄预览" class="preview-image" />
          <div class="preview-actions">
            <el-button @click="handleRetake">重新拍摄</el-button>
            <el-button type="primary" @click="handleSaveImage">保存</el-button>
          </div>
          <div class="image-notes">
            <el-input 
              v-model="imageNotes" 
              type="textarea" 
              :rows="2" 
              placeholder="添加照片备注"
            />
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 创建流程对话框 -->
    <el-dialog
      v-model="createProcessVisible"
      title="创建美容流程"
      width="700px"
      @close="handleCloseCreateProcess"
    >
      <el-form
        ref="createProcessFormRef"
        :model="createProcessForm"
        :rules="createProcessRules"
        label-width="100px"
      >
        <el-form-item label="宠物名称" prop="petId">
          <el-select v-model="createProcessForm.petId" placeholder="请选择宠物" filterable>
            <el-option
              v-for="pet in pets"
              :key="pet.id"
              :label="`${pet.name} (${pet.breed})`"
              :value="pet.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="服务类型" prop="serviceType">
          <el-select v-model="createProcessForm.serviceType" placeholder="请选择服务类型">
            <el-option label="洗澡" value="bath" />
            <el-option label="剪毛" value="haircut" />
            <el-option label="SPA" value="spa" />
            <el-option label="驱虫" value="deworm" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="美容师" prop="employeeId">
          <el-select v-model="createProcessForm.employeeId" placeholder="请选择美容师">
            <el-option
              v-for="employee in employees"
              :key="employee.id"
              :label="employee.name"
              :value="employee.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="预计时长" prop="estimatedDuration">
          <el-input-number 
            v-model="createProcessForm.estimatedDuration" 
            :min="1" 
            :max="240"
            label="分钟"
          />
        </el-form-item>
        
        <el-form-item label="备注">
          <el-input v-model="createProcessForm.notes" type="textarea" :rows="3" placeholder="请输入备注信息" />
        </el-form-item>
        
        <el-form-item label="流程模板" prop="templateId">
          <el-select v-model="createProcessForm.templateId" placeholder="请选择流程模板">
            <el-option
              v-for="template in processTemplates"
              :key="template.id"
              :label="template.name"
              :value="template.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="handleCloseCreateProcess">取消</el-button>
        <el-button type="primary" @click="handleCreateProcessSubmit">创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Clock, Timer, Stopwatch, Camera, Check, WarningFilled, SuccessFilled, Edit } from '@element-plus/icons-vue'

// 类型定义
interface Pet {
  id: number
  name: string
  breed: string
  avatar?: string
  ownerName?: string
  ownerPhone?: string
}

interface Employee {
  id: number
  name: string
  role: string
}

interface ProcessStep {
  id: number
  name: string
  status: 'pending' | 'in_progress' | 'completed'
  startTime?: string
  endTime?: string
  notes?: string
  photos: Array<{ url: string; timestamp: string; notes?: string }>
}

interface ProcessTemplate {
  id: number
  name: string
  steps: { name: string; standardDuration: number }[]
}

interface GroomingProcess {
  id: number
  pet: Pet
  employee: Employee
  serviceType: string
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  progress: number
  startTime?: string
  endTime?: string
  estimatedEndTime?: string
  steps: ProcessStep[]
  notes?: string
  customerConfirmed: boolean
  confirmationTime?: string
  isLastStepCompleted: boolean
}

// 模拟数据
const pets = ref<Pet[]>([
  { id: 1, name: '豆豆', breed: '金毛', avatar: '', ownerName: '张三', ownerPhone: '13800138001' },
  { id: 2, name: '咪咪', breed: '英短', avatar: '', ownerName: '李四', ownerPhone: '13900139002' },
  { id: 3, name: '小白', breed: '萨摩耶', avatar: '', ownerName: '王五', ownerPhone: '13700137003' }
])

const employees = ref<Employee[]>([
  { id: 1, name: '张美容师', role: '高级美容师' },
  { id: 2, name: '李助理', role: '助理美容师' },
  { id: 3, name: '王美容师', role: '中级美容师' }
])

const processTemplates = ref<ProcessTemplate[]>([
  {
    id: 1,
    name: '标准剪毛流程',
    steps: [
      { name: '接待', standardDuration: 10 },
      { name: '梳毛', standardDuration: 20 },
      { name: '修剪', standardDuration: 40 },
      { name: '洗澡', standardDuration: 30 },
      { name: '吹干', standardDuration: 20 },
      { name: '造型', standardDuration: 30 },
      { name: '质检', standardDuration: 10 }
    ]
  },
  {
    id: 2,
    name: '标准洗澡流程',
    steps: [
      { name: '接待', standardDuration: 10 },
      { name: '梳毛', standardDuration: 15 },
      { name: '洗澡', standardDuration: 25 },
      { name: '吹干', standardDuration: 20 },
      { name: '梳理', standardDuration: 15 },
      { name: '质检', standardDuration: 10 }
    ]
  }
])

// 状态
const loading = ref(false)
const processDetailVisible = ref(false)
const cameraDialogVisible = ref(false)
const createProcessVisible = ref(false)
const currentProcess = ref<GroomingProcess | null>(null)
const currentStepId = ref(0)
const showPreview = ref(false)
const capturedImage = ref('')
const imageNotes = ref('')
const videoRef = ref<HTMLVideoElement | null>(null)
const createProcessFormRef = ref()

// 搜索表单
const searchForm = reactive({
  petName: '',
  serviceType: '',
  processStatus: '',
  employeeId: ''
})

// 创建流程表单
const createProcessForm = reactive({
  petId: 0,
  serviceType: '',
  employeeId: 0,
  estimatedDuration: 120,
  notes: '',
  templateId: 1
})

const createProcessRules = {
  petId: [{ required: true, message: '请选择宠物', trigger: 'change' }],
  serviceType: [{ required: true, message: '请选择服务类型', trigger: 'change' }],
  employeeId: [{ required: true, message: '请选择美容师', trigger: 'change' }],
  estimatedDuration: [{ required: true, message: '请输入预计时长', trigger: 'blur' }],
  templateId: [{ required: true, message: '请选择流程模板', trigger: 'change' }]
}

// 流程记录数据
const groomingProcesses = ref<GroomingProcess[]>([
  {
    id: 1001,
    pet: { id: 1, name: '豆豆', breed: '金毛' },
    employee: { id: 1, name: '张美容师', role: '高级美容师' },
    serviceType: 'haircut',
    status: 'in_progress',
    progress: 43,
    startTime: '2024-01-20T10:00:00',
    estimatedEndTime: '2024-01-20T12:30:00',
    steps: [
      {
        id: 101,
        name: '接待',
        status: 'completed',
        startTime: '2024-01-20T10:00:00',
        endTime: '2024-01-20T10:10:00',
        photos: []
      },
      {
        id: 102,
        name: '梳毛',
        status: 'completed',
        startTime: '2024-01-20T10:10:00',
        endTime: '2024-01-20T10:30:00',
        photos: []
      },
      {
        id: 103,
        name: '修剪',
        status: 'in_progress',
        startTime: '2024-01-20T10:30:00',
        photos: []
      },
      {
        id: 104,
        name: '洗澡',
        status: 'pending',
        photos: []
      },
      {
        id: 105,
        name: '吹干',
        status: 'pending',
        photos: []
      },
      {
        id: 106,
        name: '造型',
        status: 'pending',
        photos: []
      },
      {
        id: 107,
        name: '质检',
        status: 'pending',
        photos: []
      }
    ],
    customerConfirmed: false,
    isLastStepCompleted: false
  },
  {
    id: 1002,
    pet: { id: 2, name: '咪咪', breed: '英短' },
    employee: { id: 2, name: '李助理', role: '助理美容师' },
    serviceType: 'bath',
    status: 'completed',
    progress: 100,
    startTime: '2024-01-20T09:00:00',
    endTime: '2024-01-20T10:20:00',
    steps: [
      {
        id: 201,
        name: '接待',
        status: 'completed',
        startTime: '2024-01-20T09:00:00',
        endTime: '2024-01-20T09:10:00',
        photos: []
      },
      {
        id: 202,
        name: '梳毛',
        status: 'completed',
        startTime: '2024-01-20T09:10:00',
        endTime: '2024-01-20T09:25:00',
        photos: []
      },
      {
        id: 203,
        name: '洗澡',
        status: 'completed',
        startTime: '2024-01-20T09:25:00',
        endTime: '2024-01-20T09:50:00',
        photos: []
      },
      {
        id: 204,
        name: '吹干',
        status: 'completed',
        startTime: '2024-01-20T09:50:00',
        endTime: '2024-01-20T10:10:00',
        photos: []
      },
      {
        id: 205,
        name: '质检',
        status: 'completed',
        startTime: '2024-01-20T10:10:00',
        endTime: '2024-01-20T10:20:00',
        photos: []
      }
    ],
    customerConfirmed: true,
    confirmationTime: '2024-01-20T10:25:00',
    isLastStepCompleted: true
  }
])

// 过滤后的流程列表
const filteredProcesses = computed(() => {
  return groomingProcesses.value.filter(process => {
    const petNameMatch = !searchForm.petName || 
      process.pet.name.toLowerCase().includes(searchForm.petName.toLowerCase())
    
    const serviceTypeMatch = !searchForm.serviceType || 
      process.serviceType === searchForm.serviceType
    
    const statusMatch = !searchForm.processStatus || 
      process.status === searchForm.processStatus
    
    const employeeMatch = !searchForm.employeeId || 
      process.employee.id === searchForm.employeeId
    
    return petNameMatch && serviceTypeMatch && statusMatch && employeeMatch
  })
})

// 初始化
onMounted(() => {
  updateProcessProgress()
})

// 更新流程进度
const updateProcessProgress = () => {
  groomingProcesses.value.forEach(process => {
    const totalSteps = process.steps.length
    const completedSteps = process.steps.filter(step => step.status === 'completed').length
    process.progress = Math.round((completedSteps / totalSteps) * 100)
    
    // 检查最后一个步骤是否完成
    const lastStep = process.steps[process.steps.length - 1]
    process.isLastStepCompleted = lastStep?.status === 'completed'
  })
}

// 搜索
const handleSearch = () => {
  // 搜索逻辑已通过计算属性实现
}

// 重置
const handleReset = () => {
  Object.assign(searchForm, {
    petName: '',
    serviceType: '',
    processStatus: '',
    employeeId: ''
  })
}

// 查看流程详情
const handleViewProcess = (process: GroomingProcess) => {
  currentProcess.value = JSON.parse(JSON.stringify(process)) // 深拷贝
  processDetailVisible.value = true
}

// 关闭流程详情
const handleCloseProcessDetail = () => {
  processDetailVisible.value = false
  currentProcess.value = null
}

// 开始流程
const handleStartProcess = () => {
  if (!currentProcess.value) return
  
  currentProcess.value.status = 'in_progress'
  currentProcess.value.startTime = new Date().toISOString()
  
  // 计算预计结束时间
  const totalDuration = currentProcess.value.steps.reduce((sum, step) => {
    // 假设每个步骤标准时长为20分钟
    return sum + 20
  }, 0)
  
  const estimatedEnd = new Date(currentProcess.value.startTime)
  estimatedEnd.setMinutes(estimatedEnd.getMinutes() + totalDuration)
  currentProcess.value.estimatedEndTime = estimatedEnd.toISOString()
  
  // 更新原数据
  const index = groomingProcesses.value.findIndex(p => p.id === currentProcess.value?.id)
  if (index > -1) {
    groomingProcesses.value[index] = { ...currentProcess.value }
  }
  
  ElMessage.success('流程已开始')
}

// 开始步骤
const handleStartStep = (stepId: number) => {
  if (!currentProcess.value) return
  
  const step = currentProcess.value.steps.find(s => s.id === stepId)
  if (step) {
    step.status = 'in_progress'
    step.startTime = new Date().toISOString()
    
    // 更新原数据
    const processIndex = groomingProcesses.value.findIndex(p => p.id === currentProcess.value?.id)
    if (processIndex > -1) {
      const stepIndex = groomingProcesses.value[processIndex].steps.findIndex(s => s.id === stepId)
      if (stepIndex > -1) {
        groomingProcesses.value[processIndex].steps[stepIndex] = { ...step }
      }
    }
    
    ElMessage.success(`步骤 "${step.name}" 已开始`)
  }
}

// 完成步骤
const handleCompleteStep = (stepId: number) => {
  if (!currentProcess.value) return
  
  const step = currentProcess.value.steps.find(s => s.id === stepId)
  if (step) {
    step.status = 'completed'
    step.endTime = new Date().toISOString()
    
    // 更新原数据
    const processIndex = groomingProcesses.value.findIndex(p => p.id === currentProcess.value?.id)
    if (processIndex > -1) {
      const stepIndex = groomingProcesses.value[processIndex].steps.findIndex(s => s.id === stepId)
      if (stepIndex > -1) {
        groomingProcesses.value[processIndex].steps[stepIndex] = { ...step }
      }
      
      // 更新进度
      updateProcessProgress()
      
      // 如果是最后一个步骤，更新流程状态
      const lastStep = groomingProcesses.value[processIndex].steps[groomingProcesses.value[processIndex].steps.length - 1]
      if (lastStep.id === stepId) {
        groomingProcesses.value[processIndex].endTime = new Date().toISOString()
      }
    }
    
    // 更新当前流程状态
    updateProcessProgress()
    currentProcess.value = JSON.parse(JSON.stringify(groomingProcesses.value[processIndex]))
    
    ElMessage.success(`步骤 "${step.name}" 已完成`)
  }
}

// 拍照
const handleTakePhoto = (stepId: number) => {
  currentStepId.value = stepId
  cameraDialogVisible.value = true
  showPreview.value = false
  imageNotes.value = ''
  
  // 打开摄像头
  nextTick(() => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
          if (videoRef.value) {
            videoRef.value.srcObject = stream
          }
        })
        .catch(error => {
          console.error('无法访问摄像头:', error)
          ElMessage.error('无法访问摄像头，请检查权限设置')
          cameraDialogVisible.value = false
        })
    } else {
      ElMessage.error('您的浏览器不支持摄像头功能')
      cameraDialogVisible.value = false
    }
  })
}

// 关闭摄像头
const handleCloseCamera = () => {
  // 停止视频流
  if (videoRef.value && videoRef.value.srcObject) {
    const stream = videoRef.value.srcObject as MediaStream
    stream.getTracks().forEach(track => track.stop())
  }
  cameraDialogVisible.value = false
}

// 拍照捕获
const handleCapture = () => {
  if (!videoRef.value) return
  
  const canvas = document.createElement('canvas')
  canvas.width = videoRef.value.videoWidth
  canvas.height = videoRef.value.videoHeight
  
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.drawImage(videoRef.value, 0, 0, canvas.width, canvas.height)
    
    // 添加水印
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
    ctx.font = '16px Arial'
    ctx.textAlign = 'right'
    ctx.fillText(new Date().toLocaleString(), canvas.width - 20, canvas.height - 20)
    
    if (currentProcess.value) {
      const petName = currentProcess.value.pet.name
      ctx.textAlign = 'left'
      ctx.fillText(`宠物: ${petName}`, 20, canvas.height - 20)
    }
    
    capturedImage.value = canvas.toDataURL('image/jpeg')
    showPreview.value = true
  }
}

// 重新拍摄
const handleRetake = () => {
  showPreview.value = false
  capturedImage.value = ''
  imageNotes.value = ''
}

// 保存图片
const handleSaveImage = () => {
  if (!currentProcess.value) return
  
  const step = currentProcess.value.steps.find(s => s.id === currentStepId.value)
  if (step) {
    step.photos.push({
      url: capturedImage.value,
      timestamp: new Date().toISOString(),
      notes: imageNotes.value
    })
    
    // 更新原数据
    const processIndex = groomingProcesses.value.findIndex(p => p.id === currentProcess.value?.id)
    if (processIndex > -1) {
      const stepIndex = groomingProcesses.value[processIndex].steps.findIndex(s => s.id === currentStepId.value)
      if (stepIndex > -1) {
        groomingProcesses.value[processIndex].steps[stepIndex] = { ...step }
      }
    }
    
    ElMessage.success('照片已保存')
    handleCloseCamera()
  }
}

// 流程完成
const handleProcessComplete = () => {
  if (!currentProcess.value) return
  
  ElMessageBox.confirm('确定要标记此流程为完成状态吗？', '确认完成', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'success'
  }).then(() => {
    currentProcess.value.status = 'completed'
    currentProcess.value.endTime = new Date().toISOString()
    
    // 更新原数据
    const index = groomingProcesses.value.findIndex(p => p.id === currentProcess.value?.id)
    if (index > -1) {
      groomingProcesses.value[index] = { ...currentProcess.value }
    }
    
    ElMessage.success('流程已完成')
  })
}

// 添加最终备注
const handleAddFinalNotes = () => {
  if (!currentProcess.value) return
  
  ElMessageBox.prompt('请输入最终备注:', '添加备注', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputType: 'textarea'
  }).then(({ value }) => {
    currentProcess.value.notes = value
    
    // 更新原数据
    const index = groomingProcesses.value.findIndex(p => p.id === currentProcess.value?.id)
    if (index > -1) {
      groomingProcesses.value[index] = { ...currentProcess.value }
    }
    
    ElMessage.success('备注已添加')
  }).catch(() => {
    // 用户取消操作
  })
}

// 客户确认
const handleCustomerConfirm = () => {
  if (!currentProcess.value) return
  
  currentProcess.value.customerConfirmed = true
  currentProcess.value.confirmationTime = new Date().toISOString()
  
  // 更新原数据
  const index = groomingProcesses.value.findIndex(p => p.id === currentProcess.value?.id)
  if (index > -1) {
    groomingProcesses.value[index] = { ...currentProcess.value }
  }
  
  ElMessage.success('客户确认成功')
}

// 取消流程
const handleCancelProcess = async (processId: number) => {
  try {
    await ElMessageBox.confirm('确定要取消此流程吗？', '取消流程', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error'
    })
    
    const index = groomingProcesses.value.findIndex(p => p.id === processId)
    if (index > -1) {
      groomingProcesses.value[index].status = 'cancelled'
      groomingProcesses.value[index].endTime = new Date().toISOString()
    }
    
    ElMessage.success('流程已取消')
  } catch (error) {
    // 用户取消操作
  }
}

// 创建流程
const handleCreateProcess = () => {
  createProcessVisible.value = true
}

// 关闭创建流程对话框
const handleCloseCreateProcess = () => {
  createProcessVisible.value = false
  if (createProcessFormRef.value) {
    createProcessFormRef.value.resetFields()
  }
}

// 提交创建流程
const handleCreateProcessSubmit = async () => {
  if (!createProcessFormRef.value) return
  
  try {
    await createProcessFormRef.value.validate()
    
    // 获取模板
    const template = processTemplates.value.find(t => t.id === createProcessForm.templateId)
    if (!template) {
      ElMessage.error('未找到流程模板')
      return
    }
    
    // 获取宠物和员工信息
    const pet = pets.value.find(p => p.id === createProcessForm.petId)
    const employee = employees.value.find(e => e.id === createProcessForm.employeeId)
    
    if (!pet || !employee) {
      ElMessage.error('宠物或员工信息错误')
      return
    }
    
    // 创建流程
    const newSteps: ProcessStep[] = template.steps.map((step, index) => ({
      id: Date.now() + index,
      name: step.name,
      status: 'pending',
      photos: []
    }))
    
    const newProcess: GroomingProcess = {
      id: Date.now(),
      pet,
      employee,
      serviceType: createProcessForm.serviceType,
      status: 'pending',
      progress: 0,
      steps: newSteps,
      notes: createProcessForm.notes,
      customerConfirmed: false,
      isLastStepCompleted: false
    }
    
    // 添加到列表
    groomingProcesses.value.unshift(newProcess)
    
    ElMessage.success('流程创建成功')
    handleCloseCreateProcess()
    
    // 自动打开详情
    setTimeout(() => {
      handleViewProcess(newProcess)
    }, 500)
  } catch (error) {
    ElMessage.error('创建流程失败')
  }
}

// 格式化日期时间
const formatDateTime = (dateTime?: string) => {
  if (!dateTime) return '-'
  
  const date = new Date(dateTime)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 计算时长
const calculateDuration = (startTime: string, endTime: string) => {
  const start = new Date(startTime).getTime()
  const end = new Date(endTime).getTime()
  const duration = Math.floor((end - start) / 1000 / 60) // 分钟
  
  if (duration < 60) {
    return `${duration}分钟`
  } else {
    const hours = Math.floor(duration / 60)
    const minutes = duration % 60
    return `${hours}小时${minutes}分钟`
  }
}

// 获取服务类型文本
const getServiceTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    bath: '洗澡',
    haircut: '剪毛',
    spa: 'SPA',
    deworm: '驱虫',
    other: '其他'
  }
  return typeMap[type] || type
}

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待开始',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || status
}

// 获取状态标签颜色
const getStatusTag = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: 'info',
    in_progress: 'primary',
    completed: 'success',
    cancelled: 'danger'
  }
  return statusMap[status] || 'info'
}

// 获取步骤状态类型
const getStepStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: 'info',
    in_progress: 'primary',
    completed: 'success'
  }
  return statusMap[status] || 'info'
}

// 获取步骤状态标签颜色
const getStepStatusTag = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: 'info',
    in_progress: 'primary',
    completed: 'success'
  }
  return statusMap[status] || 'info'
}

// 获取步骤状态文本
const getStepStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待开始',
    in_progress: '进行中',
    completed: '已完成'
  }
  return statusMap[status] || status
}

// 获取进度条颜色
const getProgressColor = (progress: number) => {
  if (progress < 50) return '#409eff'
  if (progress < 80) return '#67c23a'
  return '#e6a23c'
}
</script>

<style scoped>
.process-tracking {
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

.process-list-card {
  margin-bottom: 20px;
}

.pet-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pet-avatar {
  background-color: #f0f2f5;
}

.empty-processes {
  padding: 60px 0;
}

/* 流程详情样式 */
.process-detail {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-section {
  margin-bottom: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.basic-info {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px;
}

.info-group {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  gap: 8px;
}

.info-label {
  font-weight: 500;
  color: #606266;
  min-width: 80px;
}

.info-value {
  color: #303133;
}

.progress-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.progress-text {
  color: #303133;
  font-weight: 500;
  min-width: 40px;
}

/* 流程步骤样式 */
.process-steps {
  padding: 10px 0;
}

.step-card {
  margin-bottom: 10px;
}

.step-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.step-header h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.step-content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.step-time-info {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  font-size: 14px;
  color: #606266;
}

.time-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.step-actions {
  margin-top: 10px;
}

.step-notes {
  background-color: #f5f7fa;
  padding: 10px;
  border-radius: 4px;
  color: #606266;
}

.step-photos {
  margin-top: 15px;
}

.photos-grid {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 10px;
}

.step-photo {
  border-radius: 4px;
}

.photo-action {
  margin-top: 10px;
}

.image-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background-color: #f5f7fa;
  color: #909399;
}

/* 确认卡片样式 */
.complete-confirmation,
.customer-confirmation,
.confirmed-status {
  margin-top: 20px;
}

.confirmation-card {
  border-left: 4px solid #67c23a;
}

.confirmation-card.success {
  border-left-color: #67c23a;
}

.confirmation-card.warning {
  border-left-color: #e6a23c;
}

.confirmation-content {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 15px 0;
}

.confirmation-icon {
  font-size: 48px;
  color: #67c23a;
}

.confirmation-text h3 {
  margin: 0 0 5px 0;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.confirmation-text p {
  margin: 0;
  color: #606266;
}

.confirmation-actions {
  margin-left: auto;
  display: flex;
  gap: 10px;
}

/* 摄像头样式 */
.camera-container {
  padding: 20px 0;
}

.camera-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.preview-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.preview-image {
  max-width: 100%;
  max-height: 400px;
  border-radius: 8px;
}

.preview-actions {
  display: flex;
  gap: 15px;
}

.image-notes {
  width: 100%;
  margin-top: 10px;
}

/* 响应式设计 */
@media screen and (max-width: 768px) {
  .process-tracking {
    padding: 10px;
  }
  
  .header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .basic-info {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .step-time-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }
  
  .confirmation-content {
    flex-direction: column;
    align-items: flex-start;
    text-align: center;
  }
  
  .confirmation-actions {
    margin-left: 0;
    width: 100%;
    justify-content: center;
  }
  
  .preview-actions {
    width: 100%;
    justify-content: center;
  }
}
</style>