<template>
  <div class="pet-management">
    <div class="header">
      <h2>宠物管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleCreatePet">
          <el-icon><Plus /></el-icon>新增宠物
        </el-button>
        <el-button @click="handleExportPets">
          <el-icon><Download /></el-icon>导出宠物
        </el-button>
        <el-upload
          class="upload-btn"
          action="#"
          :auto-upload="false"
          :on-change="handleFileChange"
          :show-file-list="false"
        >
          <el-button>
            <el-icon><Upload /></el-icon>导入宠物
          </el-button>
        </el-upload>
      </div>
    </div>

    <!-- 搜索筛选区域 -->
    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true" label-width="80px">
        <el-form-item label="宠物名称">
          <el-input v-model="searchForm.name" placeholder="请输入宠物名称" />
        </el-form-item>
        <el-form-item label="宠物类型">
          <el-select v-model="searchForm.type" placeholder="请选择宠物类型">
            <el-option label="全部" value="" />
            <el-option label="狗狗" value="dog" />
            <el-option label="猫咪" value="cat" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="客户姓名">
          <el-input v-model="searchForm.customerName" placeholder="请输入客户姓名" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 宠物列表 -->
    <el-card class="pet-table-card">
      <el-table
        v-loading="petStore.loading"
        :data="petStore.petList"
        @selection-change="handleSelectionChange"
        style="width: 100%"
        @row-click="handleRowClick"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="宠物ID" width="80" />
        <el-table-column label="宠物信息" min-width="180">
          <template #default="scope">
            <div class="pet-info">
              <el-avatar 
                :size="40" 
                :src="scope.row.avatar || ''" 
                class="pet-avatar"
              >
                {{ scope.row.name.charAt(0) }}
              </el-avatar>
              <div class="pet-details">
                <div class="pet-name">{{ scope.row.name }}</div>
                <div class="pet-meta">{{ getPetTypeText(scope.row.type) }} · {{ scope.row.breed }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="age" label="年龄" width="80" />
        <el-table-column prop="gender" label="性别" width="80">
          <template #default="scope">
            <el-tag :type="scope.row.gender === 'male' ? 'primary' : 'success'">
              {{ scope.row.gender === 'male' ? '公' : '母' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="weight" label="体重(kg)" width="100" />
        <el-table-column prop="color" label="毛色" width="100" />
        <el-table-column label="客户信息" min-width="150">
          <template #default="scope">
            <div class="customer-info">
              <div class="customer-name">{{ scope.row.customerName || '-' }}</div>
              <div class="customer-phone">{{ scope.row.customerPhone || '-' }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="healthStatus" label="健康状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.healthStatus === 'healthy' ? 'success' : 'warning'">
              {{ scope.row.healthStatus === 'healthy' ? '健康' : '需注意' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="handleViewPet(scope.row)">查看详情</el-button>
            <el-button type="primary" size="small" @click="handleEditPet(scope.row)">编辑</el-button>
            <el-button type="danger" size="small" @click="handleDeletePet(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="petStore.currentPage"
          v-model:page-size="petStore.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="petStore.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 宠物信息对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      @close="handleDialogClose"
    >
      <el-form
        ref="petFormRef"
        :model="petForm"
        :rules="petFormRules"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="宠物名称" prop="name">
              <el-input v-model="petForm.name" placeholder="请输入宠物名称" />
            </el-form-item>
            <el-form-item label="宠物类型" prop="type">
              <el-select v-model="petForm.type" placeholder="请选择宠物类型">
                <el-option label="狗狗" value="dog" />
                <el-option label="猫咪" value="cat" />
                <el-option label="其他" value="other" />
              </el-select>
            </el-form-item>
            <el-form-item label="品种" prop="breed">
              <el-input v-model="petForm.breed" placeholder="请输入宠物品种" />
            </el-form-item>
            <el-form-item label="年龄" prop="age">
              <el-input v-model.number="petForm.age" type="number" placeholder="请输入年龄" />
            </el-form-item>
            <el-form-item label="性别" prop="gender">
              <el-radio-group v-model="petForm.gender">
                <el-radio label="male">公</el-radio>
                <el-radio label="female">母</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="体重(kg)" prop="weight">
              <el-input v-model.number="petForm.weight" type="number" step="0.1" placeholder="请输入体重" />
            </el-form-item>
            <el-form-item label="毛色" prop="color">
              <el-input v-model="petForm.color" placeholder="请输入毛色" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="照片上传">
              <el-upload
                :action="'#'"
                :auto-upload="false"
                :on-change="handleAvatarChange"
                list-type="picture-card"
                :limit="1"
                :file-list="avatarFileList"
              >
                <el-icon><Plus /></el-icon>
                <template #tip>
                  <div class="el-upload__tip">
                    只能上传一张图片
                  </div>
                </template>
              </el-upload>
            </el-form-item>
            <el-form-item label="客户姓名" prop="customerId">
              <el-select v-model="petForm.customerId" placeholder="请选择客户" filterable>
                <el-option
                  v-for="customer in customers"
                  :key="customer.id"
                  :label="`${customer.name} (${customer.phone})`"
                  :value="customer.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="特殊习性">
              <el-input v-model="petForm.habits" type="textarea" :rows="3" placeholder="请输入宠物的特殊习性或注意事项" />
            </el-form-item>
            <el-form-item label="健康状态">
              <el-select v-model="petForm.healthStatus">
                <el-option label="健康" value="healthy" />
                <el-option label="需注意" value="needs_attention" />
              </el-select>
            </el-form-item>
            <el-form-item label="备注">
              <el-input v-model="petForm.notes" type="textarea" :rows="3" placeholder="请输入其他备注信息" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="handleDialogClose">取消</el-button>
        <el-button type="primary" @click="handleFormSubmit">提交</el-button>
      </template>
    </el-dialog>

    <!-- 宠物详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="宠物详情"
      width="700px"
    >
      <div v-if="selectedPet" class="pet-detail-content">
        <div class="detail-header">
          <el-avatar 
            :size="80" 
            :src="selectedPet.avatar || ''" 
            class="detail-avatar"
          >
            {{ selectedPet.name.charAt(0) }}
          </el-avatar>
          <div class="detail-basic-info">
            <h3>{{ selectedPet.name }}</h3>
            <p class="pet-breed">{{ getPetTypeText(selectedPet.type) }} · {{ selectedPet.breed }}</p>
            <p class="pet-meta">
              {{ selectedPet.gender === 'male' ? '公' : '母' }} · {{ selectedPet.age }}岁 · {{ selectedPet.weight }}kg · {{ selectedPet.color }}
            </p>
          </div>
        </div>

        <el-divider />

        <div class="detail-section">
          <h4>客户信息</h4>
          <div class="detail-row">
            <span class="detail-label">客户姓名：</span>
            <span class="detail-value">{{ selectedPet.customerName || '-' }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">联系电话：</span>
            <span class="detail-value">{{ selectedPet.customerPhone || '-' }}</span>
          </div>
        </div>

        <el-divider />

        <div class="detail-section">
          <h4>健康信息</h4>
          <div class="detail-row">
            <span class="detail-label">健康状态：</span>
            <span class="detail-value">
              <el-tag :type="selectedPet.healthStatus === 'healthy' ? 'success' : 'warning'">
                {{ selectedPet.healthStatus === 'healthy' ? '健康' : '需注意' }}
              </el-tag>
            </span>
          </div>
          <div class="detail-row">
            <span class="detail-label">特殊习性：</span>
            <span class="detail-value">{{ selectedPet.habits || '-' }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">备注：</span>
            <span class="detail-value">{{ selectedPet.notes || '-' }}</span>
          </div>
        </div>

        <el-divider />

        <div class="detail-section">
          <h4>健康记录</h4>
          <el-button size="small" type="primary" @click="handleViewHealthRecords(selectedPet.id)">查看健康记录</el-button>
        </div>

        <el-divider />

        <div class="detail-section">
          <h4>疫苗记录</h4>
          <el-button size="small" type="primary" @click="handleViewVaccineRecords(selectedPet.id)">查看疫苗记录</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, ElUpload } from 'element-plus'
import type { UploadFile } from '@element-plus/components/upload'
import { Plus, Download, Upload } from '@element-plus/icons-vue'
import { usePetStore } from '@/store/modules/pet'
import type { Pet } from '@/types/pet'

// Store
const petStore = usePetStore()

// 状态
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const dialogTitle = ref('新增宠物')
const isEditMode = ref(false)
const selectedPet = ref<Pet | null>(null)
const selectedIds = ref<number[]>([])
const petFormRef = ref()
const avatarFileList = ref<UploadFile[]>([])

// 搜索表单
const searchForm = reactive({
  name: '',
  type: '',
  customerName: ''
})

// 宠物表单
const petForm = reactive({
  id: 0,
  name: '',
  type: 'dog',
  breed: '',
  age: 0,
  gender: 'male',
  weight: 0,
  color: '',
  customerId: 0,
  customerName: '',
  customerPhone: '',
  habits: '',
  healthStatus: 'healthy',
  avatar: '',
  notes: ''
})

// 表单验证规则
const petFormRules = {
  name: [{ required: true, message: '请输入宠物名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择宠物类型', trigger: 'change' }],
  breed: [{ required: true, message: '请输入宠物品种', trigger: 'blur' }],
  age: [{ required: true, message: '请输入年龄', trigger: 'blur' }],
  weight: [{ required: true, message: '请输入体重', trigger: 'blur' }],
  customerId: [{ required: true, message: '请选择客户', trigger: 'change' }]
}

// 模拟客户数据
const customers = ref([
  { id: 1, name: '张三', phone: '13800138001', email: 'zhangsan@example.com' },
  { id: 2, name: '李四', phone: '13900139002', email: 'lisi@example.com' },
  { id: 3, name: '王五', phone: '13700137003', email: 'wangwu@example.com' },
  { id: 4, name: '赵六', phone: '13600136004', email: 'zhaoliu@example.com' },
  { id: 5, name: '钱七', phone: '13500135005', email: 'qianqi@example.com' }
])

// 初始化
onMounted(async () => {
  await loadPets()
})

// 加载宠物列表
const loadPets = async () => {
  try {
    await petStore.fetchPets({
      page: petStore.currentPage,
      size: petStore.pageSize,
      ...searchForm
    })
  } catch (error) {
    ElMessage.error('加载宠物列表失败')
  }
}

// 搜索
const handleSearch = () => {
  petStore.currentPage = 1
  loadPets()
}

// 重置搜索
const handleReset = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key as keyof typeof searchForm] = ''
  })
  loadPets()
}

// 分页处理
const handleSizeChange = (size: number) => {
  petStore.pageSize = size
  loadPets()
}

const handleCurrentChange = (current: number) => {
  petStore.currentPage = current
  loadPets()
}

// 选择变化
const handleSelectionChange = (selection: Pet[]) => {
  selectedIds.value = selection.map(pet => pet.id)
}

// 行点击
const handleRowClick = (row: Pet) => {
  handleViewPet(row)
}

// 新增宠物
const handleCreatePet = () => {
  resetPetForm()
  dialogTitle.value = '新增宠物'
  isEditMode.value = false
  dialogVisible.value = true
}

// 编辑宠物
const handleEditPet = (pet: Pet) => {
  petForm.id = pet.id
  petForm.name = pet.name
  petForm.type = pet.type
  petForm.breed = pet.breed
  petForm.age = pet.age
  petForm.gender = pet.gender
  petForm.weight = pet.weight
  petForm.color = pet.color
  petForm.customerId = pet.customerId
  petForm.customerName = pet.customerName
  petForm.customerPhone = pet.customerPhone
  petForm.habits = pet.habits
  petForm.healthStatus = pet.healthStatus
  petForm.avatar = pet.avatar
  petForm.notes = pet.notes

  // 设置头像
  if (pet.avatar) {
    avatarFileList.value = [{ url: pet.avatar, name: '宠物头像' } as UploadFile]
  }

  dialogTitle.value = '编辑宠物'
  isEditMode.value = true
  dialogVisible.value = true
}

// 查看宠物详情
const handleViewPet = (pet: Pet) => {
  selectedPet.value = { ...pet }
  detailDialogVisible.value = true
}

// 删除宠物
const handleDeletePet = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这只宠物吗？', '删除宠物', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error'
    })

    await petStore.deletePet(id)
    ElMessage.success('宠物删除成功')
    loadPets()
  } catch (error) {
    // 用户取消操作
  }
}

