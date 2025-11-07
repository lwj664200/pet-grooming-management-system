<template>
  <div class="health-records">
    <div class="header">
      <h2>健康记录管理</h2>
      <el-button type="primary" @click="handleAddRecord">
        <el-icon><Plus /></el-icon>添加健康记录
      </el-button>
    </div>

    <!-- 宠物选择器 -->
    <el-card class="pet-selector-card">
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
        <el-form-item label="记录类型">
          <el-select v-model="searchForm.recordType" placeholder="请选择记录类型">
            <el-option label="全部" value="" />
            <el-option label="体检" value="checkup" />
            <el-option label="疾病" value="disease" />
            <el-option label="过敏" value="allergy" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 宠物基本信息卡片 -->
    <el-card v-if="currentPet" class="pet-info-card">
      <div class="pet-basic-info">
        <el-avatar 
          :size="60" 
          :src="currentPet.avatar || ''" 
          class="pet-avatar"
        >
          {{ currentPet.name.charAt(0) }}
        </el-avatar>
        <div class="pet-details">
          <h3>{{ currentPet.name }}</h3>
          <p>{{ getPetTypeText(currentPet.type) }} · {{ currentPet.breed }} · {{ currentPet.age }}岁</p>
          <p>主人：{{ currentPet.customerName }} · {{ currentPet.customerPhone }}</p>
        </div>
        <div class="pet-health-status">
          <el-tag :type="currentPet.healthStatus === 'healthy' ? 'success' : 'warning'" size="large">
            {{ currentPet.healthStatus === 'healthy' ? '健康' : '需注意' }}
          </el-tag>
        </div>
      </div>
    </el-card>

    <!-- 健康记录时间线 -->
    <div v-if="currentPet" class="records-container">
      <el-card class="records-card">
        <template #header>
          <div class="card-header">
            <span>健康记录时间线</span>
            <div class="header-actions">
              <el-button size="small" @click="handleExportRecords">导出记录</el-button>
            </div>
          </div>
        </template>

        <div v-if="healthRecords.length > 0" class="timeline-container">
          <el-timeline>
            <el-timeline-item
              v-for="record in healthRecords"
              :key="record.id"
              :timestamp="formatDate(record.recordDate)"
              :type="getRecordTypeTag(record.type)"
              :placement="record.id % 2 === 0 ? 'top' : 'bottom'"
            >
              <el-card class="record-card">
                <div class="record-header">
                  <h4>{{ getRecordTypeText(record.type) }}</h4>
                  <div class="record-actions">
                    <el-button size="small" @click="handleEditRecord(record)">编辑</el-button>
                    <el-button type="danger" size="small" @click="handleDeleteRecord(record.id)">删除</el-button>
                  </div>
                </div>
                
                <div class="record-content">
                  <div class="record-item">
                    <span class="record-label">记录日期：</span>
                    <span class="record-value">{{ formatDate(record.recordDate) }}</span>
                  </div>
                  
                  <div v-if="record.type === 'checkup'" class="record-item">
                    <span class="record-label">体检项目：</span>
                    <span class="record-value">{{ record.checkupItems || '-' }}</span>
                  </div>
                  
                  <div v-if="record.type === 'disease'" class="record-item">
                    <span class="record-label">疾病名称：</span>
                    <span class="record-value">{{ record.diseaseName || '-' }}</span>
                  </div>
                  
                  <div v-if="record.type === 'allergy'" class="record-item">
                    <span class="record-label">过敏原：</span>
                    <span class="record-value">{{ record.allergySource || '-' }}</span>
                  </div>
                  
                  <div class="record-item">
                    <span class="record-label">描述：</span>
                    <span class="record-value">{{ record.description || '-' }}</span>
                  </div>
                  
                  <div class="record-item">
                    <span class="record-label">处理方案：</span>
                    <span class="record-value">{{ record.treatment || '-' }}</span>
                  </div>
                  
                  <div class="record-item">
                    <span class="record-label">备注：</span>
                    <span class="record-value">{{ record.notes || '-' }}</span>
                  </div>
                </div>
                
                <!-- 医生信息 -->
                <div class="record-footer">
                  <span class="doctor-info">医生：{{ record.doctorName || '-' }}</span>
                  <span class="hospital-info">医院：{{ record.hospitalName || '-' }}</span>
                </div>
                
                <!-- 照片展示 -->
                <div v-if="record.images && record.images.length > 0" class="record-images">
                  <h5>相关照片：</h5>
                  <div class="image-grid">
                    <el-image
                      v-for="(img, index) in record.images"
                      :key="index"
                      :src="img"
                      :preview-src-list="record.images"
                      class="record-image"
                      style="width: 100px; height: 100px"
                    />
                  </div>
                </div>
              </el-card>
            </el-timeline-item>
          </el-timeline>
        </div>
        
        <div v-else class="empty-records">
          <el-empty description="暂无健康记录" />
        </div>
      </el-card>
    </div>

    <!-- 添加/编辑健康记录对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEditMode ? '编辑健康记录' : '添加健康记录'"
      width="700px"
      @close="handleDialogClose"
    >
      <el-form
        ref="recordFormRef"
        :model="recordForm"
        :rules="recordFormRules"
        label-width="100px"
      >
        <el-form-item label="记录类型" prop="type">
          <el-select v-model="recordForm.type" placeholder="请选择记录类型">
            <el-option label="体检" value="checkup" />
            <el-option label="疾病" value="disease" />
            <el-option label="过敏" value="allergy" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="记录日期" prop="recordDate">
          <el-date-picker
            v-model="recordForm.recordDate"
            type="date"
            placeholder="选择日期"
            style="width: 100%"
          />
        </el-form-item>
        
        <!-- 条件显示不同类型的表单字段 -->
        <el-form-item v-if="recordForm.type === 'checkup'" label="体检项目" prop="checkupItems">
          <el-input v-model="recordForm.checkupItems" placeholder="请输入体检项目" />
        </el-form-item>
        
        <el-form-item v-if="recordForm.type === 'disease'" label="疾病名称" prop="diseaseName">
          <el-input v-model="recordForm.diseaseName" placeholder="请输入疾病名称" />
        </el-form-item>
        
        <el-form-item v-if="recordForm.type === 'allergy'" label="过敏原" prop="allergySource">
          <el-input v-model="recordForm.allergySource" placeholder="请输入过敏原" />
        </el-form-item>
        
        <el-form-item label="描述" prop="description">
          <el-input v-model="recordForm.description" type="textarea" :rows="3" placeholder="请详细描述健康情况" />
        </el-form-item>
        
        <el-form-item label="处理方案" prop="treatment">
          <el-input v-model="recordForm.treatment" type="textarea" :rows="2" placeholder="请输入处理方案" />
        </el-form-item>
        
        <el-form-item label="医生姓名">
          <el-input v-model="recordForm.doctorName" placeholder="请输入医生姓名" />
        </el-form-item>
        
        <el-form-item label="医院名称">
          <el-input v-model="recordForm.hospitalName" placeholder="请输入医院名称" />
        </el-form-item>
        
        <el-form-item label="照片上传">
          <el-upload
            v-model:file-list="imageFileList"
            :action="'#'"
            :auto-upload="false"
            :on-change="handleImageChange"
            list-type="picture-card"
            multiple
            :limit="5"
          >
            <el-icon><Plus /></el-icon>
            <template #tip>
              <div class="el-upload__tip">
                最多上传5张图片
              </div>
            </template>
          </el-upload>
        </el-form-item>
        
        <el-form-item label="备注">
          <el-input v-model="recordForm.notes" type="textarea" :rows="2" placeholder="请输入备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="handleDialogClose">取消</el-button>
        <el-button type="primary" @click="handleFormSubmit">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox, ElEmpty } from 'element-plus'
