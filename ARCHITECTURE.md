# 宠物美容店管理系统 - 架构设计文档

## 一、系统架构概览

### 1.1 技术栈

- **前端框架**: Vue 3 + Vite + TypeScript
- **状态管理**: Pinia
- **UI组件库**: Element Plus
- **路由管理**: Vue Router
- **HTTP请求**: Axios
- **图表库**: ECharts
- **权限管理**: 基于Vue Router的meta字段实现
- **样式处理**: SCSS/CSS

### 1.2 架构模式

采用经典的三层架构：

1. **表现层**: Vue组件、页面和布局
2. **业务逻辑层**: Pinia store、工具函数
3. **数据访问层**: Axios请求封装、Mock数据

### 1.3 目录结构

```
src/
├── assets/             # 静态资源
├── components/         # 公共组件
│   ├── common/         # 基础通用组件
│   └── business/       # 业务组件
├── layout/             # 布局组件
├── router/             # 路由配置
├── store/              # Pinia状态管理
│   ├── index.ts        # Store注册
│   └── modules/        # 各模块store
├── types/              # TypeScript类型定义
├── utils/              # 工具函数
├── views/              # 页面视图
│   ├── dashboard/      # 仪表盘
│   ├── pet/            # 宠物管理
│   ├── appointment/    # 预约管理
│   ├── grooming/       # 美容流程
│   ├── inventory/      # 库存管理
│   ├── finance/        # 财务管理
│   ├── schedule/       # 员工排班
│   ├── review/         # 客户评价
│   ├── analytics/      # 数据分析
│   └── order/          # 订单管理
├── App.vue             # 根组件
├── main.ts             # 应用入口
└── style.css           # 全局样式
```

## 二、核心模块设计

### 2.1 宠物信息管理模块

#### 2.1.1 组件拆分

- `PetManagement.vue`: 宠物管理主页面
- `PetList.vue`: 宠物列表表格组件
- `PetForm.vue`: 宠物信息表单组件
- `PetDetail.vue`: 宠物详情查看组件
- `PetPhotoUploader.vue`: 宠物照片上传组件
- `HealthRecordManager.vue`: 健康记录管理组件
- `VaccineRecordManager.vue`: 疫苗记录管理组件

#### 2.1.2 状态管理 (store/modules/pet.ts)

```typescript
// 已实现基础功能，需扩展健康记录和疫苗管理
```

#### 2.1.3 数据模型

```typescript
// 已在types/pet.ts中定义
// Pet接口、HealthRecord接口、VaccineRecord接口
```

### 2.2 预约服务系统模块

#### 2.2.1 组件拆分

- `AppointmentList.vue`: 预约列表组件
- `AppointmentForm.vue`: 预约创建/编辑表单
- `TimeSlotSelector.vue`: 时间段选择器组件
- `ConflictChecker.vue`: 预约冲突检测组件
- `AppointmentCalendar.vue`: 预约日历视图组件

#### 2.2.2 状态管理 (store/modules/appointment.ts)

需要实现：
- 预约列表管理
- 预约创建与更新
- 预约状态流转
- 冲突检测逻辑

#### 2.2.3 数据模型

```typescript
// 已在types/appointment.ts中定义
// AppointmentStatus类型、AppointmentService接口、Appointment接口、ConflictCheckParams接口
```

### 2.3 美容流程跟踪模块

#### 2.3.1 组件拆分

- `ProcessTemplateManager.vue`: 流程模板管理组件
- `ProcessTracker.vue`: 流程跟踪器组件
- `StepStatus.vue`: 步骤状态显示组件
- `ProcessPhotoUploader.vue`: 流程照片上传组件
- `ProgressBar.vue`: 进度条组件

#### 2.3.2 状态管理 (store/modules/grooming.ts)

需要实现：
- 流程模板管理
- 流程步骤状态更新
- 服务进度追踪

#### 2.3.3 数据模型

