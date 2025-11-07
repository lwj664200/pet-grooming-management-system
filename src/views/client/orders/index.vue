<template>
  <div class="client-orders">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1>我的订单</h1>
        <div class="header-actions">
          <el-button type="primary" @click="goToClientHome">返回首页</el-button>
        </div>
      </div>
    </div>

    <!-- 会员信息卡片 -->
    <el-card class="member-info-card">
      <div class="member-content">
        <div class="member-left">
          <div class="member-avatar">
            <img src="https://via.placeholder.com/100" alt="会员头像" v-if="memberInfo.avatar">
            <div v-else class="avatar-placeholder">
              <el-icon><User /></el-icon>
            </div>
          </div>
          <div class="member-details">
            <div class="member-name-row">
              <h2>{{ memberInfo.name }}</h2>
              <el-tag type="success" size="small" class="member-level">
                {{ memberInfo.level }}
              </el-tag>
            </div>
            <div class="member-stats">
              <div class="stat-item">
                <span class="stat-label">积分余额</span>
                <span class="stat-value">{{ memberInfo.points }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">优惠券</span>
                <span class="stat-value">{{ memberInfo.coupons }} 张</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">累计消费</span>
                <span class="stat-value">¥{{ memberInfo.totalSpent }}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="member-right">
          <el-button type="primary" size="small" @click="viewMemberBenefits">会员权益</el-button>
          <el-button size="small" @click="viewPointsHistory">积分明细</el-button>
          <el-button size="small" @click="viewCoupons">我的优惠券</el-button>
        </div>
      </div>
    </el-card>

    <!-- 筛选卡片 -->
    <el-card class="filter-card">
      <template #header>
        <div class="card-header">
          <span>订单筛选</span>
        </div>
      </template>
      <div class="filter-content">
        <el-tabs v-model="activeStatusTab" class="status-tabs" @tab-click="handleStatusTabClick">
          <el-tab-pane label="全部" name="all" />
          <el-tab-pane label="待支付" name="pending" />
          <el-tab-pane label="已支付" name="paid" />
          <el-tab-pane label="已完成" name="completed" />
          <el-tab-pane label="已取消" name="cancelled" />
          <el-tab-pane label="已退款" name="refunded" />
        </el-tabs>
        
        <el-tabs v-model="activeTypeTab" class="type-tabs" @tab-click="handleTypeTabClick">
          <el-tab-pane label="全部类型" name="all" />
          <el-tab-pane label="服务订单" name="service" />
          <el-tab-pane label="咨询订单" name="consultation" />
          <el-tab-pane label="会员订单" name="membership" />
          <el-tab-pane label="商品订单" name="product" />
        </el-tabs>
        
        <div class="search-area">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索订单号或服务/商品名称"
            prefix-icon="Search"
            @input="handleSearch"
          />
        </div>
        
        <div class="date-filter">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="handleDateRangeChange"
          />
        </div>
      </div>
    </el-card>

    <!-- 订单列表 -->
    <el-card class="orders-list-card">
      <template #header>
        <div class="card-header">
          <span>订单列表</span>
          <span class="orders-count">共 {{ filteredOrders.length }} 个订单</span>
        </div>
      </template>

      <div class="orders-list" v-if="filteredOrders.length > 0">
        <div v-for="order in filteredOrders" :key="order.id" class="order-collapse-item">
              <el-collapse v-model="activeOrders" accordion>
                <el-collapse-item :title="getOrderTitle(order)" :name="order.id.toString()">
                  <div class="order-content">
                    <div class="order-header">
                      <div class="order-info">
                        <div class="order-id">
                          <span style="margin-right: 10px;">{{ getOrderTypeIcon(order.type) }}</span>
                          订单号：{{ order.orderNo }}
                          <el-tag v-if="order.type" size="small" type="info" style="margin-left: 10px;">
                            {{ getOrderTypeText(order.type) }}
                          </el-tag>
                        </div>
                        <div class="order-time">下单时间：{{ formatDate(order.orderTime) }}</div>
                        <div class="order-store">
                          <el-tag v-if="!order.type || order.type === OrderType.SERVICE || order.type === OrderType.PRODUCT" size="small" type="info">门店</el-tag>
                          <span v-if="order.storeName" class="store-name">{{ order.storeName }}</span>
                        </div>
                      </div>
                      <div>
                        <el-tag :type="getOrderStatusType(order.status)">
                          {{ getOrderStatusText(order.status) }}
                        </el-tag>
                      </div>
                    </div>

                    <!-- 不同类型订单的展示 -->
                    <!-- 服务订单 -->
                    <div v-if="!order.type || order.type === OrderType.SERVICE" class="order-details">
                      <div class="order-pet-info">
                        <div class="pet-avatar-small">{{ order.petName?.charAt(0) || '宠' }}</div>
                        <div class="pet-info">
                          <div class="pet-name">{{ order.petName }}</div>
                          <div class="pet-breed">{{ order.petBreed }}</div>
                        </div>
                        <div>
                          <el-tag size="small">美容师: {{ order.stylistName }}</el-tag>
                        </div>
                      </div>
                       
                      <div class="order-services">
                        <h4>服务项目</h4>
                        <div v-for="(service, index) in order.services" :key="index" class="service-item">
                          <span class="service-name">{{ service.name }}</span>
                          <div>
                            <span class="service-price">¥{{ service.price }}</span>
                            <span class="service-quantity">x{{ service.quantity }}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <!-- 咨询订单 -->
                    <div v-else-if="order.type === OrderType.CONSULTATION" class="order-details">
                      <div class="order-pet-info">
                        <div class="pet-avatar-small">{{ order.petName?.charAt(0) || '宠' }}</div>
                        <div class="pet-info">
                          <div class="pet-name">{{ order.petName }}</div>
                          <div class="pet-breed">{{ order.petBreed }}</div>
                        </div>
                        <div>
                          <el-tag size="small" type="primary">医生: {{ order.doctorName }}</el-tag>
                        </div>
                      </div>
                       
                      <div class="consultation-info">
                        <h4>咨询内容</h4>
                        <div class="consultation-item">
                          <span class="consultation-label">症状描述：</span>
                          <span>{{ order.symptoms }}</span>
                        </div>
                        <div class="consultation-item">
                          <span class="consultation-label">医生建议：</span>
                          <span>{{ order.consultationContent }}</span>
                        </div>
                      </div>
                    </div>
                    
                    <!-- 会员订单 -->
                    <div v-else-if="order.type === OrderType.MEMBERSHIP" class="order-details">
                      <div class="membership-info">
                        <h4>会员信息</h4>
                        <p>会员类型：<span class="membership-type">{{ order.membershipType }}</span></p>
                        <p>会员期限：{{ order.membershipPeriod }}</p>
                        
                        <h4 style="margin-top: 15px;">会员权益</h4>
                        <ul class="benefits-list">
                          <li v-for="(benefit, index) in order.benefits" :key="index">
                            <el-icon><Star /></el-icon> {{ benefit }}
                          </li>
                        </ul>
                      </div>
                    </div>
                    
                    <!-- 商品订单 -->
                    <div v-else-if="order.type === OrderType.PRODUCT" class="order-details">
                      <div class="product-info">
                        <h4>商品信息</h4>
                        <div v-for="(product, index) in order.products" :key="index" class="service-item">
                          <span class="service-name">{{ product.name }}</span>
                          <div>
                            <span class="service-price">¥{{ product.price }}</span>
                            <span class="service-quantity">x{{ product.quantity }}</span>
                          </div>
                        </div>
                      </div>
                       
                      <div class="delivery-info">
                        <el-tag v-if="order.pickupCode" size="medium" type="success" style="margin-right: 10px;">
                          取货码: {{ order.pickupCode }}
                        </el-tag>
                        <el-tag size="medium" type="info">
                          {{ order.deliveryMethod }}
                        </el-tag>
                      </div>
                    </div>

                    <div class="order-amounts">
                      <div class="amount-item">
                        <span>小计：</span>
                        <span>¥{{ order.subtotal }}</span>
                      </div>
                      <div class="amount-item">
                        <span>优惠：</span>
                        <span class="discount">-¥{{ order.discount }}</span>
                      </div>
                      <div class="amount-item" v-if="order.pointsUsed > 0">
                        <span>积分抵扣：</span>
                        <span class="discount">-¥{{ order.pointsUsed }}</span>
                      </div>
                      <div class="amount-item total">
                        <span>实付金额：</span>
                        <span class="total-price">¥{{ order.totalAmount }}</span>
                      </div>
                       
                      <!-- 退款信息 -->
                      <div v-if="order.status === OrderStatus.REFUNDED" class="refund-info">
                        <el-tag type="info" size="small">
                          退款时间：{{ order.refundTime }}
                        </el-tag>
                        <el-tag type="success" size="small" style="margin-left: 10px;">
                          退款金额：¥{{ order.refundAmount }}
                        </el-tag>
                        <el-tag type="warning" size="small" style="margin-left: 10px;">
                          退款原因：{{ order.refundReason }}
                        </el-tag>
                      </div>
                    </div>
                    
                    <div class="order-actions">
                      <div class="payment-info">
                        <div v-if="order.paymentMethod">支付方式：{{ order.paymentMethod }}</div>
                        <div v-if="order.paymentTime">支付时间：{{ formatDate(order.paymentTime) }}</div>
                      </div>
                       
                      <div class="action-buttons">
                        <!-- 待支付订单操作 -->
                        <el-button 
                          v-if="order.status === OrderStatus.PENDING" 
                          type="primary" 
                          size="small"
                          @click="handlePayment(order)"
                        >
                          立即支付
                        </el-button>
                        <el-button 
                          v-if="order.status === OrderStatus.PENDING" 
                          type="danger" 
                          size="small"
                          @click="cancelOrder(order.id)"
                        >
                          取消订单
                        </el-button>
                        
                        <!-- 已完成订单操作 -->
                        <el-button 
                          v-if="order.status === OrderStatus.COMPLETED && !order.reviewed" 
                          type="primary" 
                          size="small"
                          @click="reviewOrder(order)"
                        >
                          评价订单
                        </el-button>
                        <el-button 
                          v-if="order.status === OrderStatus.COMPLETED && order.reviewed" 
                          type="info" 
                          size="small"
                          @click="viewReview(order.id)"
                        >
                          查看评价
                        </el-button>
                        
                        <!-- 再次预约（仅服务订单） -->
                        <el-button 
                          v-if="order.status === OrderStatus.COMPLETED && (!order.type || order.type === OrderType.SERVICE)" 
                          size="small"
                          @click="reserveAgain(order)"
                        >
                          再次预约
                        </el-button>
                        
                        <!-- 订单详情（所有订单类型） -->
                        <el-button 
                          type="text" 
                          size="small"
                          @click="viewOrderDetail(order.id)"
                        >
                          订单详情
                        </el-button>
                      </div>
                    </div>
                  </div>
                </el-collapse-item>
              </el-collapse>
            </div>
        </div>

      <div v-else class="empty-state">
        <el-empty description="暂无相关订单">
          <el-button type="primary" @click="goToAppointment">立即预约</el-button>
        </el-empty>
      </div>
    </el-card>

    <!-- 订单统计卡片 -->
    <el-card class="order-stats-card">
      <template #header>
        <div class="card-header">
          <span>订单统计</span>
        </div>
      </template>
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-value">{{ totalOrders }}</div>
          <div class="stat-label">总订单数</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">{{ pendingOrders }}</div>
          <div class="stat-label">待支付订单</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">¥{{ totalSpent.toFixed(2) }}</div>
          <div class="stat-label">累计消费</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">{{ completedOrders }}</div>
          <div class="stat-label">已完成订单</div>
        </div>
      </div>
    </el-card>

    <!-- 最近消费趋势 -->
    <el-card class="consumption-trend-card">
      <template #header>
        <div class="card-header">
          <span>最近消费趋势</span>
          <el-select v-model="trendPeriod" size="small" @change="updateTrendData">
            <el-option label="近7天" value="7" />
            <el-option label="近30天" value="30" />
            <el-option label="近90天" value="90" />
          </el-select>
        </div>
      </template>
      <div class="trend-chart" ref="trendChartRef" style="height: 200px;"></div>
    </el-card>

    <!-- 订单评价对话框 -->
    <el-dialog
      v-model="reviewDialogVisible"
      title="评价订单"
      width="600px"
    >
      <div v-if="currentOrder" class="review-form">
        <div class="order-review-info">
          <h4>订单号：{{ currentOrder.orderNo }}</h4>
          <p>服务时间：{{ formatDate(currentOrder.serviceDate) }}</p>
          <p>服务项目：{{ getServicesText(currentOrder.services) }}</p>
          <p>美容师：{{ currentOrder.stylistName }}</p>
        </div>

        <el-form :model="reviewForm" :rules="reviewFormRules" ref="reviewFormRef">
          <el-form-item label="整体评分" prop="overallRating">
            <el-rate v-model="reviewForm.overallRating" show-score />
          </el-form-item>

          <el-form-item label="美容效果" prop="beautyRating">
            <el-rate v-model="reviewForm.beautyRating" show-score />
          </el-form-item>

          <el-form-item label="服务态度" prop="serviceRating">
            <el-rate v-model="reviewForm.serviceRating" show-score />
          </el-form-item>

          <el-form-item label="环境卫生" prop="cleanRating">
            <el-rate v-model="reviewForm.cleanRating" show-score />
          </el-form-item>

          <el-form-item label="评价内容" prop="content">
            <el-input
              v-model="reviewForm.content"
              type="textarea"
              :rows="4"
              placeholder="请输入您的评价内容"
            />
          </el-form-item>

          <el-form-item label="上传图片">
            <el-upload
              class="upload-demo"
              action=""
              multiple
              :auto-upload="false"
              :limit="5"
              :on-change="handleReviewImageChange"
              list-type="picture-preview"
            >
              <el-button type="primary">选择图片</el-button>
              <template #tip>
                <div class="el-upload__tip">
                  最多上传5张图片
                </div>
              </template>
            </el-upload>
          </el-form-item>

          <el-form-item label="匿名评价">
            <el-switch v-model="reviewForm.isAnonymous" />
          </el-form-item>
        </el-form>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closeReviewDialog">取消</el-button>
          <el-button type="primary" @click="submitReview">提交评价</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 优惠券对话框 -->
    <el-dialog
      v-model="couponsDialogVisible"
      title="我的优惠券"
      width="800px"
    >
      <el-tabs v-model="activeCouponTab">
        <el-tab-pane label="可用优惠券" name="available">
          <div class="coupons-list" v-if="availableCoupons.length > 0">
            <div 
              v-for="coupon in availableCoupons" 
              :key="coupon.id" 
              class="coupon-card"
            >
              <div class="coupon-left">
                <div class="coupon-amount">¥{{ coupon.amount }}</div>
                <div class="coupon-condition">满{{ coupon.minSpend }}元可用</div>
              </div>
              <div class="coupon-right">
                <h4 class="coupon-name">{{ coupon.name }}</h4>
                <p class="coupon-validity">有效期至：{{ formatDate(coupon.expireDate) }}</p>
                <p class="coupon-usage">适用范围：{{ coupon.usageScope }}</p>
              </div>
            </div>
          </div>
          <div v-else class="empty-state">
            <el-empty description="暂无可用优惠券" />
          </div>
        </el-tab-pane>
        <el-tab-pane label="已使用" name="used">
          <div class="coupons-list" v-if="usedCoupons.length > 0">
            <div 
              v-for="coupon in usedCoupons" 
              :key="coupon.id" 
              class="coupon-card used"
            >
              <div class="coupon-left">
                <div class="coupon-amount">¥{{ coupon.amount }}</div>
                <div class="coupon-condition">满{{ coupon.minSpend }}元可用</div>
              </div>
              <div class="coupon-right">
                <h4 class="coupon-name">{{ coupon.name }}</h4>
                <p class="coupon-validity">已使用：{{ formatDate(coupon.useDate) }}</p>
                <p class="coupon-usage">适用范围：{{ coupon.usageScope }}</p>
                <div class="used-mark">已使用</div>
              </div>
            </div>
          </div>
          <div v-else class="empty-state">
            <el-empty description="暂无已使用优惠券" />
          </div>
        </el-tab-pane>
        <el-tab-pane label="已过期" name="expired">
          <div class="coupons-list" v-if="expiredCoupons.length > 0">
            <div 
              v-for="coupon in expiredCoupons" 
              :key="coupon.id" 
              class="coupon-card expired"
            >
              <div class="coupon-left">
                <div class="coupon-amount">¥{{ coupon.amount }}</div>
                <div class="coupon-condition">满{{ coupon.minSpend }}元可用</div>
              </div>
              <div class="coupon-right">
                <h4 class="coupon-name">{{ coupon.name }}</h4>
                <p class="coupon-validity">已过期：{{ formatDate(coupon.expireDate) }}</p>
                <p class="coupon-usage">适用范围：{{ coupon.usageScope }}</p>
                <div class="expired-mark">已过期</div>
              </div>
            </div>
          </div>
          <div v-else class="empty-state">
            <el-empty description="暂无过期优惠券" />
          </div>
        </el-tab-pane>
      </el-tabs>
      
      <template #footer>
        <el-button @click="couponsDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, ElEmpty } from 'element-plus'
import type { FormInstance } from 'element-plus'
import { User, Search, Calendar, Star } from '@element-plus/icons-vue'

const router = useRouter()

// 订单统计相关
const trendPeriod = ref('30')
const trendChartRef = ref<HTMLElement>()
let trendChart: any = null

// 计算属性 - 订单统计
const totalOrders = computed(() => orders.value.length)
const pendingOrders = computed(() => 
  orders.value.filter(order => ['pending', 'paid'].includes(order.status)).length
)
const completedOrders = computed(() => 
  orders.value.filter(order => order.status === 'completed').length
)
const totalSpent = computed(() => 
  orders.value.reduce((sum, order) => sum + (order.totalAmount || 0), 0)
)

// 获取趋势数据
const getTrendData = (days: number) => {
  const result = []
  const now = new Date()
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    const dateStr = `${date.getMonth() + 1}/${date.getDate()}`
    
    // 模拟数据 - 实际项目中应从后端获取
    const dailySpent = Math.random() * 500 + 100
    result.push({
      date: dateStr,
      amount: dailySpent
    })
  }
  
  return result
}

