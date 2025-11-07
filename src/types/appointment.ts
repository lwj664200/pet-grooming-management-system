// 预约状态类型
export type AppointmentStatus = 'pending' | 'confirmed' | 'in_service' | 'completed' | 'cancelled'

// 预约服务类型
export interface AppointmentService {
  id: number
  name: string
  price: number
  duration: number
  description?: string
}

// 预约信息类型
export interface Appointment {
  id: number
  customerId: number
  customerName: string
  petId: number
  petName: string
  petType: 'dog' | 'cat' | 'other'
  petBreed: string
  services: string[]
  appointmentDate: string
  appointmentTime: string
  duration: number
  staffId: number
  staffName: string
  status: AppointmentStatus
  notes?: string
  createdAt: string
  updatedAt: string
  createdBy: string
  // 新增字段
  updatedBy?: string // 最后更新操作者
  serviceStartedAt?: string // 服务开始时间
  serviceEndedAt?: string // 服务结束时间
  actualDuration?: number // 实际服务时长（分钟）
  cancelReason?: string // 取消原因
}

// 预约冲突检查参数
export interface ConflictCheckParams {
  staffId: number
  appointmentDate: string
  appointmentTime: string
  duration: number
  excludeId?: number
}