// 导出宠物
const handleExportPets = () => {
  ElMessage.success('导出功能开发中')
}

// 文件上传处理
const handleFileChange = (file: UploadFile) => {
  ElMessage.success('导入功能开发中')
}

// 头像上传处理
const handleAvatarChange = (file: UploadFile) => {
  // 实际项目中应该上传文件到服务器
  // 这里简单模拟
  const reader = new FileReader()
  reader.onload = (e) => {
    petForm.avatar = e.target?.result as string
  }
  reader.readAsDataURL(file.raw as File)
  avatarFileList.value = [file]
}

// 表单提交
const handleFormSubmit = async () => {
  if (!petFormRef.value) return

  try {
    await petFormRef.value.validate()

    // 获取客户信息
    const customer = customers.value.find(c => c.id === petForm.customerId)
    if (customer) {
      petForm.customerName = customer.name
      petForm.customerPhone = customer.phone
    }

    if (isEditMode.value) {
      await petStore.updatePet(petForm.id, petForm)
      ElMessage.success('宠物信息更新成功')
    } else {
      await petStore.createPet(petForm)
      ElMessage.success('宠物添加成功')
    }

    handleDialogClose()
    loadPets()
  } catch (error) {
    ElMessage.error(isEditMode.value ? '更新宠物信息失败' : '添加宠物失败')
  }
}

