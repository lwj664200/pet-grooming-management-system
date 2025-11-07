<template>
  <div class="client-pets">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1>宠物档案</h1>
        <div class="header-actions">
          <el-button type="primary" @click="handleAddPet">添加宠物</el-button>
          <el-button @click="goToClientHome">返回首页</el-button>
        </div>
      </div>
    </div>

    <!-- 宠物列表卡片 -->
    <el-card class="pets-list-card">
      <template #header>
        <div class="card-header">
          <span>我的宠物</span>
        </div>
      </template>

      <div class="pets-grid" v-if="pets.length > 0">
        <el-card 
          v-for="pet in pets" 
          :key="pet.id" 
          class="pet-card"
          @click="selectPet(pet.id)"
          :class="{ 'selected': selectedPetId === pet.id }"
        >
          <div class="pet-content">
            <el-avatar :src="pet.avatar || ''" :size="100" class="pet-avatar">
              {{ pet.name.charAt(0) }}
            </el-avatar>
            <div class="pet-info">
              <h3 class="pet-name">{{ pet.name }}</h3>
              <div class="pet-details">
                <span class="detail-item">{{ pet.breed }}</span>
                <span class="detail-item">{{ pet.age }}岁</span>
                <span class="detail-item">{{ pet.gender === 'male' ? '公' : '母' }}</span>
              </div>
              <div class="pet-weight">
                体重：{{ pet.weight }}kg
              </div>
              <div class="pet-status">
                <el-tag :type="getStatusType(pet.healthStatus)">
                  {{ getHealthStatusText(pet.healthStatus) }}
                </el-tag>
              </div>
            </div>
            <div class="pet-actions">
              <el-button type="primary" size="small" @click.stop="viewPetDetail(pet.id)">查看详情</el-button>
              <el-button type="success" size="small" @click.stop="editPet(pet.id)">编辑</el-button>
            </div>
          </div>
        </el-card>
      </div>

      <div v-else class="empty-state">
        <el-empty description="暂无宠物信息，点击上方按钮添加">
          <el-button type="primary" @click="handleAddPet">添加宠物</el-button>
        </el-empty>
      </div>
    </el-card>

    <!-- 宠物详情与健康记录 -->
    <div v-if="selectedPet" class="pet-detail-section">
      <!-- 宠物基本信息卡片 -->
      <el-card class="pet-basic-info-card">
        <template #header>
          <div class="card-header">
            <span>基本信息</span>
          </div>
        </template>

        <div class="basic-info-content">
          <div class="info-left">
            <el-avatar :src="selectedPet.avatar || ''" :size="150" class="large-avatar">
              {{ selectedPet.name.charAt(0) }}
            </el-avatar>
            <div class="pet-main-info">
              <h2>{{ selectedPet.name }}</h2>
              <div class="info-row">
                <span class="info-label">品种：</span>
                <span class="info-value">{{ selectedPet.breed }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">年龄：</span>
                <span class="info-value">{{ selectedPet.age }}岁</span>
              </div>
              <div class="info-row">
                <span class="info-label">性别：</span>
                <span class="info-value">{{ selectedPet.gender === 'male' ? '公' : '母' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">体重：</span>
                <span class="info-value">{{ selectedPet.weight }}kg</span>
              </div>
              <div class="info-row">
                <span class="info-label">毛色：</span>
                <span class="info-value">{{ selectedPet.color }}</span>
              </div>
            </div>
          </div>
          
          <div class="info-right">
            <div class="info-group">
              <h4>健康信息</h4>
              <div class="info-row">
                <span class="info-label">健康状况：</span>
                <span class="info-value">
                  <el-tag :type="getStatusType(selectedPet.healthStatus)">
                    {{ getHealthStatusText(selectedPet.healthStatus) }}
                  </el-tag>
                </span>
              </div>
              <div class="info-row">
                <span class="info-label">过敏史：</span>
                <span class="info-value">{{ selectedPet.allergies || '无' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">特殊习性：</span>
                <span class="info-value">{{ selectedPet.habits || '无特殊记录' }}</span>
              </div>
            </div>
            
            <div class="info-group">
              <h4>其他信息</h4>
              <div class="info-row">
                <span class="info-label">创建时间：</span>
                <span class="info-value">{{ formatDate(selectedPet.createdAt) }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">上次服务：</span>
                <span class="info-value">{{ selectedPet.lastServiceDate ? formatDate(selectedPet.lastServiceDate) : '无记录' }}</span>
              </div>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 健康与服务记录 -->
      <div class="health-service-records">
        <el-card class="health-records-card">
          <template #header>
            <div class="card-header">
              <span>健康记录</span>
              <el-button type="primary" size="small" @click="addHealthRecord">添加记录</el-button>
            </div>
          </template>

          <el-tabs v-model="activeHealthTab">
            <el-tab-pane label="疫苗记录">
              <el-table :data="selectedPet.vaccineRecords" style="width: 100%">
                <el-table-column prop="vaccineName" label="疫苗名称" width="180" />
                <el-table-column prop="vaccineDate" label="接种日期" width="120">
                  <template #default="scope">
                    {{ formatDate(scope.row.vaccineDate) }}
                  </template>
                </el-table-column>
                <el-table-column prop="nextDate" label="下次接种" width="120">
                  <template #default="scope">
                    <div :class="{ 'expiring-soon': isExpiringSoon(scope.row.nextDate) }">
                      {{ formatDate(scope.row.nextDate) }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column prop="hospital" label="接种医院" width="180" />
                <el-table-column prop="doctor" label="医生" width="100" />
                <el-table-column prop="notes" label="备注" min-width="200" />
                <el-table-column label="操作" width="150" fixed="right">
                  <template #default="scope">
                    <el-button type="text" @click="editVaccineRecord(scope.row)">编辑</el-button>
                    <el-button type="text" @click="deleteVaccineRecord(scope.$index)">删除</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-tab-pane>
            
            <el-tab-pane label="驱虫记录">
              <el-table :data="selectedPet.dewormingRecords" style="width: 100%">
                <el-table-column prop="type" label="驱虫类型" width="120">
                  <template #default="scope">
                    <el-tag :type="scope.row.type === 'internal' ? 'primary' : 'success'">
                      {{ scope.row.type === 'internal' ? '体内' : '体外' }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="medicineName" label="药物名称" width="180" />
                <el-table-column prop="dewormingDate" label="驱虫日期" width="120">
                  <template #default="scope">
                    {{ formatDate(scope.row.dewormingDate) }}
                  </template>
                </el-table-column>
                <el-table-column prop="nextDate" label="下次驱虫" width="120">
                  <template #default="scope">
                    <div :class="{ 'expiring-soon': isExpiringSoon(scope.row.nextDate) }">
                      {{ formatDate(scope.row.nextDate) }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column prop="notes" label="备注" min-width="200" />
                <el-table-column label="操作" width="150" fixed="right">
                  <template #default="scope">
                    <el-button type="text" @click="editDewormingRecord(scope.row)">编辑</el-button>
                    <el-button type="text" @click="deleteDewormingRecord(scope.$index)">删除</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-tab-pane>
            
            <el-tab-pane label="体检记录">
              <el-table :data="selectedPet.checkupRecords" style="width: 100%">
                <el-table-column prop="checkupDate" label="体检日期" width="120">
                  <template #default="scope">
                    {{ formatDate(scope.row.checkupDate) }}
                  </template>
                </el-table-column>
                <el-table-column prop="hospital" label="体检医院" width="180" />
                <el-table-column prop="doctor" label="医生" width="100" />
                <el-table-column prop="weight" label="体重(kg)" width="100" />
                <el-table-column prop="temperature" label="体温(°C)" width="100" />
                <el-table-column prop="status" label="状态" width="100">
                  <template #default="scope">
                    <el-tag :type="getStatusType(scope.row.status)">
                      {{ scope.row.status }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="conclusion" label="结论" min-width="200" />
                <el-table-column label="操作" width="150" fixed="right">
                  <template #default="scope">
                    <el-button type="text" @click="editCheckupRecord(scope.row)">编辑</el-button>
                    <el-button type="text" @click="deleteCheckupRecord(scope.$index)">删除</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-tab-pane>
          </el-tabs>
        </el-card>

        <el-card class="service-records-card">
          <template #header>
            <div class="card-header">
              <span>服务记录</span>
            </div>
          </template>

          <el-table :data="selectedPet.serviceRecords" style="width: 100%">
            <el-table-column prop="serviceDate" label="服务日期" width="120">
              <template #default="scope">
                {{ formatDate(scope.row.serviceDate) }}
              </template>
            </el-table-column>
            <el-table-column prop="services" label="服务项目" min-width="180">
              <template #default="scope">
                <div v-for="(service, index) in scope.row.services" :key="index" class="service-item">
                  {{ service }}
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="stylist" label="美容师" width="100" />
            <el-table-column prop="amount" label="消费金额" width="100">
              <template #default="scope">
                ¥{{ scope.row.amount }}
              </template>
            </el-table-column>
            <el-table-column prop="store" label="门店" width="120" />
            <el-table-column prop="notes" label="备注" min-width="200" />
            <el-table-column label="操作" width="100" fixed="right">
              <template #default="scope">
                <el-button type="text" @click="viewServiceDetail(scope.row)">查看详情</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>

      <!-- 健康提醒 -->
      <el-card class="health-reminders-card" v-if="getHealthReminders(selectedPet).length > 0">
        <template #header>
          <div class="card-header">
            <span>健康提醒</span>
          </div>
        </template>

        <div class="reminders-list">
          <div 
            v-for="(reminder, index) in getHealthReminders(selectedPet)" 
            :key="index" 
            class="reminder-item"
          >
            <el-icon class="reminder-icon"><Warning /></el-icon>
            <div class="reminder-content">
              <h4>{{ reminder.title }}</h4>
              <p>{{ reminder.description }}</p>
              <div class="reminder-time">
                {{ reminder.time }}
              </div>
            </div>
            <el-button type="primary" size="small" @click="handleReminder(reminder.type, reminder.data)">处理</el-button>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 添加/编辑宠物对话框 -->
    <el-dialog
      v-model="petDialogVisible"
      :title="isEditMode ? '编辑宠物' : '添加宠物'"
      width="600px"
    >
      <el-form :model="petForm" :rules="petFormRules" ref="petFormRef">
        <div class="form-row">
          <el-form-item label="宠物姓名" prop="name" class="form-col">
            <el-input v-model="petForm.name" placeholder="请输入宠物姓名" />
          </el-form-item>
          <el-form-item label="宠物类型" prop="type" class="form-col">
            <el-select v-model="petForm.type" placeholder="请选择宠物类型">
              <el-option label="狗" value="dog" />
              <el-option label="猫" value="cat" />
              <el-option label="其他" value="other" />
            </el-select>
          </el-form-item>
        </div>
        
        <div class="form-row">
          <el-form-item label="品种" prop="breed" class="form-col">
            <el-input v-model="petForm.breed" placeholder="请输入宠物品种" />
          </el-form-item>
          <el-form-item label="年龄(岁)" prop="age" class="form-col">
            <el-input-number v-model="petForm.age" :min="0" :max="20" placeholder="请输入年龄" />
          </el-form-item>
        </div>
        
        <div class="form-row">
          <el-form-item label="性别" prop="gender" class="form-col">
            <el-radio-group v-model="petForm.gender">
              <el-radio label="male">公</el-radio>
              <el-radio label="female">母</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="体重(kg)" prop="weight" class="form-col">
            <el-input-number v-model="petForm.weight" :min="0" :step="0.1" placeholder="请输入体重" />
          </el-form-item>
        </div>
        
        <div class="form-row">
          <el-form-item label="毛色" prop="color" class="form-col">
            <el-input v-model="petForm.color" placeholder="请输入毛色" />
          </el-form-item>
          <el-form-item label="健康状况" prop="healthStatus" class="form-col">
            <el-select v-model="petForm.healthStatus" placeholder="请选择健康状况">
              <el-option label="良好" value="good" />
              <el-option label="一般" value="normal" />
              <el-option label="需要关注" value="attention" />
            </el-select>
          </el-form-item>
        </div>
        
        <el-form-item label="过敏史" prop="allergies">
          <el-input v-model="petForm.allergies" placeholder="如有过敏史请输入" />
        </el-form-item>
        
        <el-form-item label="特殊习性" prop="habits">
          <el-input v-model="petForm.habits" type="textarea" :rows="3" placeholder="请描述宠物的特殊习性" />
        </el-form-item>
        
        <el-form-item label="宠物照片">
          <el-upload
            class="avatar-uploader"
            action=""
            :show-file-list="false"
            :on-success="handleAvatarSuccess"
            :auto-upload="false"
            :on-change="handleAvatarChange"
          >
            <img v-if="petForm.avatar" :src="petForm.avatar" class="avatar" />
            <i v-else class="el-icon-plus avatar-uploader-icon"></i>
          </el-upload>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closePetDialog">取消</el-button>
          <el-button type="primary" @click="submitPetForm">
            {{ isEditMode ? '更新' : '添加' }}
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, ElEmpty } from 'element-plus'
import { Warning, Edit, Delete, Plus, Check, Close } from '@element-plus/icons-vue'

const router = useRouter()

// 宠物数据
const pets = ref([
  {
    id: 1,
    name: '旺财',
    breed: '金毛犬',
    age: 3,
    gender: 'male',
    weight: 28.5,
    color: '金黄色',
    avatar: '',
    healthStatus: 'healthy',
    allergies: '无',
    habits: '喜欢户外运动',
    createdAt: '2023-06-15',
    lastServiceDate: '2024-01-18',
    vaccineRecords: [
      {
        id: 1,
        vaccineName: '狂犬疫苗',
        vaccineDate: '2023-10-15',
        nextDate: '2024-10-15',
        hospital: '宠物健康医院',
        doctor: '张医生',
        notes: '正常接种'
      },
      {
        id: 2,
        vaccineName: '四联疫苗',
        vaccineDate: '2023-09-20',
        nextDate: '2024-03-20',
        hospital: '宠物健康医院',
        doctor: '李医生',
        notes: '接种后轻微发热'
      }
    ],
    dewormingRecords: [
      {
        id: 1,
        type: 'internal',
        medicineName: '拜宠清',
        dewormingDate: '2023-12-01',
        nextDate: '2024-03-01',
        notes: '正常'
      }
    ],
    healthRecords: [
      {
        id: 1,
        date: '2023-11-10',
        doctor: '王医生',
        hospital: '宠物健康医院',
        weight: 28.0,
        temperature: 38.2,
        notes: '健康检查正常',
        suggestions: '继续保持良好喂养习惯'
      }
    ]
  },
  {
    id: 2,
    name: '咪咪',
    breed: '英短猫',
    age: 2,
    gender: 'female',
    weight: 4.5,
    color: '蓝灰色',
    avatar: '',
    healthStatus: 'healthy',
    allergies: '对海鲜过敏',
    habits: '喜欢安静环境',
    createdAt: '2023-08-20',
    lastServiceDate: '2024-01-15',
    vaccineRecords: [
      {
        id: 1,
        vaccineName: '猫三联疫苗',
        vaccineDate: '2023-09-05',
        nextDate: '2024-09-05',
        hospital: '猫咪专科医院',
        doctor: '刘医生',
        notes: '正常接种'
      }
    ],
    dewormingRecords: [
      {
        id: 1,
        type: 'external',
        medicineName: '福来恩',
        dewormingDate: '2023-11-20',
        nextDate: '2024-02-20',
        notes: '正常'
      }
    ],
    healthRecords: [
      {
        id: 1,
        date: '2023-12-05',
        doctor: '刘医生',
        hospital: '猫咪专科医院',
        weight: 4.3,
        temperature: 38.1,
        notes: '健康检查正常',
        suggestions: '增加饮水量'
      }
    ]
  }
])

// 选中的宠物
const selectedPetId = ref<number | null>(pets.value.length > 0 ? pets.value[0].id : null)
const selectedPet = computed(() => {
  return pets.value.find(pet => pet.id === selectedPetId.value) || null
})

// 标签页
const activeHealthTab = ref('0')

// 对话框相关
const petDialogVisible = ref(false)
const isEditMode = ref(false)
const editingPetId = ref<number | null>(null)
const petFormRef = ref()

// 宠物表单
const petForm = reactive({
  name: '',
  type: 'dog',
  breed: '',
  age: 1,
  gender: 'male',
  weight: 10,
  color: '',
  allergies: '',
  habits: '',
  healthStatus: 'good',
  avatar: ''
})

// 表单验证规则
const petFormRules = reactive({
  name: [
    { required: true, message: '请输入宠物姓名', trigger: 'blur' }
  ],
  breed: [
    { required: true, message: '请输入宠物品种', trigger: 'blur' }
  ],
  age: [
    { required: true, message: '请输入宠物年龄', trigger: 'blur' }
  ],
  weight: [
    { required: true, message: '请输入宠物体重', trigger: 'blur' }
  ],
  color: [
    { required: true, message: '请输入毛色', trigger: 'blur' }
  ]
})

// 选择宠物
const selectPet = (petId: number) => {
  selectedPetId.value = petId
}

// 查看宠物详情
const viewPetDetail = (petId: number) => {
  selectPet(petId)
  // 滚动到详情区域
  const element = document.querySelector('.pet-detail-section')
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' })
  }
}

// 添加宠物
const handleAddPet = () => {
  isEditMode.value = false
  editingPetId.value = null
  // 重置表单
  Object.assign(petForm, {
    name: '',
    type: 'dog',
    breed: '',
    age: 1,
    gender: 'male',
    weight: 10,
    color: '',
    allergies: '',
    habits: '',
    healthStatus: 'good',
    avatar: ''
  })
  petDialogVisible.value = true
}

// 编辑宠物
const editPet = (petId: number) => {
  isEditMode.value = true
  editingPetId.value = petId
  const pet = pets.value.find(p => p.id === petId)
  if (pet) {
    Object.assign(petForm, {
      name: pet.name,
      type: pet.type,
      breed: pet.breed,
      age: pet.age,
      gender: pet.gender,
      weight: pet.weight,
      color: pet.color,
      allergies: pet.allergies,
      habits: pet.habits,
      healthStatus: pet.healthStatus,
      avatar: pet.avatar
    })
    petDialogVisible.value = true
  }
}

// 关闭宠物对话框
const closePetDialog = () => {
  petDialogVisible.value = false
}

// 提交宠物表单
const submitPetForm = () => {
  if (petFormRef.value) {
    petFormRef.value.validate((valid: boolean) => {
      if (valid) {
        if (isEditMode.value && editingPetId.value) {
          // 更新宠物
          const index = pets.value.findIndex(p => p.id === editingPetId.value)
          if (index !== -1) {
            pets.value[index] = {
              ...pets.value[index],
              ...petForm
            }
            ElMessage.success('宠物信息更新成功')
          }
        } else {
          // 添加新宠物
          const newPet = {
            id: Date.now(),
            ...petForm,
            createdAt: new Date().toISOString().split('T')[0],
            lastServiceDate: undefined,
            vaccineRecords: [],
            dewormingRecords: [],
            checkupRecords: [],
            serviceRecords: []
          }
          pets.value.push(newPet)
          // 自动选中新添加的宠物
          selectedPetId.value = newPet.id
          ElMessage.success('宠物添加成功')
        }
        petDialogVisible.value = false
      }
    })
  }
}

// 处理头像上传
const handleAvatarSuccess = (response: any, file: any) => {
  petForm.avatar = URL.createObjectURL(file.raw)
}

// 处理头像变化
const handleAvatarChange = (file: any) => {
  petForm.avatar = URL.createObjectURL(file.raw)
}

// 添加健康记录 (保留完整实现，移除上面的占位实现)

// 编辑疫苗记录
const editVaccineRecord = (record: any) => {
  ElMessage.info('功能开发中...')
}

// 删除疫苗记录
const deleteVaccineRecord = (index: number) => {
  ElMessageBox.confirm('确定要删除该疫苗记录吗？', '确认删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    if (selectedPet.value) {
      selectedPet.value.vaccineRecords.splice(index, 1)
      ElMessage.success('记录已删除')
    }
  })
}

// 编辑驱虫记录
const editDewormingRecord = (record: any) => {
  // 这里可以实现编辑驱虫记录的对话框
  ElMessage.info('编辑驱虫记录功能待实现')
}

// 删除驱虫记录
const deleteDewormingRecord = (index: number) => {
  if (!selectedPet.value) return
  
  ElMessageBox.confirm('确定要删除这条驱虫记录吗？', '确认删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    if (selectedPet.value) {
      selectedPet.value.dewormingRecords.splice(index, 1)
      ElMessage.success('删除成功')
    }
  }).catch(() => {
    // 取消删除
  })
}

// 编辑健康记录
const editHealthRecord = (record: any) => {
  // 这里可以实现编辑健康记录的对话框
  ElMessage.info('编辑健康记录功能待实现')
}

// 删除健康记录
const deleteHealthRecord = (index: number) => {
  if (!selectedPet.value) return
  
  ElMessageBox.confirm('确定要删除这条健康记录吗？', '确认删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    if (selectedPet.value && selectedPet.value.healthRecords) {
      selectedPet.value.healthRecords.splice(index, 1)
      ElMessage.success('删除成功')
    }
  }).catch(() => {
    // 取消删除
  })
}

// 编辑体检记录
const editCheckupRecord = (record: any) => {
  ElMessage.info('功能开发中...')
}

// 删除体检记录
const deleteCheckupRecord = (index: number) => {
  ElMessageBox.confirm('确定要删除该体检记录吗？', '确认删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    if (selectedPet.value) {
      selectedPet.value.checkupRecords.splice(index, 1)
      ElMessage.success('记录已删除')
    }
  })
}

