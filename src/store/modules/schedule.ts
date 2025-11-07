import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  Employee,
  Shift,
  ScheduleRecord,
  ShiftSwapRequest,
  AttendanceRecord,
  ScheduleQueryParams,
  AttendanceStats,
  EmployeePerformance,
  ScheduleImportData,
  ShiftSwapRequestParams
} from '@/types/schedule'

// 模拟员工数据
const mockEmployees: Employee[] = [
  {
    id: 'emp001',
    name: '张美容师',
    phone: '13800138001',
    email: 'zhang@example.com',
    position: '美容师',
    skillLevel: '高级',
    serviceTypes: ['犬类', '猫类'],
    joinDate: '2020-01-15',
    status: 'active',
    avatar: 'https://picsum.photos/id/1005/200/200'
  },
  {
    id: 'emp002',
    name: '李洗护',
    phone: '13800138002',
    email: 'li@example.com',
    position: '洗护专员',
    skillLevel: '中级',
    serviceTypes: ['犬类'],
    joinDate: '2021-03-20',
    status: 'active',
    avatar: 'https://picsum.photos/id/1006/200/200'
  },
  {
    id: 'emp003',
    name: '王助理',
    phone: '13800138003',
    email: 'wang@example.com',
    position: '助理',
    skillLevel: '初级',
    serviceTypes: ['犬类', '猫类'],
    joinDate: '2022-06-10',
    status: 'active',
    avatar: 'https://picsum.photos/id/1009/200/200'
  }
]

// 模拟班次数据
const mockShifts: Shift[] = [
  {
    id: 'shift001',
    name: '早班',
    startTime: '08:00',
    endTime: '16:00',
    type: 'morning',
    color: '#52c41a'
  },
  {
    id: 'shift002',
    name: '中班',
    startTime: '12:00',
    endTime: '20:00',
    type: 'afternoon',
    color: '#1890ff'
  },
  {
    id: 'shift003',
    name: '晚班',
    startTime: '16:00',
    endTime: '22:00',
    type: 'evening',
    color: '#722ed1'
  },
  {
    id: 'shift004',
    name: '休息',
    startTime: '00:00',
    endTime: '00:00',
    type: 'rest',
    color: '#d9d9d9'
  }
]

// 生成模拟排班数据
const generateMockScheduleRecords = (startDate: string, endDate: string, employees: Employee[]): ScheduleRecord[] => {
  const records: ScheduleRecord[] = []
  const start = new Date(startDate)
  const end = new Date(endDate)
  
  // 为每一天的每个员工生成排班记录
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0]
    
    employees.forEach(emp => {
      // 随机分配班次，但确保每周至少有一天休息
      const dayOfWeek = d.getDay()
      let shiftId: string
      
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        // 周末有30%的概率休息
        shiftId = Math.random() < 0.3 ? 'shift004' : ['shift001', 'shift002', 'shift003'][Math.floor(Math.random() * 3)]
      } else {
        // 工作日有20%的概率休息
        shiftId = Math.random() < 0.2 ? 'shift004' : ['shift001', 'shift002', 'shift003'][Math.floor(Math.random() * 3)]
      }
      
      const shift = mockShifts.find(s => s.id === shiftId)
      if (shift) {
        records.push({
          id: `schedule_${emp.id}_${dateStr}`,
          employeeId: emp.id,
          employeeName: emp.name,
          date: dateStr,
          shiftId: shift.id,
          shiftName: shift.name,
          shiftType: shift.type,
          shiftColor: shift.color,
          createdBy: 'admin',
          createdAt: new Date().toISOString()
        })
      }
    })
  }
  
  return records
}

