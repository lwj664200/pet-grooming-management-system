<template>
  <div class="schedule-management">
    <!-- 页面标题和操作栏 -->
    <div class="page-header">
      <h1>员工排班管理</h1>
      <div class="header-actions">
        <el-button type="primary" :icon="Plus" @click="handleCreateEmployee">
          添加员工
        </el-button>
        <el-button type="primary" plain :icon="Calendar" @click="handleGenerateSchedule">
          生成排班表
        </el-button>
        <el-upload
          class="upload-button"
          :auto-upload="false"
          :on-change="handleImportSchedule"
          accept=".xlsx,.xls"
        >
          <el-button type="primary" plain :icon="Upload">
            导入排班表
          </el-button>
        </el-upload>
      </div>
    </div>

    <!-- 标签页导航 -->
    <el-tabs v-model="activeTab" class="tabs-container">
      <!-- 排班表标签页 -->
      <el-tab-pane label="排班表" name="schedule">
        <el-card class="content-card">
          <div class="schedule-toolbar">
            <div class="date-picker-wrapper">
              <el-date-picker
                v-model="currentDate"
                type="month"
                @change="handleMonthChange"
                placeholder="选择月份"
                style="width: 200px"
              />
            </div>
            <div class="view-toggle">
              <el-radio-group v-model="scheduleViewType" @change="handleViewTypeChange">
                <el-radio-button label="calendar">日历视图</el-radio-button>
                <el-radio-button label="table">表格视图</el-radio-button>
              </el-radio-group>
            </div>
          </div>

          <!-- 日历视图 -->
          <div v-if="scheduleViewType === 'calendar'" class="calendar-container">
            <!-- 星期表头 -->
            <div class="calendar-weekdays">
              <div v-for="day in weekDays" :key="day" class="weekday-cell">{{ day }}</div>
            </div>
            <!-- 日历内容 -->
            <div class="calendar-grid">
              <!-- 空白单元格用于对齐月初 -->
              <div v-for="n in firstDayOffset" :key="`empty-${n}`" class="calendar-cell empty-cell"></div>
              <!-- 日期单元格 -->
              <div
                v-for="date in daysInMonth"
                :key="date"
                class="calendar-cell"
                :class="{ 'current-date': isCurrentDate(date) }"
              >
                <div class="date-number">{{ date }}</div>
                <div class="schedule-items">
                  <div
                    v-for="schedule in getSchedulesByDate(date)"
                    :key="schedule.id"
                    class="schedule-item"
                    :style="{ backgroundColor: schedule.shiftColor }"
                    @click="handleScheduleClick(schedule)"
                  >
                    <div class="employee-name">{{ schedule.employeeName }}</div>
                    <div class="shift-name">{{ schedule.shiftName }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 表格视图 -->
          <div v-else class="table-container">
            <el-table
              v-loading="scheduleStore.loading"
              :data="employeeScheduleData"
              style="width: 100%"
              border
            >
              <el-table-column prop="employeeName" label="员工" min-width="120" />
              <el-table-column
                v-for="date in daysInMonth"
                :key="date"
                :label="date + '日'"
                width="120"
              >
                <template #default="scope">
                  <div
                    v-if="scope.row.schedules[date]"
                    class="schedule-cell"
                    :style="{ backgroundColor: scope.row.schedules[date].shiftColor }"
                    @click="handleScheduleClick(scope.row.schedules[date])"
                  >
                    {{ scope.row.schedules[date].shiftName }}
                  </div>
                  <div v-else class="empty-schedule" @click="handleEmptyScheduleClick(scope.row.employeeId, date)">
                    +
                  </div>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-card>
      </el-tab-pane>

      <!-- 员工管理标签页 -->
      <el-tab-pane label="员工管理" name="employees">
        <el-card class="content-card">
          <div class="search-bar">
            <el-input
              v-model="employeeSearchQuery"
              placeholder="搜索员工姓名或手机号"
              prefix-icon="Search"
              style="width: 300px"
              @input="handleEmployeeSearch"
            />
          </div>
          <el-table
            v-loading="scheduleStore.loading"
            :data="filteredEmployees"
            style="width: 100%"
            stripe
          >
            <el-table-column prop="id" label="员工ID" width="80" />
            <el-table-column label="头像" width="80">
              <template #default="scope">
                <el-avatar :src="scope.row.avatar" icon="User" />
              </template>
            </el-table-column>
            <el-table-column prop="name" label="姓名" width="100" />
            <el-table-column prop="phone" label="手机号" width="140" />
            <el-table-column prop="position" label="职位" width="100" />
            <el-table-column prop="skillLevel" label="技能等级" width="100" />
            <el-table-column prop="serviceTypes" label="服务类型" min-width="120">
              <template #default="scope">
                <el-tag v-for="type in scope.row.serviceTypes" :key="type" size="small" style="margin-right: 5px">
                  {{ type }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="joinDate" label="入职日期" width="120" />
            <el-table-column prop="status" label="状态" width="80">
              <template #default="scope">
                <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'">
                  {{ scope.row.status === 'active' ? '在职' : '离职' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="scope">
                <el-button type="primary" size="small" @click="handleEditEmployee(scope.row)">
                  编辑
                </el-button>
                <el-button
                  v-if="scope.row.status === 'active'"
                  type="danger" size="small" @click="handleToggleEmployeeStatus(scope.row.id, 'inactive')"
                >
                  离职
                </el-button>
                <el-button
                  v-else
                  type="success" size="small" @click="handleToggleEmployeeStatus(scope.row.id, 'active')"
                >
                  复职
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- 换班申请标签页 -->
      <el-tab-pane label="换班申请" name="shiftSwap">
        <el-card class="content-card">
          <div class="filter-bar">
            <el-select v-model="swapRequestStatus" placeholder="筛选状态">
              <el-option label="全部" value="" />
              <el-option label="待处理" value="pending" />
              <el-option label="待审批" value="approved_by_target" />
              <el-option label="已批准" value="approved_by_admin" />
              <el-option label="已拒绝" value="rejected" />
            </el-select>
            <el-button type="primary" @click="handleCreateSwapRequest" style="margin-left: 10px">
              提交换班申请
            </el-button>
          </div>
          <el-table
            v-loading="scheduleStore.loading"
            :data="filteredSwapRequests"
            style="width: 100%"
            stripe
          >
            <el-table-column prop="id" label="申请ID" width="120" />
            <el-table-column prop="requesterName" label="申请人" width="100" />
            <el-table-column prop="targetName" label="被申请人" width="100" />
            <el-table-column prop="date" label="换班日期" width="120" />
            <el-table-column prop="reason" label="换班原因" min-width="200" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getStatusTagType(scope.row.status)">
                  {{ getStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createdAt" label="申请时间" width="150" />
            <el-table-column label="操作" width="180" fixed="right">
              <template #default="scope">
                <el-button
                  v-if="scope.row.status === 'pending' && isCurrentUser(scope.row.targetId)"
                  type="primary" size="small" @click="handleApproveSwapByTarget(scope.row.id)"
                >
                  同意
                </el-button>
                <el-button
                  v-if="scope.row.status === 'pending' && isCurrentUser(scope.row.targetId)"
                  type="danger" size="small" @click="handleRejectSwap(scope.row.id)"
                >
                  拒绝
                </el-button>
                <el-button
                  v-if="scope.row.status === 'approved_by_target' && isAdmin"
                  type="primary" size="small" @click="handleApproveSwapByAdmin(scope.row.id)"
                >
                  审批通过
                </el-button>
                <el-button
                  v-if="scope.row.status === 'approved_by_target' && isAdmin"
                  type="danger" size="small" @click="handleRejectSwap(scope.row.id)"
                >
                  审批拒绝
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- 考勤统计标签页 -->
      <el-tab-pane label="考勤统计" name="attendance">
        <el-card class="content-card">
          <div class="attendance-toolbar">
            <el-date-picker
              v-model="attendanceMonth"
              type="month"
              placeholder="选择月份"
              style="width: 200px"
              @change="handleAttendanceMonthChange"
            />
          </div>
          <div class="attendance-stats">
            <el-card v-for="employee in scheduleStore.employees" :key="employee.id" class="employee-stats-card">
              <div class="employee-header">
                <el-avatar :src="employee.avatar" icon="User" />
                <div class="employee-info">
                  <div class="employee-name">{{ employee.name }}</div>
                  <div class="employee-position">{{ employee.position }}</div>
                </div>
              </div>
              <div class="stats-grid" v-if="employeeAttendanceStats[employee.id]">
                <div class="stat-item">
                  <div class="stat-label">出勤天数</div>
                  <div class="stat-value present">{{ employeeAttendanceStats[employee.id].presentDays }}</div>
                </div>
                <div class="stat-item">
                  <div class="stat-label">迟到次数</div>
                  <div class="stat-value late">{{ employeeAttendanceStats[employee.id].lateDays }}</div>
                </div>
                <div class="stat-item">
                  <div class="stat-label">早退次数</div>
                  <div class="stat-value early">{{ employeeAttendanceStats[employee.id].earlyLeaveDays }}</div>
                </div>
                <div class="stat-item">
                  <div class="stat-label">缺勤天数</div>
                  <div class="stat-value absent">{{ employeeAttendanceStats[employee.id].absentDays }}</div>
                </div>
                <div class="stat-item full-width">
                  <div class="stat-label">出勤率</div>
                  <div class="stat-progress">
                    <el-progress
                      :percentage="employeeAttendanceStats[employee.id].attendanceRate"
                      :color="getAttendanceColor(employeeAttendanceStats[employee.id].attendanceRate)"
                    />
                    <span class="progress-text">{{ employeeAttendanceStats[employee.id].attendanceRate.toFixed(1) }}%</span>
                  </div>
                </div>
              </div>
            </el-card>
          </div>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <!-- 编辑排班对话框 -->
    <el-dialog
      v-model="scheduleDialogVisible"
      title="编辑排班"
      width="400px"
      :close-on-click-modal="false"
    >
      <el-form ref="scheduleFormRef" :model="scheduleForm" :rules="scheduleFormRules" label-width="100px">
        <el-form-item label="员工" prop="employeeId">
          <el-select v-model="scheduleForm.employeeId" disabled>
            <el-option
              v-for="employee in scheduleStore.employees"
              :key="employee.id"
              :label="employee.name"
              :value="employee.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="日期" prop="date">
          <el-date-picker v-model="scheduleForm.date" type="date" disabled />
        </el-form-item>
        <el-form-item label="班次" prop="shiftId">
          <el-select v-model="scheduleForm.shiftId" placeholder="请选择班次">
            <el-option
              v-for="shift in scheduleStore.shifts"
              :key="shift.id"
              :label="shift.name"
              :value="shift.id"
              :disabled="scheduleForm.shiftId === shift.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="scheduleDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveSchedule">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 添加/编辑员工对话框 -->
    <el-dialog
      v-model="employeeDialogVisible"
      :title="isEditEmployee ? '编辑员工' : '添加员工'"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="employeeFormRef"
        :model="employeeForm"
        :rules="employeeFormRules"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="employeeForm.name" placeholder="请输入姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="employeeForm.phone" placeholder="请输入手机号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="employeeForm.email" placeholder="请输入邮箱" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="职位" prop="position">
              <el-select v-model="employeeForm.position" placeholder="请选择职位">
                <el-option label="美容师" value="美容师" />
                <el-option label="洗护专员" value="洗护专员" />
                <el-option label="助理" value="助理" />
                <el-option label="前台" value="前台" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="技能等级" prop="skillLevel">
              <el-select v-model="employeeForm.skillLevel" placeholder="请选择技能等级">
                <el-option label="初级" value="初级" />
                <el-option label="中级" value="中级" />
                <el-option label="高级" value="高级" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="入职日期" prop="joinDate">
              <el-date-picker v-model="employeeForm.joinDate" type="date" placeholder="请选择入职日期" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="服务类型" prop="serviceTypes">
              <el-checkbox-group v-model="employeeForm.serviceTypes">
                <el-checkbox label="犬类" />
                <el-checkbox label="猫类" />
                <el-checkbox label="小型宠物" />
              </el-checkbox-group>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="employeeDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveEmployee">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 生成排班表对话框 -->
    <el-dialog
      v-model="generateScheduleDialogVisible"
      title="生成排班表"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form ref="generateScheduleFormRef" :model="generateScheduleForm" :rules="generateScheduleFormRules" label-width="100px">
        <el-form-item label="开始日期" prop="startDate">
          <el-date-picker
            v-model="generateScheduleForm.startDate"
            type="date"
            placeholder="请选择开始日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="结束日期" prop="endDate">
          <el-date-picker
            v-model="generateScheduleForm.endDate"
            type="date"
            placeholder="请选择结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="覆盖现有排班">
          <el-switch v-model="generateScheduleForm.override" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="generateScheduleDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleConfirmGenerateSchedule">生成</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 换班申请对话框 -->
    <el-dialog
      v-model="swapRequestDialogVisible"
      title="提交换班申请"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form ref="swapRequestFormRef" :model="swapRequestForm" :rules="swapRequestFormRules" label-width="100px">
        <el-form-item label="换班对象" prop="targetId">
          <el-select v-model="swapRequestForm.targetId" placeholder="请选择换班对象">
            <el-option
              v-for="employee in otherEmployees"
              :key="employee.id"
              :label="employee.name"
              :value="employee.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="换班日期" prop="date">
          <el-date-picker
            v-model="swapRequestForm.date"
            type="date"
            placeholder="请选择换班日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="换班原因" prop="reason">
          <el-input
            v-model="swapRequestForm.reason"
            placeholder="请输入换班原因"
            type="textarea"
            rows="3"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="swapRequestDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitSwapRequest">提交</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 拒绝换班对话框 -->
    <el-dialog
      v-model="rejectSwapDialogVisible"
      title="拒绝换班申请"
      width="400px"
      :close-on-click-modal="false"
    >
      <el-form ref="rejectSwapFormRef" :model="rejectSwapForm" :rules="rejectSwapFormRules" label-width="80px">
        <el-form-item label="拒绝原因" prop="reason">
          <el-input
            v-model="rejectSwapForm.reason"
            placeholder="请输入拒绝原因"
            type="textarea"
            rows="3"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="rejectSwapDialogVisible = false">取消</el-button>
          <el-button type="danger" @click="handleConfirmRejectSwap">确认拒绝</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { ElMessage, ElForm, ElMessageBox } from 'element-plus'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import { useScheduleStore } from '@/store/modules/schedule'
import type { Employee, ScheduleRecord, ShiftSwapRequest, AttendanceStats, ShiftSwapRequestParams, ShiftSwapRequest as ShiftSwapRequestType } from '@/types/schedule'

// 引入Element Plus图标
const Plus = ElementPlusIconsVue.Plus
const Calendar = ElementPlusIconsVue.Calendar
const Upload = ElementPlusIconsVue.Upload
const Search = ElementPlusIconsVue.Search
const User = ElementPlusIconsVue.User

const scheduleStore = useScheduleStore()

// 响应式数据
const activeTab = ref('schedule')
const currentDate = ref(new Date())
const attendanceMonth = ref(new Date())
const scheduleViewType = ref('calendar')
const employeeSearchQuery = ref('')
const swapRequestStatus = ref('')

// 对话框状态
const scheduleDialogVisible = ref(false)
const employeeDialogVisible = ref(false)
const isEditEmployee = ref(false)
const generateScheduleDialogVisible = ref(false)
const swapRequestDialogVisible = ref(false)
const rejectSwapDialogVisible = ref(false)

// 表单引用
const scheduleFormRef = ref<InstanceType<typeof ElForm>>()
const employeeFormRef = ref<InstanceType<typeof ElForm>>()
const generateScheduleFormRef = ref<InstanceType<typeof ElForm>>()
const swapRequestFormRef = ref<InstanceType<typeof ElForm>>()
const rejectSwapFormRef = ref<InstanceType<typeof ElForm>>()

// 员工考勤统计
const employeeAttendanceStats = ref<Record<string, AttendanceStats>>({})

// 模拟当前用户
const currentUserId = ref('emp001')
const isAdmin = ref(true)

// 表单数据
const scheduleForm = reactive({
  employeeId: '',
  date: '',
  shiftId: ''
})

const employeeForm = reactive<Partial<Employee>>({
  name: '',
  phone: '',
  email: '',
  position: '助理',
  skillLevel: '初级',
  serviceTypes: [],
  joinDate: '',
  status: 'active'
})

const generateScheduleForm = reactive({
  startDate: '',
  endDate: '',
  override: false
})

const swapRequestForm = reactive<ShiftSwapRequestParams>({
  targetId: '',
  date: '',
  reason: ''
})

const rejectSwapForm = reactive({
  reason: ''
})

// 临时保存要拒绝的换班申请ID
const tempSwapRequestId = ref('')

// 表单验证规则
const scheduleFormRules = reactive({
  employeeId: [{ required: true, message: '请选择员工', trigger: 'change' }],
  date: [{ required: true, message: '请选择日期', trigger: 'change' }],
  shiftId: [{ required: true, message: '请选择班次', trigger: 'change' }]
})

const employeeFormRules = reactive({
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  email: [
    { pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  position: [{ required: true, message: '请选择职位', trigger: 'change' }],
  skillLevel: [{ required: true, message: '请选择技能等级', trigger: 'change' }],
  serviceTypes: [{ required: true, message: '请选择服务类型', trigger: 'change' }],
  joinDate: [{ required: true, message: '请选择入职日期', trigger: 'change' }]
})

const generateScheduleFormRules = reactive({
  startDate: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
  endDate: [{ required: true, message: '请选择结束日期', trigger: 'change' }]
})

const swapRequestFormRules = reactive({
  targetId: [{ required: true, message: '请选择换班对象', trigger: 'change' }],
  date: [{ required: true, message: '请选择换班日期', trigger: 'change' }],
  reason: [{ required: true, message: '请输入换班原因', trigger: 'blur' }]
})

const rejectSwapFormRules = reactive({
  reason: [{ required: true, message: '请输入拒绝原因', trigger: 'blur' }]
})

// 计算属性
const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

// 获取当前月份的天数
const daysInMonth = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()
  return new Date(year, month + 1, 0).getDate()
})

// 获取月初是星期几（0-6，0是星期日）
const firstDayOffset = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()
  return new Date(year, month, 1).getDay()
})

// 过滤员工列表
const filteredEmployees = computed(() => {
  if (!employeeSearchQuery.value) return scheduleStore.employees
  
  const query = employeeSearchQuery.value.toLowerCase()
  return scheduleStore.employees.filter(emp => 
    emp.name.toLowerCase().includes(query) || 
    emp.phone.includes(query)
  )
})

// 过滤换班申请
const filteredSwapRequests = computed(() => {
  if (!swapRequestStatus.value) return scheduleStore.shiftSwapRequests
  
  return scheduleStore.shiftSwapRequests.filter(req => 
    req.status === swapRequestStatus.value
  )
})

// 获取其他员工（不包括当前用户）
const otherEmployees = computed(() => {
  return scheduleStore.employees.filter(emp => 
    emp.id !== currentUserId.value && emp.status === 'active'
  )
})

// 员工排班数据（用于表格视图）
const employeeScheduleData = computed(() => {
  return scheduleStore.employees.map(employee => {
    const schedules: Record<string, ScheduleRecord> = {}
    
    // 获取当前月份的排班记录
    const year = currentDate.value.getFullYear()
    const month = String(currentDate.value.getMonth() + 1).padStart(2, '0')
    
    scheduleStore.scheduleRecords.forEach(record => {
      if (record.employeeId === employee.id && record.date.startsWith(`${year}-${month}`)) {
        const day = record.date.split('-')[2]
        schedules[day] = record
      }
    })
    
    return {
      employeeId: employee.id,
      employeeName: employee.name,
      schedules
    }
  })
})

// 方法

// 检查是否是今天
const isCurrentDate = (day: number) => {
  const today = new Date()
  return (
    today.getFullYear() === currentDate.value.getFullYear() &&
    today.getMonth() === currentDate.value.getMonth() &&
    today.getDate() === day
  )
}

// 根据日期获取排班记录
const getSchedulesByDate = (day: number) => {
  const year = currentDate.value.getFullYear()
  const month = String(currentDate.value.getMonth() + 1).padStart(2, '0')
  const dateStr = `${year}-${month}-${String(day).padStart(2, '0')}`
  
  return scheduleStore.scheduleRecords.filter(record => record.date === dateStr)
}

// 检查是否是当前用户
const isCurrentUser = (userId: string) => {
  return userId === currentUserId.value
}

// 获取状态标签类型
const getStatusTagType = (status: string) => {
  const tagMap: Record<string, string> = {
    pending: 'warning',
    approved_by_target: 'info',
    approved_by_admin: 'success',
    rejected: 'danger'
  }
  return tagMap[status] || 'default'
}

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待处理',
    approved_by_target: '待审批',
    approved_by_admin: '已批准',
    rejected: '已拒绝'
  }
  return statusMap[status] || status
}

// 获取出勤率颜色
const getAttendanceColor = (rate: number) => {
  if (rate >= 90) return '#52c41a'
  if (rate >= 80) return '#faad14'
  return '#f5222d'
}

// 月份变化处理
const handleMonthChange = () => {
  nextTick(() => {
    loadMonthSchedule()
  })
}

// 视图类型变化处理
const handleViewTypeChange = () => {
  // 视图类型变化时不需要特别处理
}

// 考勤月份变化处理
const handleAttendanceMonthChange = () => {
  loadAttendanceStats()
}

// 员工搜索处理
const handleEmployeeSearch = () => {
  // 搜索逻辑已通过计算属性实现
}

// 加载月度排班数据
const loadMonthSchedule = async () => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()
  const startDate = new Date(year, month, 1).toISOString().split('T')[0]
  const endDate = new Date(year, month + 1, 0).toISOString().split('T')[0]
  
  await scheduleStore.fetchScheduleRecords({ startDate, endDate })
}

// 加载考勤统计数据
const loadAttendanceStats = async () => {
  const year = attendanceMonth.value.getFullYear()
  const month = attendanceMonth.value.getMonth()
  const startDate = new Date(year, month, 1).toISOString().split('T')[0]
  const endDate = new Date(year, month + 1, 0).toISOString().split('T')[0]
  
  await scheduleStore.fetchAttendanceRecords(startDate, endDate)
  
  // 计算每个员工的考勤统计
  const stats: Record<string, AttendanceStats> = {}
  for (const employee of scheduleStore.employees) {
    stats[employee.id] = scheduleStore.getEmployeeAttendanceStats.value(employee.id, startDate, endDate)
  }
  employeeAttendanceStats.value = stats
}

// 排班点击处理
const handleScheduleClick = (schedule: ScheduleRecord) => {
  scheduleForm.employeeId = schedule.employeeId
  scheduleForm.date = schedule.date
  scheduleForm.shiftId = schedule.shiftId
  scheduleDialogVisible.value = true
}

// 空白排班点击处理
const handleEmptyScheduleClick = (employeeId: string, day: number) => {
  const year = currentDate.value.getFullYear()
  const month = String(currentDate.value.getMonth() + 1).padStart(2, '0')
  const dateStr = `${year}-${month}-${String(day).padStart(2, '0')}`
  
  scheduleForm.employeeId = employeeId
  scheduleForm.date = dateStr
  scheduleForm.shiftId = ''
  scheduleDialogVisible.value = true
}

// 保存排班
const handleSaveSchedule = async () => {
  if (!scheduleFormRef.value) return
  
  try {
    await scheduleFormRef.value.validate()
    
    // 查找是否已存在该员工当天的排班记录
    const existingRecord = scheduleStore.scheduleRecords.find(
      r => r.employeeId === scheduleForm.employeeId && r.date === scheduleForm.date
    )
    
    if (existingRecord) {
      // 更新现有记录
      await scheduleStore.updateScheduleRecord(existingRecord.id, scheduleForm.shiftId)
    } else {
      // 创建新记录
      // 注意：在实际项目中，应该调用后端API创建记录
      // 这里为了演示，我们手动生成一个记录并添加到store中
      const employee = scheduleStore.employees.find(e => e.id === scheduleForm.employeeId)
      const shift = scheduleStore.shifts.find(s => s.id === scheduleForm.shiftId)
      
      if (employee && shift) {
        const newRecord: ScheduleRecord = {
          id: `schedule_${scheduleForm.employeeId}_${scheduleForm.date}`,
          employeeId: scheduleForm.employeeId,
          employeeName: employee.name,
          date: scheduleForm.date,
          shiftId: shift.id,
          shiftName: shift.name,
          shiftType: shift.type,
          shiftColor: shift.color,
          createdBy: currentUserId.value,
          createdAt: new Date().toISOString()
        }
        
        scheduleStore.scheduleRecords.push(newRecord)
      }
    }
    
    ElMessage.success('排班保存成功')
    scheduleDialogVisible.value = false
  } catch (error) {
    console.error('保存失败:', error)
  }
}

// 创建员工
const handleCreateEmployee = () => {
  isEditEmployee.value = false
  resetEmployeeForm()
  employeeDialogVisible.value = true
}

// 编辑员工
const handleEditEmployee = (employee: Employee) => {
  isEditEmployee.value = true
  employeeForm.id = employee.id
  employeeForm.name = employee.name
  employeeForm.phone = employee.phone
  employeeForm.email = employee.email
  employeeForm.position = employee.position
  employeeForm.skillLevel = employee.skillLevel
  employeeForm.serviceTypes = [...employee.serviceTypes]
  employeeForm.joinDate = employee.joinDate
  employeeForm.status = employee.status
  employeeForm.avatar = employee.avatar
  employeeDialogVisible.value = true
}

// 切换员工状态
const handleToggleEmployeeStatus = async (employeeId: string, status: 'active' | 'inactive') => {
  try {
    await scheduleStore.updateEmployee(employeeId, { status })
    ElMessage.success(status === 'active' ? '员工复职成功' : '员工离职处理成功')
  } catch (error) {
    ElMessage.error('操作失败，请重试')
  }
}

// 保存员工
const handleSaveEmployee = async () => {
  if (!employeeFormRef.value) return
  
  try {
    await employeeFormRef.value.validate()
    
    if (isEditEmployee.value && employeeForm.id) {
      await scheduleStore.updateEmployee(employeeForm.id, employeeForm)
      ElMessage.success('员工信息更新成功')
    } else {
      await scheduleStore.addEmployee(employeeForm as Omit<Employee, 'id'>)
      ElMessage.success('员工添加成功')
    }
    
    employeeDialogVisible.value = false
  } catch (error) {
    console.error('保存失败:', error)
  }
}

// 重置员工表单
const resetEmployeeForm = () => {
  if (employeeFormRef.value) {
    employeeFormRef.value.resetFields()
  }
  Object.assign(employeeForm, {
    name: '',
    phone: '',
    email: '',
    position: '助理',
    skillLevel: '初级',
    serviceTypes: [],
    joinDate: '',
    status: 'active'
  })
}

// 生成排班表
const handleGenerateSchedule = () => {
  const now = new Date()
  generateScheduleForm.startDate = new Date(now.getFullYear(), now.getMonth() + 1, 1).toISOString().split('T')[0]
  generateScheduleForm.endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0]
  generateScheduleForm.override = false
  generateScheduleDialogVisible.value = true
}