// 查看服务详情
const viewServiceDetail = (record: any) => {
  ElMessage.info('功能开发中...')
}

// 处理健康提醒
const handleReminder = (type: string, data: any) => {
  ElMessage.success('提醒已处理')
}

// 获取健康提醒
const getHealthReminders = (pet: any) => {
  const reminders = []
  const today = new Date()
  const thirtyDaysLater = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)
  
  // 检查疫苗记录
  if (pet.vaccineRecords) {
    pet.vaccineRecords.forEach((record: any) => {
      const nextDate = new Date(record.nextDate)
      if (nextDate <= thirtyDaysLater && nextDate >= today) {
        reminders.push({
          title: `${record.vaccineName}即将到期`,
          description: `您的宠物${pet.name}需要在${formatDate(record.nextDate)}前接种${record.vaccineName}`,
          time: formatDate(record.nextDate),
          type: 'vaccine',
          data: record
        })
      }
    })
  }
  
  // 检查驱虫记录
  if (pet.dewormingRecords) {
    pet.dewormingRecords.forEach((record: any) => {
      const nextDate = new Date(record.nextDate)
      if (nextDate <= thirtyDaysLater && nextDate >= today) {
        reminders.push({
          title: `${record.type === 'internal' ? '体内' : '体外'}驱虫即将到期`,
          description: `您的宠物${pet.name}需要在${formatDate(record.nextDate)}前进行${record.type === 'internal' ? '体内' : '体外'}驱虫`,
          time: formatDate(record.nextDate),
          type: 'deworming',
          data: record
        })
      }
    })
  }
  
  return reminders
}