```typescript
// 需要新建types/grooming.ts
export interface ProcessTemplate {
  id: number
  name: string
  description?: string
  steps: ProcessStep[]
  createdAt: string
  updatedAt: string
}

export interface ProcessStep {
  id: number
  templateId: number
  name: string
  description?: string
  standardTime: number // 标准耗时(分钟)
  order: number
}

export interface ProcessRecord {
  id: number
  appointmentId: number
  templateId: number
  steps: ProcessStepRecord[]
  status: 'pending' | 'in_progress' | 'completed'
  startTime?: string
  endTime?: string
}

export interface ProcessStepRecord {
  id: number
  processId: number
  stepId: number
  status: 'pending' | 'in_progress' | 'completed'
  startTime?: string
  endTime?: string
  photos?: string[]
}
```

### 2.4 库存管理系统模块

#### 2.4.1 组件拆分

- `InventoryList.vue`: 库存列表组件
- `CategoryManager.vue`: 分类管理组件
- `StockInForm.vue`: 入库表单组件
- `StockOutForm.vue`: 出库表单组件
- `StockAlert.vue`: 库存预警组件
- `InventoryCheck.vue`: 库存盘点组件

#### 2.4.2 状态管理 (store/modules/inventory.ts)

需要实现：
- 商品分类管理
- 出入库记录管理
- 库存预警逻辑
- 自动库存计算

#### 2.4.3 数据模型

```typescript
// 需要完善types/inventory.ts
export interface Category {
  id: number
  name: string
  parentId?: number
  level: number
  description?: string
}

export interface Product {
  id: number
  name: string
  categoryId: number
  categoryName: string
  unit: string
  price: number
  cost: number
  currentStock: number
  minStock: number
  description?: string
  image?: string
  status: 'active' | 'inactive'
}

export interface StockInRecord {
  id: number
  productId: number
  productName: string
  quantity: number
  unitPrice: number
  totalAmount: number
  supplier?: string
  batchNo?: string
  operatorId: number
  operatorName: string
  remark?: string
  createdAt: string
}

export interface StockOutRecord {
  id: number
  productId: number
  productName: string
  quantity: number
  unitPrice: number
  totalAmount: number
  usageType: 'service' | 'sale' | 'internal'
  relatedId?: number // 关联的服务单或销售单ID
  operatorId: number
  operatorName: string
  remark?: string
  createdAt: string
}

export interface InventoryCheck {
  id: number
  checkDate: string
  items: InventoryCheckItem[]
  status: 'pending' | 'completed'
  operatorId: number
  operatorName: string
  remark?: string
  createdAt: string
}

export interface InventoryCheckItem {
  id: number
  checkId: number
  productId: number
  productName: string
  systemStock: number
  actualStock: number
  difference: number
  reason?: string
}
```

### 2.5 财务管理模块

#### 2.5.1 组件拆分

- `FinanceDashboard.vue`: 财务仪表盘组件
- `RevenueList.vue`: 收入记录列表组件
- `ExpenseList.vue`: 支出记录列表组件
- `ReportGenerator.vue`: 报表生成器组件
- `FinancialChart.vue`: 财务图表组件

#### 2.5.2 状态管理 (store/modules/finance.ts)

需要实现：
- 收入记录管理
- 支出记录管理
- 财务统计计算
- 报表生成逻辑

#### 2.5.3 数据模型

```typescript
// 需要完善types/finance.ts
export type PaymentMethod = 'cash' | 'alipay' | 'wechat' | 'card'

export interface RevenueRecord {
  id: number
  type: 'service' | 'product' | 'other'
  sourceId?: number // 关联的服务单或销售单ID
  amount: number
  paymentMethod: PaymentMethod
  customerId?: number
  customerName?: string
  remark?: string
  operatorId: number
  operatorName: string
  createdAt: string
}

export interface ExpenseRecord {
  id: number
  type: 'purchase' | 'salary' | 'rent' | 'utilities' | 'other'
  amount: number
  paymentMethod: PaymentMethod
  description: string
  remark?: string
  operatorId: number
  operatorName: string
  createdAt: string
}

export interface FinancialReport {
  period: 'day' | 'week' | 'month' | 'year'
  startDate: string
  endDate: string
  revenueSummary: {
    total: number
    byType: Record<string, number>
    byPayment: Record<string, number>
  }
  expenseSummary: {
    total: number
    byType: Record<string, number>
  }
  profit: number
}
```

### 2.6 员工排班系统模块

#### 2.6.1 组件拆分