// 确认生成排班表
const handleConfirmGenerateSchedule = async () => {
  if (!generateScheduleFormRef.value) return
  
  try {
    await generateScheduleFormRef.value.validate()
    
    // 检查日期范围
    const start = new Date(generateScheduleForm.startDate)
    const end = new Date(generateScheduleForm.endDate)
    if (start > end) {
      ElMessage.error('开始日期不能晚于结束日期')
      return
    }
    
    // 检查是否覆盖现有排班
    if (!generateScheduleForm.override) {
      const existingRecords = scheduleStore.scheduleRecords.filter(
        r => r.date >= generateScheduleForm.startDate && r.date <= generateScheduleForm.endDate
      )
      
      if (existingRecords.length > 0) {
        const confirmResult = await ElMessageBox.confirm(
          '所选日期范围内已存在排班记录，是否覆盖？',
          '提示',
          {
            confirmButtonText: '覆盖',
            cancelButtonText: '取消',
            type: 'warning'
          }
        )
        
        if (confirmResult !== 'confirm') {
          return
        }
      }
    }
    
    await scheduleStore.generateSchedule(generateScheduleForm.startDate, generateScheduleForm.endDate)
    ElMessage.success('排班表生成成功')
    generateScheduleDialogVisible.value = false
    
    // 如果生成的是当前显示月份的排班，重新加载
    const currentYearMonth = `${currentDate.value.getFullYear()}-${String(currentDate.value.getMonth() + 1).padStart(2, '0')}`
    const startYearMonth = generateScheduleForm.startDate.substring(0, 7)
    const endYearMonth = generateScheduleForm.endDate.substring(0, 7)
    
    if (currentYearMonth >= startYearMonth && currentYearMonth <= endYearMonth) {
      await loadMonthSchedule()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('生成排班表失败:', error)
      ElMessage.error('生成排班表失败，请重试')
    }
  }
}