// 更新趋势图表
const updateTrendData = () => {
  if (!trendChartRef.value) return
  
  nextTick(() => {
    // 简单的图表实现 - 实际项目中可以使用echarts等库
    const ctx = document.createElement('canvas')
    trendChartRef.value!.innerHTML = ''
    trendChartRef.value!.appendChild(ctx)
    
    // 这里仅做基础显示，实际应使用图表库
    const data = getTrendData(Number(trendPeriod.value))
    const labels = data.map(item => item.date)
    const amounts = data.map(item => item.amount)
    
    // 简单绘制（实际项目中应使用图表库）
    const div = document.createElement('div')
    div.className = 'trend-data-summary'
    div.innerHTML = `
      <p>趋势数据概览：</p>
      <p>平均消费: ¥${(amounts.reduce((a, b) => a + b, 0) / amounts.length).toFixed(2)}</p>
      <p>最高消费: ¥${Math.max(...amounts).toFixed(2)}</p>
    `
    trendChartRef.value!.appendChild(div)
  })
}

// 会员信息
const memberInfo = reactive({
  name: '张先生',
  level: '黄金会员',
  points: 5800,
  coupons: 8,
  totalSpent: 12580,
  avatar: ''
})

// 订单数据
const orders = ref([
  {
    id: 1,
    orderNo: '202401200001',
    orderTime: '2024-01-20 15:30:00',
    serviceDate: '2024-01-21 14:00:00',
    status: 'completed',
    storeName: '中心店',
    petName: '旺财',
    petBreed: '金毛犬',
    stylistName: '张三',
    services: [
      { name: '洗澡', price: 88, quantity: 1 },
      { name: '修剪指甲', price: 30, quantity: 1 },
      { name: '剃脚底毛', price: 50, quantity: 1 }
    ],
    subtotal: 168,
    discount: 20,
    pointsUsed: 10,
    totalAmount: 138,
    paymentMethod: '微信支付',
    paymentTime: '2024-01-20 15:32:00',
    reviewed: true,
    review: {
      overallRating: 5,
      beautyRating: 5,
      serviceRating: 5,
      cleanRating: 4,
      content: '服务非常好，美容师很专业，狗狗很享受整个过程！',
      images: [],
      reviewTime: '2024-01-21 16:30:00'
    }
  },
  {
    id: 2,
    orderNo: '202401180002',
    orderTime: '2024-01-18 10:15:00',
    serviceDate: '2024-01-19 10:30:00',
    status: 'completed',
    storeName: '分店一',
    petName: '咪咪',
    petBreed: '英短猫',
    stylistName: '王五',
    services: [
      { name: '猫咪洗澡', price: 98, quantity: 1 },
      { name: '耳道清洁', price: 40, quantity: 1 }
    ],
    subtotal: 138,
    discount: 0,
    pointsUsed: 0,
    totalAmount: 138,
    paymentMethod: '支付宝',
    paymentTime: '2024-01-18 10:18:00',
    reviewed: false
  },
  {
    id: 3,
    orderNo: '202401220003',
    orderTime: '2024-01-22 16:45:00',
    serviceDate: '2024-01-25 15:00:00',
    status: 'paid',
    storeName: '中心店',
    petName: '旺财',
    petBreed: '金毛犬',
    stylistName: '李四',
    services: [
      { name: '金毛全套美容', price: 288, quantity: 1 },
      { name: '洗澡', price: 88, quantity: 1 },
      { name: '体内驱虫', price: 60, quantity: 1 }
    ],
    subtotal: 436,
    discount: 50,
    pointsUsed: 30,
    totalAmount: 356,
    paymentMethod: '微信支付',
    paymentTime: '2024-01-22 16:47:00',
    reviewed: false
  },
  {
    id: 4,
    orderNo: '202401230004',
    orderTime: '2024-01-23 09:20:00',
    serviceDate: '2024-01-26 11:00:00',
    status: 'pending',
    storeName: '分店一',
    petName: '咪咪',
    petBreed: '英短猫',
    stylistName: '王五',
    services: [
      { name: '猫咪洗澡', price: 98, quantity: 1 },
      { name: '猫咪剪指甲', price: 30, quantity: 1 }
    ],
    subtotal: 128,
    discount: 0,
    pointsUsed: 0,
    totalAmount: 128,
    paymentMethod: '',
    paymentTime: '',
    reviewed: false
  },
  {
    id: 5,
    orderNo: '202312300005',
    orderTime: '2023-12-30 14:30:00',
    serviceDate: '2024-01-02 16:00:00',
    status: 'cancelled',
    storeName: '中心店',
    petName: '旺财',
    petBreed: '金毛犬',
    stylistName: '张三',
    services: [
      { name: '洗澡', price: 88, quantity: 1 }
    ],
    subtotal: 88,
    discount: 0,
    pointsUsed: 0,
    totalAmount: 88,
    paymentMethod: '',
    paymentTime: '',
    reviewed: false
  }
])

