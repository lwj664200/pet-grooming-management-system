<template>
  <div class="grooming-management">
    <!-- 页面标题和操作栏 -->
    <div class="page-header">
      <h1>美容流程跟踪</h1>
      <div class="header-actions">
        <el-button type="primary" :icon="Plus" @click="handleCreateProcess">
          创建流程模板
        </el-button>
        <el-button type="success" :icon="Flag" @click="handleStartTracking">
          开始服务跟踪
        </el-button>
      </div>
    </div>

    <!-- 标签页切换 -->
    <el-tabs v-model="activeTab" type="card" class="process-tabs">
      <!-- 流程模板管理 -->
      <el-tab-pane label="流程模板管理" name="templates">
        <el-card class="template-card">
          <div class="template-actions">
            <el-input
              v-model="templateSearchQuery"
              placeholder="搜索流程模板名称"
              prefix-icon="Search"
              style="width: 300px"
            />
            <el-button type="primary" @click="handleCreateTemplate">
              新建模板
            </el-button>
          </div>
          
          <el-table
            :data="filteredTemplates"
            style="width: 100%"
            stripe
            @row-dblclick="handleEditTemplate"
          >
            <el-table-column prop="id" label="模板ID" width="80" />
            <el-table-column prop="name" label="流程名称" min-width="180">
              <template #default="scope">
                <div class="template-name">{{ scope.row.name }}</div>
                <div class="template-desc">{{ scope.row.description }}</div>
              </template>
            </el-table-column>
            <el-table-column prop="duration" label="预计耗时(分钟)" width="120" />
            <el-table-column prop="stepCount" label="步骤数量" width="100" />
            <el-table-column prop="isDefault" label="是否默认" width="100">
              <template #default="scope">
                <el-switch
                  v-model="scope.row.isDefault"
                  active-text="是"
                  inactive-text="否"
                  :disabled="true"
                />
              </template>
            </el-table-column>
            <el-table-column prop="createdAt" label="创建时间" min-width="150" />
            <el-table-column label="操作" width="180" fixed="right">
              <template #default="scope">
                <el-button size="small" @click="handleEditTemplate(scope.row)">
                  编辑
                </el-button>
                <el-button size="small" @click="handleDuplicateTemplate(scope.row)">
                  复制
                </el-button>
                <el-button
                  v-if="!scope.row.isDefault"
                  type="danger"
                  size="small"
                  @click="handleDeleteTemplate(scope.row.id)"
                >
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- 进行中服务 -->
      <el-tab-pane label="进行中服务" name="inProgress">
        <el-card class="in-progress-card">
          <el-input
            v-model="serviceSearchQuery"
            placeholder="搜索服务编号或宠物名称"
            prefix-icon="Search"
            style="width: 300px; margin-bottom: 20px"
          />
          
          <el-table
            :data="filteredServices"
            style="width: 100%"
            stripe
          >
            <el-table-column prop="serviceId" label="服务编号" width="120" />
            <el-table-column prop="appointmentId" label="预约ID" width="100" />
            <el-table-column prop="petInfo" label="宠物信息" min-width="180">
              <template #default="scope">
                <div class="pet-info">
                  <el-avatar :size="36" :src="scope.row.petAvatar || ''" class="pet-avatar">
                    {{ scope.row.petInfo.name.charAt(0) }}
                  </el-avatar>
                  <div class="pet-details">
                    <div class="pet-name">{{ scope.row.petInfo.name }}</div>
                    <div class="pet-type">{{ scope.row.petInfo.breed }}</div>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="services" label="服务项目" min-width="150">
              <template #default="scope">
                <div class="services-list">
                  <el-tag
                    v-for="(service, index) in scope.row.services.split('+')"
                    :key="index"
                    size="small"
                    class="service-tag"
                  >
                    {{ service.trim() }}
                  </el-tag>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="staffName" label="美容师" width="100" />
            <el-table-column prop="currentStep" label="当前步骤" width="120">
              <template #default="scope">
                <el-tag type="primary" size="small">
                  {{ scope.row.currentStep?.name || '未开始' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="progress" label="完成进度" width="150">
              <template #default="scope">
                <div class="progress-info">
                  <el-progress
                    :percentage="scope.row.progress"
                    :color="getProgressColor(scope.row.progress)"
                    :status="scope.row.progress === 100 ? 'success' : 'processing'"
                    style="margin-bottom: 4px"
                  />
                  <span class="progress-text">{{ scope.row.progress }}%</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="startTime" label="开始时间" min-width="150" />
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="scope">
                <el-button type="primary" size="small" @click="handleTrackService(scope.row.serviceId)">
                  跟踪
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- 服务历史 -->
      <el-tab-pane label="服务历史" name="history">
        <el-card class="history-card">
          <!-- 搜索和筛选 -->
          <el-form :model="historySearchForm" label-width="80px">
            <el-row :gutter="20">
              <el-col :span="6">
                <el-form-item label="宠物名称">
                  <el-input v-model="historySearchForm.petName" placeholder="请输入宠物名称" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="美容师">
                  <el-input v-model="historySearchForm.staffName" placeholder="请输入美容师名称" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="开始日期">
                  <el-date-picker
                    v-model="historySearchForm.startDate"
                    type="date"
                    placeholder="选择开始日期"
                    style="width: 100%"
                    value-format="YYYY-MM-DD"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="结束日期">
                  <el-date-picker
                    v-model="historySearchForm.endDate"
                    type="date"
                    placeholder="选择结束日期"
                    style="width: 100%"
                    value-format="YYYY-MM-DD"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <div class="search-actions">
              <el-button type="primary" @click="handleHistorySearch">
                搜索
              </el-button>
              <el-button @click="handleHistoryReset">
                重置
              </el-button>
            </div>
          </el-form>
          
          <el-table
            :data="serviceHistory"
            style="width: 100%"
            stripe
            @row-click="handleViewHistoryDetail"
          >
            <el-table-column prop="serviceId" label="服务编号" width="120" />
            <el-table-column prop="petInfo" label="宠物信息" min-width="180">
              <template #default="scope">
                <div class="pet-info">
                  <el-avatar :size="36" :src="scope.row.petAvatar || ''" class="pet-avatar">
                    {{ scope.row.petInfo.name.charAt(0) }}
                  </el-avatar>
                  <div class="pet-details">
                    <div class="pet-name">{{ scope.row.petInfo.name }}</div>
                    <div class="pet-type">{{ scope.row.petInfo.breed }}</div>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="services" label="服务项目" min-width="150">
              <template #default="scope">
                <div class="services-list">
                  <el-tag
                    v-for="(service, index) in scope.row.services.split('+')"
                    :key="index"
                    size="small"
                    class="service-tag"
                  >
                    {{ service.trim() }}
                  </el-tag>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="staffName" label="美容师" width="100" />
            <el-table-column prop="startTime" label="开始时间" min-width="150" />
            <el-table-column prop="endTime" label="结束时间" min-width="150" />
            <el-table-column prop="duration" label="耗时(分钟)" width="100" />
            <el-table-column label="操作" width="100" fixed="right">
              <template #default="scope">
                <el-button size="small" @click="handleViewHistoryDetail(scope.row)">
                  查看
                </el-button>
                <el-button size="small" @click="handleDownloadReport(scope.row.serviceId)">
                  导出报告
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          
          <!-- 分页 -->
          <div class="pagination">
            <el-pagination
              v-model:current-page="historyPageInfo.current"
              v-model:page-size="historyPageInfo.size"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              :total="historyPageInfo.total"
              @size-change="handleHistorySizeChange"
              @current-change="handleHistoryCurrentChange"
            />
          </div>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <!-- 创建流程模板对话框 -->
    <el-dialog
      v-model="templateDialogVisible"
      :title="isEditTemplate ? '编辑流程模板' : '创建流程模板'"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="templateFormRef"
        :model="templateForm"
        :rules="templateFormRules"
        label-width="100px"
      >
        <el-form-item label="流程名称" prop="name">
          <el-input v-model="templateForm.name" placeholder="请输入流程名称" />
        </el-form-item>
        
        <el-form-item label="流程描述">
          <el-input
            v-model="templateForm.description"
            placeholder="请输入流程描述"
            type="textarea"
            :rows="2"
          />
        </el-form-item>
        
        <el-form-item label="是否默认">
          <el-switch
            v-model="templateForm.isDefault"
            active-text="是"
            inactive-text="否"
          />
        </el-form-item>
        
        <el-form-item label="流程步骤">
          <div class="steps-container">
            <div
              v-for="(step, index) in templateForm.steps"
              :key="step.id"
              class="step-item"
            >
              <div class="step-header">
                <el-input
                  v-model="step.name"
                  placeholder="步骤名称"
                  class="step-name-input"
                />
                <div class="step-actions">
                  <el-input-number
                    v-model="step.duration"
                    :min="1"
                    label="预计耗时(分钟)"
                    class="step-duration-input"
                  />
                  <el-button
                    v-if="templateForm.steps.length > 1"
                    type="danger"
                    icon="Delete"
                    circle
                    size="small"
                    @click="removeStep(index)"
                  />
                </div>
              </div>
              <el-input
                v-model="step.description"
                placeholder="步骤描述"
                type="textarea"
                :rows="2"
                class="step-description-input"
              />
              <div class="step-divider"></div>
            </div>
            
            <el-button
              type="primary"
              :icon="Plus"
              @click="addStep"
              class="add-step-btn"
            >
              添加步骤
            </el-button>
          </div>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="templateDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleTemplateSubmit">
            {{ isEditTemplate ? '更新模板' : '创建模板' }}
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 开始服务跟踪对话框 -->
    <el-dialog
      v-model="startTrackingDialogVisible"
      title="开始服务跟踪"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="trackingFormRef"
        :model="trackingForm"
        :rules="trackingFormRules"
        label-width="100px"
      >
        <el-form-item label="选择预约" prop="appointmentId">
          <el-select
            v-model="trackingForm.appointmentId"
            placeholder="请选择已确认的预约"
            filterable
            @change="onAppointmentChange"
          >
            <el-option
              v-for="appointment in availableAppointments"
              :key="appointment.id"
              :label="`${appointment.petName} (${appointment.appointmentTime})`"
              :value="appointment.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item v-if="selectedAppointment" label="预约信息">
          <el-descriptions border :column="1">
            <el-descriptions-item label="宠物名称">{{ selectedAppointment.petName }}</el-descriptions-item>
            <el-descriptions-item label="客户姓名">{{ selectedAppointment.customerName }}</el-descriptions-item>
            <el-descriptions-item label="服务项目">{{ selectedAppointment.services }}</el-descriptions-item>
            <el-descriptions-item label="预约时间">{{ selectedAppointment.appointmentDate }} {{ selectedAppointment.appointmentTime }}</el-descriptions-item>
          </el-descriptions>
        </el-form-item>
        
        <el-form-item label="选择流程模板" prop="templateId">
          <el-select
            v-model="trackingForm.templateId"
            placeholder="请选择流程模板"
            filterable
          >
            <el-option
              v-for="template in processTemplates"
              :key="template.id"
              :label="`${template.name} (${template.stepCount}步骤)`"
              :value="template.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="美容师" prop="staffId">
          <el-select
            v-model="trackingForm.staffId"
            placeholder="请选择美容师"
            filterable
          >
            <el-option
              v-for="staff in staffList"
              :key="staff.id"
              :label="staff.name"
              :value="staff.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="服务备注">
          <el-input
            v-model="trackingForm.notes"
            placeholder="请输入服务备注信息"
            type="textarea"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="startTrackingDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleStartTrackingSubmit">
            开始服务
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, ElForm } from 'element-plus'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

// 引入Element Plus图标
const Plus = ElementPlusIconsVue.Plus
const Flag = ElementPlusIconsVue.Flag
const Search = ElementPlusIconsVue.Search
const Delete = ElementPlusIconsVue.Delete

const router = useRouter()

// 响应式数据
const activeTab = ref('inProgress')
const templateDialogVisible = ref(false)
const startTrackingDialogVisible = ref(false)
const isEditTemplate = ref(false)
const templateSearchQuery = ref('')
const serviceSearchQuery = ref('')

// 历史搜索表单
const historySearchForm = reactive({
  petName: '',
  staffName: '',
  startDate: '',
  endDate: ''
})

// 历史分页信息
const historyPageInfo = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 模板表单
const templateFormRef = ref<InstanceType<typeof ElForm>>()
const templateForm = reactive({
  id: 0,
  name: '',
  description: '',
  isDefault: false,
  steps: [] as {
    id: number
    name: string
    description: string
    duration: number
  }[]
})

// 模板表单验证规则
const templateFormRules = reactive({
  name: [
    { required: true, message: '请输入流程名称', trigger: 'blur' }
  ],
  steps: [
    {
      validator: (rule: any, value: any, callback: any) => {
        if (value.length === 0) {
          callback(new Error('请至少添加一个步骤'))
        } else {
          // 检查每个步骤的名称是否已填写
          const emptySteps = value.filter((step: any) => !step.name.trim())
          if (emptySteps.length > 0) {
            callback(new Error('所有步骤的名称都不能为空'))
          } else {
            callback()
          }
        }
      },
      trigger: 'change'
    }
  ]
})

// 跟踪表单
const trackingFormRef = ref<InstanceType<typeof ElForm>>()
const trackingForm = reactive({
  appointmentId: 0,
  templateId: 0,
  staffId: 0,
  notes: ''
})

// 跟踪表单验证规则
const trackingFormRules = reactive({
  appointmentId: [
    { required: true, message: '请选择预约', trigger: 'change' }
  ],
  templateId: [
    { required: true, message: '请选择流程模板', trigger: 'change' }
  ],
  staffId: [
    { required: true, message: '请选择美容师', trigger: 'change' }
  ]
})

// 模拟数据
// 流程模板
const processTemplates = ref([
  {
    id: 1,
    name: '标准美容流程',
    description: '适用于大多数宠物的标准美容流程',
    duration: 120,
    stepCount: 6,
    isDefault: true,
    createdAt: '2024-01-01 00:00:00',
    steps: [
      { id: 1, name: '接待', description: '迎接客户和宠物，确认需求', duration: 10 },
      { id: 2, name: '梳毛', description: '彻底梳理宠物毛发，去除打结', duration: 20 },
      { id: 3, name: '修剪', description: '根据需求修剪毛发', duration: 30 },
      { id: 4, name: '洗澡', description: '使用专业洗护产品清洗', duration: 20 },
      { id: 5, name: '吹干', description: '彻底吹干毛发', duration: 15 },
      { id: 6, name: '质检', description: '检查服务质量，确认无误', duration: 5 }
    ]
  },
  {
    id: 2,
    name: '基础洗护流程',
    description: '适合只需基础洗护的宠物',
    duration: 60,
    stepCount: 4,
    isDefault: false,
    createdAt: '2024-01-02 00:00:00',
    steps: [
      { id: 7, name: '接待', description: '迎接客户和宠物', duration: 5 },
      { id: 8, name: '梳毛', description: '简单梳理毛发', duration: 10 },
      { id: 9, name: '洗澡', description: '清洗宠物', duration: 25 },
      { id: 10, name: '吹干', description: '吹干毛发', duration: 20 }
    ]
  },
  {
    id: 3,
    name: '特殊造型流程',
    description: '复杂造型设计和修剪',
    duration: 180,
    stepCount: 8,
    isDefault: false,
    createdAt: '2024-01-03 00:00:00',
    steps: [
      { id: 11, name: '设计确认', description: '与客户确认造型设计', duration: 15 },
      { id: 12, name: '梳毛', description: '彻底梳理毛发', duration: 20 },
      { id: 13, name: '预剪', description: '初步修剪毛发', duration: 30 },
      { id: 14, name: '洗澡', description: '清洗宠物', duration: 25 },
      { id: 15, name: '吹干', description: '吹干毛发', duration: 20 },
      { id: 16, name: '精细修剪', description: '按设计进行精细修剪', duration: 40 },
      { id: 17, name: '造型整理', description: '整理最终造型', duration: 15 },
      { id: 18, name: '质检', description: '检查服务质量', duration: 5 }
    ]
  }
])

// 可用于跟踪的预约
const availableAppointments = ref([
  { id: 1, petName: '小白', customerName: '张三', services: '精修剪毛+指甲修剪', appointmentDate: '2024-01-20', appointmentTime: '10:00' },
  { id: 2, petName: '小黑', customerName: '张三', services: '基础洗澡+指甲修剪', appointmentDate: '2024-01-20', appointmentTime: '14:00' },
  { id: 3, petName: '咪咪', customerName: '李四', services: '宠物SPA', appointmentDate: '2024-01-20', appointmentTime: '16:00' }
])

// 选中的预约
const selectedAppointment = ref<any>(null)

// 进行中的服务
const ongoingServices = ref([
  {
    serviceId: 'SG20240120001',
    appointmentId: 1,
    petInfo: { name: '小白', breed: '拉布拉多' },
    services: '精修剪毛+指甲修剪',
    staffName: '王美容师',
    currentStep: { id: 3, name: '修剪' },
    progress: 50,
    startTime: '2024-01-20 10:05:00',
    estimatedEndTime: '2024-01-20 12:05:00',
    steps: [
      { id: 1, name: '接待', status: 'completed', startTime: '10:05', endTime: '10:15' },
      { id: 2, name: '梳毛', status: 'completed', startTime: '10:15', endTime: '10:35' },
      { id: 3, name: '修剪', status: 'in_progress', startTime: '10:35', endTime: null },
      { id: 4, name: '洗澡', status: 'pending', startTime: null, endTime: null },
      { id: 5, name: '吹干', status: 'pending', startTime: null, endTime: null },
      { id: 6, name: '质检', status: 'pending', startTime: null, endTime: null }
    ]
  },
  {
    serviceId: 'SG20240120002',
    appointmentId: 2,
    petInfo: { name: '小黑', breed: '哈士奇' },
    services: '基础洗澡+指甲修剪',
    staffName: '李美容师',
    currentStep: { id: 2, name: '梳毛' },
    progress: 25,
    startTime: '2024-01-20 14:00:00',
    estimatedEndTime: '2024-01-20 15:00:00',
    steps: [
      { id: 7, name: '接待', status: 'completed', startTime: '14:00', endTime: '14:05' },
      { id: 8, name: '梳毛', status: 'in_progress', startTime: '14:05', endTime: null },
      { id: 9, name: '洗澡', status: 'pending', startTime: null, endTime: null },
      { id: 10, name: '吹干', status: 'pending', startTime: null, endTime: null }
    ]
  }
])

// 服务历史
const serviceHistory = ref([
  {
    serviceId: 'SG20240119001',
    petInfo: { name: '旺财', breed: '金毛' },
    services: '宠物SPA+特殊造型',
    staffName: '刘美容师',
    startTime: '2024-01-19 10:00:00',
    endTime: '2024-01-19 13:15:00',
    duration: 195,
    status: 'completed'
  },
  {
    serviceId: 'SG20240119002',
    petInfo: { name: '球球', breed: '泰迪' },
    services: '精修剪毛+指甲修剪',
    staffName: '张美容师',
    startTime: '2024-01-19 14:00:00',
    endTime: '2024-01-19 16:00:00',
    duration: 120,
    status: 'completed'
  },
  {
    serviceId: 'SG20240119003',
    petInfo: { name: '咪咪', breed: '英短蓝猫' },
    services: '基础洗澡',
    staffName: '王美容师',
    startTime: '2024-01-19 16:30:00',
    endTime: '2024-01-19 17:30:00',
    duration: 60,
    status: 'completed'
  }
])

// 美容师列表
const staffList = ref([
  { id: 1, name: '王美容师' },
  { id: 2, name: '李美容师' },
  { id: 3, name: '刘美容师' },
  { id: 4, name: '张美容师' }
])

// 计算属性
// 过滤后的模板列表
const filteredTemplates = computed(() => {
  if (!templateSearchQuery.value) return processTemplates.value
  
  return processTemplates.value.filter(template => 
    template.name.toLowerCase().includes(templateSearchQuery.value.toLowerCase())
  )
})

// 过滤后的服务列表
const filteredServices = computed(() => {
  if (!serviceSearchQuery.value) return ongoingServices.value
  
  return ongoingServices.value.filter(service => 
    service.serviceId.toLowerCase().includes(serviceSearchQuery.value.toLowerCase()) ||
    service.petInfo.name.toLowerCase().includes(serviceSearchQuery.value.toLowerCase())
  )
})

// 方法
// 获取进度颜色
const getProgressColor = (progress: number) => {
  if (progress < 30) return '#e74c3c'
  if (progress < 70) return '#f39c12'
  return '#27ae60'
}

// 处理创建流程模板
const handleCreateProcess = () => {
  resetTemplateForm()
  isEditTemplate.value = false
  addStep() // 默认添加一个步骤
  templateDialogVisible.value = true
}

// 处理创建模板
const handleCreateTemplate = () => {
  handleCreateProcess()
}

// 处理编辑模板
const handleEditTemplate = (template: any) => {
  isEditTemplate.value = true
  Object.assign(templateForm, {
    id: template.id,
    name: template.name,
    description: template.description,
    isDefault: template.isDefault,
    steps: JSON.parse(JSON.stringify(template.steps)) // 深拷贝步骤数组
  })
  templateDialogVisible.value = true
}

// 处理复制模板
const handleDuplicateTemplate = (template: any) => {
  resetTemplateForm()
  isEditTemplate.value = false
  Object.assign(templateForm, {
    id: 0,
    name: `${template.name} (副本)`,
    description: template.description,
    isDefault: false,
    steps: JSON.parse(JSON.stringify(template.steps)) // 深拷贝步骤数组
  })
  templateDialogVisible.value = true
}

// 处理删除模板
const handleDeleteTemplate = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除此流程模板吗？', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    // 实际项目中应该调用API删除模板
    const index = processTemplates.value.findIndex(template => template.id === id)
    if (index !== -1) {
      processTemplates.value.splice(index, 1)
    }
    
    ElMessage.success('模板删除成功')
  } catch (error) {
    // 用户取消删除
  }
}