import type { UploadFile } from '@element-plus/components/upload'
import { Plus } from '@element-plus/icons-vue'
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
const currentPet = ref<Pet | null>(null)
const dialogVisible = ref(false)
const isEditMode = ref(false)
const recordFormRef = ref()
const imageFileList = ref<UploadFile[]>([])

// 搜索表单
const searchForm = reactive({
  petId: 0,
  recordType: ''
})

// 健康记录类型定义
interface HealthRecord {
  id: number
  petId: number
  type: 'checkup' | 'disease' | 'allergy' | 'other'
  recordDate: string
  checkupItems?: string
  diseaseName?: string
  allergySource?: string
  description: string
  treatment: string
  doctorName?: string
  hospitalName?: string
  notes?: string
  images: string[]
  createdAt: string
  updatedAt: string
}

// 健康记录表单
const recordForm = reactive<HealthRecord>({
  id: 0,
  petId: 0,
  type: 'checkup',
  recordDate: '',
  description: '',
  treatment: '',
  notes: '',
  images: [],
  createdAt: '',
  updatedAt: ''
})

// 表单验证规则
const recordFormRules = {
  type: [{ required: true, message: '请选择记录类型', trigger: 'change' }],
  recordDate: [{ required: true, message: '请选择记录日期', trigger: 'change' }],
  description: [{ required: true, message: '请输入描述', trigger: 'blur' }],
  checkupItems: [{ required: (form: any) => form.type === 'checkup', message: '请输入体检项目', trigger: 'blur' }],
  diseaseName: [{ required: (form: any) => form.type === 'disease', message: '请输入疾病名称', trigger: 'blur' }],
  allergySource: [{ required: (form: any) => form.type === 'allergy', message: '请输入过敏原', trigger: 'blur' }]
}