// 判断是否即将到期（7天内）
const isExpiringSoon = (dateStr: string) => {
  const date = new Date(dateStr)
  const today = new Date()
  const sevenDaysLater = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
  return date <= sevenDaysLater && date >= today
}

// 格式化日期
const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'  // 使用'-'代替空字符串更一致
  return dateStr.split('T')[0]
}

// 获取状态类型
const getStatusType = (status: string) => {
  switch(status) {
    case 'good':
    case '健康':
    case 'success':
    case 'healthy':
      return 'success'
    case 'normal':
    case 'primary':
      return 'primary'
    case 'attention':
    case 'warning':
      return 'warning'
    case 'danger':
    case 'ill':
      return 'danger'
    default:
      return 'info'
  }
}

// 获取健康状态文本
const getHealthStatusText = (status: string) => {
  switch(status) {
    case 'good': return '良好'
    case 'normal': return '一般'
    case 'attention': return '需要关注'
    case 'healthy': return '健康'
    case 'warning': return '需关注'
    case 'ill': return '不适'
    default: return status
  }
}

// 注意：上面已经定义了isExpiringSoon和formatDate函数，这里不再重复定义
// 使用统一的日期格式化和到期检查逻辑

// 添加健康记录
const addHealthRecord = () => {
  if (!selectedPet.value) return
  
  const newRecord = {
    id: Date.now(),
    date: new Date().toISOString().split('T')[0],
    doctor: '',
    hospital: '',
    weight: selectedPet.value.weight,
    temperature: 38.0,
    notes: '',
    suggestions: ''
  }
  
  if (!selectedPet.value.healthRecords) {
    selectedPet.value.healthRecords = []
  }
  
  selectedPet.value.healthRecords.unshift(newRecord)
  ElMessage.success('健康记录添加成功')
}