// 优惠券数据
const coupons = ref([
  {
    id: 1,
    name: '新用户专享券',
    amount: 50,
    minSpend: 200,
    expireDate: '2024-12-31',
    usageScope: '全品类通用',
    status: 'available'
  },
  {
    id: 2,
    name: '生日专享券',
    amount: 100,
    minSpend: 300,
    expireDate: '2024-03-15',
    usageScope: '全品类通用',
    status: 'available'
  },
  {
    id: 3,
    name: '美容服务券',
    amount: 30,
    minSpend: 150,
    expireDate: '2024-02-28',
    usageScope: '美容服务专用',
    status: 'available'
  },
  {
    id: 4,
    name: '新年优惠',
    amount: 20,
    minSpend: 100,
    expireDate: '2024-01-15',
    usageScope: '全品类通用',
    status: 'used',
    useDate: '2024-01-10',
    orderNo: '202401100001'
  },
  {
    id: 5,
    name: '满减券',
    amount: 50,
    minSpend: 200,
    expireDate: '2023-12-31',
    usageScope: '全品类通用',
    status: 'expired'
  }
])

// 可用优惠券
const availableCoupons = computed(() => {
  return coupons.value.filter(coupon => coupon.status === 'available')
})

// 已使用优惠券
const usedCoupons = computed(() => {
  return coupons.value.filter(coupon => coupon.status === 'used')
})