export const useScheduleStore = defineStore('schedule', () => {
  // 状态定义
  const loading = ref(false)
  const employees = ref<Employee[]>(mockEmployees)
  const shifts = ref<Shift[]>(mockShifts)
  const scheduleRecords = ref<ScheduleRecord[]>([])
  const shiftSwapRequests = ref<ShiftSwapRequest[]>([])
  const attendanceRecords = ref<AttendanceRecord[]>([])
  const employeePerformances = ref<EmployeePerformance[]>([])
  
  // 计算属性
  const activeEmployees = computed(() => employees.value.filter(emp => emp.status === 'active'))
  
  // 获取指定时间段的排班记录
  const getScheduleByDateRange = computed(() => (startDate: string, endDate: string) => {
    return scheduleRecords.value.filter(record => 
      record.date >= startDate && record.date <= endDate
    )
  })
  
  // 获取员工的排班记录
  const getEmployeeSchedule = computed(() => (employeeId: string) => {
    return scheduleRecords.value.filter(record => record.employeeId === employeeId)
  })
  
  // 获取指定日期的排班记录
  const getScheduleByDate = computed(() => (date: string) => {
    return scheduleRecords.value.filter(record => record.date === date)
  })
  
  // 获取员工考勤统计
  const getEmployeeAttendanceStats = computed(() => (employeeId: string, startDate: string, endDate: string) => {
    const records = attendanceRecords.value.filter(record => 
      record.employeeId === employeeId && 
      record.date >= startDate && 
      record.date <= endDate
    )
    
    const stats: AttendanceStats = {
      totalDays: records.length,
      presentDays: records.filter(r => r.status === 'present').length,
      lateDays: records.filter(r => r.status === 'late').length,
      earlyLeaveDays: records.filter(r => r.status === 'early_leave').length,
      absentDays: records.filter(r => r.status === 'absent').length,
      attendanceRate: 0
    }
    
    if (stats.totalDays > 0) {
      stats.attendanceRate = ((stats.presentDays + stats.lateDays + stats.earlyLeaveDays) / stats.totalDays) * 100
    }
    
    return stats
  })
  
  // 操作方法
  
  // 获取员工列表
  const fetchEmployees = async () => {
    loading.value = true
    try {
      // 模拟API请求延迟
      await new Promise(resolve => setTimeout(resolve, 300))
      // 使用模拟数据
      employees.value = mockEmployees
      return employees.value
    } catch (error) {
      console.error('获取员工列表失败:', error)
      return []
    } finally {
      loading.value = false
    }
  }
  
  // 添加员工
  const addEmployee = async (employee: Omit<Employee, 'id'>): Promise<Employee> => {
    loading.value = true
    try {
      // 模拟API请求延迟
      await new Promise(resolve => setTimeout(resolve, 300))
      
      const newEmployee: Employee = {
        ...employee,
        id: `emp${String(employees.value.length + 1).padStart(3, '0')}`
      }
      
      employees.value.push(newEmployee)
      return newEmployee
    } catch (error) {
      console.error('添加员工失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }
  
  // 更新员工信息
  const updateEmployee = async (id: string, employeeData: Partial<Employee>): Promise<Employee | null> => {
    loading.value = true
    try {
      // 模拟API请求延迟
      await new Promise(resolve => setTimeout(resolve, 300))
      
      const index = employees.value.findIndex(emp => emp.id === id)
      if (index !== -1) {
        employees.value[index] = { ...employees.value[index], ...employeeData }
        return employees.value[index]
      }
      
      return null
    } catch (error) {
      console.error('更新员工信息失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }
  
  // 获取排班记录
  const fetchScheduleRecords = async (params?: ScheduleQueryParams): Promise<ScheduleRecord[]> => {
    loading.value = true
    try {
      // 模拟API请求延迟
      await new Promise(resolve => setTimeout(resolve, 300))
      
      // 如果没有数据，先生成模拟数据
      if (scheduleRecords.value.length === 0) {
        const today = new Date()
        const startDate = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0]
        const endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().split('T')[0]
        scheduleRecords.value = generateMockScheduleRecords(startDate, endDate, employees.value)
      }
      
      // 根据参数过滤
      let filteredRecords = [...scheduleRecords.value]
      
      if (params?.employeeId) {
        filteredRecords = filteredRecords.filter(r => r.employeeId === params.employeeId)
      }
      
      if (params?.startDate) {
        filteredRecords = filteredRecords.filter(r => r.date >= params.startDate)
      }
      
      if (params?.endDate) {
        filteredRecords = filteredRecords.filter(r => r.date <= params.endDate)
      }
      
      if (params?.shiftType) {
        filteredRecords = filteredRecords.filter(r => r.shiftType === params.shiftType)
      }
      
      return filteredRecords
    } catch (error) {
      console.error('获取排班记录失败:', error)
      return []
    } finally {
      loading.value = false
    }
  }
  
  // 生成排班表
  const generateSchedule = async (startDate: string, endDate: string): Promise<ScheduleRecord[]> => {
    loading.value = true
    try {
      // 模拟API请求延迟
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // 生成新的排班记录
      const newRecords = generateMockScheduleRecords(startDate, endDate, employees.value)
      
      // 移除旧的记录并添加新记录
      scheduleRecords.value = scheduleRecords.value.filter(
        record => !(record.date >= startDate && record.date <= endDate)
      )
      scheduleRecords.value.push(...newRecords)
      
      return newRecords
    } catch (error) {
      console.error('生成排班表失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }
  
  // 更新单个排班记录
  const updateScheduleRecord = async (id: string, shiftId: string): Promise<ScheduleRecord | null> => {
    loading.value = true
    try {
      // 模拟API请求延迟
      await new Promise(resolve => setTimeout(resolve, 300))
      
      const recordIndex = scheduleRecords.value.findIndex(r => r.id === id)
      if (recordIndex === -1) return null
      
      const shift = shifts.value.find(s => s.id === shiftId)
      if (!shift) return null
      
      scheduleRecords.value[recordIndex] = {
        ...scheduleRecords.value[recordIndex],
        shiftId: shift.id,
        shiftName: shift.name,
        shiftType: shift.type,
        shiftColor: shift.color,
        updatedBy: 'admin',
        updatedAt: new Date().toISOString()
      }
      
      return scheduleRecords.value[recordIndex]
    } catch (error) {
      console.error('更新排班记录失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }
  
  // 导入排班表
  const importSchedule = async (data: ScheduleImportData[]): Promise<boolean> => {
    loading.value = true
    try {
      // 模拟API请求延迟
      await new Promise(resolve => setTimeout(resolve, 500))
      
      for (const item of data) {
        const employee = employees.value.find(e => e.id === item.employeeId)
        const shift = shifts.value.find(s => s.id === item.shiftId)
        
        if (employee && shift) {
          const existingIndex = scheduleRecords.value.findIndex(
            r => r.employeeId === item.employeeId && r.date === item.date
          )
          
          const recordData = {
            id: `schedule_${item.employeeId}_${item.date}`,
            employeeId: item.employeeId,
            employeeName: employee.name,
            date: item.date,
            shiftId: shift.id,
            shiftName: shift.name,
            shiftType: shift.type,
            shiftColor: shift.color,
            createdBy: 'admin',
            createdAt: new Date().toISOString()
          }
          
          if (existingIndex !== -1) {
            scheduleRecords.value[existingIndex] = { ...recordData, updatedBy: 'admin', updatedAt: new Date().toISOString() }
          } else {
            scheduleRecords.value.push(recordData)
          }
        }
      }
      
      return true
    } catch (error) {
      console.error('导入排班表失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }
  
  // 创建换班申请
  const createShiftSwapRequest = async (params: ShiftSwapRequestParams): Promise<ShiftSwapRequest> => {
    loading.value = true
    try {
      // 模拟API请求延迟
      await new Promise(resolve => setTimeout(resolve, 300))
      
      const requester = employees.value.find(e => e.id === 'emp001') // 假设当前用户ID是emp001
      const target = employees.value.find(e => e.id === params.targetId)
      
      if (!requester || !target) {
        throw new Error('员工信息不存在')
      }
      
      const newRequest: ShiftSwapRequest = {
        id: `swap_${Date.now()}`,
        requesterId: requester.id,
        requesterName: requester.name,
        targetId: target.id,
        targetName: target.name,
        date: params.date,
        reason: params.reason,
        status: 'pending',
        createdBy: 'admin',
        createdAt: new Date().toISOString()
      }
      
      shiftSwapRequests.value.push(newRequest)
      return newRequest
    } catch (error) {
      console.error('创建换班申请失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }
  
  // 更新换班申请状态
  const updateShiftSwapRequestStatus = async (
    id: string,
    status: 'approved_by_target' | 'approved_by_admin' | 'rejected',
    rejectionReason?: string
  ): Promise<ShiftSwapRequest | null> => {
    loading.value = true
    try {
      // 模拟API请求延迟
      await new Promise(resolve => setTimeout(resolve, 300))
      
      const requestIndex = shiftSwapRequests.value.findIndex(req => req.id === id)
      if (requestIndex === -1) return null
      
      const updateData: Partial<ShiftSwapRequest> = {
        status,
        approvedBy: status !== 'rejected' ? 'admin' : undefined,
        approvedAt: status !== 'rejected' ? new Date().toISOString() : undefined,
        rejectedBy: status === 'rejected' ? 'admin' : undefined,
        rejectedAt: status === 'rejected' ? new Date().toISOString() : undefined,
        rejectionReason: status === 'rejected' ? rejectionReason : undefined
      }
      
      shiftSwapRequests.value[requestIndex] = {
        ...shiftSwapRequests.value[requestIndex],
        ...updateData
      }
      
      // 如果换班申请最终通过，交换两个员工的排班
      if (status === 'approved_by_admin') {
        const request = shiftSwapRequests.value[requestIndex]
        const requesterRecord = scheduleRecords.value.find(
          r => r.employeeId === request.requesterId && r.date === request.date
        )
        const targetRecord = scheduleRecords.value.find(
          r => r.employeeId === request.targetId && r.date === request.date
        )
        
        if (requesterRecord && targetRecord) {
          const tempShiftId = requesterRecord.shiftId
          await updateScheduleRecord(requesterRecord.id, targetRecord.shiftId)
          await updateScheduleRecord(targetRecord.id, tempShiftId)
        }
      }
      
      return shiftSwapRequests.value[requestIndex]
    } catch (error) {
      console.error('更新换班申请状态失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }
  
  // 获取换班申请列表
  const fetchShiftSwapRequests = async (status?: string): Promise<ShiftSwapRequest[]> => {
    loading.value = true
    try {
      // 模拟API请求延迟
      await new Promise(resolve => setTimeout(resolve, 300))
      
      if (status) {
        return shiftSwapRequests.value.filter(req => req.status === status)
      }
      
      return shiftSwapRequests.value
    } catch (error) {
      console.error('获取换班申请列表失败:', error)
      return []
    } finally {
      loading.value = false
    }
  }
  
  // 获取考勤记录
  const fetchAttendanceRecords = async (startDate?: string, endDate?: string): Promise<AttendanceRecord[]> => {
    loading.value = true
    try {
      // 模拟API请求延迟
      await new Promise(resolve => setTimeout(resolve, 300))
      
      // 如果没有数据，生成模拟数据
      if (attendanceRecords.value.length === 0) {
        const today = new Date()
        const start = new Date(today.getFullYear(), today.getMonth(), 1)
        const end = new Date(today.getFullYear(), today.getMonth() + 1, 0)
        
        // 为每个员工生成当月的考勤记录
        employees.value.forEach(emp => {
          for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
            const dateStr = d.toISOString().split('T')[0]
            const dayOfWeek = d.getDay()
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6
            
            // 工作日80%概率正常出勤，10%概率迟到，5%概率早退，5%概率缺勤
            // 周末70%概率缺勤（休息），30%概率出勤
            let status: 'present' | 'late' | 'early_leave' | 'absent'
            let checkInTime, checkOutTime, lateMinutes, earlyLeaveMinutes
            
            if (isWeekend) {
              status = Math.random() < 0.7 ? 'absent' : 'present'
            } else {
              const rand = Math.random()
              if (rand < 0.8) {
                status = 'present'
                checkInTime = '08:00'
                checkOutTime = '18:00'
              } else if (rand < 0.9) {
                status = 'late'
                lateMinutes = Math.floor(Math.random() * 60) + 10 // 迟到10-70分钟
                checkInTime = `0${8 + Math.floor(lateMinutes / 60)}:${String(lateMinutes % 60).padStart(2, '0')}`
                checkOutTime = '18:00'
              } else if (rand < 0.95) {
                status = 'early_leave'
                earlyLeaveMinutes = Math.floor(Math.random() * 60) + 10 // 早退10-70分钟
                checkInTime = '08:00'
                checkOutTime = `1${7 - Math.floor(earlyLeaveMinutes / 60)}:${String(60 - (earlyLeaveMinutes % 60)).padStart(2, '0')}`
              } else {
                status = 'absent'
              }
            }
            
            attendanceRecords.value.push({
              id: `attendance_${emp.id}_${dateStr}`,
              employeeId: emp.id,
              employeeName: emp.name,
              date: dateStr,
              shiftType: 'morning', // 简化处理，假设都是早班
              checkInTime,
              checkOutTime,
              status,
              lateMinutes,
              earlyLeaveMinutes,
              createdBy: 'admin',
              createdAt: new Date().toISOString()
            })
          }
        })
      }
      
      // 根据日期范围过滤
      let filteredRecords = [...attendanceRecords.value]
      
      if (startDate) {
        filteredRecords = filteredRecords.filter(r => r.date >= startDate)
      }
      
      if (endDate) {
        filteredRecords = filteredRecords.filter(r => r.date <= endDate)
      }
      
      return filteredRecords
    } catch (error) {
      console.error('获取考勤记录失败:', error)
      return []
    } finally {
      loading.value = false
    }
  }
  
  // 生成考勤统计
  const generateAttendanceStats = async (employeeId: string, startDate: string, endDate: string): Promise<AttendanceStats> => {
    await fetchAttendanceRecords(startDate, endDate)
    return getEmployeeAttendanceStats.value(employeeId, startDate, endDate)
  }
  
  // 获取班次列表
  const fetchShifts = async (): Promise<Shift[]> => {
    try {
      // 模拟API请求延迟
      await new Promise(resolve => setTimeout(resolve, 300))
      return shifts.value
    } catch (error) {
      console.error('获取班次列表失败:', error)
      return []
    }
  }
  
  return {
    // 状态
    loading,
    employees,
    shifts,
    scheduleRecords,
    shiftSwapRequests,
    attendanceRecords,
    employeePerformances,
    
    // 计算属性
    activeEmployees,
    getScheduleByDateRange,
    getEmployeeSchedule,
    getScheduleByDate,
    getEmployeeAttendanceStats,
    
    // 方法
    fetchEmployees,
    addEmployee,
    updateEmployee,
    fetchScheduleRecords,
    generateSchedule,
    updateScheduleRecord,
    importSchedule,
    createShiftSwapRequest,
    updateShiftSwapRequestStatus,
    fetchShiftSwapRequests,
    fetchAttendanceRecords,
    generateAttendanceStats,
    fetchShifts
  }
})