// 返回客户端首页
const goToClientHome = () => {
  router.push('/client')
}

// 页面加载
onMounted(() => {
  console.log('宠物档案页面加载完成')
})
</script>

<style scoped>
.client-pets {
  padding: 20px;
}

.page-header {
  margin-bottom: 30px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-content h1 {
  margin: 0;
  color: #303133;
}

/* 宠物列表 */
.pets-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}

.pet-card {
  cursor: pointer;
  transition: all 0.3s ease;
}

.pet-card:hover,
.pet-card.selected {
  transform: translateY(-5px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.1);
}

.pet-card.selected {
  border-color: #409eff;
}

.pet-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 20px 0;
}

.pet-avatar {
  margin-bottom: 15px;
}

.pet-name {
  margin: 0 0 10px 0;
  color: #303133;
  font-size: 20px;
}

.pet-details {
  display: flex;
  gap: 15px;
  margin-bottom: 10px;
  color: #606266;
}

.detail-item {
  font-size: 14px;
}

.pet-weight {
  color: #909399;
  font-size: 14px;
  margin-bottom: 10px;
}

.pet-status {
  margin-bottom: 15px;
}

.pet-actions {
  display: flex;
  gap: 10px;
}

.empty-state {
  padding: 60px 0;
}

/* 宠物详情 */
.pet-detail-section {
  margin-top: 40px;
}