// 处理开始服务跟踪
const handleStartTracking = () => {
  resetTrackingForm()
  startTrackingDialogVisible.value = true
}

// 处理服务跟踪
const handleTrackService = (serviceId: string) => {
  router.push(`/grooming/track/${serviceId}`)
}

// 处理查看历史详情
const handleViewHistoryDetail = (service: any) => {
  router.push(`/grooming/history/${service.serviceId}`)
}

// 处理下载报告
const handleDownloadReport = (serviceId: string) => {
  // 实际项目中应该调用API生成并下载报告
  ElMessage.success('报告下载中，请稍候...')
}

// 处理历史搜索
const handleHistorySearch = () => {
  // 实际项目中应该调用API搜索历史记录
  ElMessage.info('搜索功能将在后端实现')
}

// 处理历史重置
const handleHistoryReset = () => {
  Object.assign(historySearchForm, {
    petName: '',
    staffName: '',
    startDate: '',
    endDate: ''
  })
}

// 处理历史分页大小变化
const handleHistorySizeChange = (size: number) => {
  historyPageInfo.size = size
  // 实际项目中应该重新加载数据
}

// 处理历史分页页码变化
const handleHistoryCurrentChange = (current: number) => {
  historyPageInfo.current = current
  // 实际项目中应该重新加载数据
}