// 模拟健康记录数据
const healthRecords = ref<HealthRecord[]>([])

// 初始化
onMounted(() => {
  // 设置默认宠物
  if (pets.value.length > 0) {
    searchForm.petId = pets.value[0].id
    handlePetChange(pets.value[0].id)
  }
})

// 监听宠物变化
const handlePetChange = (petId: number) => {
  const pet = pets.value.find(p => p.id === petId)
  if (pet) {
    currentPet.value = pet
    // 模拟加载该宠物的健康记录
    loadPetHealthRecords(petId)
  }
}

// 加载宠物健康记录
const loadPetHealthRecords = (petId: number) => {
  // 模拟数据
  healthRecords.value = [
    {
      id: 1,
      petId: petId,
      type: 'checkup',
      recordDate: '2024-01-15',
      checkupItems: '血常规、肝功能、心脏检查',
      description: '常规年度体检，整体健康状况良好',
      treatment: '建议加强运动，控制饮食',
      doctorName: '王医生',
      hospitalName: '宠物健康中心',
      notes: '体重略重，建议控制',
      images: [],
      createdAt: '2024-01-15',
      updatedAt: '2024-01-15'
    },
    {
      id: 2,
      petId: petId,
      type: 'disease',
      recordDate: '2023-11-20',
      diseaseName: '感冒',
      description: '咳嗽、打喷嚏，体温略有升高',
      treatment: '服用抗生素，注意保暖',
      doctorName: '李医生',
      hospitalName: '宠物诊所',
      notes: '3天后复诊',
      images: [],
      createdAt: '2023-11-20',
      updatedAt: '2023-11-20'
    }
  ].filter(record => !searchForm.recordType || record.type === searchForm.recordType)
}

// 搜索
const handleSearch = () => {
  if (searchForm.petId) {
    loadPetHealthRecords(searchForm.petId)
  }
}

// 重置
const handleReset = () => {
  searchForm.recordType = ''
  if (searchForm.petId) {
    loadPetHealthRecords(searchForm.petId)
  }
}

// 添加健康记录
const handleAddRecord = () => {
  if (!searchForm.petId) {
    ElMessage.warning('请先选择宠物')
    return
  }
  
  resetRecordForm()
  recordForm.petId = searchForm.petId
  isEditMode.value = false
  dialogVisible.value = true
}

// 编辑健康记录
const handleEditRecord = (record: HealthRecord) => {
  recordForm.id = record.id
  recordForm.petId = record.petId
  recordForm.type = record.type
  recordForm.recordDate = record.recordDate
  recordForm.checkupItems = record.checkupItems
  recordForm.diseaseName = record.diseaseName
  recordForm.allergySource = record.allergySource
  recordForm.description = record.description
  recordForm.treatment = record.treatment
  recordForm.doctorName = record.doctorName
  recordForm.hospitalName = record.hospitalName
  recordForm.notes = record.notes
  recordForm.images = [...record.images]
  
  // 设置图片文件列表
  imageFileList.value = record.images.map(img => ({
    url: img,
    name: `image-${Date.now()}`
  }) as UploadFile)
  
  isEditMode.value = true
  dialogVisible.value = true
}

// 删除健康记录
const handleDeleteRecord = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这条健康记录吗？', '删除记录', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error'
    })
    
    // 模拟删除
    healthRecords.value = healthRecords.value.filter(record => record.id !== id)
    ElMessage.success('健康记录删除成功')
  } catch (error) {
    // 用户取消操作
  }
}

