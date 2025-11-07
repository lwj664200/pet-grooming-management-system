// 财务相关类型定义

// 支付方式
export type PaymentMethod = 'cash' | 'wechat' | 'alipay' | 'card' | 'other';

// 收入记录接口
export interface RevenueRecord {
  id: number;
  orderId: number;
  customerId: number;
  customerName: string;
  type: 'service' | 'product'; // 收入类型：服务收入或商品销售收入
  itemName: string; // 服务项目名称或商品名称
  amount: number; // 金额
  quantity: number; // 数量
  unitPrice: number; // 单价
  discount: number; // 折扣
  paymentMethod: PaymentMethod; // 支付方式
  paymentStatus: 'pending' | 'paid' | 'refunded'; // 支付状态
  transactionTime: string; // 交易时间
  createdBy: string; // 创建人
}

// 支出记录接口
export interface ExpenseRecord {
  id: number;
  type: 'purchase' | 'salary' | 'rent' | 'utilities' | 'other'; // 支出类型
  description: string; // 描述
  amount: number; // 金额
  paymentMethod: PaymentMethod; // 支付方式
  transactionTime: string; // 交易时间
  relatedParty?: string; // 相关方（如供应商、员工等）
  createdBy: string; // 创建人
}

// 财务报表数据
export interface FinancialReport {
  period: string; // 报表期间
  totalRevenue: number; // 总收入
  serviceRevenue: number; // 服务收入
  productRevenue: number; // 商品收入
  totalExpense: number; // 总支出
  profit: number; // 利润
  revenueByPaymentMethod: Record<PaymentMethod, number>; // 各支付方式收入
  revenueByServiceType: Record<string, number>; // 各服务类型收入
  expenseByType: Record<string, number>; // 各支出类型金额
}

// 销售商品记录
export interface ProductSaleRecord {
  id: number;
  productId: number;
  productName: string;
  categoryId: number;
  categoryName: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  discount: number;
  customerId?: number;
  customerName?: string;
  orderId?: number;
  paymentMethod: PaymentMethod;
  saleTime: string;
  createdBy: string;
}

// 财务搜索参数
export interface FinancialSearchParams {
  startDate?: string;
  endDate?: string;
  type?: string;
  paymentMethod?: PaymentMethod;
  minAmount?: number;
  maxAmount?: number;
  searchKeyword?: string;
  page?: number;
  size?: number;
}