// 添加步骤
const addStep = () => {
  const newStep = {
    id: Date.now(), // 临时ID，实际保存时会由后端生成
    name: '',
    description: '',
    duration: 15 // 默认15分钟
  }
  templateForm.steps.push(newStep)
}

// 移除步骤
const removeStep = (index: number) => {
  templateForm.steps.splice(index, 1)
}

// 处理预约选择变化
const onAppointmentChange = () => {
  selectedAppointment.value = availableAppointments.value.find(
    appointment => appointment.id === trackingForm.appointmentId
  ) || null
}

// 处理模板提交
const handleTemplateSubmit = async () => {
  if (!templateFormRef.value) return
  
  try {
    await templateFormRef.value.validate()
    
    // 计算总时长
    const totalDuration = templateForm.steps.reduce((sum, step) => sum + step.duration, 0)
    
    // 构建模板数据
    const templateData = {
      ...templateForm,
      duration: totalDuration,
      stepCount: templateForm.steps.length
    }
    
    // 如果设置为默认，将其他模板的默认状态取消
    if (templateData.isDefault) {
      processTemplates.value.forEach(template => {
        if (template.id !== templateData.id) {
          template.isDefault = false
        }
      })
    }
    
    // 实际项目中应该调用API保存模板
    if (isEditTemplate.value) {
      // 更新现有模板
      const index = processTemplates.value.findIndex(t => t.id === templateData.id)
      if (index !== -1) {
        processTemplates.value[index] = templateData
      }
      ElMessage.success('模板更新成功')
    } else {
      // 创建新模板
      const newTemplate = {
        ...templateData,
        id: Date.now(), // 临时ID，实际保存时会由后端生成
        createdAt: new Date().toISOString()
      }
      processTemplates.value.push(newTemplate)
      ElMessage.success('模板创建成功')
    }
    
    templateDialogVisible.value = false
  } catch (error) {
    console.error('模板提交失败:', error)
    ElMessage.error('操作失败，请重试')
  }
}