// 关闭对话框
const handleDialogClose = () => {
  dialogVisible.value = false
  if (petFormRef.value) {
    petFormRef.value.resetFields()
  }
  resetPetForm()
  avatarFileList.value = []
}

// 重置宠物表单
const resetPetForm = () => {
  Object.assign(petForm, {
    id: 0,
    name: '',
    type: 'dog',
    breed: '',
    age: 0,
    gender: 'male',
    weight: 0,
    color: '',
    customerId: 0,
    customerName: '',
    customerPhone: '',
    habits: '',
    healthStatus: 'healthy',
    avatar: '',
    notes: ''
  })
}

// 查看健康记录
const handleViewHealthRecords = (petId: number) => {
  ElMessage.success('查看健康记录功能开发中')
}

// 查看疫苗记录
const handleViewVaccineRecords = (petId: number) => {
  ElMessage.success('查看疫苗记录功能开发中')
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
</script>

<style scoped>
.pet-management {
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

.header-actions {
  display: flex;
  gap: 12px;
}

.search-card {
  margin-bottom: 20px;
}

.pet-table-card {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 宠物信息样式 */
.pet-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.pet-avatar {
  background-color: #f0f2f5;
}

.pet-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.pet-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.pet-meta {
  font-size: 14px;
  color: #909399;
}

/* 客户信息样式 */
.customer-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.customer-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.customer-phone {
  font-size: 12px;
  color: #909399;
}

/* 详情样式 */
.pet-detail-content {
  padding: 10px 0;
}

.detail-header {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.detail-avatar {
  background-color: #f0f2f5;
}

.detail-basic-info h3 {
  margin: 0 0 10px 0;
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.pet-breed {
  margin: 0 0 5px 0;
  font-size: 16px;
  color: #606266;
}

.detail-section {
  margin-bottom: 20px;
}

.detail-section h4 {
  margin: 0 0 15px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.detail-row {
  display: flex;
  margin-bottom: 12px;
  line-height: 1.6;
}

.detail-label {
  width: 100px;
  font-weight: 500;
  color: #606266;
}

.detail-value {
  flex: 1;
  color: #333;
}

/* 响应式设计 */
@media screen and (max-width: 768px) {
  .header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .header-actions {
    width: 100%;
    flex-wrap: wrap;
  }
  
  .pagination {
    justify-content: center;
  }
}
</style>