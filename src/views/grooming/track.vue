<template>
  <div class="grooming-track">
    <!-- 页面标题和基本信息 -->
    <div class="page-header">
      <el-row :gutter="20">
        <el-col :span="16">
          <h1>服务跟踪 - {{ serviceInfo.serviceId || '加载中...' }}</h1>
          <div class="service-status" :class="`status-${serviceInfo.status}`">
            {{ getStatusText(serviceInfo.status) }}
          </div>
        </el-col>
        <el-col :span="8" class="header-actions">
          <el-button
            v-if="!serviceInfo.isCompleted"
            type="primary"
            size="large"
            :loading="loading"
            @click="handleCompleteService"
          >
            完成服务
          </el-button>
          <el-button
            v-if="serviceInfo.isCompleted"
            type="success"
            size="large"
            @click="handleGenerateReport"
          >
            生成服务报告
          </el-button>
          <el-button
            v-if="!serviceInfo.isCompleted"
            type="warning"
            size="large"
            style="margin-left: 12px"
            @click="handlePauseService"
          >
            {{ serviceInfo.isPaused ? '继续服务' : '暂停服务' }}
          </el-button>
        </el-col>
      </el-row>
    </div>

    <!-- 服务信息卡片 -->
    <el-row :gutter="20">
      <el-col :span="8">
        <el-card class="info-card">
          <template #header>
            <div class="card-header">
              <span>服务信息</span>
            </div>
          </template>
          <el-descriptions border :column="1">
            <el-descriptions-item label="服务编号">{{ serviceInfo.serviceId }}</el-descriptions-item>
            <el-descriptions-item label="预约ID">{{ serviceInfo.appointmentId }}</el-descriptions-item>
            <el-descriptions-item label="开始时间">{{ formatDateTime(serviceInfo.startTime) }}</el-descriptions-item>
            <el-descriptions-item label="预计结束">{{ formatDateTime(serviceInfo.estimatedEndTime) }}</el-descriptions-item>
            <el-descriptions-item label="实际结束" v-if="serviceInfo.endTime">{{ formatDateTime(serviceInfo.endTime) }}</el-descriptions-item>
            <el-descriptions-item label="总耗时" v-if="serviceInfo.duration">{{ serviceInfo.duration }}分钟</el-descriptions-item>
            <el-descriptions-item label="美容师">{{ serviceInfo.staffName }}</el-descriptions-item>
            <el-descriptions-item label="服务备注" v-if="serviceInfo.notes">{{ serviceInfo.notes }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="info-card">
          <template #header>
            <div class="card-header">
              <span>宠物信息</span>
            </div>
          </template>
          <div class="pet-profile">
            <el-avatar :size="80" :src="serviceInfo.petAvatar || ''" class="pet-avatar-large">
              {{ serviceInfo.petInfo?.name.charAt(0) || '?' }}
            </el-avatar>
            <div class="pet-info">
              <h3 class="pet-name">{{ serviceInfo.petInfo?.name || '未知' }}</h3>
              <div class="pet-details">
                <div class="detail-item">
                  <span class="detail-label">品种：</span>
                  <span class="detail-value">{{ serviceInfo.petInfo?.breed || '未知' }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">类型：</span>
                  <span class="detail-value">{{ getPetTypeText(serviceInfo.petInfo?.type) }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">年龄：</span>
                  <span class="detail-value">{{ serviceInfo.petInfo?.age || '未知' }}岁</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">体重：</span>
                  <span class="detail-value">{{ serviceInfo.petInfo?.weight || '未知' }}kg</span>
                </div>
              </div>
            </div>
          </div>
          <div class="pet-notes" v-if="serviceInfo.petNotes">
            <h4>特殊注意事项</h4>
            <p>{{ serviceInfo.petNotes }}</p>
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="info-card">
          <template #header>
            <div class="card-header">
              <span>客户信息</span>
            </div>
          </template>
          <el-descriptions border :column="1">
            <el-descriptions-item label="客户姓名">{{ serviceInfo.customerInfo?.name || '未知' }}</el-descriptions-item>
            <el-descriptions-item label="联系电话" v-if="serviceInfo.customerInfo?.phone">
              <a :href="`tel:${serviceInfo.customerInfo.phone}`" class="phone-link">{{ serviceInfo.customerInfo.phone }}</a>
            </el-descriptions-item>
            <el-descriptions-item label="客户备注" v-if="serviceInfo.customerNotes">{{ serviceInfo.customerNotes }}</el-descriptions-item>
          </el-descriptions>
          <div class="customer-actions" v-if="!serviceInfo.isCompleted">
            <el-button type="primary" :icon="Phone" @click="handleContactCustomer">
              联系客户
            </el-button>
            <el-button type="warning" :icon="Warning" @click="handleNotifyCustomer">
              发送通知
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 进度跟踪区域 -->
    <el-card class="progress-card">
      <template #header>
        <div class="card-header">
          <span>进度跟踪</span>
          <div class="progress-info">
            <span class="progress-text">当前进度：</span>
            <el-progress
              :percentage="serviceInfo.progress"
              :color="getProgressColor(serviceInfo.progress)"
              :status="serviceInfo.progress === 100 ? 'success' : 'processing'"
              type="line"
              style="width: 200px; margin: 0 12px"
            />
            <span class="progress-percentage">{{ serviceInfo.progress }}%</span>
          </div>
        </div>
      </template>

      <!-- 流程步骤时间轴 -->
      <div class="process-timeline">
        <el-timeline>
          <el-timeline-item
            v-for="(step, index) in serviceInfo.steps"
            :key="step.id"
            :timestamp="step.timestamp"
            :type="getStepType(step.status)"
            :icon="getStepIcon(step.status)"
          >
            <div class="step-content">
              <div class="step-header-info">
                <h4 class="step-title">{{ step.name }}</h4>
                <el-tag :type="getStepType(step.status)">
                  {{ getStepStatusText(step.status) }}
                </el-tag>
              </div>
              
              <div class="step-description" v-if="step.description">
                {{ step.description }}
              </div>
              
              <div class="step-time-info">
                <div class="time-item" v-if="step.startTime">
                  <span class="time-label">开始：</span>
                  <span class="time-value">{{ step.startTime }}</span>
                </div>
                <div class="time-item" v-if="step.endTime">
                  <span class="time-label">结束：</span>
                  <span class="time-value">{{ step.endTime }}</span>
                </div>
                <div class="time-item" v-if="step.startTime && step.endTime">
                  <span class="time-label">耗时：</span>
                  <span class="time-value">{{ calculateStepDuration(step.startTime, step.endTime) }}分钟</span>
                </div>
              </div>

              <!-- 步骤操作按钮 -->
              <div class="step-actions" v-if="!serviceInfo.isCompleted && !serviceInfo.isPaused">
                <el-button
                  v-if="step.status === 'pending' && isPreviousStepCompleted(index)"
                  type="primary"
                  size="small"
                  :loading="loading"
                  @click="handleStartStep(step.id)"
                >
                  开始此步骤
                </el-button>
                <el-button
                  v-else-if="step.status === 'in_progress'"
                  type="success"
                  size="small"
                  :loading="loading"
                  @click="handleCompleteStep(step.id)"
                >
                  完成此步骤
                </el-button>
              </div>

              <!-- 步骤照片 -->
              <div class="step-photos" v-if="step.photos && step.photos.length > 0">
                <h5>步骤照片</h5>
                <div class="photo-grid">
                  <el-image
                    v-for="(photo, photoIndex) in step.photos"
                    :key="photoIndex"
                    :src="photo.url"
                    :preview-src-list="getStepPhotoUrls(step)"
                    style="width: 100px; height: 100px; margin-right: 10px; margin-bottom: 10px"
                    fit="cover"
                  >
                    <template #error>
                      <div class="image-slot">
                        <el-icon><PictureFilled /></el-icon>
                      </div>
                    </template>
                  </el-image>
                </div>
              </div>

              <!-- 添加照片按钮 -->
              <div class="photo-actions" v-if="!serviceInfo.isCompleted && (step.status === 'in_progress' || step.status === 'completed')">
                <el-upload
                  class="avatar-uploader"
                  :action="uploadUrl"
                  :headers="{ Authorization: getToken() }"
                  :on-success="(response) => handlePhotoUploadSuccess(response, step.id)"
                  :on-error="handlePhotoUploadError"
                  :before-upload="handleBeforeUpload"
                  :show-file-list="false"
                  accept="image/*"
                >
                  <el-button type="primary" size="small" :icon="Plus">
                    添加照片
                  </el-button>
                </el-upload>
              </div>

              <!-- 步骤备注 -->
              <div class="step-notes" v-if="step.notes">
                <h5>备注</h5>
                <p>{{ step.notes }}</p>
              </div>

              <!-- 添加备注按钮 -->
              <div class="note-actions" v-if="!serviceInfo.isCompleted && (step.status === 'in_progress' || step.status === 'completed')">
                <el-button type="default" size="small" :icon="Edit" @click="handleAddStepNote(step)">
                  添加备注
                </el-button>
              </div>
            </div>
          </el-timeline-item>
        </el-timeline>
      </div>
    </el-card>

    <!-- 服务记录和评论 -->
    <el-row :gutter="20">
      <el-col :span="16">
        <el-card class="service-log-card">
          <template #header>
            <div class="card-header">
              <span>服务记录</span>
              <el-button type="primary" size="small" :icon="Plus" @click="handleAddLog">
                添加记录
              </el-button>
            </div>
          </template>
          <div class="service-logs">
            <div
              v-for="(log, index) in serviceInfo.serviceLogs"
              :key="index"
              class="log-item"
            >
              <div class="log-header">
                <span class="log-time">{{ formatDateTime(log.timestamp) }}</span>
                <span class="log-operator">{{ log.operator || '系统' }}</span>
              </div>
              <div class="log-content">{{ log.content }}</div>
            </div>
            <div v-if="serviceInfo.serviceLogs.length === 0" class="no-logs">
              暂无服务记录
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="equipment-card">
          <template #header>
            <div class="card-header">
              <span>使用设备和用品</span>
              <el-button type="primary" size="small" :icon="Plus" @click="handleAddEquipment">
                添加用品
              </el-button>
            </div>
          </template>
          <div class="equipment-list">
            <div
              v-for="(item, index) in serviceInfo.equipmentUsed"
              :key="index"
              class="equipment-item"
            >
              <div class="equipment-name">{{ item.name }}</div>
              <div class="equipment-info">
                <span class="equipment-quantity">数量：{{ item.quantity }}</span>
                <span class="equipment-unit">{{ item.unit }}</span>
              </div>
              <el-button type="danger" size="small" icon="Delete" @click="handleRemoveEquipment(index)">
                删除
              </el-button>
            </div>
            <div v-if="serviceInfo.equipmentUsed.length === 0" class="no-equipment">
              暂无使用记录
            </div>
          </div>
        </el-card>

        <!-- 服务满意度 -->
        <el-card v-if="serviceInfo.isCompleted" class="satisfaction-card">
          <template #header>
            <div class="card-header">
              <span>服务满意度</span>
            </div>
          </template>
          <div class="satisfaction-info" v-if="serviceInfo.satisfaction">
            <div class="rating-score">
              <el-rate
                v-model="serviceInfo.satisfaction.score"
                disabled
                show-score
                text-color="#ff9900"
              />
            </div>
            <div class="rating-comment" v-if="serviceInfo.satisfaction.comment">
              {{ serviceInfo.satisfaction.comment }}
            </div>
          </div>
          <div v-else class="no-satisfaction">
            客户尚未评价
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 添加备注对话框 -->
    <el-dialog
      v-model="noteDialogVisible"
      title="添加步骤备注"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="noteFormRef"
        :model="noteForm"
        :rules="noteFormRules"
        label-width="80px"
      >
        <el-form-item label="备注内容" prop="content">
          <el-input
            v-model="noteForm.content"
            placeholder="请输入备注内容"
            type="textarea"
            :rows="4"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="noteDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleNoteSubmit">确认</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 添加服务记录对话框 -->
    <el-dialog
      v-model="logDialogVisible"
      title="添加服务记录"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="logFormRef"
        :model="logForm"
        :rules="logFormRules"
        label-width="80px"
      >
        <el-form-item label="记录内容" prop="content">
          <el-input
            v-model="logForm.content"
            placeholder="请输入记录内容"
            type="textarea"
            :rows="4"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="logDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleLogSubmit">确认</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 添加设备用品对话框 -->
    <el-dialog
      v-model="equipmentDialogVisible"
      title="添加设备用品"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="equipmentFormRef"
        :model="equipmentForm"
        :rules="equipmentFormRules"
        label-width="80px"
      >
        <el-form-item label="用品名称" prop="name">
          <el-input v-model="equipmentForm.name" placeholder="请输入用品名称" />
        </el-form-item>
        <el-form-item label="数量" prop="quantity">
          <el-input-number
            v-model="equipmentForm.quantity"
            :min="0.1"
            :step="0.1"
            placeholder="请输入数量"
          />
        </el-form-item>
        <el-form-item label="单位" prop="unit">
          <el-input v-model="equipmentForm.unit" placeholder="请输入单位" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="equipmentDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleEquipmentSubmit">确认</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 联系客户对话框 -->
    <el-dialog
      v-model="contactDialogVisible"
      title="联系客户"
      width="500px"
      :close-on-click-modal="false"
    >
      <div class="contact-info">
        <p><strong>客户姓名：</strong>{{ serviceInfo.customerInfo?.name || '未知' }}</p>
        <p><strong>联系电话：</strong>{{ serviceInfo.customerInfo?.phone || '未知' }}</p>
      </div>
      <div class="contact-options">
        <el-button type="primary" :icon="Phone" @click="handleMakePhoneCall">
          拨打电话
        </el-button>
        <el-button type="success" :icon="ChatLineRound" @click="handleSendMessage">
          发送消息
        </el-button>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="contactDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox, ElForm } from 'element-plus'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

// 引入Element Plus图标
const Phone = ElementPlusIconsVue.Phone
const Warning = ElementPlusIconsVue.Warning
const Plus = ElementPlusIconsVue.Plus
const Edit = ElementPlusIconsVue.Edit
const PictureFilled = ElementPlusIconsVue.PictureFilled
const Delete = ElementPlusIconsVue.Delete
const ChatLineRound = ElementPlusIconsVue.ChatLineRound

const route = useRoute()
const loading = ref(false)
const serviceId = ref(route.params.id as string)

// 服务信息（模拟数据，实际项目中应该从API获取）
const serviceInfo = ref({
  serviceId: '',
  appointmentId: 0,
  petInfo: {
    name: '',
    breed: '',
    type: '',
    age: 0,
    weight: 0
  },
  customerInfo: {
    name: '',
    phone: ''
  },
  services: '',
  staffName: '',
  startTime: '',
  estimatedEndTime: '',
  endTime: '',
  duration: 0,
  status: 'in_progress', // pending, in_progress, paused, completed
  progress: 0,
  isCompleted: false,
  isPaused: false,
  notes: '',
  petNotes: '',
  customerNotes: '',
  steps: [] as any[],
  serviceLogs: [] as any[],
  equipmentUsed: [] as any[],
  satisfaction: null as any
})

// 对话框状态
const noteDialogVisible = ref(false)
const logDialogVisible = ref(false)
const equipmentDialogVisible = ref(false)
const contactDialogVisible = ref(false)

// 表单引用
const noteFormRef = ref<InstanceType<typeof ElForm>>()
const logFormRef = ref<InstanceType<typeof ElForm>>()
const equipmentFormRef = ref<InstanceType<typeof ElForm>>()

// 表单数据
const noteForm = reactive({
  content: '',
  stepId: 0
})

const logForm = reactive({
  content: ''
})

const equipmentForm = reactive({
  name: '',
  quantity: 1,
  unit: '个'
})

// 表单验证规则
const noteFormRules = reactive({
  content: [
    { required: true, message: '请输入备注内容', trigger: 'blur' }
  ]
})

const logFormRules = reactive({
  content: [
    { required: true, message: '请输入记录内容', trigger: 'blur' }
  ]
})

const equipmentFormRules = reactive({
  name: [
    { required: true, message: '请输入用品名称', trigger: 'blur' }
  ],
  quantity: [
    { required: true, message: '请输入数量', trigger: 'blur' }
  ],
  unit: [
    { required: true, message: '请输入单位', trigger: 'blur' }
  ]
})

// 模拟数据
const mockServiceData = {
  serviceId: 'SG20240120001',
  appointmentId: 1,
  petInfo: {
    name: '小白',
    breed: '拉布拉多',
    type: 'dog',
    age: 2,
    weight: 25
  },
  customerInfo: {
    name: '张三',
    phone: '13800138001'
  },
  services: '精修剪毛+指甲修剪',
  staffName: '王美容师',
  startTime: '2024-01-20 10:05:00',
  estimatedEndTime: '2024-01-20 12:05:00',
  endTime: '',
  duration: 0,
  status: 'in_progress',
  progress: 50,
  isCompleted: false,
  isPaused: false,
  notes: '客户要求修剪得稍微短一些',
  petNotes: '宠物比较活泼，建议两人协作',
  customerNotes: '',
  steps: [
    {
      id: 1,
      name: '接待',
      description: '迎接客户和宠物，确认需求',
      status: 'completed',
      startTime: '10:05',
      endTime: '10:15',
      timestamp: '10:15',
      photos: [],
      notes: '客户确认了修剪要求'
    },
    {
      id: 2,
      name: '梳毛',
      description: '彻底梳理宠物毛发，去除打结',
      status: 'completed',
      startTime: '10:15',
      endTime: '10:35',
      timestamp: '10:35',
      photos: [
        { url: 'https://picsum.photos/200/200?random=1', filename: '梳毛前.jpg' },
        { url: 'https://picsum.photos/200/200?random=2', filename: '梳毛后.jpg' }
      ],
      notes: '毛发有些打结，已处理'
    },
    {
      id: 3,
      name: '修剪',
      description: '根据需求修剪毛发',
      status: 'in_progress',
      startTime: '10:35',
      endTime: null,
      timestamp: '10:35',
      photos: [
        { url: 'https://picsum.photos/200/200?random=3', filename: '修剪中.jpg' }
      ],
      notes: ''
    },
    {
      id: 4,
      name: '洗澡',
      description: '使用专业洗护产品清洗',
      status: 'pending',
      startTime: null,
      endTime: null,
      timestamp: '',
      photos: [],
      notes: ''
    },
    {
      id: 5,
      name: '吹干',
      description: '彻底吹干毛发',
      status: 'pending',
      startTime: null,
      endTime: null,
      timestamp: '',
      photos: [],
      notes: ''
    },
    {
      id: 6,
      name: '质检',
      description: '检查服务质量，确认无误',
      status: 'pending',
      startTime: null,
      endTime: null,
      timestamp: '',
      photos: [],
      notes: ''
    }
  ],
  serviceLogs: [
    {
      timestamp: '2024-01-20 10:05:00',
      operator: '王美容师',
      content: '开始服务'
    },
    {
      timestamp: '2024-01-20 10:15:00',
      operator: '王美容师',
      content: '完成接待步骤'
    },
    {
      timestamp: '2024-01-20 10:35:00',
      operator: '王美容师',
      content: '完成梳毛步骤，发现少量打结已处理'
    },
    {
      timestamp: '2024-01-20 10:35:00',
      operator: '王美容师',
      content: '开始修剪步骤'
    }
  ],
  equipmentUsed: [
    { name: '宠物梳子', quantity: 1, unit: '把' },
    { name: '剪刀套装', quantity: 1, unit: '套' },
    { name: '宠物香波', quantity: 0.2, unit: '瓶' }
  ],
  satisfaction: null
}

// 上传相关配置
const uploadUrl = '/api/upload/photo' // 实际项目中应该配置真实的上传接口

// 方法
// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待开始',
    in_progress: '进行中',
    paused: '已暂停',
    completed: '已完成'
  }
  return statusMap[status] || status
}

// 获取宠物类型文本
const getPetTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    dog: '犬类',
    cat: '猫类',
    other: '其他'
  }
  return typeMap[type] || '未知'
}