// 图片上传处理
const handleImageChange = (file: UploadFile) => {
  // 实际项目中应该上传文件到服务器
  // 这里简单模拟
  const reader = new FileReader()
  reader.onload = (e) => {
    const imgUrl = e.target?.result as string
    // 检查是否已存在该图片
    if (!recordForm.images.includes(imgUrl)) {
      recordForm.images.push(imgUrl)
    }
  }
  reader.readAsDataURL(file.raw as File)
}

// 表单提交
const handleFormSubmit = async () => {
  if (!recordFormRef.value) return
  
  try {
    await recordFormRef.value.validate()
    
    if (isEditMode.value) {
      // 模拟更新
      const index = healthRecords.value.findIndex(r => r.id === recordForm.id)
      if (index > -1) {
        healthRecords.value[index] = { ...recordForm }
      }
      ElMessage.success('健康记录更新成功')
    } else {
      // 模拟创建
      const newRecord: HealthRecord = {
        ...recordForm,
        id: Date.now(),
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0]
      }
      healthRecords.value.unshift(newRecord)
      ElMessage.success('健康记录添加成功')
    }
    
    handleDialogClose()
  } catch (error) {
    ElMessage.error(isEditMode.value ? '更新健康记录失败' : '添加健康记录失败')
  }
}

// 关闭对话框
const handleDialogClose = () => {
  dialogVisible.value = false
  if (recordFormRef.value) {
    recordFormRef.value.resetFields()
  }
  resetRecordForm()
  imageFileList.value = []
}

// 重置记录表单
const resetRecordForm = () => {
  Object.assign(recordForm, {
    id: 0,
    petId: searchForm.petId || 0,
    type: 'checkup',
    recordDate: new Date().toISOString().split('T')[0],
    checkupItems: '',
    diseaseName: '',
    allergySource: '',
    description: '',
    treatment: '',
    doctorName: '',
    hospitalName: '',
    notes: '',
    images: []
  })
}

// 导出记录
const handleExportRecords = () => {
  ElMessage.success('导出功能开发中')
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

// 获取宠物类型文本
const getPetTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    dog: '狗狗',
    cat: '猫咪',
    other: '其他'
  }
  return typeMap[type] || type
}

// 获取记录类型文本
const getRecordTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    checkup: '体检记录',
    disease: '疾病记录',
    allergy: '过敏记录',
    other: '其他记录'
  }
  return typeMap[type] || type
}

// 获取记录类型标签颜色
const getRecordTypeTag = (type: string) => {
  const typeMap: Record<string, string> = {
    checkup: 'success',
    disease: 'danger',
    allergy: 'warning',
    other: 'info'
  }
  return typeMap[type] || 'info'
}
</script>

<style scoped>
.health-records {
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

.pet-selector-card {
  margin-bottom: 20px;
}

.pet-info-card {
  margin-bottom: 20px;
}

.pet-basic-info {
  display: flex;
  align-items: center;
  gap: 20px;
}

.pet-avatar {
  background-color: #f0f2f5;
}

.pet-details h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
  font-weight: 600;
  color: #333;
}

.pet-details p {
  margin: 0 0 4px 0;
  font-size: 14px;
  color: #606266;
}

.pet-health-status {
  margin-left: auto;
}

.records-container {
  margin-bottom: 20px;
}

.records-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.timeline-container {
  padding: 20px 0;
}

.record-card {
  margin-bottom: 10px;
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.record-header h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.record-content {
  margin-bottom: 15px;
}

.record-item {
  display: flex;
  margin-bottom: 8px;
  line-height: 1.6;
}

.record-label {
  width: 100px;
  font-weight: 500;
  color: #606266;
}

.record-value {
  flex: 1;
  color: #333;
  word-break: break-word;
}

.record-footer {
  display: flex;
  justify-content: space-between;
  padding-top: 10px;
  border-top: 1px solid #ebeef5;
  color: #909399;
  font-size: 13px;
}

.record-images {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #ebeef5;
}

.record-images h5 {
  margin: 0 0 10px 0;
  font-size: 14px;
  font-weight: 500;
  color: #606266;
}

.image-grid {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.record-image {
  border-radius: 4px;
}

.empty-records {
  padding: 60px 0;
}

/* 响应式设计 */
@media screen and (max-width: 768px) {
  .health-records {
    padding: 10px;
  }
  
  .header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .pet-basic-info {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .pet-health-status {
    margin-left: 0;
    margin-top: 10px;
  }
  
  .record-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .record-footer {
    flex-direction: column;
    gap: 5px;
  }
}
</style>