// 已过期优惠券
const expiredCoupons = computed(() => {
  return coupons.value.filter(coupon => coupon.status === 'expired')
})

// 筛选与搜索
const activeStatusTab = ref('all')
const searchKeyword = ref('')
const dateRange = ref<[string, string] | null>(null)
const activeOrders = ref<string[]>([])

// 筛选后的订单
const filteredOrders = computed(() => {
  return orders.value.filter(order => {
    // 状态筛选
    if (activeStatusTab.value !== 'all' && order.status !== activeStatusTab.value) {
      return false
    }
    
    // 关键词搜索
    if (searchKeyword.value) {
      const keyword = searchKeyword.value.toLowerCase()
      const matchesOrderNo = order.orderNo.toLowerCase().includes(keyword)
      const matchesService = order.services.some(service => 
        service.name.toLowerCase().includes(keyword)
      )
      if (!matchesOrderNo && !matchesService) {
        return false
      }
    }
    
    // 日期范围筛选
    if (dateRange.value) {
      const orderDate = new Date(order.orderTime.split(' ')[0])
      const startDate = new Date(dateRange.value[0])
      const endDate = new Date(dateRange.value[1])
      if (orderDate < startDate || orderDate > endDate) {
        return false
      }
    }
    
    return true
  })
})

// 订单评价相关
const reviewDialogVisible = ref(false)
const currentOrder = ref<any>(null)
const reviewFormRef = ref()