.basic-info-content {
  display: flex;
  gap: 40px;
}

.info-left {
  display: flex;
  align-items: center;
  gap: 30px;
}

.large-avatar {
  border: 3px solid #e4e7ed;
}

.pet-main-info h2 {
  margin: 0 0 20px 0;
  color: #303133;
}

.info-row {
  display: flex;
  margin-bottom: 15px;
}

.info-label {
  width: 80px;
  color: #606266;
}

.info-value {
  color: #303133;
}

.info-right {
  flex: 1;
}

.info-group {
  margin-bottom: 30px;
}

.info-group h4 {
  margin: 0 0 15px 0;
  color: #303133;
}

/* 健康与服务记录 */
.health-service-records {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-top: 20px;
}

/* 健康提醒 */
.reminders-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.reminder-item {
  display: flex;
  align-items: flex-start;
  gap: 15px;
  padding: 15px;
  background-color: #fdf6ec;
  border-radius: 8px;
  border-left: 4px solid #e6a23c;
}

.reminder-icon {
  color: #e6a23c;
  font-size: 20px;
  margin-top: 2px;
}

.reminder-content {
  flex: 1;
}

.reminder-content h4 {
  margin: 0 0 5px 0;
  color: #303133;
  font-size: 16px;
}

.reminder-content p {
  margin: 0 0 10px 0;
  color: #606266;
  font-size: 14px;
}

.reminder-time {
  color: #909399;
  font-size: 12px;
}

/* 表单样式 */
.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.form-col {
  width: 100%;
}

/* 头像上传 */
.avatar-uploader .el-upload {
  border: 1px dashed #dcdfe6;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: border-color 0.3s;
}

.avatar-uploader .el-upload:hover {
  border-color: #409eff;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #c0c4cc;
  width: 120px;
  height: 120px;
  line-height: 120px;
  text-align: center;
}

.avatar {
  width: 120px;
  height: 120px;
  display: block;
}

/* 表格样式 */
.service-item {
  padding: 2px 0;
}

.expiring-soon {
  color: #f56c6c;
  font-weight: bold;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .health-service-records {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .pets-grid {
    grid-template-columns: 1fr;
  }
  
  .basic-info-content {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  
  .info-left {
    flex-direction: column;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .info-row {
    flex-direction: column;
  }
  
  .info-label {
    width: auto;
    margin-bottom: 5px;
  }
}
</style>