// 导入排班表
const handleImportSchedule = async (file: File) => {
  try {
    // 模拟导入逻辑
    // 在实际项目中，应该读取Excel文件并解析数据
    ElMessage.success('排班表导入成功')
    await loadMonthSchedule()
  } catch (error) {
    ElMessage.error('导入失败，请检查文件格式')
  }
}

// 创建换班申请
const handleCreateSwapRequest = () => {
  resetSwapRequestForm()
  swapRequestDialogVisible.value = true
}

// 提交换班申请
const handleSubmitSwapRequest = async () => {
  if (!swapRequestFormRef.value) return
  
  try {
    await swapRequestFormRef.value.validate()
    
    await scheduleStore.createShiftSwapRequest(swapRequestForm)
    ElMessage.success('换班申请提交成功')
    swapRequestDialogVisible.value = false
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error('提交失败，请重试')
  }
}

// 重置换班申请表单
const resetSwapRequestForm = () => {
  if (swapRequestFormRef.value) {
    swapRequestFormRef.value.resetFields()
  }
  Object.assign(swapRequestForm, {
    targetId: '',
    date: '',
    reason: ''
  })
}

// 被申请人同意换班
const handleApproveSwapByTarget = async (requestId: string) => {
  try {
    await scheduleStore.updateShiftSwapRequestStatus(requestId, 'approved_by_target')
    ElMessage.success('已同意换班申请')
  } catch (error) {
    ElMessage.error('操作失败，请重试')
  }
}

