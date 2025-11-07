<template>
  <div class="pet-detail">
    <!-- 返回按钮 -->
    <div class="back-button">
      <el-button type="primary" plain @click="goBack">
        <el-icon><ArrowLeft /></el-icon>
        返回列表
      </el-button>
    </div>

    <!-- 宠物基本信息卡片 -->
    <el-row :gutter="20" class="info-section">
      <el-col :xs="24" :lg="8">
        <el-card class="pet-basic-info">
          <template #header>
            <div class="card-header">
              <span>宠物基本信息</span>
              <el-button type="primary" size="small" @click="handleEdit">
                编辑
              </el-button>
            </div>
          </template>
          <div class="pet-profile">
            <div class="pet-avatar-container">
              <el-avatar :size="120" :src="petDetail.avatar || ''" class="pet-avatar-large">
                {{ petDetail.name?.charAt(0) || '?' }}
              </el-avatar>
              <div v-if="petDetail.status === 'active'" class="status-indicator active">
                <el-icon><Check /></el-icon>
                <span>活跃</span>
              </div>
              <div v-else class="status-indicator inactive">
                <el-icon><Close /></el-icon>
                <span>已停用</span>
              </div>
            </div>
            <h2 class="pet-name">{{ petDetail.name }}</h2>
            <div class="pet-tags">
              <el-tag :type="getPetTypeTag(petDetail.type)">
                {{ getPetTypeText(petDetail.type) }}
              </el-tag>
              <el-tag :type="petDetail.gender === 'male' ? 'primary' : 'success'">
                {{ petDetail.gender === 'male' ? '公' : '母' }}
              </el-tag>
            </div>
          </div>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">宠物ID：</span>
              <span class="info-value">{{ petDetail.id }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">品种：</span>
              <span class="info-value">{{ petDetail.breed }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">年龄：</span>
              <span class="info-value">{{ petDetail.age }}岁</span>
            </div>
            <div class="info-item">
              <span class="info-label">体重：</span>
              <span class="info-value">{{ petDetail.weight }}kg</span>
            </div>
            <div class="info-item">
              <span class="info-label">毛色：</span>
              <span class="info-value">{{ petDetail.color || '未知' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">创建时间：</span>
              <span class="info-value">{{ formatDate(petDetail.createdAt) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">特殊习性：</span>
              <span class="info-value">{{ petDetail.habits || '无特殊记录' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">健康状况：</span>
              <span class="info-value">{{ petDetail.healthCondition || '良好' }}</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 客户信息卡片 -->
      <el-col :xs="24" :lg="8">
        <el-card class="customer-info">
          <template #header>
            <div class="card-header">
              <span>客户信息</span>
              <el-button type="text" size="small" @click="viewCustomer">
                查看详情
              </el-button>
            </div>
          </template>
          <div class="customer-profile">
            <el-avatar :size="80" class="customer-avatar">
              {{ customerInfo.name?.charAt(0) || '?' }}
            </el-avatar>
            <h3 class="customer-name">{{ customerInfo.name || '未关联' }}</h3>
          </div>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">客户ID：</span>
              <span class="info-value">{{ customerInfo.id || 'N/A' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">联系电话：</span>
              <span class="info-value">
                {{ customerInfo.phone }}
                <el-button type="text" size="small" @click="callCustomer" v-if="customerInfo.phone">
                  <el-icon><Phone /></el-icon>
                </el-button>
              </span>
            </div>
            <div class="info-item">
              <span class="info-label">邮箱：</span>
              <span class="info-value">{{ customerInfo.email || '未提供' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">地址：</span>
              <span class="info-value">{{ customerInfo.address || '未提供' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">会员等级：</span>
              <el-tag :type="getMemberLevelTag(customerInfo.memberLevel)">
                {{ getMemberLevelText(customerInfo.memberLevel) }}
              </el-tag>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 宠物照片画廊 -->
      <el-col :xs="24" :lg="8">
        <el-card class="pet-photos">
          <template #header>
            <div class="card-header">
              <span>宠物照片</span>
              <el-button type="primary" size="small" @click="showUploadDialog = true">
                <el-icon><Plus /></el-icon>
                添加照片
              </el-button>
            </div>
          </template>
          <div class="photo-gallery">
            <el-image
              v-for="(photo, index) in petPhotos"
              :key="index"
              :src="photo.url"
              :preview-src-list="petPhotos.map(p => p.url)"
              class="gallery-item"
              fit="cover"
            >
              <template #error>
                <div class="image-fallback">图片加载失败</div>
              </template>
              <div class="photo-actions" slot="actions">
                <el-button size="small" type="danger" @click.stop="deletePhoto(index)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </div>
            </el-image>
            <div v-if="petPhotos.length === 0" class="no-photos">
              <el-empty description="暂无照片" />
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 健康记录和疫苗记录 -->
    <el-row :gutter="20" class="records-section">
      <!-- 健康记录 -->
      <el-col :span="24">
        <el-card class="health-records">
          <template #header>
            <div class="card-header">
              <span>健康记录</span>
              <el-button type="primary" size="small" @click="showAddHealthRecordDialog = true">
                <el-icon><Plus /></el-icon>
                添加记录
              </el-button>
            </div>
          </template>
          <el-table
            v-loading="healthRecordsLoading"
            :data="healthRecords"
            style="width: 100%"
            stripe
          >
            <el-table-column prop="date" label="记录日期" width="150" />
            <el-table-column prop="type" label="记录类型" width="120">
              <template #default="scope">
                <el-tag :type="getHealthRecordTypeTag(scope.row.type)">
                  {{ getHealthRecordTypeText(scope.row.type) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="description" label="描述" min-width="300" />
            <el-table-column prop="symptoms" label="症状" min-width="200" />
            <el-table-column prop="treatment" label="治疗方案" min-width="200" />
            <el-table-column prop="doctor" label="医生" width="120" />
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="scope">
                <el-button type="primary" size="small" @click="editHealthRecord(scope.row)">
                  编辑
                </el-button>
                <el-button type="danger" size="small" @click="deleteHealthRecord(scope.row.id)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <!-- 疫苗记录 -->
      <el-col :span="24">
        <el-card class="vaccine-records">
          <template #header>
            <div class="card-header">
              <span>疫苗记录</span>
              <el-button type="primary" size="small" @click="showAddVaccineRecordDialog = true">
                <el-icon><Plus /></el-icon>
                添加记录
              </el-button>
            </div>
          </template>
          <el-table
            v-loading="vaccineRecordsLoading"
            :data="vaccineRecords"
            style="width: 100%"
            stripe
          >
            <el-table-column prop="vaccineName" label="疫苗名称" width="180" />
            <el-table-column prop="batchNumber" label="批次号" width="150" />
            <el-table-column prop="vaccinationDate" label="接种日期" width="150" />
            <el-table-column prop="nextVaccinationDate" label="下次接种日期" width="150">
              <template #default="scope">
                <span :class="{ 'expired': isDateExpired(scope.row.nextVaccinationDate) }">
                  {{ scope.row.nextVaccinationDate }}
                  <span v-if="isDateExpired(scope.row.nextVaccinationDate)" class="expired-tag">
                    (已过期)
                  </span>
                  <span v-else-if="isDateSoonExpired(scope.row.nextVaccinationDate)" class="warning-tag">
                    (即将过期)
                  </span>
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="vaccinator" label="接种人" width="120" />
            <el-table-column prop="notes" label="备注" min-width="200" />
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="scope">
                <el-button type="primary" size="small" @click="editVaccineRecord(scope.row)">
                  编辑
                </el-button>
                <el-button type="danger" size="small" @click="deleteVaccineRecord(scope.row.id)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <!-- 服务历史 -->
    <el-row :gutter="20" class="services-section">
      <el-col :span="24">
        <el-card class="service-history">
          <template #header>
            <div class="card-header">
              <span>服务历史</span>
              <el-button type="text" size="small" @click="viewAllServices">
                查看全部
              </el-button>
            </div>
          </template>
          <el-table
            v-loading="serviceHistoryLoading"
            :data="serviceHistory"
            style="width: 100%"
            stripe
          >
            <el-table-column prop="date" label="服务日期" width="150" />
            <el-table-column prop="services" label="服务项目" min-width="200" />
            <el-table-column prop="staff" label="美容师" width="120" />
            <el-table-column prop="cost" label="费用(¥)" width="100" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getStatusTag(scope.row.status)">
                  {{ scope.row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100" fixed="right">
              <template #default="scope">
                <el-button type="primary" size="small" @click="viewServiceDetail(scope.row.id)">
                  查看
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <!-- 添加照片对话框 -->
    <el-dialog
      v-model="showUploadDialog"
      title="上传宠物照片"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-upload
        v-model:file-list="uploadFileList"
        :action="'/api/upload'"
        list-type="picture-card"
        :on-success="handleUploadSuccess"
        :before-upload="beforeUpload"
        :auto-upload="true"
        multiple
      >
        <el-icon><Plus /></el-icon>
        <template #tip>
          <div class="el-upload__tip">
            请上传jpg/png格式的图片，单张不超过5MB
          </div>
        </template>
      </el-upload>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showUploadDialog = false">取消</el-button>
          <el-button type="primary" @click="confirmUploadPhotos">确认上传</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 添加健康记录对话框 -->
    <el-dialog
      v-model="showAddHealthRecordDialog"
      :title="isEditingHealthRecord ? '编辑健康记录' : '添加健康记录'"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="healthRecordFormRef"
        :model="healthRecordForm"
        :rules="healthRecordFormRules"
        label-width="100px"
      >
        <el-form-item label="记录日期" prop="date">
          <el-date-picker
            v-model="healthRecordForm.date"
            type="date"
            placeholder="选择记录日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="记录类型" prop="type">
          <el-select v-model="healthRecordForm.type" placeholder="请选择记录类型">
            <el-option label="体检" value="checkup" />
            <el-option label="治疗" value="treatment" />
            <el-option label="疾病" value="illness" />
            <el-option label="过敏" value="allergy" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="healthRecordForm.description"
            placeholder="请输入详细描述"
            type="textarea"
            :rows="3"
          />
        </el-form-item>
        <el-form-item label="症状">
          <el-input
            v-model="healthRecordForm.symptoms"
            placeholder="请输入症状（如有）"
            type="textarea"
            :rows="2"
          />
        </el-form-item>
        <el-form-item label="治疗方案">
          <el-input
            v-model="healthRecordForm.treatment"
            placeholder="请输入治疗方案（如有）"
            type="textarea"
            :rows="2"
          />
        </el-form-item>
        <el-form-item label="医生">
          <el-input v-model="healthRecordForm.doctor" placeholder="请输入医生姓名" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="cancelHealthRecord">取消</el-button>
          <el-button type="primary" @click="saveHealthRecord">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 添加疫苗记录对话框 -->
    <el-dialog
      v-model="showAddVaccineRecordDialog"
      :title="isEditingVaccineRecord ? '编辑疫苗记录' : '添加疫苗记录'"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="vaccineRecordFormRef"
        :model="vaccineRecordForm"
        :rules="vaccineRecordFormRules"
        label-width="120px"
      >
        <el-form-item label="疫苗名称" prop="vaccineName">
          <el-input v-model="vaccineRecordForm.vaccineName" placeholder="请输入疫苗名称" />
        </el-form-item>
        <el-form-item label="批次号" prop="batchNumber">
          <el-input v-model="vaccineRecordForm.batchNumber" placeholder="请输入批次号" />
        </el-form-item>
        <el-form-item label="接种日期" prop="vaccinationDate">
          <el-date-picker
            v-model="vaccineRecordForm.vaccinationDate"
            type="date"
            placeholder="选择接种日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="下次接种日期" prop="nextVaccinationDate">
          <el-date-picker
            v-model="vaccineRecordForm.nextVaccinationDate"
            type="date"
            placeholder="选择下次接种日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="接种人" prop="vaccinator">
          <el-input v-model="vaccineRecordForm.vaccinator" placeholder="请输入接种人" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="vaccineRecordForm.notes"
            placeholder="请输入备注（如有）"
            type="textarea"
            :rows="2"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="cancelVaccineRecord">取消</el-button>
          <el-button type="primary" @click="saveVaccineRecord">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, ElForm, ElEmpty } from 'element-plus'
import { usePetStore } from '@/store/modules/pet'
import type { Pet, HealthRecord, VaccineRecord } from '@/types/pet'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

// 引入Element Plus图标
const ArrowLeft = ElementPlusIconsVue.ArrowLeft
const Plus = ElementPlusIconsVue.Plus
const Check = ElementPlusIconsVue.Check
const Close = ElementPlusIconsVue.Close
const Phone = ElementPlusIconsVue.Phone
const Delete = ElementPlusIconsVue.Delete

const route = useRoute()
const router = useRouter()
const petStore = usePetStore()

// 获取宠物ID
const petId = computed(() => Number(route.params.id))

// 响应式数据
const petDetail = ref<Pet>({
  id: 0,
  name: '',
  type: 'dog',
  breed: '',
  age: 0,
  gender: 'male',
  weight: 0,
  color: '',
  habits: '',
  healthCondition: '',
  customerId: 0,
  avatar: '',
  status: 'active',
  createdAt: ''
})

const customerInfo = ref({
  id: 1,
  name: '张三',
  phone: '13800138001',
  email: 'zhangsan@example.com',
  address: '北京市朝阳区某某街道',
  memberLevel: 'silver'
})

const petPhotos = ref([
  { url: 'https://picsum.photos/id/237/300/300' },
  { url: 'https://picsum.photos/id/169/300/300' },
  { url: 'https://picsum.photos/id/1025/300/300' }
])

// 健康记录相关
const healthRecords = ref<HealthRecord[]>([
  {
    id: 1,
    petId: petId.value,
    date: '2024-01-15',
    type: 'checkup',
    description: '年度体检，整体健康状况良好',
    symptoms: '',
    treatment: '',
    doctor: '王医生'
  },
  {
    id: 2,
    petId: petId.value,
    date: '2023-11-20',
    type: 'illness',
    description: '轻微感冒',
    symptoms: '咳嗽、流鼻涕',
    treatment: '服用抗生素3天',
    doctor: '李医生'
  }
])

const healthRecordsLoading = ref(false)
const showAddHealthRecordDialog = ref(false)
const isEditingHealthRecord = ref(false)
const healthRecordFormRef = ref<InstanceType<typeof ElForm>>()
const healthRecordForm = reactive<HealthRecord>({
  id: 0,
  petId: petId.value,
  date: '',
  type: 'checkup',
  description: '',
  symptoms: '',
  treatment: '',
  doctor: ''
})

// 疫苗记录相关
const vaccineRecords = ref<VaccineRecord[]>([
  {
    id: 1,
    petId: petId.value,
    vaccineName: '狂犬疫苗',
    batchNumber: '2023001',
    vaccinationDate: '2024-01-10',
    nextVaccinationDate: '2025-01-10',
    vaccinator: '刘护士',
    notes: '接种后观察30分钟，无不良反应'
  },
  {
    id: 2,
    petId: petId.value,
    vaccineName: '犬瘟热疫苗',
    batchNumber: '2023002',
    vaccinationDate: '2023-12-15',
    nextVaccinationDate: '2024-12-15',
    vaccinator: '张护士',
    notes: ''
  }
])

const vaccineRecordsLoading = ref(false)
const showAddVaccineRecordDialog = ref(false)
const isEditingVaccineRecord = ref(false)
const vaccineRecordFormRef = ref<InstanceType<typeof ElForm>>()
const vaccineRecordForm = reactive<VaccineRecord>({
  id: 0,
  petId: petId.value,
  vaccineName: '',
  batchNumber: '',
  vaccinationDate: '',
  nextVaccinationDate: '',
  vaccinator: '',
  notes: ''
})

// 服务历史
const serviceHistory = ref([
  {
    id: 1,
    date: '2024-01-20',
    services: '洗澡 + 剪毛',
    staff: '王美容师',
    cost: 200,
    status: '已完成'
  },
  {
    id: 2,
    date: '2024-01-10',
    services: 'SPA + 造型',
    staff: '李美容师',
    cost: 350,
    status: '已完成'
  }
])

const serviceHistoryLoading = ref(false)

// 上传相关
const showUploadDialog = ref(false)
const uploadFileList = ref<any[]>([])

// 表单验证规则
const healthRecordFormRules = reactive({
  date: [
    { required: true, message: '请选择记录日期', trigger: 'change' }
  ],
  type: [
    { required: true, message: '请选择记录类型', trigger: 'change' }
  ],
  description: [
    { required: true, message: '请输入描述', trigger: 'blur' },
    { min: 1, max: 500, message: '描述长度在 1 到 500 个字符', trigger: 'blur' }
  ]
})

const vaccineRecordFormRules = reactive({
  vaccineName: [
    { required: true, message: '请输入疫苗名称', trigger: 'blur' }
  ],
  batchNumber: [
    { required: true, message: '请输入批次号', trigger: 'blur' }
  ],
  vaccinationDate: [
    { required: true, message: '请选择接种日期', trigger: 'change' }
  ],
  nextVaccinationDate: [
    { required: true, message: '请选择下次接种日期', trigger: 'change' }
  ],
  vaccinator: [
    { required: true, message: '请输入接种人', trigger: 'blur' }
  ]
})

// 方法
// 获取宠物类型标签颜色
const getPetTypeTag = (type: string) => {
  const typeMap: Record<string, string> = {
    cat: 'info',
    dog: 'success',
    other: 'warning'
  }
  return typeMap[type] || 'default'
}

// 获取宠物类型文本
const getPetTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    cat: '猫',
    dog: '狗',
    other: '其他'
  }
  return typeMap[type] || type
}

// 获取会员等级标签
const getMemberLevelTag = (level: string) => {
  const levelMap: Record<string, string> = {
    normal: 'default',
    silver: 'primary',
    gold: 'warning',
    diamond: 'danger'
  }
  return levelMap[level] || 'default'
}

// 获取会员等级文本
const getMemberLevelText = (level: string) => {
  const levelMap: Record<string, string> = {
    normal: '普通会员',
    silver: '银卡会员',
    gold: '金卡会员',
    diamond: '钻石会员'
  }
  return levelMap[level] || '普通会员'
}

// 获取健康记录类型标签
const getHealthRecordTypeTag = (type: string) => {
  const typeMap: Record<string, string> = {
    checkup: 'primary',
    treatment: 'success',
    illness: 'danger',
    allergy: 'warning',
    other: 'info'
  }
  return typeMap[type] || 'default'
}

// 获取健康记录类型文本
const getHealthRecordTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    checkup: '体检',
    treatment: '治疗',
    illness: '疾病',
    allergy: '过敏',
    other: '其他'
  }
  return typeMap[type] || type
}

// 获取状态标签颜色
const getStatusTag = (status: string) => {
  const statusMap: Record<string, string> = {
    '已完成': 'success',
    '进行中': 'primary',
    '已取消': 'danger'
  }
  return statusMap[status] || 'default'
}

// 格式化日期
const formatDate = (dateString?: string) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

// 检查日期是否过期
const isDateExpired = (dateString?: string) => {
  if (!dateString) return false
  const date = new Date(dateString)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return date < today
}

// 检查日期是否即将过期（7天内）
const isDateSoonExpired = (dateString?: string) => {
  if (!dateString) return false
  const date = new Date(dateString)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const sevenDaysLater = new Date(today)
  sevenDaysLater.setDate(sevenDaysLater.getDate() + 7)
  return date >= today && date <= sevenDaysLater
}

// 返回列表
const goBack = () => {
  router.push('/pet')
}

// 编辑宠物信息
const handleEdit = () => {
  router.push(`/pet/edit/${petId.value}`)
}

// 查看客户详情
const viewCustomer = () => {
  // 这里应该跳转到客户详情页
  ElMessage.info('跳转到客户详情页功能待实现')
}

// 拨打电话
const callCustomer = () => {
  if (customerInfo.value.phone) {
    // 实际项目中可以使用window.location.href = `tel:${customerInfo.value.phone}`
    ElMessage.info(`拨打电话: ${customerInfo.value.phone}`)
  }
}

// 删除照片
const deletePhoto = async (index: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这张照片吗？', '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    petPhotos.value.splice(index, 1)
    ElMessage.success('照片删除成功')
  } catch {
    // 用户取消删除
  }
}

// 处理图片上传成功
const handleUploadSuccess = (response: any, file: any) => {
  // 实际项目中应该使用后端返回的图片URL
  file.url = URL.createObjectURL(file.raw)
}

// 图片上传前校验
const beforeUpload = (file: File) => {
  const isImage = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt5M = file.size / 1024 / 1024 < 5
  
  if (!isImage) {
    ElMessage.error('只能上传 JPG/PNG 格式的图片!')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('上传图片大小不能超过 5MB!')
    return false
  }
  return true
}

// 确认上传照片
const confirmUploadPhotos = () => {
  // 将上传的照片添加到宠物照片列表
  uploadFileList.value.forEach(file => {
    if (file.url) {
      petPhotos.value.push({ url: file.url })
    }
  })
  uploadFileList.value = []
  showUploadDialog.value = false
  ElMessage.success('照片上传成功')
}

// 编辑健康记录
const editHealthRecord = (record: HealthRecord) => {
  isEditingHealthRecord.value = true
  healthRecordForm.id = record.id
  healthRecordForm.petId = record.petId
  healthRecordForm.date = record.date
  healthRecordForm.type = record.type
  healthRecordForm.description = record.description
  healthRecordForm.symptoms = record.symptoms || ''
  healthRecordForm.treatment = record.treatment || ''
  healthRecordForm.doctor = record.doctor || ''
  showAddHealthRecordDialog.value = true
}

// 删除健康记录
const deleteHealthRecord = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这条健康记录吗？', '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const index = healthRecords.value.findIndex(r => r.id === id)
    if (index > -1) {
      healthRecords.value.splice(index, 1)
    }
    ElMessage.success('记录删除成功')
  } catch {
    // 用户取消删除
  }
}

// 取消健康记录编辑
const cancelHealthRecord = () => {
  showAddHealthRecordDialog.value = false
  resetHealthRecordForm()
}

// 保存健康记录
const saveHealthRecord = async () => {
  if (!healthRecordFormRef.value) return
  
  try {
    await healthRecordFormRef.value.validate()
    
    if (isEditingHealthRecord.value) {
      // 编辑现有记录
      const index = healthRecords.value.findIndex(r => r.id === healthRecordForm.id)
      if (index > -1) {
        healthRecords.value[index] = { ...healthRecordForm }
      }
    } else {
      // 添加新记录
      healthRecordForm.id = Date.now()
      healthRecordForm.petId = petId.value
      healthRecords.value.unshift({ ...healthRecordForm })
    }
    
    showAddHealthRecordDialog.value = false
    resetHealthRecordForm()
    ElMessage.success('记录保存成功')
  } catch (error) {
    console.error('保存失败:', error)
  }
}

// 重置健康记录表单
const resetHealthRecordForm = () => {
  isEditingHealthRecord.value = false
  if (healthRecordFormRef.value) {
    healthRecordFormRef.value.resetFields()
  }
  Object.assign(healthRecordForm, {
    id: 0,
    petId: petId.value,
    date: '',
    type: 'checkup',
    description: '',
    symptoms: '',
    treatment: '',
    doctor: ''
  })
}

// 编辑疫苗记录
const editVaccineRecord = (record: VaccineRecord) => {
  isEditingVaccineRecord.value = true
  vaccineRecordForm.id = record.id
  vaccineRecordForm.petId = record.petId
  vaccineRecordForm.vaccineName = record.vaccineName
  vaccineRecordForm.batchNumber = record.batchNumber
  vaccineRecordForm.vaccinationDate = record.vaccinationDate
  vaccineRecordForm.nextVaccinationDate = record.nextVaccinationDate
  vaccineRecordForm.vaccinator = record.vaccinator
  vaccineRecordForm.notes = record.notes || ''
  showAddVaccineRecordDialog.value = true
}

// 删除疫苗记录
const deleteVaccineRecord = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这条疫苗记录吗？', '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const index = vaccineRecords.value.findIndex(r => r.id === id)
    if (index > -1) {
      vaccineRecords.value.splice(index, 1)
    }
    ElMessage.success('记录删除成功')
  } catch {
    // 用户取消删除
  }
}

// 取消疫苗记录编辑
const cancelVaccineRecord = () => {
  showAddVaccineRecordDialog.value = false
  resetVaccineRecordForm()
}

// 保存疫苗记录
const saveVaccineRecord = async () => {
  if (!vaccineRecordFormRef.value) return
  
  try {
    await vaccineRecordFormRef.value.validate()
    
    if (isEditingVaccineRecord.value) {
      // 编辑现有记录
      const index = vaccineRecords.value.findIndex(r => r.id === vaccineRecordForm.id)
      if (index > -1) {
        vaccineRecords.value[index] = { ...vaccineRecordForm }
      }
    } else {
      // 添加新记录
      vaccineRecordForm.id = Date.now()
      vaccineRecordForm.petId = petId.value
      vaccineRecords.value.unshift({ ...vaccineRecordForm })
    }
    
    showAddVaccineRecordDialog.value = false
    resetVaccineRecordForm()
    ElMessage.success('记录保存成功')
  } catch (error) {
    console.error('保存失败:', error)
  }
}

// 重置疫苗记录表单
const resetVaccineRecordForm = () => {
  isEditingVaccineRecord.value = false
  if (vaccineRecordFormRef.value) {
    vaccineRecordFormRef.value.resetFields()
  }
  Object.assign(vaccineRecordForm, {
    id: 0,
    petId: petId.value,
    vaccineName: '',
    batchNumber: '',
    vaccinationDate: '',
    nextVaccinationDate: '',
    vaccinator: '',
    notes: ''
  })
}

// 查看服务详情
const viewServiceDetail = (id: number) => {
  // 这里应该跳转到服务详情页
  ElMessage.info(`查看服务详情ID: ${id}`)
}

// 查看所有服务历史
const viewAllServices = () => {
  // 这里应该跳转到完整的服务历史页面
  ElMessage.info('查看所有服务历史功能待实现')
}

// 加载宠物详情
const loadPetDetail = async () => {
  try {
    // 实际项目中应该调用API获取数据
    // 这里使用模拟数据
    const mockPet: Pet = {
      id: petId.value,
      name: '小白',
      type: 'dog',
      breed: '拉布拉多',
      age: 3,
      gender: 'male',
      weight: 25,
      color: '黄色',
      habits: '喜欢玩球，怕水',
      healthCondition: '健康',
      customerId: 1,
      avatar: 'https://picsum.photos/id/237/200/200',
      status: 'active',
      createdAt: '2023-01-01'
    }
    petDetail.value = mockPet
  } catch (error) {
    console.error('加载宠物详情失败:', error)
    ElMessage.error('加载宠物详情失败，请重试')
  }
}

// 生命周期
onMounted(() => {
  loadPetDetail()
})
</script>

<style scoped>
.pet-detail {
  padding: 20px;
}

.back-button {
  margin-bottom: 20px;
}

.info-section,
.records-section,
.services-section {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 宠物基本信息样式 */
.pet-profile {
  text-align: center;
  margin-bottom: 20px;
}

.pet-avatar-container {
  position: relative;
  display: inline-block;
  margin-bottom: 16px;
}

.pet-avatar-large {
  border: 4px solid #e6f7ff;
}

.status-indicator {
  position: absolute;
  bottom: -8px;
  left: 50%;
  transform: translateX(-50%);
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 4px;
  border: 2px solid #fff;
}

.status-indicator.active {
  background-color: #52c41a;
  color: #fff;
}

.status-indicator.inactive {
  background-color: #f5222d;
  color: #fff;
}

.pet-name {
  margin: 0 0 12px 0;
  font-size: 24px;
  font-weight: 600;
}

.pet-tags {
  display: flex;
  justify-content: center;
  gap: 8px;
}

/* 信息网格样式 */
.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
}

.info-label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}

.info-value {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

/* 客户信息样式 */
.customer-profile {
  text-align: center;
  margin-bottom: 20px;
}

.customer-avatar {
  margin-bottom: 12px;
  background-color: #1890ff;
}

.customer-name {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

/* 照片画廊样式 */
.photo-gallery {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.gallery-item {
  width: 100%;
  height: 100px;
  border-radius: 4px;
  overflow: hidden;
  position: relative;
}

.photo-actions {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.5);
  padding: 4px;
  display: flex;
  justify-content: center;
}

.no-photos {
  grid-column: 1 / -1;
  padding: 40px 0;
}

.image-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background-color: #f5f7fa;
  color: #909399;
  font-size: 12px;
}

/* 日期过期样式 */
.expired {
  color: #f5222d;
  font-weight: 600;
}

.expired-tag,
.warning-tag {
  font-size: 12px;
  margin-left: 4px;
}

.expired-tag {
  color: #f5222d;
}

.warning-tag {
  color: #faad14;
}

/* 响应式设计 */
@media screen and (max-width: 768px) {
  .pet-detail {
    padding: 10px;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .photo-gallery {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .gallery-item {
    height: 80px;
  }
}
</style>