// 获取步骤类型
const getStepType = (status: string) => {
  const typeMap: Record<string, string> = {
    pending: 'info',
    in_progress: 'primary',
    completed: 'success'
  }
  return typeMap[status] || 'info'
}

// 获取步骤图标
const getStepIcon = (status: string) => {
  if (status === 'completed') return 'Check'
  if (status === 'in_progress') return 'Loading'
  return 'Document'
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

// 获取进度颜色
const getProgressColor = (progress: number) => {
  if (progress < 30) return '#e74c3c'
  if (progress < 70) return '#f39c12'
  return '#27ae60'
}

// 格式化日期时间
const formatDateTime = (dateTime: string) => {
  if (!dateTime) return ''
  const date = new Date(dateTime)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// 计算步骤耗时
const calculateStepDuration = (startTime: string, endTime: string) => {
  if (!startTime || !endTime) return 0
  
  const start = new Date(`2000-01-01 ${startTime}`)
  const end = new Date(`2000-01-01 ${endTime}`)
  
  // 处理跨天情况
  if (end < start) {
    end.setDate(end.getDate() + 1)
  }
  
  const durationMinutes = Math.round((end.getTime() - start.getTime()) / 60000)
  return durationMinutes
}

// 检查前一步骤是否已完成
const isPreviousStepCompleted = (index: number) => {
  if (index === 0) return true
  return serviceInfo.value.steps[index - 1].status === 'completed'
}

// 获取步骤的所有照片URL
const getStepPhotoUrls = (step: any) => {
  if (!step.photos || step.photos.length === 0) return []
  return step.photos.map((photo: any) => photo.url)
}

// 获取Token（实际项目中应该从store或localStorage获取）
const getToken = () => {
  return localStorage.getItem('token') || ''
}

// 开始步骤
const handleStartStep = async (stepId: number) => {
  loading.value = true
  try {
    // 实际项目中应该调用API开始步骤
    const stepIndex = serviceInfo.value.steps.findIndex(step => step.id === stepId)
    if (stepIndex === -1) {
      throw new Error('步骤不存在')
    }
    
    const now = new Date()
    const currentTime = now.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    })
    
    serviceInfo.value.steps[stepIndex].status = 'in_progress'
    serviceInfo.value.steps[stepIndex].startTime = currentTime
    serviceInfo.value.steps[stepIndex].timestamp = currentTime
    
    // 更新当前步骤
    serviceInfo.value.currentStep = serviceInfo.value.steps[stepIndex]
    
    // 添加服务记录
    serviceInfo.value.serviceLogs.push({
      timestamp: now.toISOString(),
      operator: '当前用户',
      content: `开始「${serviceInfo.value.steps[stepIndex].name}」步骤`
    })
    
    ElMessage.success('步骤已开始')
  } catch (error) {
    console.error('开始步骤失败:', error)
    ElMessage.error('操作失败，请重试')
  } finally {
    loading.value = false
  }
}