// 拒绝换班申请
const handleRejectSwap = (requestId: string) => {
  tempSwapRequestId.value = requestId
  rejectSwapForm.reason = ''
  rejectSwapDialogVisible.value = true
}

// 确认拒绝换班申请
const handleConfirmRejectSwap = async () => {
  if (!rejectSwapFormRef.value) return
  
  try {
    await rejectSwapFormRef.value.validate()
    
    await scheduleStore.updateShiftSwapRequestStatus(tempSwapRequestId.value, 'rejected', rejectSwapForm.reason)
    ElMessage.success('已拒绝换班申请')
    rejectSwapDialogVisible.value = false
  } catch (error) {
    console.error('操作失败:', error)
    ElMessage.error('操作失败，请重试')
  }
}

// 管理员审批通过换班
const handleApproveSwapByAdmin = async (requestId: string) => {
  try {
    await scheduleStore.updateShiftSwapRequestStatus(requestId, 'approved_by_admin')
    ElMessage.success('换班申请已审批通过')
    
    // 重新加载当前月份的排班数据
    await loadMonthSchedule()
  } catch (error) {
    ElMessage.error('操作失败，请重试')
  }
}

// 生命周期
onMounted(async () => {
  // 初始加载数据
  await Promise.all([
    scheduleStore.fetchEmployees(),
    scheduleStore.fetchShifts(),
    scheduleStore.fetchScheduleRecords(),
    scheduleStore.fetchShiftSwapRequests(),
    loadAttendanceStats()
  ])
})
</script>

