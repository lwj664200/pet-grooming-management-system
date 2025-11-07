import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { 
  RevenueRecord, 
  ExpenseRecord, 
  FinancialReport, 
  ProductSaleRecord,
  FinancialSearchParams,
  PaymentMethod 
} from '@/types/finance'
import axios from '@/utils/request'

export const useFinanceStore = defineStore('finance', () => {
  // 状态
  const revenueRecords = ref<RevenueRecord[]>([])
  const expenseRecords = ref<ExpenseRecord[]>([])
  const productSales = ref<ProductSaleRecord[]>([])
  const loading = ref<boolean>(false)
  const currentPage = ref<number>(1)
  const pageSize = ref<number>(20)
  const totalRevenue = ref<number>(0)
  const totalExpense = ref<number>(0)
  const totalProfit = ref<number>(0)
  
  // 计算属性
  const revenueList = computed(() => revenueRecords.value)
  const expenseList = computed(() => expenseRecords.value)
  const productSaleList = computed(() => productSales.value)
  
  // 按支付方式统计收入
  const revenueByPaymentMethod = computed(() => {
    const stats: Record<PaymentMethod, number> = {
      cash: 0,
      wechat: 0,
      alipay: 0,
      card: 0,
      other: 0
    }
    
    revenueRecords.value.forEach(record => {
      if (record.paymentStatus === 'paid') {
        stats[record.paymentMethod] += record.amount
      }
    })
    
    return stats
  })
  
  // 按类型统计收入
  const revenueByType = computed(() => {
    const stats: Record<string, number> = {
      service: 0,
      product: 0
    }
    
    revenueRecords.value.forEach(record => {
      if (record.paymentStatus === 'paid') {
        stats[record.type] += record.amount
      }
    })
    
    return stats
  })
  
  // 按支出类型统计
  const expenseByType = computed(() => {
    const stats: Record<string, number> = {}
    
    expenseRecords.value.forEach(record => {
      if (!stats[record.type]) {
        stats[record.type] = 0
      }
      stats[record.type] += record.amount
    })
    
    return stats
  })
  
  // 方法
  // 获取收入记录
  const fetchRevenueRecords = async (params?: FinancialSearchParams) => {
    loading.value = true
    try {
      // 模拟接口调用
      // const res = await axios.get('/api/finance/revenues', { params })
      
      // 模拟数据
      const mockRevenues: RevenueRecord[] = [
        {
          id: 1,
          orderId: 1001,
          customerId: 1,
          customerName: '李先生',
          type: 'service',
          itemName: '洗澡+剪毛+SPA',
          amount: 388,
          quantity: 1,
          unitPrice: 388,
          discount: 0,
          paymentMethod: 'wechat',
          paymentStatus: 'paid',
          transactionTime: '2024-01-25 10:30:00',
          createdBy: 'system'
        },
        {
          id: 2,
          orderId: 1002,
          customerId: 2,
          customerName: '张女士',
          type: 'product',
          itemName: '宠物沐浴露',
          amount: 68,
          quantity: 2,
          unitPrice: 34,
          discount: 0,
          paymentMethod: 'alipay',
          paymentStatus: 'paid',
          transactionTime: '2024-01-25 11:15:00',
          createdBy: 'staff'
        },
        {
          id: 3,
          orderId: 1003,
          customerId: 3,
          customerName: '王先生',
          type: 'service',
          itemName: '洗澡+剪指甲',
          amount: 158,
          quantity: 1,
          unitPrice: 158,
          discount: 10,
          paymentMethod: 'cash',
          paymentStatus: 'paid',
          transactionTime: '2024-01-25 14:20:00',
          createdBy: 'system'
        }
      ]
      
      revenueRecords.value = mockRevenues
      totalRevenue.value = mockRevenues.reduce((sum, record) => {
        return record.paymentStatus === 'paid' ? sum + record.amount : sum
      }, 0)
      
      return { data: mockRevenues, total: mockRevenues.length }
    } catch (error) {
      console.error('获取收入记录失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }
  
  // 获取支出记录
  const fetchExpenseRecords = async (params?: FinancialSearchParams) => {
    loading.value = true
    try {
      // 模拟接口调用
      // const res = await axios.get('/api/finance/expenses', { params })
      
      // 模拟数据
      const mockExpenses: ExpenseRecord[] = [
        {
          id: 1,
          type: 'purchase',
          description: '采购宠物沐浴露10瓶',
          amount: 340,
          paymentMethod: 'alipay',
          transactionTime: '2024-01-20 09:30:00',
          relatedParty: '宠物用品供应商',
          createdBy: 'admin'
        },
        {
          id: 2,
          type: 'salary',
          description: '1月份员工工资',
          amount: 12000,
          paymentMethod: 'bank',
          transactionTime: '2024-01-15 10:00:00',
          relatedParty: '全体员工',
          createdBy: 'admin'
        },
        {
          id: 3,
          type: 'rent',
          description: '1月份店铺租金',
          amount: 5000,
          paymentMethod: 'bank',
          transactionTime: '2024-01-01 09:00:00',
          relatedParty: '房东',
          createdBy: 'admin'
        }
      ]
      
      expenseRecords.value = mockExpenses
      totalExpense.value = mockExpenses.reduce((sum, expense) => sum + expense.amount, 0)
      totalProfit.value = totalRevenue.value - totalExpense.value
      
      return { data: mockExpenses, total: mockExpenses.length }
    } catch (error) {
      console.error('获取支出记录失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }
  
  // 获取商品销售记录
  const fetchProductSales = async (params?: FinancialSearchParams) => {
    loading.value = true
    try {
      // 模拟接口调用
      // const res = await axios.get('/api/finance/product-sales', { params })
      
      // 模拟数据
      const mockProductSales: ProductSaleRecord[] = [
        {
          id: 1,
          productId: 1,
          productName: '宠物沐浴露',
          categoryId: 1,
          categoryName: '洗护用品',
          quantity: 2,
          unitPrice: 34,
          totalAmount: 68,
          discount: 0,
          customerId: 2,
          customerName: '张女士',
          orderId: 1002,
          paymentMethod: 'alipay',
          saleTime: '2024-01-25 11:15:00',
          createdBy: 'staff'
        },
        {
          id: 2,
          productId: 2,
          productName: '宠物零食',
          categoryId: 2,
          categoryName: '宠物食品',
          quantity: 3,
          unitPrice: 25,
          totalAmount: 75,
          discount: 5,
          customerId: 4,
          customerName: '赵女士',
          orderId: 1004,
          paymentMethod: 'wechat',
          saleTime: '2024-01-25 16:30:00',
          createdBy: 'staff'
        }
      ]
      
      productSales.value = mockProductSales
      
      return { data: mockProductSales, total: mockProductSales.length }
    } catch (error) {
      console.error('获取商品销售记录失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }
  
  // 获取财务报表
  const fetchFinancialReport = async (params: { startDate: string; endDate: string }) => {
    loading.value = true
    try {
      // 模拟接口调用
      // const res = await axios.get('/api/finance/report', { params })
      
      // 模拟报表数据
      const mockReport: FinancialReport = {
        period: `${params.startDate} 至 ${params.endDate}`,
        totalRevenue: 15680,
        serviceRevenue: 8680,
        productRevenue: 7000,
        totalExpense: 17340,
        profit: -1660,
        revenueByPaymentMethod: {
          cash: 2500,
          wechat: 8000,
          alipay: 4500,
          card: 680,
          other: 0
        },
        revenueByServiceType: {
          '洗澡+剪毛': 3200,
          'SPA': 2800,
          '洗澡': 1500,
          '美容造型': 1180
        },
        expenseByType: {
          purchase: 1200,
          salary: 12000,
          rent: 5000,
          utilities: 340,
          other: 0
        }
      }
      
      return { data: mockReport }
    } catch (error) {
      console.error('获取财务报表失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }
  
  // 创建支出记录
  const createExpense = async (expenseData: Omit<ExpenseRecord, 'id' | 'transactionTime'>) => {
    try {
      // 模拟接口调用
      // const res = await axios.post('/api/finance/expenses', expenseData)
      
      // 模拟数据
      const newExpense: ExpenseRecord = {
        ...expenseData,
        id: Date.now(),
        transactionTime: new Date().toISOString()
      }
      
      expenseRecords.value.unshift(newExpense)
      totalExpense.value += newExpense.amount
      totalProfit.value = totalRevenue.value - totalExpense.value
      
      return { data: newExpense }
    } catch (error) {
      console.error('创建支出记录失败:', error)
      throw error
    }
  }
  
  // 导出财务报表
  const exportFinancialReport = async (params: { startDate: string; endDate: string; type: 'excel' | 'pdf' }) => {
    try {
      // 模拟导出接口
      // const res = await axios.get('/api/finance/export', { 
      //   params, 
      //   responseType: 'blob' 
      // })
      
      // 模拟成功
      return { success: true }
    } catch (error) {
      console.error('导出财务报表失败:', error)
      throw error
    }
  }
  
  return {
    // 状态
    revenueRecords,
    expenseRecords,
    productSales,
    loading,
    currentPage,
    pageSize,
    totalRevenue,
    totalExpense,
    totalProfit,
    
    // 计算属性
    revenueList,
    expenseList,
    productSaleList,
    revenueByPaymentMethod,
    revenueByType,
    expenseByType,
    
    // 方法
    fetchRevenueRecords,
    fetchExpenseRecords,
    fetchProductSales,
    fetchFinancialReport,
    createExpense,
    exportFinancialReport
  }
})