const reviewForm = reactive({
  overallRating: 5,
  beautyRating: 5,
  serviceRating: 5,
  cleanRating: 5,
  content: '',
  images: [] as any[],
  isAnonymous: false
})

const reviewFormRules = reactive({
  overallRating: [
    { required: true, message: '请选择整体评分', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入评价内容', trigger: 'blur' },
    { min: 10, message: '评价内容至少10个字符', trigger: 'blur' }
  ]
})

// 优惠券对话框
const couponsDialogVisible = ref(false)
const activeCouponTab = ref('available')

// 获取订单标题
const getOrderTitle = (order: any) => {
  return `订单号：${order.orderNo} | 服务时间：${formatDate(order.serviceDate)} | 金额：¥${order.totalAmount}`
}

// 获取订单状态类型
const getOrderStatusType = (status: string) => {
  switch(status) {
    case 'pending': return 'warning'
    case 'paid': return 'primary'
    case 'completed': return 'success'
    case 'cancelled': return 'danger'
    default: return 'info'
  }
}

// 获取订单状态文本
const getOrderStatusText = (status: string) => {
  switch(status) {
    case 'pending': return '待支付'
    case 'paid': return '已支付'
    case 'completed': return '已完成'
    case 'cancelled': return '已取消'
    default: return status
  }
}

// 格式化日期
const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN')
}

