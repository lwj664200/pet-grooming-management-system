import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// 订单数据接口
export interface Order {
  orderId: string
  orderNo: string
  appointmentId?: string
  customerName: string
  customerPhone: string
  petId: string
  petName: string
  petBreed: string
  orderDetails: OrderDetail[]
  productTotal: number
  serviceTotal: number
  discount: number
  totalAmount: number
  paymentMethod: string
  paymentStatus: string
  paymentTime?: string
  paymentTransactionId?: string
  remark?: string
  createBy: string
  orderTime: string
}

// 订单详情接口
export interface OrderDetail {
  id: string | number
  itemType: 'service' | 'product'
  itemId: string | number
  itemName: string
  quantity: number
  unitPrice: number
  amount: number
}

// 订单操作日志接口
export interface OrderOperationLog {
  id: string | number
  operationTime: string
  operator: string
  operationContent: string
}

export const useOrderStore = defineStore('order', () => {
  // 订单列表
  const orders = ref<Order[]>([])
  // 总数量
  const totalCount = ref(0)
  // 当前选中的订单
  const currentOrder = ref<Order | null>(null)
  // 订单操作日志
  const orderLogs = ref<OrderOperationLog[]>([])
  
  // 获取进行中的订单
  const activeOrders = computed(() => {
    return orders.value.filter(order => 
      order.paymentStatus === 'pending' || order.paymentStatus === 'paid'
    )
  })
  
  // 获取待支付订单
  const pendingOrders = computed(() => {
    return orders.value.filter(order => order.paymentStatus === 'pending')
  })
  
  // 获取已完成订单
  const completedOrders = computed(() => {
    return orders.value.filter(order => order.paymentStatus === 'completed')
  })
  
  // 获取已取消订单
  const cancelledOrders = computed(() => {
    return orders.value.filter(order => order.paymentStatus === 'cancelled')
  })
  
  // 获取订单统计
  const orderStats = computed(() => {
    const total = orders.value.length
    const pending = pendingOrders.value.length
    const paid = orders.value.filter(o => o.paymentStatus === 'paid').length
    const completed = completedOrders.value.length
    const cancelled = cancelledOrders.value.length
    
    const totalSales = orders.value.reduce((sum, order) => sum + order.totalAmount, 0)
    
    return {
      total,
      pending,
      paid,
      completed,
      cancelled,
      totalSales
    }
  })
  
  // 获取订单列表
  async function fetchOrders(params: any) {
    try {
      // 模拟 API 调用
      // const response = await api.getOrders(params)
      // orders.value = response.data
      // totalCount.value = response.total
      
      // 模拟数据
      const mockOrders: Order[] = [
        {
          orderId: '1',
          orderNo: 'ORD20230601001',
          appointmentId: '1',
          customerName: '张先生',
          customerPhone: '13800138001',
          petId: '1',
          petName: '小白',
          petBreed: '金毛',
          orderDetails: [
            {
              id: '1',
              itemType: 'service',
              itemId: '1',
              itemName: '基础洗护',
              quantity: 1,
              unitPrice: 80,
              amount: 80
            },
            {
              id: '2',
              itemType: 'service',
              itemId: '4',
              itemName: '指甲修剪',
              quantity: 1,
              unitPrice: 30,
              amount: 30
            },
            {
              id: '3',
              itemType: 'product',
              itemId: '101',
              itemName: '宠物沐浴露',
              quantity: 1,
              unitPrice: 45,
              amount: 45
            }
          ],
          productTotal: 45,
          serviceTotal: 110,
          discount: 20,
          totalAmount: 135,
          paymentMethod: 'wechat',
          paymentStatus: 'paid',
          paymentTime: '2023-06-01 14:35:00',
          paymentTransactionId: 'wx20230601143500123456',
          remark: '客户要求使用特定品牌沐浴露',
          createBy: '管理员',
          orderTime: '2023-06-01 14:30:00'
        },
        {
          orderId: '2',
          orderNo: 'ORD20230601002',
          customerName: '李女士',
          customerPhone: '13900139002',
          petId: '2',
          petName: '可可',
          petBreed: '布偶猫',
          orderDetails: [
            {
              id: '4',
              itemType: 'service',
              itemId: '3',
              itemName: 'SPA护理',
              quantity: 1,
              unitPrice: 150,
              amount: 150
            }
          ],
          productTotal: 0,
          serviceTotal: 150,
          discount: 0,
          totalAmount: 150,
          paymentMethod: 'alipay',
          paymentStatus: 'pending',
          createBy: '管理员',
          orderTime: '2023-06-01 15:00:00'
        },
        {
          orderId: '3',
          orderNo: 'ORD20230601003',
          customerName: '王先生',
          customerPhone: '13700137003',
          petId: '3',
          petName: '奥利奥',
          petBreed: '边牧',
          orderDetails: [
            {
              id: '5',
              itemType: 'service',
              itemId: '2',
              itemName: '全身美容',
              quantity: 1,
              unitPrice: 200,
              amount: 200
            },
            {
              id: '6',
              itemType: 'product',
              itemId: '102',
              itemName: '宠物粮食',
              quantity: 1,
              unitPrice: 120,
              amount: 120
            },
            {
              id: '7',
              itemType: 'product',
              itemId: '103',
              itemName: '牵引绳',
              quantity: 1,
              unitPrice: 60,
              amount: 60
            }
          ],
          productTotal: 180,
          serviceTotal: 200,
          discount: 30,
          totalAmount: 350,
          paymentMethod: 'cash',
          paymentStatus: 'completed',
          paymentTime: '2023-06-01 16:20:00',
          createBy: '管理员',
          orderTime: '2023-06-01 16:00:00'
        },
        {
          orderId: '4',
          orderNo: 'ORD20230602001',
          customerName: '陈女士',
          customerPhone: '13600136004',
          petId: '4',
          petName: '豆豆',
          petBreed: '泰迪',
          orderDetails: [
            {
              id: '8',
              itemType: 'service',
              itemId: '1',
              itemName: '基础洗护',
              quantity: 1,
              unitPrice: 80,
              amount: 80
            }
          ],
          productTotal: 0,
          serviceTotal: 80,
          discount: 0,
          totalAmount: 80,
          paymentMethod: 'wechat',
          paymentStatus: 'cancelled',
          remark: '客户临时有事取消',
          createBy: '管理员',
          orderTime: '2023-06-02 10:00:00'
        }
      ]
      
      // 应用筛选条件
      let filteredOrders = [...mockOrders]
      
      if (params.orderNo) {
        filteredOrders = filteredOrders.filter(o => o.orderNo.includes(params.orderNo))
      }
      
      if (params.customerName) {
        filteredOrders = filteredOrders.filter(o => o.customerName.includes(params.customerName))
      }
      
      if (params.orderStatus) {
        filteredOrders = filteredOrders.filter(o => o.paymentStatus === params.orderStatus)
      }
      
      if (params.paymentMethod) {
        filteredOrders = filteredOrders.filter(o => o.paymentMethod === params.paymentMethod)
      }
      
      if (params.orderDateRange && params.orderDateRange.length === 2) {
        const [startDate, endDate] = params.orderDateRange
        filteredOrders = filteredOrders.filter(o => {
          const orderDate = o.orderTime.split(' ')[0]
          return orderDate >= startDate && orderDate <= endDate
        })
      }
      
      // 应用分页
      const pageNum = params.pageNum || 1
      const pageSize = params.pageSize || 10
      const start = (pageNum - 1) * pageSize
      const end = start + pageSize
      
      orders.value = filteredOrders.slice(start, end)
      totalCount.value = filteredOrders.length
    } catch (error) {
      console.error('获取订单列表失败:', error)
      throw error
    }
  }
  
  // 获取订单详情
  async function getOrderById(orderId: string) {
    try {
      // 模拟 API 调用
      // const response = await api.getOrderById(orderId)
      // currentOrder.value = response.data
      
      // 从本地数据中查找
      const order = orders.value.find(o => o.orderId === orderId)
      if (order) {
        currentOrder.value = order
        return order
      }
      throw new Error('订单不存在')
    } catch (error) {
      console.error('获取订单详情失败:', error)
      throw error
    }
  }
  
  // 创建订单
  async function createOrder(orderData: Partial<Order>) {
    try {
      // 模拟 API 调用
      // const response = await api.createOrder(orderData)
      
      // 生成模拟订单数据
      const newOrder: Order = {
        orderId: Date.now().toString(),
        orderNo: `ORD${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
        customerName: orderData.customerName || '',
        customerPhone: orderData.customerPhone || '',
        petId: orderData.petId || '',
        petName: orderData.petName || '',
        petBreed: orderData.petBreed || '',
        orderDetails: orderData.orderDetails || [],
        productTotal: orderData.productTotal || 0,
        serviceTotal: orderData.serviceTotal || 0,
        discount: orderData.discount || 0,
        totalAmount: orderData.totalAmount || 0,
        paymentMethod: orderData.paymentMethod || 'cash',
        paymentStatus: orderData.paymentStatus || 'pending',
        paymentTime: orderData.paymentStatus === 'paid' ? new Date().toISOString().slice(0, 19).replace('T', ' ') : undefined,
        remark: orderData.remark,
        createBy: '当前用户',
        orderTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
      }
      
      // 添加到本地数据
      orders.value.unshift(newOrder)
      totalCount.value += 1
      
      return newOrder
    } catch (error) {
      console.error('创建订单失败:', error)
      throw error
    }
  }
  
  // 更新订单
  async function updateOrder(orderData: Order) {
    try {
      // 模拟 API 调用
      // const response = await api.updateOrder(orderData)
      
      // 更新本地数据
      const index = orders.value.findIndex(o => o.orderId === orderData.orderId)
      if (index !== -1) {
        orders.value[index] = { ...orderData }
        
        // 如果是当前选中的订单，同步更新
        if (currentOrder.value && currentOrder.value.orderId === orderData.orderId) {
          currentOrder.value = orders.value[index]
        }
        
        return orders.value[index]
      }
      throw new Error('订单不存在')
    } catch (error) {
      console.error('更新订单失败:', error)
      throw error
    }
  }
  
  // 取消订单
  async function cancelOrder(orderId: string) {
    try {
      // 模拟 API 调用
      // const response = await api.cancelOrder(orderId)
      
      // 更新本地数据
      const order = orders.value.find(o => o.orderId === orderId)
      if (order) {
        order.paymentStatus = 'cancelled'
        
        // 如果是当前选中的订单，同步更新
        if (currentOrder.value && currentOrder.value.orderId === orderId) {
          currentOrder.value = order
        }
        
        return order
      }
      throw new Error('订单不存在')
    } catch (error) {
      console.error('取消订单失败:', error)
      throw error
    }
  }
  
  // 支付订单
  async function payOrder(orderId: string, paymentInfo: { paymentMethod: string; transactionId: string }) {
    try {
      // 模拟 API 调用
      // const response = await api.payOrder(orderId, paymentInfo)
      
      // 更新本地数据
      const order = orders.value.find(o => o.orderId === orderId)
      if (order) {
        order.paymentStatus = 'paid'
        order.paymentMethod = paymentInfo.paymentMethod
        order.paymentTime = new Date().toISOString().slice(0, 19).replace('T', ' ')
        order.paymentTransactionId = paymentInfo.transactionId
        
        // 如果是当前选中的订单，同步更新
        if (currentOrder.value && currentOrder.value.orderId === orderId) {
          currentOrder.value = order
        }
        
        return order
      }
      throw new Error('订单不存在')
    } catch (error) {
      console.error('支付订单失败:', error)
      throw error
    }
  }
  
  // 完成订单
  async function completeOrder(orderId: string) {
    try {
      // 模拟 API 调用
      // const response = await api.completeOrder(orderId)
      
      // 更新本地数据
      const order = orders.value.find(o => o.orderId === orderId)
      if (order) {
        order.paymentStatus = 'completed'
        
        // 如果是当前选中的订单，同步更新
        if (currentOrder.value && currentOrder.value.orderId === orderId) {
          currentOrder.value = order
        }
        
        return order
      }
      throw new Error('订单不存在')
    } catch (error) {
      console.error('完成订单失败:', error)
      throw error
    }
  }
  
  // 获取订单操作日志
  async function getOrderLogs(orderId: string) {
    try {
      // 模拟 API 调用
      // const response = await api.getOrderLogs(orderId)
      // orderLogs.value = response.data
      
      // 模拟数据
      orderLogs.value = [
        {
          id: '1',
          operationTime: '2023-06-01 14:30:00',
          operator: '管理员',
          operationContent: '创建订单'
        },
        {
          id: '2',
          operationTime: '2023-06-01 14:35:00',
          operator: '客户',
          operationContent: '支付订单'
        },
        {
          id: '3',
          operationTime: '2023-06-01 15:40:00',
          operator: '美容师',
          operationContent: '服务完成'
        }
      ]
      
      return orderLogs.value
    } catch (error) {
      console.error('获取订单操作日志失败:', error)
      throw error
    }
  }
  
  // 导出订单
  async function exportOrders(params?: any) {
    try {
      // 模拟 API 调用
      // const response = await api.exportOrders(params)
      // return response.data
      
      return { success: true, message: '导出成功' }
    } catch (error) {
      console.error('导出订单失败:', error)
      throw error
    }
  }
  
  return {
    // 状态
    orders,
    totalCount,
    currentOrder,
    orderLogs,
    
    // 计算属性
    activeOrders,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    orderStats,
    
    // 方法
    fetchOrders,
    getOrderById,
    createOrder,
    updateOrder,
    cancelOrder,
    payOrder,
    completeOrder,
    getOrderLogs,
    exportOrders
  }
})