// 员工信息接口
export interface Employee {
  id: string;
  name: string;
  phone: string;
  email?: string;
  position: string;
  skillLevel: string; // 技能等级：初级、中级、高级
  serviceTypes: string[]; // 可服务的宠物类型：犬类、猫类等
  joinDate: string; // 入职日期
  status: 'active' | 'inactive'; // 员工状态
  avatar?: string; // 头像URL
}

// 班次类型
export type ShiftType = 'morning' | 'afternoon' | 'evening' | 'rest';

// 班次信息接口
export interface Shift {
  id: string;
  name: string; // 班次名称：早班、中班、晚班、休息
  startTime: string; // 开始时间，格式 HH:MM
  endTime: string; // 结束时间，格式 HH:MM
  type: ShiftType;
  color: string; // 日历上的显示颜色
}

// 排班记录接口
export interface ScheduleRecord {
  id: string;
  employeeId: string;
  employeeName: string; // 冗余字段，方便显示
  date: string; // 日期，格式 YYYY-MM-DD
  shiftId: string;
  shiftName: string; // 冗余字段，方便显示
  shiftType: ShiftType;
  shiftColor: string; // 冗余字段，方便显示
  createdBy: string;
  createdAt: string;
  updatedBy?: string;
  updatedAt?: string;
}

// 换班申请接口
export interface ShiftSwapRequest {
  id: string;
  requesterId: string; // 申请人ID
  requesterName: string; // 冗余字段
  targetId: string; // 被申请人ID
  targetName: string; // 冗余字段
  date: string; // 申请换班的日期
  reason: string; // 换班原因
  status: 'pending' | 'approved_by_target' | 'approved_by_admin' | 'rejected'; // 换班状态
  createdBy: string;
  createdAt: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectedBy?: string;
  rejectedAt?: string;
  rejectionReason?: string;
}

// 考勤记录接口
export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string; // 冗余字段
  date: string; // 日期，格式 YYYY-MM-DD
  shiftType: ShiftType;
  checkInTime?: string; // 签到时间
  checkOutTime?: string; // 签退时间
  status: 'present' | 'late' | 'early_leave' | 'absent'; // 考勤状态
  lateMinutes?: number; // 迟到分钟数
  earlyLeaveMinutes?: number; // 早退分钟数
  note?: string; // 备注
  createdBy: string;
  createdAt: string;
}

// 排班查询参数接口
export interface ScheduleQueryParams {
  employeeId?: string;
  startDate?: string;
  endDate?: string;
  shiftType?: ShiftType;
}

// 考勤统计接口
export interface AttendanceStats {
  totalDays: number;
  presentDays: number;
  lateDays: number;
  earlyLeaveDays: number;
  absentDays: number;
  attendanceRate: number; // 出勤率
}

// 员工绩效接口
export interface EmployeePerformance {
  employeeId: string;
  employeeName: string;
  month: string; // 月份，格式 YYYY-MM
  totalServices: number; // 服务总数
  avgRating: number; // 平均评分
  attendanceStats: AttendanceStats;
  bonus?: number; // 绩效奖金
  note?: string;
}

// 排班表导入接口
export interface ScheduleImportData {
  employeeId: string;
  date: string;
  shiftId: string;
}

// 换班申请参数接口
export interface ShiftSwapRequestParams {
  targetId: string;
  date: string;
  reason: string;
}