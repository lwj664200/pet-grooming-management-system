<template>
  <div class="appointment-container">
    <div class="header">
      <h2>预约管理</h2>
      <el-button type="primary" @click="showCreateDialog = true" icon="el-icon-plus">新增预约</el-button>
    </div>
    
    <!-- 搜索筛选区域 -->
    <div class="search-section">
      <el-form :inline="true" :model="searchParams" class="search-form">
        <el-form-item label="客户姓名">
          <el-input v-model="searchParams.customerName" placeholder="请输入客户姓名" />
        </el-form-item>
        <el-form-item label="预约日期">
          <el-date-picker
            v-model="searchParams.date"
            type="date"
            placeholder="选择预约日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchParams.status" placeholder="全部">
            <el-option label="全部" value="" />
            <el-option label="待确认" value="pending" />
            <el-option label="已确认" value="confirmed" />
            <el-option label="服务中" value="in_service" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 预约列表表格 -->
    <div class="table-section">
      <el-table 
        v-loading="appointmentStore.loading" 
        :data="appointmentStore.appointmentList" 
        style="width: 100%"
        @row-click="handleRowClick"
      >
        <el-table-column prop="id" label="预约编号" width="80" />
        <el-table-column prop="customerName" label="客户姓名" width="100" />
        <el-table-column label="宠物信息" width="180">
          <template #default="scope">
            <div>
              <div>{{ scope.row.petName }}</div>
              <div class="pet-details">{{ getPetTypeText(scope.row.petType) }} · {{ scope.row.petBreed }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="services" label="服务项目" width="150">
          <template #default="scope">
            <el-tag size="small" v-for="(service, index) in scope.row.services" :key="index" class="service-tag">
              {{ service }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="appointmentDate" label="预约日期" width="120" />
        <el-table-column prop="appointmentTime" label="预约时间" width="80" />
        <el-table-column prop="duration" label="预计时长(分钟)" width="120" />
        <el-table-column prop="staffName" label="美容师" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">{{ getStatusText(scope.row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="viewAppointment(scope.row)">查看</el-button>
            <el-button 
              v-if="canEdit(scope.row.status)" 
              size="small" 
              type="primary" 
              @click="editAppointment(scope.row)"
            >
              编辑
            </el-button>
            <el-button 
              v-if="scope.row.status === 'pending'" 
              size="small" 
              type="success" 
              @click="confirmAppointment(scope.row)"
            >
              确认
            </el-button>
            <el-button 
              v-if="scope.row.status === 'confirmed'" 
              size="small" 
              type="info" 
              @click="startService(scope.row)"
            >
              开始服务
            </el-button>
            <el-button 
              v-if="scope.row.status === 'in_service'" 
              size="small" 
              type="success" 
              @click="completeService(scope.row)"
            >
              完成服务
            </el-button>
            <el-button 
              v-if="canCancel(scope.row.status)" 
              size="small" 
              type="danger" 
              @click="cancelAppointment(scope.row)"
            >
              取消
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="appointmentStore.pageInfo.current"
          v-model:page-size="appointmentStore.pageInfo.size"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="appointmentStore.pageInfo.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
    
    <!-- 创建/编辑预约对话框 -->
    <el-dialog
      v-model="showCreateDialog"
      :title="isEditMode ? '编辑预约' : '创建预约'"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form
        ref="appointmentFormRef"
        :model="appointmentForm"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="客户姓名" prop="customerName">
          <el-input v-model="appointmentForm.customerName" placeholder="请输入客户姓名" />
        </el-form-item>
        <el-form-item label="宠物信息" prop="petName">
          <el-input v-model="appointmentForm.petName" placeholder="请输入宠物名称" />
        </el-form-item>
        <el-form-item label="宠物类型" prop="petType">
          <el-select v-model="appointmentForm.petType" placeholder="请选择宠物类型">
            <el-option label="狗狗" value="dog" />
            <el-option label="猫咪" value="cat" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="宠物品种" prop="petBreed">
          <el-input v-model="appointmentForm.petBreed" placeholder="请输入宠物品种" />
        </el-form-item>
        <el-form-item label="服务项目" prop="services">
          <el-select
            v-model="appointmentForm.services"
            multiple
            placeholder="请选择服务项目"
            collapse-tags
          >
            <el-option
              v-for="service in services"
              :key="service.id"
              :label="`${service.name} - ¥${service.price}`"
              :value="service.name"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="预约日期" prop="appointmentDate">
          <el-date-picker
            v-model="appointmentForm.appointmentDate"
            type="date"
            placeholder="选择预约日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            :disabled-date="disabledDate"
          />
        </el-form-item>
        <el-form-item label="预约时间" prop="appointmentTime">
          <el-select v-model="appointmentForm.appointmentTime" placeholder="请选择预约时间" :disabled="!appointmentForm.appointmentDate || !appointmentForm.staffId">
            <el-option
              v-for="slot in availableSlots"
              :key="slot.time"
              :label="slot.message"
              :value="slot.time"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="美容师" prop="staffId">
          <el-select
            v-model="appointmentForm.staffId"
            placeholder="请选择美容师"
            @change="loadAvailableSlots"
          >
            <el-option label="王美容师" value="1" />
            <el-option label="李美容师" value="2" />
            <el-option label="刘美容师" value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="notes">
          <el-input
            v-model="appointmentForm.notes"
            type="textarea"
            placeholder="请输入备注信息"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="handleDialogClose">取消</el-button>
        <el-button type="primary" @click="submitForm">提交</el-button>
      </template>
    </el-dialog>
    
    <!-- 查看预约详情对话框 -->
    <el-dialog
      v-model="showDetailDialog"
      title="预约详情"
      width="600px"
    >
      <div v-if="selectedAppointment" class="appointment-detail">
        <div class="detail-row">
          <span class="detail-label">预约编号:</span>
          <span class="detail-value">{{ selectedAppointment.id }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">客户信息:</span>
          <span class="detail-value">{{ selectedAppointment.customerName }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">宠物信息:</span>
          <span class="detail-value">{{ selectedAppointment.petName }} ({{ getPetTypeText(selectedAppointment.petType) }} · {{ selectedAppointment.petBreed }})</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">服务项目:</span>
          <span class="detail-value">
            <el-tag size="small" v-for="(service, index) in selectedAppointment.services" :key="index">
              {{ service }}
            </el-tag>
          </span>
        </div>
        <div class="detail-row">
          <span class="detail-label">预约时间:</span>
          <span class="detail-value">{{ selectedAppointment.appointmentDate }} {{ selectedAppointment.appointmentTime }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">预计时长:</span>
          <span class="detail-value">{{ selectedAppointment.duration }} 分钟</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">美容师:</span>
          <span class="detail-value">{{ selectedAppointment.staffName }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">状态:</span>
          <span class="detail-value">
            <el-tag :type="getStatusType(selectedAppointment.status)">{{ getStatusText(selectedAppointment.status) }}</el-tag>
          </span>
        </div>
        <div class="detail-row">
          <span class="detail-label">备注:</span>
          <span class="detail-value">{{ selectedAppointment.notes || '无' }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">创建时间:</span>
          <span class="detail-value">{{ selectedAppointment.createdAt }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">创建人:</span>
          <span class="detail-value">{{ selectedAppointment.createdBy }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">最后更新:</span>
          <span class="detail-value">{{ selectedAppointment.updatedAt }}</span>
        </div>
        <div class="detail-row" v-if="selectedAppointment.updatedBy">
          <span class="detail-label">更新人:</span>
          <span class="detail-value">{{ selectedAppointment.updatedBy }}</span>
        </div>
        <div class="detail-row" v-if="selectedAppointment.serviceStartedAt">
          <span class="detail-label">服务开始:</span>
          <span class="detail-value">{{ selectedAppointment.serviceStartedAt }}</span>
        </div>
        <div class="detail-row" v-if="selectedAppointment.serviceEndedAt">
          <span class="detail-label">服务结束:</span>
          <span class="detail-value">{{ selectedAppointment.serviceEndedAt }}</span>
        </div>
        <div class="detail-row" v-if="selectedAppointment.actualDuration">
          <span class="detail-label">实际时长:</span>
          <span class="detail-value">{{ selectedAppointment.actualDuration }} 分钟</span>
        </div>
        <div class="detail-row" v-if="selectedAppointment.cancelReason">
          <span class="detail-label">取消原因:</span>
          <span class="detail-value">{{ selectedAppointment.cancelReason }}</span>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAppointmentStore } from '@/store/modules/appointment'
import type { Appointment, AppointmentStatus } from '@/types/appointment'

// Store
const appointmentStore = useAppointmentStore()

// 状态
const showCreateDialog = ref(false)
const showDetailDialog = ref(false)
const isEditMode = ref(false)
const selectedAppointment = ref<Appointment | null>(null)
const availableSlots = ref<{ time: string; message: string }[]>([])
const services = ref<any[]>([])

// 表单相关
const appointmentFormRef = ref()
const appointmentForm = reactive({
  id: 0,
  customerName: '',
  customerId: 0,
  petName: '',
  petId: 0,
  petType: 'dog',
  petBreed: '',
  services: [] as string[],
  appointmentDate: '',
  appointmentTime: '',
  duration: 60,
  staffId: 1,
  staffName: '王美容师',
  status: 'pending' as AppointmentStatus,
  notes: '',
  createdBy: 'system'
})

const searchParams = reactive({
  customerName: '',
  date: '',
  status: ''
})

// 表单验证规则
const formRules = {
  customerName: [{ required: true, message: '请输入客户姓名', trigger: 'blur' }],
  petName: [{ required: true, message: '请输入宠物名称', trigger: 'blur' }],
  petType: [{ required: true, message: '请选择宠物类型', trigger: 'change' }],
  services: [{ required: true, message: '请选择至少一项服务', trigger: 'change' }],
  appointmentDate: [{ required: true, message: '请选择预约日期', trigger: 'change' }],
  appointmentTime: [{ required: true, message: '请选择预约时间', trigger: 'change' }],
  staffId: [{ required: true, message: '请选择美容师', trigger: 'change' }]
}

// 方法
// 初始化
onMounted(() => {
  loadAppointments()
  loadServices()
})

// 加载预约列表
const loadAppointments = async () => {
  try {
    await appointmentStore.fetchAppointments(searchParams)
  } catch (error) {
    ElMessage.error('加载预约列表失败')
  }
}

// 加载服务列表
const loadServices = async () => {
  try {
    const res = await appointmentStore.fetchServices()
    services.value = res.data
  } catch (error) {
    ElMessage.error('加载服务列表失败')
  }
}

// 加载可用时间段
const loadAvailableSlots = async () => {
  if (!appointmentForm.appointmentDate || !appointmentForm.staffId) {
    return
  }
  
  try {
    // 计算选中服务的总时长
    let totalDuration = 0
    if (appointmentForm.services.length > 0) {
      appointmentForm.services.forEach(serviceName => {
        const service = services.value.find(s => s.name === serviceName)
        if (service) {
          totalDuration += service.duration
        }
      })
    }
    appointmentForm.duration = totalDuration > 0 ? totalDuration : 60
    
    // 获取可用时间段
    const availableSlotResult = await appointmentStore.checkConflict({
      staffId: appointmentForm.staffId,
      appointmentDate: appointmentForm.appointmentDate,
      appointmentTime: '',
      duration: appointmentForm.duration,
      excludeId: isEditMode.value ? appointmentForm.id : undefined
    })
    
    if (availableSlotResult.availableSlots) {
      availableSlots.value = availableSlotResult.availableSlots
    }
  } catch (error) {
    ElMessage.error('加载可用时间段失败')
  }
}

// 搜索
const handleSearch = () => {
  appointmentStore.pageInfo.current = 1
  loadAppointments()
}

// 重置搜索
const resetSearch = () => {
  Object.keys(searchParams).forEach(key => {
    searchParams[key as keyof typeof searchParams] = ''
  })
  loadAppointments()
}

// 分页处理
const handleSizeChange = (size: number) => {
  appointmentStore.pageInfo.size = size
  loadAppointments()
}

const handleCurrentChange = (current: number) => {
  appointmentStore.pageInfo.current = current
  loadAppointments()
}

// 行点击
const handleRowClick = (row: Appointment) => {
  viewAppointment(row)
}

// 查看预约
const viewAppointment = (appointment: Appointment) => {
  selectedAppointment.value = { ...appointment }
  showDetailDialog.value = true
}

// 编辑预约
const editAppointment = (appointment: Appointment) => {
  appointmentForm.id = appointment.id
  appointmentForm.customerName = appointment.customerName
  appointmentForm.customerId = appointment.customerId
  appointmentForm.petName = appointment.petName
  appointmentForm.petId = appointment.petId
  appointmentForm.petType = appointment.petType
  appointmentForm.petBreed = appointment.petBreed
  appointmentForm.services = [...appointment.services]
  appointmentForm.appointmentDate = appointment.appointmentDate
  appointmentForm.appointmentTime = appointment.appointmentTime
  appointmentForm.duration = appointment.duration
  appointmentForm.staffId = appointment.staffId
  appointmentForm.staffName = appointment.staffName
  appointmentForm.status = appointment.status
  appointmentForm.notes = appointment.notes
  appointmentForm.createdBy = appointment.createdBy
  
  isEditMode.value = true
  showCreateDialog.value = true
  
  // 加载可用时间段
  setTimeout(() => {
    loadAvailableSlots()
  }, 100)
}

// 确认预约
const confirmAppointment = async (appointment: Appointment) => {
  try {
    await ElMessageBox.confirm('确定要确认这个预约吗？', '确认预约', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    // 获取当前登录用户信息作为操作者
    const operator = '当前用户' // 实际项目中应该从store获取
    await appointmentStore.updateAppointmentStatus(appointment.id, 'confirmed', operator)
    ElMessage.success('预约已确认')
    loadAppointments()
  } catch (error) {
    // 用户取消操作
  }
}

// 开始服务
const startService = async (appointment: Appointment) => {
  try {
    await ElMessageBox.confirm('确定要开始服务吗？', '开始服务', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'primary'
    })
    
    // 获取当前登录用户信息作为操作者
    const operator = '当前用户' // 实际项目中应该从store获取
    await appointmentStore.updateAppointmentStatus(appointment.id, 'in_service', operator)
    ElMessage.success('服务已开始')
    loadAppointments()
  } catch (error) {
    // 用户取消操作
  }
}

// 完成服务
const completeService = async (appointment: Appointment) => {
  try {
    await ElMessageBox.confirm('确定要完成服务吗？', '完成服务', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'success'
    })
    
    // 获取当前登录用户信息作为操作者
    const operator = '当前用户' // 实际项目中应该从store获取
    await appointmentStore.updateAppointmentStatus(appointment.id, 'completed', operator)
    ElMessage.success('服务已完成')
    loadAppointments()
  } catch (error) {
    // 用户取消操作
  }
}

// 取消预约
const cancelAppointment = async (appointment: Appointment) => {
  try {
    const { value } = await ElMessageBox.prompt(
      '请输入取消原因',
      '取消预约',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPlaceholder: '请输入取消原因',
        type: 'error'
      }
    )
    
    // 获取当前登录用户信息作为操作者
    const operator = '当前用户' // 实际项目中应该从store获取
    await appointmentStore.updateAppointmentStatus(appointment.id, 'cancelled', operator)
    
    // 更新取消原因
    await appointmentStore.updateAppointment(appointment.id, {
      cancelReason: value || '用户取消'
    })
    
    ElMessage.success('预约已取消')
    loadAppointments()
  } catch (error) {
    // 用户取消操作
  }
}

// 提交表单
const submitForm = async () => {
  if (!appointmentFormRef.value) return
  
  try {
    await appointmentFormRef.value.validate()
    
    // 设置美容师名称
    if (appointmentForm.staffId === 1) appointmentForm.staffName = '王美容师'
    else if (appointmentForm.staffId === 2) appointmentForm.staffName = '李美容师'
    else if (appointmentForm.staffId === 3) appointmentForm.staffName = '刘美容师'
    
    if (isEditMode.value) {
      // 更新预约
      await appointmentStore.updateAppointment(appointmentForm.id, {
        customerName: appointmentForm.customerName,
        petName: appointmentForm.petName,
        petType: appointmentForm.petType,
        petBreed: appointmentForm.petBreed,
        services: appointmentForm.services,
        appointmentDate: appointmentForm.appointmentDate,
        appointmentTime: appointmentForm.appointmentTime,
        duration: appointmentForm.duration,
        staffId: appointmentForm.staffId,
        staffName: appointmentForm.staffName,
        notes: appointmentForm.notes
      })
      ElMessage.success('预约更新成功')
    } else {
      // 创建预约
      await appointmentStore.createAppointment({
        customerId: 0, // 实际项目中需要根据客户姓名查询客户ID
        customerName: appointmentForm.customerName,
        petId: 0, // 实际项目中需要根据宠物名称查询宠物ID
        petName: appointmentForm.petName,
        petType: appointmentForm.petType,
        petBreed: appointmentForm.petBreed,
        services: appointmentForm.services,
        appointmentDate: appointmentForm.appointmentDate,
        appointmentTime: appointmentForm.appointmentTime,
        duration: appointmentForm.duration,
        staffId: appointmentForm.staffId,
        staffName: appointmentForm.staffName,
        status: 'pending',
        notes: appointmentForm.notes,
        createdBy: 'system'
      })
      ElMessage.success('预约创建成功')
    }
    
    handleDialogClose()
    loadAppointments()
  } catch (error: any) {
    if (error.message && error.message.includes('预约冲突')) {
      ElMessage.error(error.message)
    } else {
      ElMessage.error(isEditMode.value ? '更新预约失败' : '创建预约失败')
    }
  }
}

// 关闭对话框
const handleDialogClose = () => {
  showCreateDialog.value = false
  showDetailDialog.value = false
  
  // 重置表单
  if (appointmentFormRef.value) {
    appointmentFormRef.value.resetFields()
  }
  
  // 清空表单数据
  Object.keys(appointmentForm).forEach(key => {
    if (key === 'staffId') appointmentForm[key as keyof typeof appointmentForm] = 1
    else if (key === 'petType') appointmentForm[key as keyof typeof appointmentForm] = 'dog'
    else if (key === 'duration') appointmentForm[key as keyof typeof appointmentForm] = 60
    else if (key === 'status') appointmentForm[key as keyof typeof appointmentForm] = 'pending'
    else if (key === 'createdBy') appointmentForm[key as keyof typeof appointmentForm] = 'system'
    else if (key === 'services') appointmentForm[key as keyof typeof appointmentForm] = []
    else appointmentForm[key as keyof typeof appointmentForm] = ''
  })
  
  isEditMode.value = false
  availableSlots.value = []
}

// 辅助方法
// 获取宠物类型文本
const getPetTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    dog: '狗狗',
    cat: '猫咪',
    other: '其他'
  }
  return typeMap[type] || type
}

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待确认',
    confirmed: '已确认',
    in_service: '服务中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || status
}

// 获取状态类型（用于标签颜色）
const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    pending: 'warning',
    confirmed: 'primary',
    in_service: 'info',
    completed: 'success',
    cancelled: 'danger'
  }
  return typeMap[status] || 'default'
}

// 判断是否可以编辑
const canEdit = (status: string) => {
  return status === 'pending' || status === 'confirmed'
}

// 判断是否可以取消
const canCancel = (status: string) => {
  return status === 'pending' || status === 'confirmed'
}

// 禁用过去的日期
const disabledDate = (time: Date) => {
  return time.getTime() < Date.now() - 8.64e7 // 禁用过去的日期
}
</script>

<style scoped>
.appointment-container {
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-section {
  background: #f5f7fa;
  padding: 20px;
  border-radius: 4px;
  margin-bottom: 20px;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
}

.service-tag {
  margin-right: 5px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.appointment-detail {
  padding: 10px 0;
}

.detail-row {
  display: flex;
  margin-bottom: 15px;
}

.detail-label {
  width: 100px;
  text-align: right;
  margin-right: 20px;
  font-weight: 500;
}

.detail-value {
  flex: 1;
  word-break: break-all;
}

.pet-details {
  font-size: 12px;
  color: #909399;
}
</style>