- `StaffList.vue`: 员工列表组件
- `ScheduleCalendar.vue`: 排班日历组件
- `ShiftSwapForm.vue`: 换班申请表单组件
- `AttendanceTracker.vue`: 考勤统计组件
- `PerformanceReport.vue`: 绩效报表组件

#### 2.6.2 状态管理 (store/modules/schedule.ts)

需要实现：
- 员工信息管理
- 排班表生成与更新
- 换班申请处理
- 考勤统计

#### 2.6.3 数据模型

```typescript
// 需要完善types/schedule.ts
export interface Employee {
  id: number
  name: string
  phone: string
  email?: string
  position: string
  skillLevel: 'junior' | 'senior' | 'expert'
  petTypes: ('dog' | 'cat' | 'other')[]
  status: 'active' | 'inactive'
  hireDate: string
  avatar?: string
}

export type ShiftType = 'morning' | 'afternoon' | 'evening' | 'rest'

export interface ScheduleRecord {
  id: number
  employeeId: number
  employeeName: string
  date: string
  shift: ShiftType
  status: 'scheduled' | 'confirmed' | 'changed'
  remark?: string
  createdAt: string
  updatedAt: string
}

export interface ShiftSwapRequest {
  id: number
  requesterId: number
  requesterName: string
  targetId: number
  targetName: string
  swapDate: string
  reason: string
  status: 'pending' | 'approved' | 'rejected'
  approverId?: number
  approverName?: string
  approvalTime?: string
  rejectionReason?: string
  createdAt: string
}

export interface AttendanceRecord {
  id: number
  employeeId: number
  employeeName: string
  date: string
  checkInTime?: string
  checkOutTime?: string
  status: 'normal' | 'late' | 'early_leave' | 'absent' | 'leave'
  workHours?: number
  remark?: string
}
```

### 2.7 客户评价系统模块

#### 2.7.1 组件拆分

- `ReviewList.vue`: 评价列表组件
- `RatingStars.vue`: 星级评分组件
- `ReviewForm.vue`: 评价表单组件
- `ReviewStatistics.vue`: 评价统计组件
- `StaffRatingRank.vue`: 员工评分排名组件

#### 2.7.2 状态管理 (store/modules/review.ts)

需要实现：
- 评价记录管理
- 评价统计计算
- 员工评分排名

#### 2.7.3 数据模型

```typescript
// 需要完善types/review.ts
export type ReviewStatus = 'pending' | 'published' | 'hidden'

export interface ReviewDimension {
  name: string
  score: number
  maxScore: number
}

export interface ReviewRecord {
  id: number
  appointmentId: number
  customerId: number
  customerName: string
  staffId: number
  staffName: string
  petId: number
  petName: string
  overallScore: number
  dimensions: ReviewDimension[]
  comment?: string
  photos?: string[]
  isAnonymous: boolean
  status: ReviewStatus
  reply?: string
  replyTime?: string
  createdAt: string
}

export interface StaffRating {
  staffId: number
  staffName: string
  avgScore: number
  reviewCount: number
  dimensionScores: Record<string, number>
}
```

### 2.8 经营数据分析模块

#### 2.8.1 组件拆分

- `AnalyticsDashboard.vue`: 数据分析仪表盘组件
- `CustomerFlowChart.vue`: 客流量图表组件
- `ServiceRankingChart.vue`: 服务排行图表组件
- `RevenueTrendChart.vue`: 营收趋势图表组件
- `KPIWidget.vue`: 关键指标组件

#### 2.8.2 状态管理 (store/modules/analytics.ts)

需要实现：
- 数据统计计算
- 趋势分析
- 预测模型

#### 2.8.3 数据模型

```typescript
// 需要完善types/analytics.ts
export interface CustomerFlowData {
  date: string
  newCustomers: number
  repeatCustomers: number
  total: number
}

export interface ServiceRanking {
  serviceId: number
  serviceName: string
  orderCount: number
  revenue: number
}

export interface RevenueTrend {
  date: string
  serviceRevenue: number
  productRevenue: number
  totalRevenue: number
}

export interface KPI {
  dailyOrders: number
  customerRetentionRate: number
  avgOrderValue: number
  staffProductivity: number
}

export interface PredictionData {
  date: string
  predictedRevenue: number
  confidenceInterval: [number, number]
}
```

