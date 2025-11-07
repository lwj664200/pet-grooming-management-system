// 客户评价系统相关类型定义

// 评价状态枚举
export enum ReviewStatus {
  PENDING = 'pending',     // 待处理
  PROCESSED = 'processed', // 已处理
  DELETED = 'deleted'      // 已删除
}

// 评价维度接口
export interface ReviewDimension {
  id: string;
  name: string;
  score: number;
  comment?: string;
}

// 评价图片接口
export interface ReviewImage {
  id: string;
  url: string;
  petId: string;
  createdAt: string;
}

// 评价记录接口
export interface ReviewRecord {
  id: string;
  orderId: string;
  customerId: string;
  customerName: string;
  customerAvatar?: string;
  petId: string;
  petName: string;
  employeeId: string;
  employeeName: string;
  appointmentId?: string;
  rating: number;  // 总评分 (1-5)
  dimensions: ReviewDimension[];
  content: string; // 评价内容
  images: ReviewImage[];
  isAnonymous: boolean; // 是否匿名评价
  status: ReviewStatus;
  response?: string; // 管理员回复
  respondedAt?: string;
  respondedBy?: string;
  createdAt: string;
  updatedAt: string;
}

// 评价统计接口
export interface ReviewStatistics {
  totalReviews: number;
  averageRating: number;
  ratingDistribution: {
    [key: string]: number; // 1-5星的数量分布
  };
  dimensionScores: {
    [key: string]: number; // 各维度的平均得分
  };
  recentReviews: ReviewRecord[]; // 最近评价
  monthlyTrend: {
    month: string;
    count: number;
    averageRating: number;
  }[];
}

// 员工评分接口
export interface EmployeeRating {
  employeeId: string;
  employeeName: string;
  totalReviews: number;
  averageRating: number;
  dimensionScores: {
    [key: string]: number;
  };
  rank: number; // 排名
}

// 评价查询参数接口
export interface ReviewQueryParams {
  page?: number;
  pageSize?: number;
  employeeId?: string;
  customerId?: string;
  petId?: string;
  minRating?: number;
  maxRating?: number;
  status?: ReviewStatus | ReviewStatus[];
  startDate?: string;
  endDate?: string;
  isAnonymous?: boolean;
  hasImage?: boolean;
  keyword?: string;
}

// 评价分析查询参数接口
export interface ReviewAnalysisParams {
  startDate: string;
  endDate: string;
  dimensionId?: string;
  employeeId?: string;
}

// 评价维度配置接口
export interface ReviewDimensionConfig {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}