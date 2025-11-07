<template>
  <div class="schedule-management">
    <div class="header">
      <h2>员工排班系统</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleExportSchedule">
          <el-icon><Download /></el-icon>导出排班表
        </el-button>
        <el-button @click="handleImportSchedule">
          <el-icon><Upload /></el-icon>导入排班表
        </el-button>
      </div>
    </div>

    <!-- 选项卡 -->
    <el-tabs v-model="activeTab" class="schedule-tabs" @tab-click="handleTabChange">
      <!-- 排班表 -->
      <el-tab-pane label="排班表" name="schedule">
        <div class="schedule-container">
          <!-- 排班表工具栏 -->
          <div class="schedule-toolbar">
            <div class="date-navigator">
              <el-button @click="previousPeriod" icon="ArrowLeft" />
              <h3 class="period-title">{{ currentPeriodTitle }}</h3>
              <el-button @click="nextPeriod" icon="ArrowRight" />
            </div>
            <div class="view-options">
              <el-radio-group v-model="viewMode" size="small">
                <el-radio-button label="week">周视图</el-radio-button>
                <el-radio-button label="month">月视图</el-radio-button>
              </el-radio-group>
            </div>
            <div class="schedule-actions">
              <el-button type="primary" size="small" @click="handleQuickSchedule">
                快速排班
              </el-button>
              <el-button size="small" @click="handleClearSchedule">
                清空排班
              </el-button>
            </div>
          </div>

          <!-- 周视图排班表 -->
          <el-card v-if="viewMode === 'week'" class="schedule-card">
            <div class="schedule-week-view">
              <!-- 表头：星期 -->
              <div class="week-header">
                <div class="time-column"></div>
                <div 
                  v-for="(day, index) in weekDays" 
                  :key="index"
                  class="day-header"
                  :class="{ today: isToday(day.date) }"
                >
                  <div class="day-date">{{ formatWeekDay(day.date) }}</div>
                  <div class="day-name">{{ day.name }}</div>
                </div>
              </div>

              <!-- 时间格子 -->
              <div class="schedule-grid">
                <!-- 时间列 -->
                <div class="time-column">
                  <div 
                    v-for="hour in hours" 
                    :key="hour"
                    class="time-slot"
                  >
                    {{ formatHour(hour) }}
                  </div>
                </div>

                <!-- 排班单元格 -->
                <div class="schedule-body">
                  <div 
                    v-for="(day, dayIndex) in weekDays" 
                    :key="dayIndex"
                    class="day-column"
                  >
                    <div 
                      v-for="hour in hours" 
                      :key="hour"
                      class="schedule-cell"
                      :class="{
                        'has-schedule': hasSchedule(day.date, hour),
                        'is-today': isToday(day.date)
                      }"
                      @click="handleCellClick(day.date, hour)"
                    >
                      <div 
                        v-if="getSchedule(day.date, hour)" 
                        class="schedule-item"
                        :class="getScheduleTypeClass(getSchedule(day.date, hour)?.type)"
                      >
                        <div class="schedule-staff">{{ getSchedule(day.date, hour)?.staffName }}</div>
                        <div class="schedule-type">{{ getScheduleTypeText(getSchedule(day.date, hour)?.type) }}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </el-card>

          <!-- 月视图排班表 -->
          <el-card v-if="viewMode === 'month'" class="schedule-card">
            <div class="schedule-month-view">
              <!-- 表头：星期 -->
              <div class="month-header">
                <div v-for="weekDay in ['日', '一', '二', '三', '四', '五', '六']" :key="weekDay" class="month-week-day">
                  {{ weekDay }}
                </div>
              </div>

              <!-- 日历网格 -->
              <div class="month-grid">
                <div 
                  v-for="(day, index) in monthDays" 
                  :key="index"
                  class="month-day"
                  :class="{
                    'other-month': !isCurrentMonth(day),
                    'today': isToday(day),
                    'has-schedule': hasDaySchedule(day)
                  }"
                >
                  <div class="day-number">{{ day.getDate() }}</div>
                  <div class="day-schedule">
                    <div 
                      v-for="(schedule, idx) in getDaySchedule(day)" 
                      :key="idx"
                      class="day-schedule-item"
                      :class="getScheduleTypeClass(schedule.type)"
                      @click="handleDayScheduleClick(day, schedule)"
                    >
                      {{ schedule.staffName }} - {{ getScheduleTypeText(schedule.type) }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </el-card>
        </div>
      </el-tab-pane>

      <!-- 员工管理 -->
      <el-tab-pane label="员工管理" name="staff">
        <div class="staff-container">
          <div class="staff-header">
            <el-button type="primary" @click="handleAddStaff">
              <el-icon><Plus /></el-icon>添加员工
            </el-button>
            <el-input
              v-model="staffSearchQuery"
              placeholder="搜索员工姓名/工号"
              prefix-icon="Search"
              style="width: 300px;"
            />
          </div>

          <el-table
            v-loading="staffLoading"
            :data="filteredStaff"
            style="width: 100%"
            border
            @selection-change="handleStaffSelectionChange"
          >
            <el-table-column type="selection" width="55" />
            <el-table-column prop="id" label="工号" width="80" />
            <el-table-column prop="name" label="姓名" width="100" />
            <el-table-column prop="position" label="职位" width="120">
              <template #default="scope">
                <el-tag :type="getPositionTagType(scope.row.position)">
                  {{ scope.row.position }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="skillLevel" label="技能等级" width="100" />
            <el-table-column prop="serviceTypes" label="可服务类型" width="150">
              <template #default="scope">
                <el-tag 
                  v-for="(type, index) in scope.row.serviceTypes" 
                  :key="index"
                  size="small"
                  class="mr-1"
                >
                  {{ type }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="phone" label="联系电话" width="120" />
            <el-table-column prop="hireDate" label="入职日期" width="120">
              <template #default="scope">
                {{ formatDate(scope.row.hireDate) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="80">
              <template #default="scope">
                <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'">
                  {{ scope.row.status === 'active' ? '在职' : '离职' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="scope">
                <el-button type="primary" size="small" @click="handleEditStaff(scope.row)">
                  编辑
                </el-button>
                <el-button 
                  v-if="scope.row.status === 'active'"
                  type="danger" 
                  size="small" 
                  @click="handleDismissStaff(scope.row)"
                >
                  离职
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>

      <!-- 换班管理 -->
      <el-tab-pane label="换班管理" name="shift-swap">
        <div class="shift-swap-container">
          <el-card class="filter-card">
            <el-form :model="shiftSwapFilter" :inline="true" label-width="80px">
              <el-form-item label="状态">
                <el-select v-model="shiftSwapFilter.status" placeholder="请选择状态">
                  <el-option label="全部" value="" />
                  <el-option label="申请中" value="pending" />
                  <el-option label="待对方确认" value="waiting" />
                  <el-option label="待审批" value="approval" />
                  <el-option label="已生效" value="approved" />
                  <el-option label="已拒绝" value="rejected" />
                </el-select>
              </el-form-item>
              <el-form-item label="申请人">
                <el-select v-model="shiftSwapFilter.applicantId" placeholder="请选择申请人">
                  <el-option label="全部" value="" />
                  <el-option 
                    v-for="staff in staffList" 
                    :key="staff.id" 
                    :label="staff.name" 
                    :value="staff.id"
                  />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleSearchShiftSwap">查询</el-button>
                <el-button @click="handleResetShiftSwap">重置</el-button>
              </el-form-item>
            </el-form>
          </el-card>

          <el-table
            v-loading="shiftSwapLoading"
            :data="filteredShiftSwaps"
            style="width: 100%"
            border
          >
            <el-table-column prop="id" label="申请ID" width="80" />
            <el-table-column prop="applicantName" label="申请人" width="100" />
            <el-table-column prop="targetName" label="换班对象" width="100" />
            <el-table-column prop="swapDate" label="换班日期" width="120">
              <template #default="scope">
                {{ formatDate(scope.row.swapDate) }}
              </template>
            </el-table-column>
            <el-table-column prop="reason" label="换班原因" width="200" show-overflow-tooltip />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getShiftSwapStatusTag(scope.row.status)">
                  {{ getShiftSwapStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="申请时间" width="150">
              <template #default="scope">
                {{ formatDateTime(scope.row.createTime) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="scope">
                <el-button 
                  v-if="scope.row.status === 'pending' || scope.row.status === 'waiting' || scope.row.status === 'approval'"
                  type="primary" 
                  size="small" 
                  @click="handleProcessShiftSwap(scope.row)"
                >
                  处理
                </el-button>
                <el-button 
                  v-else
                  type="info" 
                  size="small" 
                  @click="handleViewShiftSwapDetail(scope.row)"
                >
                  查看
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>

      <!-- 考勤统计 -->
      <el-tab-pane label="考勤统计" name="attendance">
        <div class="attendance-container">
          <div class="attendance-header">
            <el-date-picker
              v-model="attendanceMonth"
              type="month"
              placeholder="选择月份"
              @change="handleAttendanceMonthChange"
              style="width: 200px;"
            />
            <el-button type="primary" @click="handleExportAttendance">
              <el-icon><Download /></el-icon>导出考勤报表
            </el-button>
          </div>

          <el-table
            v-loading="attendanceLoading"
            :data="attendanceStats"
            style="width: 100%"
            border
          >
            <el-table-column prop="staffName" label="员工姓名" width="120" />
            <el-table-column prop="totalDays" label="应出勤天数" width="120" />
            <el-table-column prop="actualDays" label="实际出勤天数" width="120" />
            <el-table-column prop="lateDays" label="迟到次数" width="100">
              <template #default="scope">
                <span class="text-warning">{{ scope.row.lateDays }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="earlyLeaveDays" label="早退次数" width="100">
              <template #default="scope">
                <span class="text-warning">{{ scope.row.earlyLeaveDays }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="absentDays" label="旷工次数" width="100">
              <template #default="scope">
                <span class="text-danger">{{ scope.row.absentDays }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="leaveDays" label="请假天数" width="100">
              <template #default="scope">
                <span class="text-info">{{ scope.row.leaveDays }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="attendanceRate" label="出勤率" width="100">
              <template #default="scope">
                <span class="attendance-rate" :class="getAttendanceRateClass(scope.row.attendanceRate)">
                  {{ scope.row.attendanceRate }}%
                </span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100" fixed="right">
              <template #default="scope">
                <el-button type="primary" size="small" @click="handleViewAttendanceDetail(scope.row.staffId)">
                  详情
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 排班编辑对话框 -->
    <el-dialog
      v-model="scheduleDialogVisible"
      :title="scheduleDialogTitle"
      width="500px"
      @close="handleCloseScheduleDialog"
    >
      <el-form :model="scheduleForm" :rules="scheduleRules" ref="scheduleFormRef" label-width="100px">
        <el-form-item label="日期" prop="date">
          <el-date-picker
            v-model="scheduleForm.date"
            type="date"
            placeholder="选择日期"
            style="width: 100%;"
            disabled
          />
        </el-form-item>
        <el-form-item label="时间段" prop="timeSlot">
          <el-select
            v-model="scheduleForm.timeSlot"
            placeholder="选择时间段"
            style="width: 100%;"
            disabled
          >
            <el-option
              v-for="hour in hours"
              :key="hour"
              :label="formatHour(hour)"
              :value="hour"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="员工" prop="staffId">
          <el-select
            v-model="scheduleForm.staffId"
            placeholder="选择员工"
            style="width: 100%;"
          >
            <el-option
              v-for="staff in activeStaff"
              :key="staff.id"
              :label="staff.name"
              :value="staff.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="班次类型" prop="type">
          <el-radio-group v-model="scheduleForm.type">
            <el-radio-button label="morning">早班</el-radio-button>
            <el-radio-button label="afternoon">中班</el-radio-button>
            <el-radio-button label="evening">晚班</el-radio-button>
            <el-radio-button label="rest">休息</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="notes">
          <el-input
            v-model="scheduleForm.notes"
            type="textarea"
            rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleCloseScheduleDialog">取消</el-button>
          <el-button type="primary" @click="handleSaveSchedule">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 员工编辑对话框 -->
    <el-dialog
      v-model="staffDialogVisible"
      :title="staffDialogTitle"
      width="600px"
      @close="handleCloseStaffDialog"
    >
      <el-form :model="staffForm" :rules="staffRules" ref="staffFormRef" label-width="120px">
        <el-form-item label="工号" prop="id">
          <el-input v-model="staffForm.id" :disabled="!!staffForm.id" placeholder="请输入工号" />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="staffForm.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="职位" prop="position">
          <el-select v-model="staffForm.position" placeholder="请选择职位">
            <el-option label="店长" value="店长" />
            <el-option label="高级美容师" value="高级美容师" />
            <el-option label="美容师" value="美容师" />
            <el-option label="洗护专员" value="洗护专员" />
            <el-option label="前台" value="前台" />
            <el-option label="助理" value="助理" />
          </el-select>
        </el-form-item>
        <el-form-item label="技能等级" prop="skillLevel">
          <el-select v-model="staffForm.skillLevel" placeholder="请选择技能等级">
            <el-option label="初级" value="初级" />
            <el-option label="中级" value="中级" />
            <el-option label="高级" value="高级" />
            <el-option label="资深" value="资深" />
          </el-select>
        </el-form-item>
        <el-form-item label="可服务类型" prop="serviceTypes">
          <el-checkbox-group v-model="staffForm.serviceTypes">
            <el-checkbox label="猫咪" />
            <el-checkbox label="小型犬" />
            <el-checkbox label="中型犬" />
            <el-checkbox label="大型犬" />
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="staffForm.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="入职日期" prop="hireDate">
          <el-date-picker
            v-model="staffForm.hireDate"
            type="date"
            placeholder="选择入职日期"
            style="width: 100%;"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleCloseStaffDialog">取消</el-button>
          <el-button type="primary" @click="handleSaveStaff">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Download, Upload, ArrowLeft, ArrowRight, Search, Plus, 
  Calendar, User, SwapRight, CheckCircle 
} from '@element-plus/icons-vue'
import axios from 'axios'

// 类型定义
interface Staff {
  id: number
  name: string
  position: string
  skillLevel: string
  serviceTypes: string[]
  phone: string
  hireDate: string
  status: 'active' | 'inactive'
}

interface Schedule {
  id: number
  staffId: number
  staffName: string
  date: string
  timeSlot: number
  type: 'morning' | 'afternoon' | 'evening' | 'rest'
  notes?: string
  createTime: string
  updateTime: string
}

interface ShiftSwap {
  id: number
  applicantId: number
  applicantName: string
  targetId: number
  targetName: string
  swapDate: string
  reason: string
  status: 'pending' | 'waiting' | 'approval' | 'approved' | 'rejected'
  applicantApproval?: boolean
  targetApproval?: boolean
  adminApproval?: boolean
  createTime: string
  updateTime: string
}

interface AttendanceStat {
  staffId: number
  staffName: string
  totalDays: number
  actualDays: number
  lateDays: number
  earlyLeaveDays: number
  absentDays: number
  leaveDays: number
  attendanceRate: number
}

// 员工列表 - 从后端API获取
const staffList = ref<Staff[]>([])

// 排班表 - 从后端API获取
const scheduleList = ref<Schedule[]>([])

// 换班申请 - 从后端API获取
const shiftSwapList = ref<ShiftSwap[]>([])

// 考勤统计 - 从后端API获取
const attendanceStatsList = ref<AttendanceStat[]>([])

// 状态
const activeTab = ref('schedule')
const viewMode = ref('week')
const currentDate = ref(new Date())
const staffSearchQuery = ref('')
const attendanceMonth = ref(new Date())

// 数据获取函数
const fetchStaffList = async () => {
  staffLoading.value = true
  try {
    const res = await axios.get('/api/staff/list')
    if (res.data?.data) {
      staffList.value = res.data.data
    }
  } catch (error) {
    handleApiError(error, '获取员工列表失败')
  } finally {
    staffLoading.value = false
  }
}

const fetchScheduleList = async (startDate?: string, endDate?: string) => {
  try {
    const params: any = {}
    if (startDate) params.startDate = startDate
    if (endDate) params.endDate = endDate
    
    const res = await axios.get('/api/schedule/list', { params })
    if (res.data?.data) {
      scheduleList.value = res.data.data
    }
  } catch (error) {
    handleApiError(error, '获取排班信息失败')
  }
}

const fetchShiftSwapList = async () => {
  shiftSwapLoading.value = true
  try {
    const res = await axios.get('/api/shift-swap/list', { params: shiftSwapFilter })
    if (res.data?.data) {
      shiftSwapList.value = res.data.data
    }
  } catch (error) {
    handleApiError(error, '获取换班申请失败')
  } finally {
    shiftSwapLoading.value = false
  }
}

const fetchAttendanceStats = async () => {
  attendanceLoading.value = true
  try {
    const year = attendanceMonth.value.getFullYear()
    const month = attendanceMonth.value.getMonth() + 1
    const res = await axios.get('/api/attendance/stats', { 
      params: { year, month } 
    })
    if (res.data?.data) {
      attendanceStatsList.value = res.data.data
    }
  } catch (error) {
    handleApiError(error, '获取考勤统计失败')
  } finally {
    attendanceLoading.value = false
  }
}

// 错误处理函数
const handleApiError = (error: any, defaultMessage: string) => {
  if (axios.isAxiosError(error)) {
    if (error.response) {
      // 服务器返回错误状态码
      const errorMessage = error.response.data?.message || `${defaultMessage}: ${error.response.status}`
      ElMessage.error(errorMessage)
    } else if (error.request) {
      // 请求已发出但没有收到响应
      ElMessage.error('网络连接失败，请检查网络设置')
    } else {
      // 请求配置出错
      ElMessage.error(`请求配置错误: ${error.message}`)
    }
  } else {
    // 其他错误
    ElMessage.error(defaultMessage)
  }
  console.error(defaultMessage, error)
}

// 加载状态
const staffLoading = ref(false)
const shiftSwapLoading = ref(false)
const attendanceLoading = ref(false)

// 对话框状态
const scheduleDialogVisible = ref(false)
const scheduleDialogTitle = ref('编辑排班')
const staffDialogVisible = ref(false)
const staffDialogTitle = ref('添加员工')

// 表单数据
const scheduleForm = reactive({
  id: 0,
  staffId: 0,
  date: '',
  timeSlot: 1,
  type: 'morning' as 'morning' | 'afternoon' | 'evening' | 'rest',
  notes: ''
})

const staffForm = reactive({
  id: 0,
  name: '',
  position: '',
  skillLevel: '',
  serviceTypes: [] as string[],
  phone: '',
  hireDate: ''
})

// 筛选条件
const shiftSwapFilter = reactive({
  status: '',
  applicantId: ''
})

// 表单验证规则
// 自定义验证规则
const validateNotes = (rule: any, value: string, callback: Function) => {
  if (value && value.length > 200) {
    callback(new Error('备注内容不能超过200个字符'));
  } else {
    callback();
  }
};

const validateDate = (rule: any, value: string, callback: Function) => {
  if (!value) {
    callback(new Error('请选择排班日期'));
  } else {
    // 可以添加日期范围验证，例如不能排过去的日期
    const selectedDate = new Date(value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
      callback(new Error('不能为过去的日期排班'));
    } else {
      callback();
    }
  }
};

const validateTimeSlot = (rule: any, value: number, callback: Function) => {
  if (value === undefined || value === null) {
    callback(new Error('请选择时间段'));
  } else if (value < 0 || value > 23) {
    callback(new Error('时间段必须在0-23之间'));
  } else {
    callback();
  }
};

const scheduleRules = {
  staffId: [
    { required: true, message: '请选择员工', trigger: 'change' }
  ],
  date: [
    { required: true, trigger: 'change' },
    { validator: validateDate, trigger: 'change' }
  ],
  timeSlot: [
    { required: true, trigger: 'change' },
    { validator: validateTimeSlot, trigger: 'change' }
  ],
  type: [
    { required: true, message: '请选择班次类型', trigger: 'change' }
  ],
  notes: [
    { validator: validateNotes, trigger: 'blur' }
  ]
}

const staffRules = {
  id: [
    { required: true, message: '请输入工号', trigger: 'blur' }
  ],
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' }
  ],
  position: [
    { required: true, message: '请选择职位', trigger: 'change' }
  ],
  skillLevel: [
    { required: true, message: '请选择技能等级', trigger: 'change' }
  ],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号码', trigger: 'blur' }
  ],
  hireDate: [
    { required: true, message: '请选择入职日期', trigger: 'change' }
  ]
}

// 表单引用
const scheduleFormRef = ref<InstanceType<typeof ElForm>>()
const staffFormRef = ref<InstanceType<typeof ElForm>>()

// 计算属性 - 当前期间标题
const currentPeriodTitle = computed(() => {
  if (viewMode.value === 'week') {
    const weekStart = getWeekStart(currentDate.value)
    const weekEnd = getWeekEnd(currentDate.value)
    return `${formatDate(weekStart)} 至 ${formatDate(weekEnd)}`
  } else {
    return `${currentDate.value.getFullYear()}年${currentDate.value.getMonth() + 1}月`
  }
})

// 计算属性 - 过滤后的员工列表
const filteredStaff = computed(() => {
  if (!staffSearchQuery.value) {
    return staffList.value
  }
  
  const query = staffSearchQuery.value.toLowerCase()
  return staffList.value.filter(staff => 
    staff.name.toLowerCase().includes(query) || 
    staff.id.toString().includes(query)
  )
})

// 计算属性 - 在职员工列表
const activeStaff = computed(() => {
  return staffList.value.filter(staff => staff.status === 'active')
})

// 计算属性 - 过滤后的换班申请
const filteredShiftSwaps = computed(() => {
  return shiftSwapList.value.filter(swap => {
    const statusMatch = !shiftSwapFilter.status || swap.status === shiftSwapFilter.status
    const applicantMatch = !shiftSwapFilter.applicantId || swap.applicantId.toString() === shiftSwapFilter.applicantId
    return statusMatch && applicantMatch
  })
})

// 计算属性 - 考勤统计数据
const attendanceStats = computed(() => {
  return attendanceStatsList.value
})

// 计算属性 - 时间段（班次）
const hours = ref([1, 2, 3]) // 1: 早班, 2: 中班, 3: 晚班

// 计算属性 - 周视图的日期列表
const weekDays = computed(() => {
  const start = getWeekStart(currentDate.value)
  const days = []
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(start)
    date.setDate(start.getDate() + i)
    days.push({
      date: date,
      name: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()]
    })
  }
  
  return days
})

// 计算属性 - 月视图的日期列表
const monthDays = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()
  
  // 获取当月第一天是星期几
  const firstDay = new Date(year, month, 1)
  const firstDayOfWeek = firstDay.getDay()
  
  // 获取当月有多少天
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  
  // 生成日历网格数据（包括上个月的尾部和下个月的头部）
  const days = []
  
  // 添加上个月的尾部日期
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const date = new Date(year, month, -i)
    days.push(date)
  }
  
  // 添加当月日期
  for (let i = 1; i <= daysInMonth; i++) {
    const date = new Date(year, month, i)
    days.push(date)
  }
  
  // 添加下个月的头部日期，补齐到42个格子（6行7列）
  const remainingDays = 42 - days.length
  for (let i = 1; i <= remainingDays; i++) {
    const date = new Date(year, month + 1, i)
    days.push(date)
  }
  
  return days
})

// 初始化
onMounted(async () => {
  // 页面初始化时获取数据
  await fetchStaffList()
  
  // 根据当前视图模式获取排班数据
  if (viewMode.value === 'week') {
    const weekStart = getWeekStart(currentDate.value)
    const weekEnd = getWeekEnd(currentDate.value)
    await fetchScheduleList(formatDate(weekStart), formatDate(weekEnd))
  } else {
    const monthStart = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth(), 1)
    const monthEnd = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() + 1, 0)
    await fetchScheduleList(formatDate(monthStart), formatDate(monthEnd))
  }
  
  // 获取换班申请和考勤统计
  await Promise.all([
    fetchShiftSwapList(),
    fetchAttendanceStats()
  ])
})

// 视图模式改变处理函数
const handleViewTypeChange = (mode: string) => {
  viewMode.value = mode
  // 根据新的视图模式重新获取排班数据
  if (mode === 'week') {
    const weekStart = getWeekStart(currentDate.value)
    const weekEnd = getWeekEnd(currentDate.value)
    fetchScheduleList(formatDate(weekStart), formatDate(weekEnd))
  } else {
    const monthStart = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth(), 1)
    const monthEnd = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() + 1, 0)
    fetchScheduleList(formatDate(monthStart), formatDate(monthEnd))
  }
}

// 日期改变处理函数
const handleDateChange = (date: Date) => {
  currentDate.value = date
  // 重新获取排班数据
  if (viewMode.value === 'week') {
    const weekStart = getWeekStart(date)
    const weekEnd = getWeekEnd(date)
    fetchScheduleList(formatDate(weekStart), formatDate(weekEnd))
  } else {
    const monthStart = new Date(date.getFullYear(), date.getMonth(), 1)
    const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0)
    fetchScheduleList(formatDate(monthStart), formatDate(monthEnd))
  }
}

// 方法
const getWeekStart = (date: Date): Date => {
  const start = new Date(date)
  const day = start.getDay() || 7 // 将周日从0改为7
  start.setDate(start.getDate() - day + 1) // 设置为周一
  return start
}

const getWeekEnd = (date: Date): Date => {
  const end = new Date(date)
  const day = end.getDay() || 7 // 将周日从0改为7
  end.setDate(end.getDate() + (7 - day)) // 设置为周日
  return end
}

const formatDate = (date: Date | string): string => {
  if (!date) return ''
  const d = typeof date === 'string' ? new Date(date) : date
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const formatDateTime = (dateStr: string): string => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${formatDate(date)} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

const formatWeekDay = (date: Date): string => {
  return `${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`
}

const formatHour = (hour: number): string => {
  const hourMap = {
    1: '早班 (9:00-14:00)',
    2: '中班 (14:00-19:00)',
    3: '晚班 (19:00-22:00)'
  }
  return hourMap[hour as keyof typeof hourMap] || `${hour}:00`
}

const isToday = (date: Date): boolean => {
  const today = new Date()
  return date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
}

const isCurrentMonth = (date: Date): boolean => {
  return date.getMonth() === currentDate.value.getMonth() &&
    date.getFullYear() === currentDate.value.getFullYear()
}

const hasSchedule = (date: Date, hour: number): boolean => {
  const dateStr = formatDate(date)
  return scheduleList.value.some(item => 
    item.date === dateStr && item.timeSlot === hour
  )
}

const getSchedule = (date: Date, hour: number): Schedule | undefined => {
  const dateStr = formatDate(date)
  return scheduleList.value.find(item => 
    item.date === dateStr && item.timeSlot === hour
  )
}

const hasDaySchedule = (date: Date): boolean => {
  const dateStr = formatDate(date)
  return scheduleList.value.some(item => item.date === dateStr)
}

const getDaySchedule = (date: Date): Schedule[] => {
  const dateStr = formatDate(date)
  return scheduleList.value.filter(item => item.date === dateStr)
}

const getScheduleTypeText = (type?: string): string => {
  const typeMap: Record<string, string> = {
    morning: '早班',
    afternoon: '中班',
    evening: '晚班',
    rest: '休息'
  }
  return typeMap[type || ''] || ''
}

const getScheduleTypeClass = (type?: string): string => {
  const classMap: Record<string, string> = {
    morning: 'schedule-morning',
    afternoon: 'schedule-afternoon',
    evening: 'schedule-evening',
    rest: 'schedule-rest'
  }
  return classMap[type || ''] || ''
}

const getPositionTagType = (position: string): string => {
  const tagMap: Record<string, string> = {
    '店长': 'primary',
    '高级美容师': 'success',
    '美容师': 'warning',
    '洗护专员': 'info',
    '前台': 'info',
    '助理': 'info'
  }
  return tagMap[position] || 'default'
}

const getShiftSwapStatusText = (status: string): string => {
  const statusMap: Record<string, string> = {
    pending: '申请中',
    waiting: '待对方确认',
    approval: '待审批',
    approved: '已生效',
    rejected: '已拒绝'
  }
  return statusMap[status] || status
}

const getShiftSwapStatusTag = (status: string): string => {
  const tagMap: Record<string, string> = {
    pending: 'warning',
    waiting: 'info',
    approval: 'primary',
    approved: 'success',
    rejected: 'danger'
  }
  return tagMap[status] || 'default'
}

const getAttendanceRateClass = (rate: number): string => {
  if (rate >= 95) return 'rate-excellent'
  if (rate >= 85) return 'rate-good'
  if (rate >= 75) return 'rate-warning'
  return 'rate-poor'
}

// 事件处理
const previousPeriod = () => {
  if (viewMode.value === 'week') {
    currentDate.value.setDate(currentDate.value.getDate() - 7)
  } else {
    currentDate.value.setMonth(currentDate.value.getMonth() - 1)
  }
}

const nextPeriod = () => {
  if (viewMode.value === 'week') {
    currentDate.value.setDate(currentDate.value.getDate() + 7)
  } else {
    currentDate.value.setMonth(currentDate.value.getMonth() + 1)
  }
}

const handleTabChange = (tab: { name: string }) => {
  activeTab.value = tab.name
}

const handleCellClick = (date: Date, hour: number) => {
  const existingSchedule = getSchedule(date, hour)
  
  scheduleForm.id = existingSchedule?.id || 0
  scheduleForm.staffId = existingSchedule?.staffId || 0
  scheduleForm.date = formatDate(date)
  scheduleForm.timeSlot = hour
  scheduleForm.type = existingSchedule?.type || 'morning'
  scheduleForm.notes = existingSchedule?.notes || ''
  
  scheduleDialogTitle.value = existingSchedule ? '编辑排班' : '新增排班'
  scheduleDialogVisible.value = true
}

const handleDayScheduleClick = (date: Date, schedule: Schedule) => {
  scheduleForm.id = schedule.id
  scheduleForm.staffId = schedule.staffId
  scheduleForm.date = formatDate(date)
  scheduleForm.timeSlot = schedule.timeSlot
  scheduleForm.type = schedule.type
  scheduleForm.notes = schedule.notes || ''
  
  scheduleDialogTitle.value = '编辑排班'
  scheduleDialogVisible.value = true
}

const handleSaveSchedule = async () => {
  if (!scheduleFormRef.value) return
  
  try {
    await scheduleFormRef.value.validate()
    
    loading.value = true
    
    // 调用API保存排班
    const res = await axios.post('/api/schedule/save', {
      id: scheduleForm.id,
      staffId: scheduleForm.staffId,
      date: scheduleForm.date,
      timeSlot: scheduleForm.timeSlot,
      type: scheduleForm.type,
      notes: scheduleForm.notes
    })
    
    if (res.data?.success) {
      ElMessage.success('排班保存成功')
      scheduleDialogVisible.value = false
      
      // 重新获取排班数据以更新列表
      await fetchScheduleList()
    } else {
      throw new Error(res.data?.message || '保存失败')
    }
  } catch (error) {
    // 表单验证失败或其他错误处理
    if (error === false) {
      // 表单验证失败的情况
      ElMessage.error('请检查表单填写是否正确')
    } else {
      handleApiError(error, '保存排班失败')
    }
  } finally {
    loading.value = false
  }
}

const handleCloseScheduleDialog = () => {
  scheduleDialogVisible.value = false
  if (scheduleFormRef.value) {
    scheduleFormRef.value.resetFields()
  }
}

const handleQuickSchedule = () => {
  ElMessage.info('快速排班功能待实现')
}

const handleClearSchedule = async () => {
  ElMessageBox.confirm('确定要清空当前期间的所有排班吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    
    try {
      // 准备日期范围参数
      const params: any = {
        viewMode: viewMode.value
      }
      
      if (viewMode.value === 'week') {
        const weekStart = getWeekStart(currentDate.value)
        const weekEnd = getWeekEnd(currentDate.value)
        params.startDate = formatDate(weekStart)
        params.endDate = formatDate(weekEnd)
      } else {
        params.year = currentDate.value.getFullYear()
        params.month = currentDate.value.getMonth() + 1
      }
      
      // 调用API清空排班
      const res = await axios.delete('/api/schedule/clear', { params })
      
      if (res.data?.success) {
        ElMessage.success('排班已清空')
        // 重新获取排班数据
        await fetchScheduleList(params.startDate, params.endDate)
      } else {
        throw new Error(res.data?.message || '清空失败')
      }
    } catch (error) {
      handleApiError(error, '清空排班失败')
    } finally {
      loading.value = false
    }
  }).catch(() => {
    // 取消操作
  })
}

const handleExportSchedule = async () => {
  try {
    loading.value = true
    
    // 准备导出参数
    const params: any = {}
    
    if (viewMode.value === 'week') {
      const weekStart = getWeekStart(currentDate.value)
      const weekEnd = getWeekEnd(currentDate.value)
      params.startDate = formatDate(weekStart)
      params.endDate = formatDate(weekEnd)
    } else {
      params.year = currentDate.value.getFullYear()
      params.month = currentDate.value.getMonth() + 1
    }
    
    // 调用导出API
    const res = await axios.get('/api/schedule/export', {
      params,
      responseType: 'blob' // 指定响应类型为二进制数据
    })
    
    // 创建下载链接
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `排班表_${formatDate(currentDate.value)}.xlsx`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    ElMessage.success('排班表导出成功')
  } catch (error) {
    handleApiError(error, '导出排班表失败')
  } finally {
    loading.value = false
  }
}

const handleImportSchedule = async (file?: File) => {
  try {
    // 如果没有提供文件，显示提示
    if (!file) {
      ElMessage.info('请选择要导入的文件')
      return
    }
    
    loading.value = true
    
    // 创建FormData对象
    const formData = new FormData()
    formData.append('file', file)
    formData.append('viewMode', viewMode.value)
    formData.append('date', formatDate(currentDate.value))
    
    // 调用导入API
    const res = await axios.post('/api/schedule/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    
    if (res.data?.success) {
      ElMessage.success('排班表导入成功')
      // 重新获取排班数据
      await fetchScheduleList()
    } else {
      throw new Error(res.data?.message || '导入失败')
    }
  } catch (error) {
    handleApiError(error, '导入排班表失败')
  } finally {
    loading.value = false
  }
}

const handleAddStaff = () => {
  staffForm.id = 0
  staffForm.name = ''
  staffForm.position = ''
  staffForm.skillLevel = ''
  staffForm.serviceTypes = []
  staffForm.phone = ''
  staffForm.hireDate = ''
  
  staffDialogTitle.value = '添加员工'
  staffDialogVisible.value = true
}

const handleEditStaff = (staff: Staff) => {
  staffForm.id = staff.id
  staffForm.name = staff.name
  staffForm.position = staff.position
  staffForm.skillLevel = staff.skillLevel
  staffForm.serviceTypes = [...staff.serviceTypes]
  staffForm.phone = staff.phone
  staffForm.hireDate = staff.hireDate
  
  staffDialogTitle.value = '编辑员工'
  staffDialogVisible.value = true
}

const handleSaveStaff = async () => {
  if (!staffFormRef.value) return
  
  try {
    await staffFormRef.value.validate()
    
    loading.value = true
    
    // 调用API保存员工信息
    const res = await axios.post('/api/staff/save', {
      id: staffForm.id,
      name: staffForm.name,
      position: staffForm.position,
      skillLevel: staffForm.skillLevel,
      serviceTypes: staffForm.serviceTypes,
      phone: staffForm.phone,
      hireDate: staffForm.hireDate,
      status: 'active'
    })
    
    if (res.data?.success) {
      ElMessage.success('员工信息保存成功')
      staffDialogVisible.value = false
      // 重新获取员工列表
      await fetchStaffList()
    } else {
      throw new Error(res.data?.message || '保存失败')
    }
  } catch (error) {
    if (error === false) {
      // 表单验证失败
      ElMessage.error('请检查表单填写是否正确')
    } else {
      handleApiError(error, '保存员工信息失败')
    }
  } finally {
    loading.value = false
  }
}

const handleCloseStaffDialog = () => {
  staffDialogVisible.value = false
  if (staffFormRef.value) {
    staffFormRef.value.resetFields()
  }
}

const handleDismissStaff = async (staff: Staff) => {
  ElMessageBox.confirm(`确定要将 ${staff.name} 标记为离职吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    try {
      // 调用API标记员工离职
      const res = await axios.put(`/api/staff/${staff.id}/status`, {
        status: 'inactive'
      })
      
      if (res.data?.success) {
        ElMessage.success('操作成功')
        // 重新获取员工列表
        await fetchStaffList()
      } else {
        throw new Error(res.data?.message || '操作失败')
      }
    } catch (error) {
      handleApiError(error, '标记员工离职失败')
    } finally {
      loading.value = false
    }
  }).catch(() => {
    // 取消操作
  })
}

const handleStaffSelectionChange = () => {
  // 可以在这里实现批量操作
}

const handleSearchShiftSwap = async () => {
  // 搜索换班申请，重新调用API获取数据
  await fetchShiftSwapList()
}

const handleResetShiftSwap = async () => {
  shiftSwapFilter.status = ''
  shiftSwapFilter.applicantId = ''
  // 重置后重新搜索
  await fetchShiftSwapList()
}

const handleProcessShiftSwap = async (swap: ShiftSwap) => {
  try {
    // 显示操作对话框
    const action = await ElMessageBox.confirm(
      `确定要${swap.status === 'pending' ? '批准' : '处理'}这个换班申请吗？`,
      '确认操作',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    if (action === 'confirm') {
      loading.value = true
      
      // 调用API处理换班申请
      const res = await axios.post('/api/shift-swap/process', {
        id: swap.id,
        status: 'approved' // 可以根据实际需求修改状态
      })
      
      if (res.data?.success) {
        ElMessage.success('换班申请处理成功')
        // 重新获取换班申请列表
        await fetchShiftSwapList()
      } else {
        throw new Error(res.data?.message || '处理失败')
      }
    }
  } catch (error) {
    if (error !== 'cancel') {
      handleApiError(error, '处理换班申请失败')
    }
  } finally {
    loading.value = false
  }
}

const handleViewShiftSwapDetail = async (swap: ShiftSwap) => {
  try {
    // 调用API获取换班申请详情
    const res = await axios.get(`/api/shift-swap/detail/${swap.id}`)
    
    if (res.data?.data) {
      // 这里可以打开详情对话框并显示数据
      const detail = res.data.data
      ElMessage.info(`查看换班申请详情：${detail.applicantName} 申请与 ${detail.replaceName} 换班`)
      // 实际项目中可以显示更详细的对话框
    }
  } catch (error) {
    handleApiError(error, '获取换班申请详情失败')
  }
}

const handleAttendanceMonthChange = async () => {
  // 更新考勤统计数据
  await fetchAttendanceStats()
}

const handleExportAttendance = async () => {
  try {
    loading.value = true
    
    const year = attendanceMonth.value.getFullYear()
    const month = attendanceMonth.value.getMonth() + 1
    
    // 调用API导出考勤报表
    const res = await axios.get('/api/attendance/export', {
      params: { year, month },
      responseType: 'blob'
    })
    
    // 创建下载链接
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `考勤报表_${year}年${month}月.xlsx`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    ElMessage.success('考勤报表导出成功')
  } catch (error) {
    handleApiError(error, '导出考勤报表失败')
  } finally {
    loading.value = false
  }
}

const handleViewAttendanceDetail = async (staffId: number) => {
  try {
    const year = attendanceMonth.value.getFullYear()
    const month = attendanceMonth.value.getMonth() + 1
    
    // 调用API获取考勤详情
    const res = await axios.get('/api/attendance/detail', {
      params: { staffId, year, month }
    })
    
    if (res.data?.data) {
      // 这里可以打开详情对话框并显示数据
      const detail = res.data.data
      ElMessage.info(`查看员工考勤详情：总计 ${detail.totalDays || 0} 天出勤`)
      // 实际项目中可以显示更详细的对话框
    }
  } catch (error) {
    handleApiError(error, '获取考勤详情失败')
  }
}
</script>

<style scoped>
.schedule-management {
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
  gap: 10px;
}

.schedule-tabs {
  margin-bottom: 20px;
}

/* 排班表样式 */
.schedule-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.schedule-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f5f7fa;
  padding: 15px;
  border-radius: 8px;
}

.date-navigator {
  display: flex;
  align-items: center;
  gap: 15px;
}

.period-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.view-options {
  display: flex;
  gap: 10px;
}

.schedule-actions {
  display: flex;
  gap: 10px;
}

/* 周视图样式 */
.schedule-week-view {
  overflow-x: auto;
}

.week-header {
  display: flex;
  border-bottom: 2px solid #ebeef5;
  position: sticky;
  top: 0;
  background: #fff;
  z-index: 10;
}

.time-column {
  width: 120px;
  flex-shrink: 0;
}

.day-header {
  flex: 1;
  min-width: 150px;
  padding: 15px 0;
  text-align: center;
  border-right: 1px solid #ebeef5;
}

.day-header:last-child {
  border-right: none;
}

.day-header.today {
  background: #ecf5ff;
  font-weight: 600;
}

.day-date {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 5px;
}

.day-name {
  font-size: 14px;
  color: #606266;
}

.schedule-grid {
  display: flex;
  position: relative;
}

.schedule-body {
  flex: 1;
  display: flex;
}

.day-column {
  flex: 1;
  min-width: 150px;
  display: flex;
  flex-direction: column;
  border-right: 1px solid #ebeef5;
}

.day-column:last-child {
  border-right: none;
}

.time-slot {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid #ebeef5;
  font-size: 12px;
  color: #909399;
  background: #fafafa;
}

.schedule-cell {
  height: 60px;
  border-bottom: 1px solid #ebeef5;
  padding: 5px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.schedule-cell:hover {
  background: #f5f7fa;
}

.schedule-cell.is-today {
  background: #f0f9ff;
}

.schedule-item {
  height: 100%;
  border-radius: 4px;
  padding: 5px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  text-align: center;
  font-size: 12px;
  color: #fff;
}

.schedule-staff {
  font-weight: 600;
  margin-bottom: 2px;
}

.schedule-morning {
  background: #67c23a;
}

.schedule-afternoon {
  background: #e6a23c;
}

.schedule-evening {
  background: #f56c6c;
}

.schedule-rest {
  background: #909399;
}

/* 月视图样式 */
.schedule-month-view {
  overflow-x: auto;
}

.month-header {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 1px;
  background: #ebeef5;
  margin-bottom: 1px;
}

.month-week-day {
  padding: 12px 0;
  text-align: center;
  font-weight: 600;
  background: #f5f7fa;
}

.month-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 1px;
  background: #ebeef5;
}

.month-day {
  min-height: 120px;
  padding: 10px;
  background: #fff;
  display: flex;
  flex-direction: column;
}

.month-day.other-month {
  background: #fafafa;
  color: #c0c4cc;
}

.month-day.today {
  background: #ecf5ff;
  border: 2px solid #409eff;
}

.day-number {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 10px;
}

.day-schedule {
  display: flex;
  flex-direction: column;
  gap: 5px;
  flex: 1;
  overflow: hidden;
}

.day-schedule-item {
  font-size: 12px;
  padding: 3px;
  border-radius: 3px;
  color: #fff;
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 员工管理样式 */
.staff-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.staff-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.mr-1 {
  margin-right: 5px;
  margin-bottom: 5px;
}

/* 换班管理样式 */
.shift-swap-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.filter-card {
  padding: 20px;
}

/* 考勤统计样式 */
.attendance-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.attendance-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.text-warning {
  color: #e6a23c;
}

.text-danger {
  color: #f56c6c;
}

.text-info {
  color: #909399;
}

.attendance-rate {
  font-weight: 600;
}

.rate-excellent {
  color: #67c23a;
}

.rate-good {
  color: #409eff;
}

.rate-warning {
  color: #e6a23c;
}

.rate-poor {
  color: #f56c6c;
}

/* 响应式设计 */
@media screen and (max-width: 768px) {
  .schedule-management {
    padding: 10px;
  }
  
  .header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .header-actions {
    width: 100%;
    flex-direction: column;
  }
  
  .header-actions .el-button {
    width: 100%;
  }
  
  .schedule-toolbar {
    flex-direction: column;
    gap: 15px;
    align-items: stretch;
  }
  
  .date-navigator {
    justify-content: center;
  }
  
  .view-options {
    justify-content: center;
  }
  
  .schedule-actions {
    justify-content: center;
  }
  
  .day-column {
    min-width: 120px;
  }
  
  .time-column {
    width: 100px;
  }
  
  .schedule-item {
    font-size: 10px;
    padding: 3px;
  }
  
  .month-day {
    min-height: 100px;
    padding: 8px;
  }
  
  .staff-header {
    flex-direction: column;
    align-items: stretch;
    gap: 15px;
  }
  
  .staff-header .el-input {
    width: 100% !important;
  }
  
  .attendance-header {
    flex-direction: column;
    align-items: stretch;
    gap: 15px;
  }
  
  .attendance-header .el-date-picker {
    width: 100% !important;
  }
  
  .filter-card .el-form {
    display: flex;
    flex-direction: column;
  }
  
  .filter-card .el-form-item {
    margin-right: 0;
    margin-bottom: 15px;
  }
  
  .filter-card .el-form-item__content {
    width: 100%;
  }
}

/* 480px屏幕宽度的适配 */
@media screen and (max-width: 480px) {
  .schedule-management {
    padding: 5px;
  }
  
  .header h2 {
    font-size: 20px;
  }
  
  .period-title {
    font-size: 16px;
  }
  
  .day-header {
    min-width: 100px;
  }
  
  .day-column {
    min-width: 100px;
  }
  
  .time-column {
    width: 80px;
  }
  
  .schedule-cell {
    height: 70px;
  }
  
  .time-slot {
    height: 70px;
    font-size: 10px;
  }
  
  .month-day {
    min-height: 80px;
    padding: 5px;
  }
  
  .day-number {
    font-size: 14px;
    margin-bottom: 5px;
  }
  
  .day-schedule-item {
    font-size: 10px;
    padding: 2px;
  }
  
  .schedule-item {
    font-size: 9px;
    padding: 2px;
  }
  
  .schedule-tabs .el-tabs__nav {
    overflow-x: auto;
    justify-content: start;
  }
  
  .el-table {
    font-size: 12px;
  }
  
  .el-table .el-table__header th,
  .el-table .el-table__body td {
    padding: 8px 5px;
  }
  
  .el-button {
    font-size: 12px;
    padding: 8px 12px;
  }
  
  .el-form-item__label {
    font-size: 12px;
  }
  
  .el-input__inner {
    font-size: 12px;
  }
}
</style>