// 获取服务项目文本
const getServicesText = (services: any[]) => {
  return services.map(service => service.name).join(', ')
}

// 处理标签点击
const handleTabClick = () => {
  // 清空搜索和日期筛选
  searchKeyword.value = ''
  dateRange.value = null
}

// 处理搜索
const handleSearch = () => {
  // 清空激活的订单折叠项
  activeOrders.value = []
}

// 处理日期范围变化
const handleDateRangeChange = () => {
  // 清空激活的订单折叠项
  activeOrders.value = []
}

// 处理支付
const handlePayment = (order: any) => {
  ElMessageBox.confirm(`确定要支付订单 ${order.orderNo} 吗？`, '确认支付', {
    confirmButtonText: '确定支付',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 模拟支付
    setTimeout(() => {
      const index = orders.value.findIndex(o => o.id === order.id)
      if (index !== -1) {
        orders.value[index].status = 'paid'
        orders.value[index].paymentMethod = '微信支付'
        orders.value[index].paymentTime = new Date().toISOString().replace('T', ' ').substring(0, 19)
        ElMessage.success('支付成功')
      }
    }, 1000)
  })
}

// 取消订单
const cancelOrder = (orderId: number) => {
  ElMessageBox.confirm('确定要取消该订单吗？', '确认取消', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = orders.value.findIndex(o => o.id === orderId)
    if (index !== -1) {
      orders.value[index].status = 'cancelled'
      ElMessage.success('订单已取消')
    }
  })
}