// 完成步骤
const handleCompleteStep = async (stepId: number) => {
  loading.value = true
  try {
    // 实际项目中应该调用API完成步骤
    const stepIndex = serviceInfo.value.steps.findIndex(step => step.id === stepId)
    if (stepIndex === -1) {
      throw new Error('步骤不存在')
    }
    
    const now = new Date()
    const currentTime = now.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    })
    
    serviceInfo.value.steps[stepIndex].status = 'completed'
    serviceInfo.value.steps[stepIndex].endTime = currentTime
    serviceInfo.value.steps[stepIndex].timestamp = currentTime
    
    // 更新进度
    const completedSteps = serviceInfo.value.steps.filter(step => step.status === 'completed').length
    serviceInfo.value.progress = Math.round((completedSteps / serviceInfo.value.steps.length) * 100)
    
    // 更新当前步骤（如果有下一步）
    if (stepIndex < serviceInfo.value.steps.length - 1) {
      serviceInfo.value.currentStep = serviceInfo.value.steps[stepIndex + 1]
    }
    
    // 添加服务记录
    serviceInfo.value.serviceLogs.push({
      timestamp: now.toISOString(),
      operator: '当前用户',
      content: `完成「${serviceInfo.value.steps[stepIndex].name}」步骤`
    })
    
    ElMessage.success('步骤已完成')
  } catch (error) {
    console.error('完成步骤失败:', error)
    ElMessage.error('操作失败，请重试')
  } finally {
    loading.value = false
  }
}

