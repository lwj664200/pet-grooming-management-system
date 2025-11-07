import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Appointment, AppointmentStatus, ConflictCheckParams, AppointmentService } from '@/types/appointment'
import axios from '@/utils/request'

export const useAppointmentStore = defineStore('appointment', () => {
  // 状态
  const appointments = ref<Appointment[]>([])
  const services = ref<AppointmentService[]>([])
  const loading = ref<boolean>(false)
  const currentPage = ref<number>(1)
  const pageSize = ref<number>(20)
  const total = ref<number>(0)
  
  // 计算属性
  const appointmentList = computed(() => {
    return appointments.value
  })
  
  const pageInfo = computed(() => ({
    current: currentPage.value,
    size: pageSize.value,
    total: total.value
  }))
  
  // 方法
  // 获取预约列表
  const fetchAppointments = async (params?: any) => {
    loading.value = true
    try {
      // 模拟接口调用
      // const res = await axios.get('/api/appointments', { params })
      
      // 模拟数据
      const mockAppointments: Appointment[] = [
        {
          id: 1,
          customerId: 1,
          customerName: '李先生',
          petId: 1,
          petName: '小白',
          petType: 'dog',
          petBreed: '金毛',
          services: ['洗澡', '剪毛'],
          appointmentDate: '2024-01-15',
          appointmentTime: '10:00',
          duration: 120,
          staffId: 1,
          staffName: '王美容师',
          status: 'confirmed',
          notes: '宠物比较活泼，需要小心',
          createdAt: '2024-01-10 14:30:00',
          updatedAt: '2024-01-10 14:30:00',
          createdBy: 'system'
        },
        {
          id: 2,
          customerId: 2,
          customerName: '张女士',
          petId: 2,
          petName: '咪咪',
          petType: 'cat',
          petBreed: '英短',
          services: ['洗澡', 'SPA'],
          appointmentDate: '2024-01-15',
          appointmentTime: '14:00',
          duration: 90,
          staffId: 2,
          staffName: '李美容师',
          status: 'pending',
          notes: '猫咪胆小，需要安抚',
          createdAt: '2024-01-10 16:20:00',
          updatedAt: '2024-01-10 16:20:00',
          createdBy: '张女士'
        }
      ]
      
      // 模拟筛选
      let filtered = [...mockAppointments]
      if (params?.status) {
        filtered = filtered.filter(item => item.status === params.status)
      }
      if (params?.customerName) {
        filtered = filtered.filter(item => 
          item.customerName.toLowerCase().includes(params.customerName.toLowerCase())
        )
      }
      if (params?.date) {
        filtered = filtered.filter(item => item.appointmentDate === params.date)
      }
      
      appointments.value = filtered
      total.value = filtered.length
      
      return { data: filtered, total: filtered.length }
    } catch (error) {
      console.error('获取预约列表失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }
  
  // 获取预约详情
  const fetchAppointmentDetail = async (id: number) => {
    loading.value = true
    try {
      // 模拟接口调用
      // const res = await axios.get(`/api/appointments/${id}`)
      
      // 模拟数据
      const appointment = appointments.value.find(a => a.id === id)
      if (!appointment) {
        throw new Error('预约不存在')
      }
      
      return { data: appointment }
    } catch (error) {
      console.error('获取预约详情失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }
  
  // 创建预约
  const createAppointment = async (appointmentData: Omit<Appointment, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      // 检查时间冲突
      const hasConflict = await checkConflict({
        staffId: appointmentData.staffId,
        appointmentDate: appointmentData.appointmentDate,
        appointmentTime: appointmentData.appointmentTime,
        duration: appointmentData.duration
      })
      
      if (hasConflict.conflict) {
        throw new Error(`预约冲突: ${hasConflict.message}`)
      }
      
      // 模拟接口调用
      // const res = await axios.post('/api/appointments', appointmentData)
      
      // 模拟数据
      const newAppointment: Appointment = {
        ...appointmentData,
        id: Date.now(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      
      appointments.value.unshift(newAppointment)
      total.value++
      
      // 模拟发送提醒
      if (newAppointment.status === 'confirmed') {
        await sendReminder(newAppointment.id)
      }
      
      return { data: newAppointment }
    } catch (error) {
      console.error('创建预约失败:', error)
      throw error
    }
  }
  
  // 更新预约信息
  const updateAppointment = async (id: number, appointmentData: Partial<Appointment>) => {
    try {
      // 如果修改了时间或美容师，需要检查冲突
      const appointment = appointments.value.find(a => a.id === id)
      if (appointment && (
        appointmentData.staffId !== undefined && appointmentData.staffId !== appointment.staffId ||
        appointmentData.appointmentDate !== undefined && appointmentData.appointmentDate !== appointment.appointmentDate ||
        appointmentData.appointmentTime !== undefined && appointmentData.appointmentTime !== appointment.appointmentTime ||
        appointmentData.duration !== undefined && appointmentData.duration !== appointment.duration
      )) {
        const hasConflict = await checkConflict({
          staffId: appointmentData.staffId || appointment.staffId,
          appointmentDate: appointmentData.appointmentDate || appointment.appointmentDate,
          appointmentTime: appointmentData.appointmentTime || appointment.appointmentTime,
          duration: appointmentData.duration || appointment.duration,
          excludeId: id
        })
        
        if (hasConflict.conflict) {
          throw new Error(`预约冲突: ${hasConflict.message}`)
        }
      }
      
      // 模拟接口调用
      // const res = await axios.put(`/api/appointments/${id}`, appointmentData)
      
      // 更新本地状态
      const index = appointments.value.findIndex(item => item.id === id)
      if (index !== -1) {
        appointments.value[index] = {
          ...appointments.value[index],
          ...appointmentData,
          updatedAt: new Date().toISOString()
        }
        
        // 如果状态变为已确认，发送提醒
        if (appointmentData.status === 'confirmed') {
          await sendReminder(id)
        }
      }
      
      return { success: true }
    } catch (error) {
      console.error('更新预约信息失败:', error)
      throw error
    }
  }
  
  // 更新预约状态
  const updateAppointmentStatus = async (id: number, status: AppointmentStatus, operator: string) => {
    try {
      // 模拟接口调用
      // const res = await axios.put(`/api/appointments/${id}/status`, { status, operator })
      
      // 更新本地状态
      const index = appointments.value.findIndex(item => item.id === id)
      if (index !== -1) {
        const updatedAppointment = {
          ...appointments.value[index],
          status,
          updatedAt: new Date().toISOString(),
          updatedBy: operator // 记录操作者
        }
        
        // 根据状态变化执行不同逻辑
        switch (status) {
          case 'confirmed':
            // 已确认状态发送提醒
            await sendReminder(id)
            break
          case 'in_service':
            // 开始服务时记录开始时间
            updatedAppointment.serviceStartedAt = new Date().toISOString()
            break
          case 'completed':
            // 完成服务时记录结束时间和计算实际时长
            if (!updatedAppointment.serviceStartedAt) {
              updatedAppointment.serviceStartedAt = new Date().toISOString()
            }
            updatedAppointment.serviceEndedAt = new Date().toISOString()
            // 计算实际服务时长（分钟）
            const startTime = new Date(updatedAppointment.serviceStartedAt).getTime()
            const endTime = new Date(updatedAppointment.serviceEndedAt).getTime()
            updatedAppointment.actualDuration = Math.round((endTime - startTime) / 60000)
            break
          case 'cancelled':
            // 取消预约时记录取消原因
            if (!updatedAppointment.cancelReason) {
              updatedAppointment.cancelReason = '用户取消'
            }
            break
        }
        
        appointments.value[index] = updatedAppointment
      }
      
      return { success: true }
    } catch (error) {
      console.error('更新预约状态失败:', error)
      throw error
    }
  }
  
  // 检查预约冲突
  const checkConflict = async (params: ConflictCheckParams) => {
    try {
      // 模拟接口调用
      // const res = await axios.post('/api/appointments/check-conflict', params)
      
      // 模拟冲突检测逻辑
      const { staffId, appointmentDate, appointmentTime, duration, excludeId } = params
      
      // 解析时间
      const appointmentDateTime = new Date(`${appointmentDate} ${appointmentTime}`)
      const endTime = new Date(appointmentDateTime.getTime() + duration * 60000)
      
      // 检查是否有冲突的预约
      const conflictingAppointments = appointments.value.filter(appointment => {
        // 排除自己
        if (excludeId && appointment.id === excludeId) {
          return false
        }
        
        // 检查是否是同一个美容师
        if (appointment.staffId !== staffId) {
          return false
        }
        
        // 检查是否是同一天
        if (appointment.appointmentDate !== appointmentDate) {
          return false
        }
        
        // 检查状态
        if (appointment.status === 'cancelled') {
          return false
        }
        
        // 解析已存在的预约时间
        const existingStartTime = new Date(`${appointment.appointmentDate} ${appointment.appointmentTime}`)
        const existingEndTime = new Date(existingStartTime.getTime() + appointment.duration * 60000)
        
        // 检查时间重叠
        return (
          (appointmentDateTime >= existingStartTime && appointmentDateTime < existingEndTime) ||
          (endTime > existingStartTime && endTime <= existingEndTime) ||
          (appointmentDateTime <= existingStartTime && endTime >= existingEndTime)
        )
      })
      
      if (conflictingAppointments.length > 0) {
        // 查找可用的时间段
        const availableSlots = findAvailableSlots(staffId, appointmentDate, duration)
        
        return {
          conflict: true,
          message: '该时间段已被预约',
          conflictingAppointments,
          availableSlots: availableSlots.slice(0, 3) // 返回前3个可用时段
        }
      }
      
      return { conflict: false }
    } catch (error) {
      console.error('检查预约冲突失败:', error)
      throw error
    }
  }
  
  // 查找可用的时间段
  const findAvailableSlots = (staffId: number, date: string, duration: number): { time: string, message: string }[] => {
    const availableSlots = []
    const workingHours = [
      '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
      '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'
    ]
    
    for (const startTime of workingHours) {
      const startDateTime = new Date(`${date} ${startTime}`)
      const endDateTime = new Date(startDateTime.getTime() + duration * 60000)
      
      // 检查是否在工作时间内
      const endTimeStr = `${endDateTime.getHours().toString().padStart(2, '0')}:${endDateTime.getMinutes().toString().padStart(2, '0')}`
      if (!workingHours.includes(endTimeStr)) {
        continue
      }
      
      // 检查是否有冲突
      const hasConflict = appointments.value.some(appointment => {
        if (appointment.staffId !== staffId || appointment.appointmentDate !== date || appointment.status === 'cancelled') {
          return false
        }
        
        const existingStartTime = new Date(`${appointment.appointmentDate} ${appointment.appointmentTime}`)
        const existingEndTime = new Date(existingStartTime.getTime() + appointment.duration * 60000)
        
        return (
          (startDateTime >= existingStartTime && startDateTime < existingEndTime) ||
          (endDateTime > existingStartTime && endDateTime <= existingEndTime) ||
          (startDateTime <= existingStartTime && endDateTime >= existingEndTime)
        )
      })
      
      if (!hasConflict) {
        availableSlots.push({
          time: startTime,
          message: `${startTime} - ${endTimeStr}`
        })
      }
    }
    
    return availableSlots
  }
  
  // 发送预约提醒
  const sendReminder = async (id: number) => {
    try {
      // 模拟接口调用
      // const res = await axios.post(`/api/appointments/send-reminder/${id}`)
      
      console.log(`已发送预约${id}的提醒通知`)
      return { success: true }
    } catch (error) {
      console.error('发送预约提醒失败:', error)
      throw error
    }
  }
  
  // 获取服务列表
  const fetchServices = async () => {
    try {
      // 模拟接口调用
      // const res = await axios.get('/api/appointment-services')
      
      // 模拟数据
      const mockServices: AppointmentService[] = [
        { id: 1, name: '洗澡', price: 60, duration: 60, description: '基础清洁洗澡' },
        { id: 2, name: '剪毛', price: 120, duration: 90, description: '专业美容剪毛' },
        { id: 3, name: 'SPA', price: 180, duration: 60, description: '宠物SPA护理' },
        { id: 4, name: '驱虫', price: 80, duration: 30, description: '内外驱虫服务' },
        { id: 5, name: '指甲修剪', price: 30, duration: 20, description: '指甲修剪服务' }
      ]
      
      services.value = mockServices
      return { data: mockServices }
    } catch (error) {
      console.error('获取服务列表失败:', error)
      throw error
    }
  }
  
  return {
    appointments,
    appointmentList,
    services,
    loading,
    pageInfo,
    fetchAppointments,
    fetchAppointmentDetail,
    createAppointment,
    updateAppointment,
    updateAppointmentStatus,
    checkConflict,
    sendReminder,
    fetchServices
  }
})