// 评价订单
const reviewOrder = (order: any) => {
  currentOrder.value = order
  Object.assign(reviewForm, {
    overallRating: 5,
    beautyRating: 5,
    serviceRating: 5,
    cleanRating: 5,
    content: '',
    images: [],
    isAnonymous: false
  })
  reviewDialogVisible.value = true
}

// 关闭评价对话框
const closeReviewDialog = () => {
  reviewDialogVisible.value = false
}

// 提交评价
const submitReview = () => {
  if (reviewFormRef.value) {
    reviewFormRef.value.validate((valid: boolean) => {
      if (valid && currentOrder.value) {
        const index = orders.value.findIndex(o => o.id === currentOrder.value.id)
        if (index !== -1) {
          orders.value[index].reviewed = true
          orders.value[index].review = {
            ...reviewForm,
            reviewTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
          }
          // 评价成功后增加积分
          memberInfo.points += 100
          ElMessage.success('评价成功，获得100积分奖励！')
          reviewDialogVisible.value = false
        }
      }
    })
  }
}

// 处理评价图片变化
const handleReviewImageChange = (file: any) => {
  // 处理图片上传逻辑
  if (reviewForm.images.length < 5) {
    reviewForm.images.push(file)
  }
}

// 查看评价
const viewReview = (orderId: number) => {
  ElMessage.info('查看评价功能开发中...')
}

// 再次预约
const reserveAgain = (order: any) => {
  ElMessage.info('再次预约功能开发中...')
}

// 查看订单详情
const viewOrderDetail = (orderId: number) => {
  ElMessage.info('订单详情功能开发中...')
}

// 查看会员权益
const viewMemberBenefits = () => {
  ElMessage.info('会员权益功能开发中...')
}

// 查看积分明细
const viewPointsHistory = () => {
  ElMessage.info('积分明细功能开发中...')
}

// 查看优惠券
const viewCoupons = () => {
  couponsDialogVisible.value = true
}

// 返回客户端首页
const goToClientHome = () => {
  router.push('/client')
}

// 去预约
const goToAppointment = () => {
  router.push('/client/appointment')
}

// 页面加载
onMounted(() => {
  console.log('订单管理页面加载完成')
  // 初始化趋势数据
  nextTick(() => {
    updateTrendData()
  })
})
</script>

<style scoped>
.client-orders {
  padding: 20px;
}

.page-header {
  margin-bottom: 30px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-content h1 {
  margin: 0;
  color: #303133;
}

/* 会员信息卡片 */
.member-info-card {
  margin-bottom: 30px;
}

.member-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.member-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.member-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
}

.member-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  background-color: #409eff;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30px;
}