// 完成服务
const handleCompleteService = async () => {
  try {
    await ElMessageBox.confirm('确定要完成此服务吗？', '完成服务确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    loading.value = true
    
    // 实际项目中应该调用API完成服务
    const now = new Date()
    
    // 标记所有未完成的步骤为已完成
    serviceInfo.value.steps.forEach(step => {
      if (step.status !== 'completed') {
        const currentTime = now.toLocaleTimeString('zh-CN', {
          hour: '2-digit',
          minute: '2-digit'
        })
        step.status = 'completed'
        if (!step.startTime) step.startTime = currentTime
        if (!step.endTime) step.endTime = currentTime
        step.timestamp = currentTime
      }
    })
    
    // 更新服务状态
    serviceInfo.value.status = 'completed'
    serviceInfo.value.isCompleted = true
    serviceInfo.value.progress = 100
    serviceInfo.value.endTime = now.toISOString()
    
    // 计算总耗时
    const start = new Date(serviceInfo.value.startTime)
    const end = now
    serviceInfo.value.duration = Math.round((end.getTime() - start.getTime()) / 60000)
    
    // 添加服务记录
    serviceInfo.value.serviceLogs.push({
      timestamp: now.toISOString(),
      operator: '当前用户',
      content: '服务已完成'
    })
    
    ElMessage.success('服务已完成')
  } catch (error) {
    // 用户取消操作或发生错误
    if (error !== 'cancel') {
      console.error('完成服务失败:', error)
      ElMessage.error('操作失败，请重试')
    }
  } finally {
    loading.value = false
  }
}

// 暂停/继续服务
const handlePauseService = async () => {
  try {
    const action = serviceInfo.value.isPaused ? '继续' : '暂停'
    await ElMessageBox.confirm(`确定要${action}此服务吗？`, `${action}服务确认`, {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    loading.value = true
    
    // 实际项目中应该调用API暂停/继续服务
    const now = new Date()
    serviceInfo.value.isPaused = !serviceInfo.value.isPaused
    serviceInfo.value.status = serviceInfo.value.isPaused ? 'paused' : 'in_progress'
    
    // 添加服务记录
    serviceInfo.value.serviceLogs.push({
      timestamp: now.toISOString(),
      operator: '当前用户',
      content: `服务已${action}`
    })
    
    ElMessage.success(`服务已${action}`)
  } catch (error) {
    // 用户取消操作或发生错误
    if (error !== 'cancel') {
      console.error(`${serviceInfo.value.isPaused ? '继续' : '暂停'}服务失败:`, error)
      ElMessage.error('操作失败，请重试')
    }
  } finally {
    loading.value = false
  }
}

// 生成服务报告
const handleGenerateReport = () => {
  // 实际项目中应该调用API生成报告
  ElMessage.success('服务报告生成中，请稍候...')
}

// 联系客户
const handleContactCustomer = () => {
  contactDialogVisible.value = true
}

// 拨打电话
const handleMakePhoneCall = () => {
  if (serviceInfo.value.customerInfo?.phone) {
    window.location.href = `tel:${serviceInfo.value.customerInfo.phone}`
  } else {
    ElMessage.warning('客户电话号码不可用')
  }
}

// 发送消息
const handleSendMessage = () => {
  // 实际项目中应该调用API发送消息
  ElMessage.success('消息发送中，请稍候...')
}

// 通知客户
const handleNotifyCustomer = async () => {
  try {
    await ElMessageBox.confirm('确定要发送通知给客户吗？', '发送通知确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    // 实际项目中应该调用API发送通知
    const now = new Date()
    serviceInfo.value.serviceLogs.push({
      timestamp: now.toISOString(),
      operator: '当前用户',
      content: '已通知客户服务进度'
    })
    
    ElMessage.success('通知已发送')
  } catch (error) {
    // 用户取消操作或发生错误
    if (error !== 'cancel') {
      console.error('发送通知失败:', error)
      ElMessage.error('操作失败，请重试')
    }
  }
}

// 添加步骤备注
const handleAddStepNote = (step: any) => {
  noteForm.content = step.notes || ''
  noteForm.stepId = step.id
  noteDialogVisible.value = true
}

// 提交步骤备注
const handleNoteSubmit = async () => {
  if (!noteFormRef.value) return
  
  try {
    await noteFormRef.value.validate()
    
    // 实际项目中应该调用API保存备注
    const stepIndex = serviceInfo.value.steps.findIndex(step => step.id === noteForm.stepId)
    if (stepIndex !== -1) {
      serviceInfo.value.steps[stepIndex].notes = noteForm.content
    }
    
    ElMessage.success('备注已保存')
    noteDialogVisible.value = false
  } catch (error) {
    console.error('保存备注失败:', error)
    ElMessage.error('操作失败，请重试')
  }
}

// 添加服务记录
const handleAddLog = () => {
  logForm.content = ''
  logDialogVisible.value = true
}

// 提交服务记录
const handleLogSubmit = async () => {
  if (!logFormRef.value) return
  
  try {
    await logFormRef.value.validate()
    
    // 实际项目中应该调用API保存服务记录
    const now = new Date()
    serviceInfo.value.serviceLogs.push({
      timestamp: now.toISOString(),
      operator: '当前用户',
      content: logForm.content
    })
    
    ElMessage.success('记录已保存')
    logDialogVisible.value = false
  } catch (error) {
    console.error('保存记录失败:', error)
    ElMessage.error('操作失败，请重试')
  }
}

// 添加设备用品
const handleAddEquipment = () => {
  Object.assign(equipmentForm, {
    name: '',
    quantity: 1,
    unit: '个'
  })
  equipmentDialogVisible.value = true
}

// 提交设备用品
const handleEquipmentSubmit = async () => {
  if (!equipmentFormRef.value) return
  
  try {
    await equipmentFormRef.value.validate()
    
    // 实际项目中应该调用API保存设备用品
    serviceInfo.value.equipmentUsed.push({
      ...equipmentForm
    })
    
    ElMessage.success('用品已添加')
    equipmentDialogVisible.value = false
  } catch (error) {
    console.error('添加用品失败:', error)
    ElMessage.error('操作失败，请重试')
  }
}

// 移除设备用品
const handleRemoveEquipment = async (index: number) => {
  try {
    await ElMessageBox.confirm('确定要移除此项吗？', '移除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    // 实际项目中应该调用API移除设备用品
    serviceInfo.value.equipmentUsed.splice(index, 1)
    ElMessage.success('用品已移除')
  } catch (error) {
    // 用户取消操作或发生错误
    if (error !== 'cancel') {
      console.error('移除用品失败:', error)
      ElMessage.error('操作失败，请重试')
    }
  }
}

// 照片上传前处理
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

// 照片上传成功处理
const handlePhotoUploadSuccess = (response: any, stepId: number) => {
  // 实际项目中应该根据API返回的数据处理
  // 这里简单模拟
  const photoUrl = URL.createObjectURL(new Blob(['dummy content'])); // 模拟URL
  const stepIndex = serviceInfo.value.steps.findIndex(step => step.id === stepId)
  
  if (stepIndex !== -1) {
    if (!serviceInfo.value.steps[stepIndex].photos) {
      serviceInfo.value.steps[stepIndex].photos = []
    }
    serviceInfo.value.steps[stepIndex].photos.push({
      url: photoUrl,
      filename: `照片_${Date.now()}.jpg`
    })
  }
  
  ElMessage.success('照片上传成功')
}

// 照片上传失败处理
const handlePhotoUploadError = (error: any) => {
  console.error('照片上传失败:', error)
  ElMessage.error('照片上传失败，请重试')
}

// 加载服务数据
const loadServiceData = async () => {
  loading.value = true
  try {
    // 实际项目中应该调用API获取服务数据
    // 这里使用模拟数据
    setTimeout(() => {
      serviceInfo.value = { ...mockServiceData }
      // 如果URL中有特定的serviceId，则使用它
      if (serviceId.value) {
        serviceInfo.value.serviceId = serviceId.value
      }
      loading.value = false
    }, 500)
  } catch (error) {
    console.error('加载服务数据失败:', error)
    ElMessage.error('加载数据失败，请刷新页面重试')
    loading.value = false
  }
}

// 生命周期
onMounted(() => {
  loadServiceData()
})
</script>

<style scoped>
.grooming-track {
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

.service-status {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
}

.status-pending {
  background-color: #f0f9ff;
  color: #1890ff;
}

.status-in_progress {
  background-color: #e6f7ff;
  color: #0050b3;
}

.status-paused {
  background-color: #fff7e6;
  color: #fa8c16;
}

.status-completed {
  background-color: #f6ffed;
  color: #52c41a;
}

.header-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.info-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
}

/* 宠物资料样式 */
.pet-profile {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
}

.pet-avatar-large {
  background-color: #f0f2f5;
  font-size: 32px;
}

.pet-name {
  margin: 0 0 8px 0;
  font-size: 20px;
  font-weight: 600;
  color: #333;
}

.pet-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.detail-label {
  font-size: 14px;
  color: #606266;
}

.detail-value {
  font-size: 14px;
  color: #303133;
}

.pet-notes {
  margin-top: 16px;
  padding: 12px;
  background-color: #f8f8f8;
  border-radius: 4px;
}

.pet-notes h4 {
  margin: 0 0 8px 0;
  font-size: 14px;
  font-weight: 600;
  color: #fa8c16;
}

.pet-notes p {
  margin: 0;
  font-size: 14px;
  color: #606266;
}

/* 客户操作按钮 */
.customer-actions {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}

.phone-link {
  color: #1890ff;
  text-decoration: none;
}

.phone-link:hover {
  text-decoration: underline;
}

/* 进度卡片样式 */
.progress-card {
  margin-bottom: 20px;
}

.progress-info {
  display: flex;
  align-items: center;
}

.progress-text {
  font-size: 14px;
  color: #606266;
}

.progress-percentage {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  min-width: 30px;
}

/* 流程时间轴样式 */
.process-timeline {
  margin-top: 20px;
}

.step-content {
  background-color: #fafafa;
  padding: 16px;
  border-radius: 4px;
  border: 1px solid #ebeef5;
}

.step-header-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.step-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.step-description {
  margin-bottom: 8px;
  font-size: 14px;
  color: #606266;
  line-height: 1.5;
}

.step-time-info {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 12px;
  font-size: 12px;
  color: #909399;
}

.time-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.time-label {
  color: #909399;
}

.time-value {
  color: #606266;
}

/* 步骤操作按钮 */
.step-actions {
  margin-top: 12px;
}

/* 照片样式 */
.step-photos {
  margin-top: 16px;
}

.step-photos h5 {
  margin: 0 0 8px 0;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.photo-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.image-slot {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background-color: #f5f7fa;
  color: #c0c4cc;
}

/* 照片操作 */
.photo-actions {
  margin-top: 12px;
}

/* 备注样式 */
.step-notes {
  margin-top: 16px;
  padding: 12px;
  background-color: #f0f9ff;
  border-radius: 4px;
  border-left: 4px solid #1890ff;
}

.step-notes h5 {
  margin: 0 0 8px 0;
  font-size: 14px;
  font-weight: 600;
  color: #1890ff;
}

.step-notes p {
  margin: 0;
  font-size: 14px;
  color: #606266;
  line-height: 1.5;
}

/* 备注操作 */
.note-actions {
  margin-top: 12px;
}

/* 服务记录样式 */
.service-log-card,
.equipment-card,
.satisfaction-card {
  margin-bottom: 20px;
}

.service-logs {
  max-height: 400px;
  overflow-y: auto;
}

.log-item {
  padding: 12px;
  border-bottom: 1px solid #ebeef5;
}

.log-item:last-child {
  border-bottom: none;
}

.log-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.log-time {
  font-size: 12px;
  color: #909399;
}

.log-operator {
  font-size: 12px;
  color: #1890ff;
  font-weight: 500;
}

.log-content {
  font-size: 14px;
  color: #606266;
  line-height: 1.5;
}

.no-logs {
  padding: 40px;
  text-align: center;
  color: #909399;
}

/* 设备用品样式 */
.equipment-list {
  max-height: 400px;
  overflow-y: auto;
}

.equipment-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border-bottom: 1px solid #ebeef5;
}

.equipment-item:last-child {
  border-bottom: none;
}

.equipment-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  flex: 1;
}

.equipment-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #606266;
}

.equipment-quantity {
  font-weight: 500;
}

.no-equipment {
  padding: 40px;
  text-align: center;
  color: #909399;
}

/* 满意度样式 */
.satisfaction-info {
  padding: 20px;
  text-align: center;
}

.rating-score {
  margin-bottom: 16px;
}

.rating-comment {
  font-size: 14px;
  color: #606266;
  line-height: 1.5;
  text-align: left;
  padding: 12px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.no-satisfaction {
  padding: 40px;
  text-align: center;
  color: #909399;
}

/* 联系客户对话框 */
.contact-info {
  margin-bottom: 20px;
}

.contact-info p {
  margin: 8px 0;
  font-size: 14px;
}

.contact-options {
  display: flex;
  justify-content: center;
  gap: 16px;
}

/* 响应式设计 */
@media screen and (max-width: 768px) {
  .grooming-track {
    padding: 10px;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-start;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 12px;
  }
  
  .pet-profile {
    flex-direction: column;
    align-items: flex-start;
    text-align: center;
  }
  
  .progress-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .progress-text {
    width: 100%;
  }
  
  .step-header-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .step-time-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
  
  .contact-options {
    flex-direction: column;
  }
}
</style>