// 处理开始服务提交
const handleStartTrackingSubmit = async () => {
  if (!trackingFormRef.value) return
  
  try {
    await trackingFormRef.value.validate()
    
    // 实际项目中应该调用API开始服务跟踪
    
    // 生成服务ID
    const dateStr = new Date().toISOString().split('T')[0].replace(/-/g, '')
    const serviceId = `SG${dateStr}${String(ongoingServices.value.length + 1).padStart(3, '0')}`
    
    // 获取所选模板
    const selectedTemplate = processTemplates.value.find(
      template => template.id === trackingForm.templateId
    )
    
    if (!selectedTemplate) {
      ElMessage.error('未找到所选模板')
      return
    }
    
    // 获取所选宠物信息
    const petInfo = selectedAppointment.value.petInfo || { name: selectedAppointment.value.petName, breed: '未知' }
    
    // 创建新的服务记录
    const newService = {
      serviceId,
      appointmentId: trackingForm.appointmentId,
      petInfo,
      services: selectedAppointment.value.services,
      staffName: staffList.value.find(s => s.id === trackingForm.staffId)?.name || '未知',
      currentStep: selectedTemplate.steps[0], // 从第一步开始
      progress: 0,
      startTime: new Date().toISOString(),
      estimatedEndTime: new Date(Date.now() + selectedTemplate.duration * 60 * 1000).toISOString(),
      steps: selectedTemplate.steps.map(step => ({
        ...step,
        status: step.id === selectedTemplate.steps[0].id ? 'in_progress' : 'pending',
        startTime: step.id === selectedTemplate.steps[0].id ? new Date().toTimeString().substring(0, 5) : null,
        endTime: null
      }))
    }
    
    ongoingServices.value.push(newService)
    
    ElMessage.success('服务跟踪已开始')
    startTrackingDialogVisible.value = false
    
    // 跳转到跟踪页面
    router.push(`/grooming/track/${serviceId}`)
  } catch (error) {
    console.error('开始服务跟踪失败:', error)
    ElMessage.error('操作失败，请重试')
  }
}