### 2.9 订单管理模块

#### 2.9.1 组件拆分

- `OrderList.vue`: 订单列表组件
- `OrderDetail.vue`: 订单详情组件
- `OrderForm.vue`: 订单创建/编辑表单组件
- `PaymentForm.vue`: 支付表单组件
- `OrderExport.vue`: 订单导出组件

#### 2.9.2 状态管理 (store/modules/order.ts)

需要实现：
- 订单创建与更新
- 订单状态管理
- 订单查询与筛选

#### 2.9.3 数据模型

```typescript
// 需要新建types/order.ts
export type OrderStatus = 'pending' | 'paid' | 'completed' | 'cancelled'

export interface OrderItem {
  id: number
  orderId: number
  type: 'service' | 'product'
  itemId: number
  itemName: string
  quantity: number
  unitPrice: number
  totalPrice: number
  discount?: number
}

export interface Order {
  id: number
  orderNo: string
  customerId: number
  customerName: string
  customerPhone: string
  petId: number
  petName: string
  items: OrderItem[]
  totalAmount: number
  discountAmount: number
  finalAmount: number
  paymentMethod?: PaymentMethod
  paymentTime?: string
  status: OrderStatus
  appointmentId?: number
  remark?: string
  createdBy: string
  createdAt: string
  updatedAt: string
}
```

## 三、前后端交互 API 接口规范

### 3.1 基础规范

- **请求方法**: 使用RESTful API风格
- **响应格式**: 统一JSON格式
- **错误处理**: 统一错误码和错误信息
- **认证授权**: JWT令牌认证

### 3.2 响应格式

```json
{
  "code": 0,
  "message": "success",
  "data": { ... },
  "pagination": {
    "current": 1,
    "size": 20,
    "total": 100
  }
}
```

### 3.3 核心API接口

#### 3.3.1 宠物管理API

- `GET /api/pets`: 获取宠物列表
- `GET /api/pets/:id`: 获取宠物详情
- `POST /api/pets`: 创建宠物
- `PUT /api/pets/:id`: 更新宠物信息
- `DELETE /api/pets/:id`: 删除宠物
- `GET /api/pets/:id/health-records`: 获取宠物健康记录
- `POST /api/pets/:id/health-records`: 添加健康记录
- `GET /api/pets/:id/vaccine-records`: 获取宠物疫苗记录
- `POST /api/pets/:id/vaccine-records`: 添加疫苗记录
- `POST /api/pets/import`: 批量导入宠物信息
- `GET /api/pets/export`: 批量导出宠物信息

#### 3.3.2 预约管理API

- `GET /api/appointments`: 获取预约列表
- `GET /api/appointments/:id`: 获取预约详情
- `POST /api/appointments`: 创建预约
- `PUT /api/appointments/:id`: 更新预约信息
- `PUT /api/appointments/:id/status`: 更新预约状态
- `POST /api/appointments/check-conflict`: 检查预约冲突
- `POST /api/appointments/send-reminder/:id`: 发送预约提醒

#### 3.3.3 美容流程API

- `GET /api/grooming/templates`: 获取流程模板列表
- `POST /api/grooming/templates`: 创建流程模板
- `GET /api/grooming/process/:appointmentId`: 获取服务流程
- `PUT /api/grooming/process/:id`: 更新流程状态
- `PUT /api/grooming/process/:id/step/:stepId`: 更新步骤状态

#### 3.3.4 库存管理API

- `GET /api/inventory/categories`: 获取分类列表
- `GET /api/inventory/products`: 获取商品列表
- `POST /api/inventory/stock-in`: 入库记录
- `POST /api/inventory/stock-out`: 出库记录
- `GET /api/inventory/alerts`: 获取库存预警
- `POST /api/inventory/check`: 创建盘点记录
- `PUT /api/inventory/check/:id`: 更新盘点结果

#### 3.3.5 财务管理API

- `GET /api/finance/revenue`: 获取收入记录
- `GET /api/finance/expense`: 获取支出记录
- `POST /api/finance/report`: 生成财务报表
- `GET /api/finance/export-report`: 导出财务报表

#### 3.3.6 员工排班API