<style scoped>
.schedule-management {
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

.tabs-container {
  margin-bottom: 20px;
}

.content-card {
  margin-bottom: 20px;
}

/* 排班表工具栏 */
.schedule-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

/* 日历视图样式 */
.calendar-container {
  border: 1px solid #ebeef5;
  border-radius: 4px;
  overflow: hidden;
}

.calendar-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  background-color: #f5f7fa;
  border-bottom: 1px solid #ebeef5;
}

.weekday-cell {
  padding: 12px;
  text-align: center;
  font-weight: bold;
  color: #606266;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 1px;
  background-color: #ebeef5;
}

.calendar-cell {
  background-color: white;
  min-height: 120px;
  padding: 8px;
  position: relative;
}

.calendar-cell.empty-cell {
  background-color: #f5f7fa;
}

.calendar-cell.current-date {
  background-color: #e6f7ff;
}

.date-number {
  font-weight: bold;
  margin-bottom: 8px;
  color: #303133;
}

.schedule-items {
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow-y: auto;
  max-height: calc(100% - 30px);
}

.schedule-item {
  padding: 4px;
  border-radius: 4px;
  cursor: pointer;
  transition: transform 0.2s;
  font-size: 12px;
}

.schedule-item:hover {
  transform: scale(1.02);
}