// 重置模板表单
const resetTemplateForm = () => {
  if (templateFormRef.value) {
    templateFormRef.value.resetFields()
  }
  Object.assign(templateForm, {
    id: 0,
    name: '',
    description: '',
    isDefault: false,
    steps: []
  })
}

// 重置跟踪表单
const resetTrackingForm = () => {
  if (trackingFormRef.value) {
    trackingFormRef.value.resetFields()
  }
  Object.assign(trackingForm, {
    appointmentId: 0,
    templateId: 0,
    staffId: 0,
    notes: ''
  })
  selectedAppointment.value = null
}

// 生命周期
onMounted(() => {
  // 初始化数据
  historyPageInfo.total = serviceHistory.value.length
})
</script>

<style scoped>
.grooming-management {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.process-tabs {
  margin-bottom: 20px;
}

/* 模板相关样式 */
.template-card,
.in-progress-card,
.history-card {
  margin-bottom: 20px;
}

.template-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.template-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.template-desc {
  font-size: 12px;
  color: #909399;
}

/* 步骤相关样式 */
.steps-container {
  max-height: 400px;
  overflow-y: auto;
}

.step-item {
  padding: 12px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  margin-bottom: 12px;
  background-color: #fafafa;
}

.step-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.step-name-input {
  width: 200px;
}

.step-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.step-duration-input {
  width: 150px;
}

.step-description-input {
  width: 100%;
}

.step-divider {
  height: 1px;
  background-color: #ebeef5;
  margin-top: 12px;
}

.add-step-btn {
  width: 100%;
}

/* 宠物信息样式 */
.pet-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pet-avatar {
  background-color: #f0f2f5;
}

.pet-details {
  display: flex;
  flex-direction: column;
}

.pet-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.pet-type {
  font-size: 12px;
  color: #909399;
}

/* 服务项目标签 */
.services-list {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.service-tag {
  margin-right: 4px;
  margin-bottom: 4px;
}

/* 进度相关样式 */
.progress-info {
  display: flex;
  flex-direction: column;
}

.progress-text {
  text-align: center;
  font-size: 12px;
  color: #606266;
}

/* 搜索操作区域 */
.search-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 16px;
}

/* 分页样式 */
.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 响应式设计 */
@media screen and (max-width: 768px) {
  .grooming-management {
    padding: 10px;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .header-actions {
    width: 100%;
  }
  
  .template-actions {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  
  .step-header {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
  
  .step-name-input,
  .step-duration-input {
    width: 100%;
  }
  
  .search-actions {
    justify-content: center;
  }
  
  .pagination {
    justify-content: center;
  }
}
</style>