- `GET /api/schedule/employees`: 获取员工列表
- `GET /api/schedule/:date`: 获取指定日期的排班
- `POST /api/schedule`: 创建排班记录
- `POST /api/schedule/shift-swap`: 提交换班申请
- `PUT /api/schedule/shift-swap/:id`: 处理换班申请
- `GET /api/schedule/attendance`: 获取考勤记录

#### 3.3.7 客户评价API

- `GET /api/reviews`: 获取评价列表
- `POST /api/reviews`: 提交评价
- `PUT /api/reviews/:id/reply`: 回复评价
- `GET /api/reviews/statistics`: 获取评价统计
- `GET /api/reviews/staff-ranking`: 获取员工评分排名

#### 3.3.8 数据分析API

- `GET /api/analytics/customer-flow`: 获取客流量数据
- `GET /api/analytics/service-ranking`: 获取服务排行
- `GET /api/analytics/revenue-trend`: 获取营收趋势
- `GET /api/analytics/kpi`: 获取关键指标
- `GET /api/analytics/prediction`: 获取预测数据

#### 3.3.9 订单管理API

- `GET /api/orders`: 获取订单列表
- `GET /api/orders/:id`: 获取订单详情
- `POST /api/orders`: 创建订单
- `PUT /api/orders/:id/status`: 更新订单状态
- `POST /api/orders/:id/pay`: 订单支付
- `GET /api/orders/export`: 导出订单数据

## 四、权限与安全设计

### 4.1 角色权限

- **管理员**: 拥有所有功能模块的访问和操作权限
- **员工**: 可管理预约、美容流程、宠物信息查看等权限
- **客户**: 仅可查看自己的预约、宠物信息，提交评价等权限

### 4.2 安全措施

- **数据加密**: 敏感数据加密存储
- **接口鉴权**: 所有API接口需要JWT认证
- **XSS防护**: 使用Element Plus的表单验证和Vue的模板渲染
- **CSRF防护**: 实现CSRF Token机制
- **输入验证**: 前后端双重验证

## 五、性能优化策略

### 5.1 前端优化

- **组件懒加载**: 路由组件使用懒加载
- **图片优化**: 图片压缩、懒加载、CDN加速
- **数据缓存**: 使用Pinia的持久化插件缓存常用数据
- **虚拟滚动**: 长列表使用虚拟滚动
- **API请求优化**: 批量请求、防抖节流

### 5.2 后端优化

- **数据库索引**: 合理设计索引
- **缓存机制**: Redis缓存热点数据
- **异步处理**: 消息队列处理耗时操作
- **数据库分库分表**: 大数据量时考虑分库分表

## 六、部署与运维

### 6.1 部署架构

- **开发环境**: Docker容器化部署
- **测试环境**: 独立服务器或云服务器
- **生产环境**: 负载均衡 + 多实例部署

### 6.2 监控与日志

- **前端监控**: 错误监控、性能监控
- **后端监控**: 接口监控、数据库监控
- **日志系统**: 集中式日志管理

### 6.3 备份与恢复

- **数据备份**: 定期数据库备份
- **配置备份**: 关键配置文件备份
- **灾难恢复**: 制定灾难恢复计划

## 七、技术实现难点与解决方案

### 7.1 预约冲突检测

**难点**: 实时检测多个美容师的时间冲突
**解决方案**: 
- 前端实现缓存机制，减少API调用
- 后端使用时间区间查询算法高效检测冲突
- 提供可用时间段推荐算法

### 7.2 图片上传与处理

**难点**: 大量宠物照片的存储和管理
**解决方案**:
- 使用阿里云OSS等云存储服务
- 实现图片压缩和分片上传
- 为图片添加水印和分类管理

### 7.3 实时进度更新

**难点**: 美容流程的实时进度更新和客户查看
**解决方案**:
- 使用WebSocket实现实时推送
- 前端实现定时轮询作为备选方案
- 服务端优化状态更新逻辑

### 7.4 数据分析与图表展示

**难点**: 大量数据的统计分析和可视化
**解决方案**:
- 使用ECharts实现丰富的图表类型
- 服务端预处理统计数据，减轻前端计算压力
- 实现数据下钻功能，支持多维度分析