.member-details {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.member-name-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.member-name-row h2 {
  margin: 0;
  color: #303133;
}

.member-level {
  font-size: 12px;
}

.member-stats {
  display: flex;
  gap: 30px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 5px;
}

.stat-value {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}

.member-right {
  display: flex;
  gap: 10px;
}

/* 筛选卡片 */
.filter-card {
  margin-bottom: 20px;
}

.filter-content {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  align-items: center;
}

.status-tabs {
  flex: 1;
  min-width: 300px;
}

.search-area {
  min-width: 300px;
}

.date-filter {
  min-width: 300px;
}

/* 订单列表 */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.orders-count {
  color: #909399;
  font-size: 14px;
}

.order-collapse-item {
  margin-bottom: 15px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  overflow: hidden;
}

.el-collapse-item__header {
  background-color: #f5f7fa;
  padding: 15px 20px;
  font-weight: bold;
  color: #303133;
}

.order-content {
  padding: 20px;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #ebeef5;
}

.order-info {
  display: flex;
  gap: 20px;
  align-items: center;
}

.order-id {
  color: #303133;
  font-weight: bold;
}

.order-time {
  color: #606266;
}

.order-store {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #606266;
}

.store-name {
  font-weight: bold;
  color: #303133;
}

.order-details {
  margin-bottom: 20px;
}

.order-pet-info {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 15px;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.pet-avatar-small {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #409eff;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

.pet-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.pet-name {
  font-weight: bold;
  color: #303133;
}

.pet-breed {
  color: #606266;
  font-size: 14px;
}

.order-services {
  margin-bottom: 15px;
}

.service-item {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
}

.service-name {
  color: #303133;
}

.service-price {
  color: #606266;
}

.service-quantity {
  color: #909399;
}

.order-amounts {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-end;
  padding-top: 15px;
  border-top: 1px solid #ebeef5;
}

.amount-item {
  display: flex;
  gap: 20px;
  color: #606266;
}

.amount-item.total {
  font-weight: bold;
  margin-top: 10px;
}

.total-price {
  color: #f56c6c;
  font-size: 18px;
}

.discount {
  color: #f56c6c;
}

.order-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 15px;
  border-top: 1px solid #ebeef5;
}

.payment-info {
  display: flex;
  gap: 20px;
  color: #606266;
  font-size: 14px;
}

.action-buttons {
  display: flex;
  gap: 10px;
}

.empty-state {
  padding: 60px 0;
}

.order-stats-card,
.consumption-trend-card {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-top: 10px;
}

.stat-card {
  text-align: center;
  padding: 15px;
  background: #f5f7fa;
  border-radius: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.trend-chart {
  position: relative;
  overflow: hidden;
}

.trend-data-summary {
  padding: 20px;
  text-align: center;
  background: #f0f2f5;
  border-radius: 4px;
}

/* 评价表单 */
.review-form {
  padding: 10px 0;
}

.order-review-info {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.order-review-info h4 {
  margin: 0 0 10px 0;
  color: #303133;
}

.order-review-info p {
  margin: 5px 0;
  color: #606266;
}

/* 优惠券样式 */
.coupons-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.coupon-card {
  display: flex;
  background-color: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s;
}

.coupon-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.coupon-left {
  width: 150px;
  background: linear-gradient(135deg, #ff6b6b 0%, #ffa502 100%);
  color: white;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  position: relative;
}

.coupon-left::after {
  content: '';
  position: absolute;
  right: -10px;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
  background-color: #f5f7fa;
  border-radius: 50%;
  z-index: 1;
}

.coupon-amount {
  font-size: 30px;
  font-weight: bold;
  margin-bottom: 5px;
}

.coupon-condition {
  font-size: 14px;
}

.coupon-right {
  flex: 1;
  padding: 20px;
  position: relative;
}

.coupon-right::before {
  content: '';
  position: absolute;
  left: -10px;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
  background-color: #f5f7fa;
  border-radius: 50%;
}

.coupon-name {
  margin: 0 0 10px 0;
  color: #303133;
}

.coupon-validity,
.coupon-usage {
  margin: 5px 0;
  color: #606266;
  font-size: 14px;
}

.coupon-card.used .coupon-left,
.coupon-card.expired .coupon-left {
  background: linear-gradient(135deg, #909399 0%, #c0c4cc 100%);
}

.used-mark,
.expired-mark {
  position: absolute;
  top: 50%;
  right: 20px;
  transform: translateY(-50%) rotate(30deg);
  color: #909399;
  font-size: 30px;
  font-weight: bold;
  opacity: 0.5;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .filter-content {
    flex-direction: column;
    align-items: stretch;
  }
  
  .status-tabs,
  .search-area,
  .date-filter {
    width: 100%;
  }
}

@media (max-width: 768px) {
  .member-content {
    flex-direction: column;
    align-items: stretch;
    gap: 20px;
  }
  
  .member-right {
    justify-content: center;
  }
  
  .member-stats {
    justify-content: space-around;
  }
  
  .order-header {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
  
  .order-info {
    flex-wrap: wrap;
  }
  
  .order-actions {
    flex-direction: column;
    align-items: stretch;
    gap: 15px;
  }
  
  .action-buttons {
    justify-content: center;
  }
  
  .coupon-card {
    flex-direction: column;
  }
  
  .coupon-left {
    width: 100%;
    padding: 15px;
  }
  
  .coupon-left::after,
  .coupon-right::before {
    display: none;
  }
}
</style>