// 经营数据分析模块的类型定义

/**
 * 客流量统计数据类型
 */
export interface CustomerFlowData {
  /** 日期（YYYY-MM-DD格式） */
  date: string;
  /** 总客流量 */
  totalCustomers: number;
  /** 新客户数量 */
  newCustomers: number;
  /** 老客户数量 */
  returningCustomers: number;
  /** 每小时客流量分布 */
  hourlyDistribution: HourlyCustomerData[];
}

/**
 * 每小时客流量数据
 */
export interface HourlyCustomerData {
  /** 小时（0-23） */
  hour: number;
  /** 该小时客流量 */
  count: number;
}

/**
 * 服务排行数据类型
 */
export interface ServiceRankData {
  /** 服务ID */
  serviceId: string;
  /** 服务名称 */
  serviceName: string;
  /** 订单数量 */
  orderCount: number;
  /** 收入金额 */
  revenue: number;
  /** 增长率 */
  growthRate: number;
}

/**
 * 营收趋势数据类型
 */
export interface RevenueTrendData {
  /** 日期或月份标签 */
  label: string;
  /** 服务收入 */
  serviceRevenue: number;
  /** 商品收入 */
  productRevenue: number;
  /** 总营收 */
  totalRevenue: number;
  /** 环比增长率 */
  monthOnMonthGrowth: number;
  /** 同比增长率 */
  yearOnYearGrowth: number;
}

/**
 * 关键指标数据类型
 */
export interface KeyMetricData {
  /** 日均订单量 */
  dailyOrders: number;
  /** 客户复购率 */
  repurchaseRate: number;
  /** 员工人均产值 */
  averageOutputPerEmployee: number;
  /** 平均客单价 */
  averageOrderValue: number;
  /** 客户满意度 */
  customerSatisfaction: number;
  /** 服务完成率 */
  serviceCompletionRate: number;
}

/**
 * 数据预测类型
 */
export interface RevenuePredictionData {
  /** 预测日期（YYYY-MM-DD格式） */
  date: string;
  /** 预测营收 */
  predictedRevenue: number;
  /** 置信区间下限 */
  lowerBound: number;
  /** 置信区间上限 */
  upperBound: number;
}

/**
 * 客户群体分析类型
 */
export interface CustomerSegmentData {
  /** 客户群体类型（如：高频客户、会员客户、散客等） */
  segmentType: string;
  /** 客户数量 */
  customerCount: number;
  /** 贡献收入 */
  revenue: number;
  /** 占总收入比例 */
  revenuePercentage: number;
}

/**
 * 员工绩效数据类型
 */
export interface EmployeePerformanceData {
  /** 员工ID */
  employeeId: string;
  /** 员工姓名 */
  employeeName: string;
  /** 完成订单数 */
  completedOrders: number;
  /** 总收入 */
  totalRevenue: number;
  /** 平均评分 */
  averageRating: number;
  /** 效率指标 */
  efficiencyScore: number;
}

/**
 * 商品销售数据类型
 */
export interface ProductSalesData {
  /** 商品ID */
  productId: string;
  /** 商品名称 */
  productName: string;
  /** 销售数量 */
  quantity: number;
  /** 销售金额 */
  salesAmount: number;
  /** 库存状态 */
  stockStatus: string;
}

/**
 * 分析数据查询参数类型
 */
export interface AnalyticsQueryParams {
  /** 开始日期（YYYY-MM-DD格式） */
  startDate?: string;
  /** 结束日期（YYYY-MM-DD格式） */
  endDate?: string;
  /** 时间粒度：day/week/month/year */
  timeGranularity?: 'day' | 'week' | 'month' | 'year';
  /** 服务类型ID */
  serviceTypeId?: string;
  /** 员工ID */
  employeeId?: string;
  /** 客户群体类型 */
  customerSegment?: string;
}

/**
 * 仪表板数据类型
 */
export interface DashboardData {
  /** 关键指标 */
  keyMetrics: KeyMetricData;
  /** 今日实时数据 */
  todayData: {
    currentRevenue: number;
    currentOrders: number;
    currentCustomers: number;
    comparedToYesterday: {
      revenueChange: number;
      ordersChange: number;
      customersChange: number;
    }
  };
  /** 客流量统计 */
  customerFlow: CustomerFlowData[];
  /** 热门服务排行 */
  hotServices: ServiceRankData[];
  /** 营收趋势 */
  revenueTrend: RevenueTrendData[];
  /** 客户群体分析 */
  customerSegments: CustomerSegmentData[];
  /** 员工绩效 */
  employeePerformance: EmployeePerformanceData[];
  /** 营收预测 */
  revenuePrediction: RevenuePredictionData[];
}