.employee-name {
  font-weight: bold;
  color: white;
  text-shadow: 1px 1px 1px rgba(0, 0, 0, 0.3);
}

.shift-name {
  color: white;
  font-size: 11px;
  text-shadow: 1px 1px 1px rgba(0, 0, 0, 0.3);
}

/* 表格视图样式 */
.table-container {
  overflow-x: auto;
}

.schedule-cell {
  padding: 4px;
  border-radius: 4px;
  text-align: center;
  cursor: pointer;
  color: white;
  font-weight: bold;
  font-size: 12px;
}

.empty-schedule {
  padding: 4px;
  border: 1px dashed #ccc;
  border-radius: 4px;
  text-align: center;
  cursor: pointer;
  color: #909399;
  font-size: 16px;
  font-weight: bold;
  transition: all 0.2s;
}

.empty-schedule:hover {
  border-color: #409eff;
  color: #409eff;
}

/* 搜索栏样式 */
.search-bar {
  margin-bottom: 16px;
}

/* 筛选栏样式 */
.filter-bar {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.filter-bar .el-select {
  width: 200px;
}

/* 考勤统计样式 */
.attendance-toolbar {
  margin-bottom: 20px;
}

.attendance-stats {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 20px;
}

.employee-stats-card {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.employee-stats-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.employee-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #ebeef5;
}

.employee-info {
  flex: 1;
}

.employee-name {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.employee-position {
  font-size: 14px;
  color: #606266;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.stats-grid .full-width {
  grid-column: 1 / -1;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label {
  font-size: 14px;
  color: #606266;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
}

.stat-value.present {
  color: #52c41a;
}

.stat-value.late {
  color: #faad14;
}

.stat-value.early {
  color: #fa8c16;
}

.stat-value.absent {
  color: #f5222d;
}

.stat-progress {
  display: flex;
  align-items: center;
  gap: 12px;
}

.progress-text {
  font-size: 16px;
  font-weight: bold;
  min-width: 50px;
  text-align: right;
}

/* 响应式设计 */
@media screen and (max-width: 768px) {
  .schedule-management {
    padding: 10px;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .header-actions {
    width: 100%;
    flex-wrap: wrap;
  }
  
  .schedule-toolbar {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .filter-bar {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .filter-bar .el-select {
    width: 100%;
  }
  
  .attendance-stats {
    grid-template-columns: 1fr;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>