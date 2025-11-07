<template>
  <div class="customer-management">
    <div class="page-header">
      <h1>客户管理</h1>
      <div class="header-actions">
        <el-input
          v-model="searchQuery"
          placeholder="搜索客户姓名/电话"
          prefix-icon="el-icon-search"
          clearable
          class="search-input"
          @keyup.enter="handleSearch"
        />
        <el-button
          type="primary"
          icon="el-icon-Plus"
          @click="handleAddCustomer"
        >
          新增客户
        </el-button>
      </div>
    </div>
    
    <el-card shadow="hover" class="content-card">
      <!-- 工具栏 -->
      <div class="toolbar">
        <div class="filter-group">
          <el-select
            v-model="filterOptions.memberLevel"
            placeholder="会员等级"
            clearable
            class="filter-select"
          >
            <el-option label="普通会员" value="normal" />
            <el-option label="银卡会员" value="silver" />
            <el-option label="金卡会员" value="gold" />
            <el-option label="钻石会员" value="diamond" />
          </el-select>
          
          <el-date-picker
            v-model="filterOptions.registrationDate"
            type="daterange"
            range-separator="至"
            start-placeholder="注册开始日期"
            end-placeholder="注册结束日期"
            class="filter-date"
          />
          
          <el-button type="primary" @click="handleSearch">
            查询
          </el-button>
          
          <el-button @click="resetFilters">
            重置
          </el-button>
        </div>
        
        <div class="batch-actions">
          <el-button
            type="danger"
            icon="el-icon-delete"
            :disabled="selectedCustomers.length === 0"
            @click="handleBatchDelete"
          >
            批量删除
          </el-button>
          <el-button
            type="info"
            icon="el-icon-download"
            @click="exportCustomerData"
          >
            导出数据
          </el-button>
        </div>
      </div>
      
      <!-- 客户列表 -->
      <el-table
        v-loading="loading"
        :data="customersList"
        style="width: 100%"
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" min-width="55" />
        <el-table-column prop="id" label="客户ID" min-width="80" show-overflow-tooltip />
        <el-table-column prop="name" label="客户姓名" min-width="100" show-overflow-tooltip>
          <template #default="scope">
            <div class="customer-info">
              <el-avatar :size="36" :src="scope.row.avatar">
                {{ scope.row.name.charAt(0) }}
              </el-avatar>
              <span>{{ scope.row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="联系电话" min-width="120" show-overflow-tooltip />
        <el-table-column prop="email" label="电子邮箱" min-width="150" show-overflow-tooltip />
        <el-table-column prop="memberLevel" label="会员等级" min-width="100">
          <template #default="scope">
            <el-tag :type="getMemberLevelType(scope.row.memberLevel)">
              {{ getMemberLevelText(scope.row.memberLevel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="points" label="积分" min-width="80" show-overflow-tooltip />
        <el-table-column prop="petCount" label="宠物数量" min-width="100" show-overflow-tooltip />
        <el-table-column prop="registrationDate" label="注册日期" min-width="150">
          <template #default="scope">
            {{ formatDate(scope.row.registrationDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="lastVisitDate" label="最近到店" min-width="150" show-overflow-tooltip>
          <template #default="scope">
            {{ scope.row.lastVisitDate ? formatDate(scope.row.lastVisitDate) : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="350" align="center">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleViewCustomer(scope.row)">
              详情
            </el-button>
            <el-button type="success" size="small" @click="handleEditCustomer(scope.row)">
              编辑
            </el-button>
            <el-button type="info" size="small" @click="handleUpdatePoints(scope.row)">
              更新积分
            </el-button>
            <el-button type="warning" size="small" @click="handleManagePets(scope.row)">
              宠物管理
            </el-button>
            <el-button type="danger" size="small" @click="handleDeleteCustomer(scope.row.id)">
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
    
    <!-- 客户详情对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form
      ref="customerFormRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      :disabled="dialogType === 'view'"
    >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户姓名" prop="name">
              <el-input v-model="formData.name" placeholder="请输入客户姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="formData.phone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="电子邮箱" prop="email">
              <el-input v-model="formData.email" placeholder="请输入电子邮箱" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="会员等级" prop="memberLevel">
              <el-select v-model="formData.memberLevel" placeholder="请选择会员等级">
                <el-option label="普通会员" value="normal" />
                <el-option label="银卡会员" value="silver" />
                <el-option label="金卡会员" value="gold" />
                <el-option label="钻石会员" value="diamond" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="积分" prop="points">
              <el-input-number
                v-model="formData.points"
                :min="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="注册日期" prop="registrationDate">
              <el-date-picker
                v-model="formData.registrationDate"
                type="date"
                placeholder="请选择注册日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="客户地址" prop="address">
              <el-input
                v-model="formData.address"
                type="textarea"
                placeholder="请输入客户地址"
                rows="2"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="头像" prop="avatar">
          <el-upload
            class="avatar-uploader"
            action="#"
            :show-file-list="false"
            :on-change="(file) => handleAvatarUpload(file.raw as File)"
            :auto-upload="false"
          >
            <img v-if="formData.avatar" :src="formData.avatar" class="avatar" />
            <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        <el-form-item label="备注信息" prop="remark">
          <el-input
            v-model="formData.remark"
            type="textarea"
            placeholder="请输入备注信息"
            rows="3"
          />
        </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">关闭</el-button>
          <template v-if="dialogType !== 'view'">
            <el-button type="primary" @click="handleSubmit">
              {{ dialogType === 'add' ? '添加' : '更新' }}
            </el-button>
          </template>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from '@element-plus/components/form'
import axios from 'axios'

// 类型定义
interface Customer {
  id: number
  name: string
  phone: string
  email?: string
  memberLevel: string
  points: number
  petCount: number
  registrationDate: string
  lastVisitDate?: string
  address?: string
  remark?: string
  avatar?: string
}

interface FilterOptions {
  memberLevel: string
  registrationDate: [string, string] | null
}

interface Pagination {
  currentPage: number
  pageSize: number
  total: number
}

interface FormData extends Omit<Customer, 'id' | 'petCount' | 'lastVisitDate'> {}

// 响应式数据
const loading = ref(false)
const searchQuery = ref('')
const selectedCustomers = ref<number[]>([])
const dialogVisible = ref(false)
const dialogType = ref<'add' | 'edit' | 'view'>('add')
const currentCustomerId = ref<number | null>(null)
const customerFormRef = ref<FormInstance>()

// 客户详情弹窗数据
const dialogTitle = computed(() => {
  if (dialogType.value === 'add') return '新增客户'
  if (dialogType.value === 'edit') return '编辑客户'
  return '查看客户详情'
})

// 筛选选项
const filterOptions = reactive<FilterOptions>({
  memberLevel: '',
  registrationDate: null
})

// 分页配置
const pagination = reactive<Pagination>({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 表单数据
const formData = reactive<FormData>({
  name: '',
  phone: '',
  email: '',
  memberLevel: 'normal',
  points: 0,
  registrationDate: '',
  address: '',
  remark: '',
  avatar: ''
})

// 表单验证规则
// 自定义验证规则
const validateName = (rule: any, value: string, callback: Function) => {
  if (!value) {
    callback(new Error('请输入客户姓名'));
  } else if (value.length > 20) {
    callback(new Error('姓名长度不能超过20个字符'));
  } else if (/[^\u4e00-\u9fa5a-zA-Z\s·]/.test(value)) {
    callback(new Error('姓名只能包含中文、英文、空格和点号'));
  } else {
    callback();
  }
};

const validatePhone = (rule: any, value: string, callback: Function) => {
  if (!value) {
    callback(new Error('请输入联系电话'));
  } else if (!/^1[3-9]\d{9}$/.test(value)) {
    callback(new Error('请输入正确的手机号码格式'));
  } else {
    callback();
  }
};

const validateEmail = (rule: any, value: string, callback: Function) => {
  if (value && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value)) {
    callback(new Error('请输入正确的邮箱地址'));
  } else {
    callback();
  }
};

const validateAddress = (rule: any, value: string, callback: Function) => {
  if (value && value.length > 100) {
    callback(new Error('地址长度不能超过100个字符'));
  } else {
    callback();
  }
};

const validateRemark = (rule: any, value: string, callback: Function) => {
  if (value && value.length > 200) {
    callback(new Error('备注长度不能超过200个字符'));
  } else {
    callback();
  }
};

const formRules = reactive<FormRules>({
  name: [
    { required: true, trigger: 'blur' },
    { validator: validateName, trigger: 'blur' }
  ],
  phone: [
    { required: true, trigger: 'blur' },
    { validator: validatePhone, trigger: 'blur' }
  ],
  email: [
    { validator: validateEmail, trigger: 'blur' }
  ],
  memberLevel: [
    { required: true, message: '请选择会员等级', trigger: 'change' }
  ],
  registrationDate: [
    { required: true, message: '请选择注册日期', trigger: 'change' }
  ],
  address: [
    { validator: validateAddress, trigger: 'blur' }
  ],
  remark: [
    { validator: validateRemark, trigger: 'blur' }
  ],
  points: [
    { type: 'number', min: 0, message: '积分不能为负数', trigger: 'blur' }
  ]
})

// 客户数据（从API获取）
const customers = ref<Customer[]>([])

// 计算当前页显示的客户列表
const customersList = computed(() => {
  // 由于API会处理分页，这里直接返回从API获取的数据
  return customers.value
})

// 从API获取客户列表
const fetchCustomers = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize,
      keyword: searchQuery.value,
      memberLevel: filterOptions.memberLevel,
      startDate: filterOptions.registrationDate?.[0] || '',
      endDate: filterOptions.registrationDate?.[1] || ''
    }
    
    const response = await axios.get('/customers', { params })
    customers.value = response.data.data || []
    pagination.total = response.data.total || 0
  } catch (error: any) {
    console.error('获取客户列表失败:', error)
    ElMessage.error(error.response?.data?.message || '获取客户列表失败，请重试')
    customers.value = []
    pagination.total = 0
  } finally {
    loading.value = false
  }
}

// 方法
// 获取会员等级对应的标签类型
const getMemberLevelType = (level: string): string => {
  const typeMap: Record<string, string> = {
    normal: 'info',
    silver: 'primary',
    gold: 'warning',
    diamond: 'danger'
  }
  return typeMap[level] || 'info'
}

// 获取会员等级文本
const getMemberLevelText = (level: string): string => {
  const textMap: Record<string, string> = {
    normal: '普通会员',
    silver: '银卡会员',
    gold: '金卡会员',
    diamond: '钻石会员'
  }
  return textMap[level] || level
}

// 格式化日期
const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

// 处理搜索
const handleSearch = () => {
  pagination.currentPage = 1
  fetchCustomers()
}

// 重置筛选条件
const resetFilters = () => {
  searchQuery.value = ''
  filterOptions.memberLevel = ''
  filterOptions.registrationDate = null
  pagination.currentPage = 1
}

// 处理选择变化
const handleSelectionChange = (selection: Customer[]) => {
  selectedCustomers.value = selection.map(item => item.id)
}

// 处理分页大小变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.currentPage = 1
  fetchCustomers()
}

// 处理当前页变化
const handleCurrentChange = (current: number) => {
  pagination.currentPage = current
  fetchCustomers()
}

// 新增客户
const handleAddCustomer = () => {
  dialogType.value = 'add'
  // 重置表单
  Object.assign(formData, {
    name: '',
    phone: '',
    email: '',
    memberLevel: 'normal',
    points: 0,
    registrationDate: new Date().toISOString().split('T')[0],
    address: '',
    remark: '',
    avatar: ''
  })
  dialogVisible.value = true
}

// 编辑客户
const handleEditCustomer = (customer: Customer) => {
  dialogType.value = 'edit'
  currentCustomerId.value = customer.id
  // 填充表单数据
  Object.assign(formData, {
    name: customer.name,
    phone: customer.phone,
    email: customer.email || '',
    memberLevel: customer.memberLevel,
    points: customer.points,
    registrationDate: customer.registrationDate.split('T')[0],
    address: customer.address || '',
    remark: customer.remark || '',
    avatar: customer.avatar || ''
  })
  dialogVisible.value = true
}

// 查看客户详情
const handleViewCustomer = (customer: Customer) => {
  dialogType.value = 'view'
  currentCustomerId.value = customer.id
  // 填充表单数据
  Object.assign(formData, {
    name: customer.name,
    phone: customer.phone,
    email: customer.email || '',
    memberLevel: customer.memberLevel,
    points: customer.points,
    registrationDate: customer.registrationDate.split('T')[0],
    address: customer.address || '',
    remark: customer.remark || '',
    avatar: customer.avatar || ''
  })
  dialogVisible.value = true
}

// 删除单个客户
const handleDeleteCustomer = (id: number) => {
  ElMessageBox.confirm('确定要删除该客户吗？此操作不可撤销。', '确认删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      // 调用后端API删除客户
      await axios.delete(`/customers/${id}`)
      ElMessage.success('客户删除成功')
      // 重新加载客户列表
      fetchCustomers()
    } catch (error: any) {
      console.error('删除客户失败:', error)
      ElMessage.error(error.response?.data?.message || '删除失败，请重试')
    }
  }).catch(() => {
    // 取消删除
  })
}

// 批量删除客户
const handleBatchDelete = () => {
  if (selectedCustomers.value.length === 0) {
    ElMessage.warning('请先选择要删除的客户')
    return
  }
  
  ElMessageBox.confirm(`确定要删除选中的 ${selectedCustomers.value.length} 个客户吗？此操作不可撤销。`, '确认删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      // 调用后端API批量删除客户
      await axios.post('/customers/batch-delete', { ids: selectedCustomers.value })
      ElMessage.success('批量删除成功')
      selectedCustomers.value = []
      // 重新加载客户列表
      fetchCustomers()
    } catch (error: any) {
      console.error('批量删除失败:', error)
      ElMessage.error(error.response?.data?.message || '批量删除失败，请重试')
    }
  }).catch(() => {
    // 取消删除
  })
}

// 导出客户数据
const exportCustomerData = async () => {
  try {
    loading.value = true
    // 调用后端API导出数据
    const response = await axios.get('/customers/export', {
      params: {
        keyword: searchQuery.value,
        memberLevel: filterOptions.memberLevel,
        startDate: filterOptions.registrationDate?.[0] || '',
        endDate: filterOptions.registrationDate?.[1] || ''
      },
      responseType: 'blob'
    })
    
    // 创建下载链接
    const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `客户数据_${new Date().toISOString().split('T')[0]}.xlsx`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('数据导出成功')
  } catch (error: any) {
    console.error('导出失败:', error)
    ElMessage.error(error.response?.data?.message || '导出失败，请重试')
  } finally {
    loading.value = false
  }
}

// 提交表单
const handleSubmit = async () => {
  if (!customerFormRef.value) return
  
  try {
    await customerFormRef.value.validate()
    
    if (dialogType.value === 'add') {
      // 调用后端API添加客户
      const response = await axios.post('/customers', formData)
      ElMessage.success('客户添加成功')
    } else if (dialogType.value === 'edit') {
      // 调用后端API更新客户
      await axios.put(`/customers/${currentCustomerId.value}`, formData)
      ElMessage.success('客户更新成功')
    }
    
    dialogVisible.value = false
    // 重新加载客户列表
    fetchCustomers()
  } catch (error: any) {
    // 表单验证失败或其他错误处理
    console.error('表单提交失败:', error)
    
    let errorMessage = '操作失败，请稍后重试'
    if (error.response) {
      errorMessage = error.response.data?.message || errorMessage
    } else if (error instanceof Error) {
      errorMessage = error.message
    } else if (error === false) {
      errorMessage = '请检查表单填写是否正确'
    }
    
    ElMessage.error(errorMessage)
  }
}

// 处理头像上传
const handleAvatarUpload = (file: File) => {
  // 模拟上传，实际项目中应调用真实的上传接口
  const reader = new FileReader()
  reader.onload = (e) => {
    formData.avatar = e.target?.result as string
  }
  reader.readAsDataURL(file)
  return false // 阻止自动上传
}

// 管理客户宠物
const handleManagePets = (customer: Customer) => {
  ElMessage.info(`管理客户 ${customer.name} 的宠物功能开发中`)
  // 实际项目中应跳转到宠物管理页面或打开宠物管理弹窗
}

// 更新客户积分
const handleUpdatePoints = (customer: Customer) => {
  ElMessageBox.prompt(
    `当前积分: ${customer.points}\n请输入新的积分值:`, 
    '更新积分', 
    {
      inputPattern: /^\d*$/, 
      inputErrorMessage: '请输入有效的数字'
    }
  ).then(async ({ value }) => {
    try {
      const newPoints = parseInt(value)
      // 调用后端API更新积分
      await axios.patch(`/customers/${customer.id}/points`, { points: newPoints })
      ElMessage.success('积分更新成功')
      // 重新加载客户列表
      fetchCustomers()
    } catch (error: any) {
      console.error('更新积分失败:', error)
      ElMessage.error(error.response?.data?.message || '更新失败，请重试')
    }
  }).catch(() => {
    // 取消操作
  })
}

// 生命周期
onMounted(() => {
  // 从API获取客户数据
  fetchCustomers()
})
</script>

<style scoped>
.customer-management {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h1 {
  font-size: 24px;
  font-weight: 600;
  margin: 0;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.search-input {
  width: 300px;
}

.content-card {
  margin-bottom: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 16px 0;
  border-bottom: 1px solid #ebeef5;
}

.filter-group {
  display: flex;
  gap: 12px;
  align-items: center;
}

.filter-select,
.filter-date {
  width: 180px;
}

.filter-date {
  width: 280px;
}

.batch-actions {
  display: flex;
  gap: 12px;
}

.customer-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

/* 头像样式 */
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
  color: #8c939d;
  width: 100px;
  height: 100px;
  line-height: 100px;
  text-align: center;
}

.avatar {
  width: 100px;
  height: 100px;
  display: block;
}

/* 响应式设计 */
@media screen and (max-width: 1200px) {
  .search-input {
    width: 200px;
  }
  
  .filter-select {
    width: 140px;
  }
  
  .filter-date {
    width: 220px;
  }
  
  .el-table-column--fixed-right {
    width: 300px !important;
  }
}

@media screen and (max-width: 992px) {
  .header-actions {
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .toolbar {
    gap: 16px;
  }
  
  .filter-group {
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .el-table-column--fixed-right {
    width: 250px !important;
  }
}

@media screen and (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
  
  .header-actions {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-input {
    width: 100%;
  }
  
  .toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
  
  .filter-group {
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .batch-actions {
    justify-content: center;
  }
  
  .pagination-container {
    justify-content: center;
  }
  
  .dialog-footer {
    display: flex;
    justify-content: center;
    gap: 12px;
  }
}

@media screen and (max-width: 480px) {
  .customer-management {
    padding: 12px;
  }
  
  .page-header h1 {
    font-size: 20px;
  }
  
  .filter-group {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-select,
  .filter-date {
    width: 100%;
  }
}
</style>