<template>
  <div class="order-management">
    <!-- 页面头部 -->
    <div class="header">
      <h2>订单管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleCreateOrder">
          <el-icon><Plus /></el-icon> 新增订单
        </el-button>
        <el-button @click="handleExportOrders">
          <el-icon><Download /></el-icon> 导出订单
        </el-button>
      </div>
    </div>

    <!-- 搜索筛选区域 -->
    <div class="search-filter">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="订单号">
          <el-input v-model="searchForm.orderNo" placeholder="请输入订单号" />
        </el-form-item>
        <el-form-item label="客户姓名">
          <el-input v-model="searchForm.customerName" placeholder="请输入客户姓名" />
        </el-form-item>
        <el-form-item label="订单状态">
          <el-select v-model="searchForm.orderStatus" placeholder="请选择订单状态" clearable>
            <el-option label="待支付" value="pending" />
            <el-option label="已支付" value="paid" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="支付方式">
          <el-select v-model="searchForm.paymentMethod" placeholder="请选择支付方式" clearable>
            <el-option label="现金" value="cash" />
            <el-option label="微信" value="wechat" />
            <el-option label="支付宝" value="alipay" />
            <el-option label="银行卡" value="bank" />
          </el-select>
        </el-form-item>
        <el-form-item label="订单日期">
          <el-date-picker
            v-model="searchForm.orderDateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 订单列表 -->
    <div class="order-list">
      <el-card>
        <el-table
          v-loading="loading"
          :data="ordersData"
          style="width: 100%"
          row-key="orderId"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="orderNo" label="订单号" width="180" />
          <el-table-column label="客户信息" width="200">
            <template #default="scope">
              <div>
                <div>{{ scope.row.customerName }}</div>
                <div class="customer-phone">{{ scope.row.customerPhone }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="宠物信息" width="180">
            <template #default="scope">
              <div>
                <div>{{ scope.row.petName }}</div>
                <div class="pet-breed">{{ scope.row.petBreed }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="totalAmount" label="订单金额" width="120">
            <template #default="scope">
              ¥{{ scope.row.totalAmount.toFixed(2) }}
            </template>
          </el-table-column>
          <el-table-column prop="paymentStatus" label="支付状态" width="100">
            <template #default="scope">
              <el-tag
                :type="getStatusType(scope.row.paymentStatus)"
                effect="dark"
              >
                {{ getStatusText(scope.row.paymentStatus) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="paymentMethod" label="支付方式" width="100">
            <template #default="scope">
              {{ getPaymentMethodText(scope.row.paymentMethod) }}
            </template>
          </el-table-column>
          <el-table-column prop="orderTime" label="下单时间" width="180" />
          <el-table-column prop="createBy" label="创建人" width="100" />
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="scope">
              <el-button
                type="primary"
                link
                @click="handleViewOrder(scope.row)"
                size="small"
              >
                查看
              </el-button>
              <el-button
                v-if="scope.row.paymentStatus === 'pending'"
                type="success"
                link
                @click="handleEditOrder(scope.row)"
                size="small"
              >
                编辑
              </el-button>
              <el-button
                v-if="scope.row.paymentStatus === 'pending'"
                type="danger"
                link
                @click="handleCancelOrder(scope.row)"
                size="small"
              >
                取消
              </el-button>
            </template>
          </el-table-column>
          <!-- 订单明细展开行 -->
          <template #default-expand="scope">
            <div class="order-details">
              <div class="detail-section">
                <h4>订单明细</h4>
                <el-table :data="scope.row.orderDetails" style="width: 100%">
                  <el-table-column prop="itemType" label="类型" width="80">
                    <template #default="{ row }">
                      {{ row.itemType === 'service' ? '服务' : '商品' }}
                    </template>
                  </el-table-column>
                  <el-table-column prop="itemName" label="项目名称" />
                  <el-table-column prop="quantity" label="数量" width="80" />
                  <el-table-column prop="unitPrice" label="单价" width="100">
                    <template #default="{ row }">
                      ¥{{ row.unitPrice.toFixed(2) }}
                    </template>
                  </el-table-column>
                  <el-table-column prop="amount" label="小计" width="100">
                    <template #default="{ row }">
                      ¥{{ row.amount.toFixed(2) }}
                    </template>
                  </el-table-column>
                </el-table>
              </div>
              <div class="order-summary">
                <div class="summary-item">
                  <span>商品总额：</span>
                  <span>¥{{ scope.row.productTotal.toFixed(2) }}</span>
                </div>
                <div class="summary-item">
                  <span>服务总额：</span>
                  <span>¥{{ scope.row.serviceTotal.toFixed(2) }}</span>
                </div>
                <div class="summary-item">
                  <span>优惠券抵扣：</span>
                  <span class="discount">-¥{{ scope.row.discount.toFixed(2) }}</span>
                </div>
                <div class="summary-item total">
                  <span>实付金额：</span>
                  <span>¥{{ scope.row.totalAmount.toFixed(2) }}</span>
                </div>
              </div>
            </div>
          </template>
        </el-table>
        
        <!-- 分页组件 -->
        <div class="pagination-container">
          <el-pagination
            v-model:current-page="pagination.currentPage"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 创建/编辑订单对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'create' ? '创建订单' : '编辑订单'"
      width="800px"
      :before-close="handleDialogClose"
    >
      <el-form
        ref="orderFormRef"
        :model="orderForm"
        :rules="orderRules"
        label-width="100px"
      >
        <!-- 客户信息 -->
        <el-form-item label="关联预约" prop="appointmentId">
          <el-select
            v-model="orderForm.appointmentId"
            placeholder="选择预约单（可选）"
            clearable
            @change="handleAppointmentChange"
          >
            <el-option
              v-for="appointment in appointments"
              :key="appointment.appointmentId"
              :label="`${appointment.appointmentNo} - ${appointment.customerName} - ${appointment.petName}`"
              :value="appointment.appointmentId"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="客户姓名" prop="customerName">
          <el-input v-model="orderForm.customerName" placeholder="请输入客户姓名" />
        </el-form-item>
        
        <el-form-item label="联系电话" prop="customerPhone">
          <el-input v-model="orderForm.customerPhone" placeholder="请输入联系电话" />
        </el-form-item>
        
        <el-form-item label="宠物信息" prop="petId">
          <el-select
            v-model="orderForm.petId"
            placeholder="请选择宠物"
            @change="handlePetChange"
          >
            <el-option
              v-for="pet in pets"
              :key="pet.petId"
              :label="`${pet.petName} - ${pet.petBreed}`"
              :value="pet.petId"
            />
          </el-select>
        </el-form-item>
        
        <!-- 订单明细 -->
        <el-form-item label="订单明细">
          <div class="order-items">
            <div class="add-item-section">
              <el-select v-model="newItemType" placeholder="选择类型" style="width: 120px">
                <el-option label="服务" value="service" />
                <el-option label="商品" value="product" />
              </el-select>
              <el-select
                v-model="newItemId"
                placeholder="选择项目"
                :filterable="true"
                style="width: 200px; margin: 0 10px"
                @change="handleNewItemChange"
              >
                <el-option
                  v-for="item in getAvailableItems()"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                />
              </el-select>
              <el-input-number
                v-model="newItemQuantity"
                :min="1"
                :step="1"
                placeholder="数量"
                style="width: 120px; margin-right: 10px"
              />
              <el-button type="primary" @click="handleAddItem">添加</el-button>
            </div>
            
            <!-- 已添加的项目列表 -->
            <el-table
              v-if="orderForm.orderDetails.length > 0"
              :data="orderForm.orderDetails"
              style="width: 100%; margin-top: 15px"
              row-key="id"
            >
              <el-table-column prop="itemType" label="类型" width="80">
                <template #default="{ row }">
                  {{ row.itemType === 'service' ? '服务' : '商品' }}
                </template>
              </el-table-column>
              <el-table-column prop="itemName" label="项目名称" />
              <el-table-column prop="quantity" label="数量" width="100">
                <template #default="{ row, $index }">
                  <el-input-number
                    v-model="row.quantity"
                    :min="1"
                    :step="1"
                    @change="() => handleUpdateItemQuantity($index)"
                  />
                </template>
              </el-table-column>
              <el-table-column prop="unitPrice" label="单价" width="100">
                <template #default="{ row }">
                  ¥{{ row.unitPrice.toFixed(2) }}
                </template>
              </el-table-column>
              <el-table-column prop="amount" label="小计" width="100">
                <template #default="{ row }">
                  ¥{{ row.amount.toFixed(2) }}
                </template>
              </el-table-column>
              <el-table-column label="操作" width="80" fixed="right">
                <template #default="{ $index }">
                  <el-button
                    type="danger"
                    text
                    @click="handleRemoveItem($index)"
                  >
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-form-item>
        
        <!-- 优惠信息 -->
        <el-form-item label="优惠券" prop="couponId">
          <el-select
            v-model="orderForm.couponId"
            placeholder="选择优惠券"
            clearable
            @change="handleCouponChange"
          >
            <el-option
              v-for="coupon in availableCoupons"
              :key="coupon.couponId"
              :label="`${coupon.name} (${coupon.discountAmount}元)`"
              :value="coupon.couponId"
            />
          </el-select>
        </el-form-item>
        
        <!-- 支付信息 -->
        <el-form-item label="支付方式" prop="paymentMethod">
          <el-select v-model="orderForm.paymentMethod" placeholder="请选择支付方式">
            <el-option label="现金" value="cash" />
            <el-option label="微信" value="wechat" />
            <el-option label="支付宝" value="alipay" />
            <el-option label="银行卡" value="bank" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="支付状态" prop="paymentStatus">
          <el-select v-model="orderForm.paymentStatus" placeholder="请选择支付状态">
            <el-option label="待支付" value="pending" />
            <el-option label="已支付" value="paid" />
          </el-select>
        </el-form-item>
        
        <!-- 订单备注 -->
        <el-form-item label="订单备注">
          <el-input
            v-model="orderForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入订单备注"
          />
        </el-form-item>
        
        <!-- 金额汇总 -->
        <el-form-item>
          <div class="order-summary-form">
            <div class="summary-row">
              <span>商品总额：</span>
              <span>¥{{ orderForm.productTotal.toFixed(2) }}</span>
            </div>
            <div class="summary-row">
              <span>服务总额：</span>
              <span>¥{{ orderForm.serviceTotal.toFixed(2) }}</span>
            </div>
            <div class="summary-row">
              <span>优惠金额：</span>
              <span class="discount">-¥{{ orderForm.discount.toFixed(2) }}</span>
            </div>
            <div class="summary-row total">
              <span>实付金额：</span>
              <span>¥{{ orderForm.totalAmount.toFixed(2) }}</span>
            </div>
          </div>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="handleDialogClose">取消</el-button>
        <el-button type="primary" @click="handleSubmitOrder">提交</el-button>
      </template>
    </el-dialog>

    <!-- 订单详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="订单详情"
      width="700px"
      :before-close="handleCloseDetailDialog"
    >
      <div class="order-detail-content">
        <div class="detail-header">
          <div class="detail-title">
            <h3>订单号：{{ selectedOrder.orderNo }}</h3>
            <el-tag
              :type="getStatusType(selectedOrder.paymentStatus)"
              effect="dark"
              size="large"
            >
              {{ getStatusText(selectedOrder.paymentStatus) }}
            </el-tag>
          </div>
          <div class="detail-time">
            <p>下单时间：{{ selectedOrder.orderTime }}</p>
            <p>支付时间：{{ selectedOrder.paymentTime || '-' }}</p>
          </div>
        </div>
        
        <div class="detail-section">
          <h4>客户信息</h4>
          <div class="info-row">
            <span class="label">姓名：</span>
            <span class="value">{{ selectedOrder.customerName }}</span>
            <span class="label">联系电话：</span>
            <span class="value">{{ selectedOrder.customerPhone }}</span>
          </div>
        </div>
        
        <div class="detail-section">
          <h4>宠物信息</h4>
          <div class="info-row">
            <span class="label">姓名：</span>
            <span class="value">{{ selectedOrder.petName }}</span>
            <span class="label">品种：</span>
            <span class="value">{{ selectedOrder.petBreed }}</span>
          </div>
        </div>
        
        <div class="detail-section">
          <h4>订单明细</h4>
          <el-table :data="selectedOrder.orderDetails" style="width: 100%">
            <el-table-column prop="itemType" label="类型" width="80">
              <template #default="{ row }">
                {{ row.itemType === 'service' ? '服务' : '商品' }}
              </template>
            </el-table-column>
            <el-table-column prop="itemName" label="项目名称" />
            <el-table-column prop="quantity" label="数量" width="80" />
            <el-table-column prop="unitPrice" label="单价" width="100">
              <template #default="{ row }">
                ¥{{ row.unitPrice.toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="amount" label="小计" width="100">
              <template #default="{ row }">
                ¥{{ row.amount.toFixed(2) }}
              </template>
            </el-table-column>
          </el-table>
        </div>
        
        <div class="detail-section">
          <h4>支付信息</h4>
          <div class="info-row">
            <span class="label">支付方式：</span>
            <span class="value">{{ getPaymentMethodText(selectedOrder.paymentMethod) }}</span>
            <span class="label">支付流水号：</span>
            <span class="value">{{ selectedOrder.paymentTransactionId || '-' }}</span>
          </div>
        </div>
        
        <div class="detail-section">
          <h4>金额汇总</h4>
          <div class="summary-detail">
            <div class="summary-item">
              <span>商品总额：</span>
              <span>¥{{ selectedOrder.productTotal.toFixed(2) }}</span>
            </div>
            <div class="summary-item">
              <span>服务总额：</span>
              <span>¥{{ selectedOrder.serviceTotal.toFixed(2) }}</span>
            </div>
            <div class="summary-item">
              <span>优惠金额：</span>
              <span class="discount">-¥{{ selectedOrder.discount.toFixed(2) }}</span>
            </div>
            <div class="summary-item total">
              <span>实付金额：</span>
              <span>¥{{ selectedOrder.totalAmount.toFixed(2) }}</span>
            </div>
          </div>
        </div>
        
        <div v-if="selectedOrder.remark" class="detail-section">
          <h4>订单备注</h4>
          <p class="remark-text">{{ selectedOrder.remark }}</p>
        </div>
        
        <div class="detail-section">
          <h4>操作记录</h4>
          <el-timeline>
            <el-timeline-item
              v-for="log in orderOperationLogs"
              :key="log.id"
              :timestamp="log.operationTime"
            >
              {{ log.operator }} {{ log.operationContent }}
            </el-timeline-item>
          </el-timeline>
        </div>
      </div>
      
      <template #footer>
        <el-button @click="handleCloseDetailDialog">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Download } from '@element-plus/icons-vue'
import { useOrderStore } from '@/stores/order'

// 状态定义
const orderStore = useOrderStore()
const loading = ref(false)
const selectedOrders = ref<any[]>([])
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const dialogType = ref<'create' | 'edit'>('create')
const orderFormRef = ref()

// 搜索表单
const searchForm = reactive({
  orderNo: '',
  customerName: '',
  orderStatus: '',
  paymentMethod: '',
  orderDateRange: [] as string[]
})

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 订单表单数据
const orderForm = reactive({
  orderId: '',
  orderNo: '',
  appointmentId: '',
  customerName: '',
  customerPhone: '',
  petId: '',
  petName: '',
  petBreed: '',
  orderDetails: [] as any[],
  couponId: '',
  productTotal: 0,
  serviceTotal: 0,
  discount: 0,
  totalAmount: 0,
  paymentMethod: 'cash',
  paymentStatus: 'pending',
  paymentTime: '',
  paymentTransactionId: '',
  remark: '',
  createBy: '',
  orderTime: ''
})

// 选中的订单详情
const selectedOrder = ref({
  orderId: '',
  orderNo: '',
  customerName: '',
  customerPhone: '',
  petName: '',
  petBreed: '',
  orderDetails: [],
  productTotal: 0,
  serviceTotal: 0,
  discount: 0,
  totalAmount: 0,
  paymentMethod: '',
  paymentStatus: '',
  orderTime: '',
  paymentTime: '',
  paymentTransactionId: '',
  remark: ''
})

// 订单操作日志
const orderOperationLogs = ref([])

// 预约列表（用于选择）
const appointments = ref([])
// 宠物列表（用于选择）
const pets = ref([])
// 服务项目列表
const services = ref([])
// 商品列表
const products = ref([])
// 可用优惠券
const availableCoupons = ref([])

// 新增项目相关
const newItemType = ref('service')
const newItemId = ref('')
const newItemQuantity = ref(1)

// 表单验证规则
const orderRules = reactive({
  customerName: [
    { required: true, message: '请输入客户姓名', trigger: 'blur' }
  ],
  customerPhone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  petId: [
    { required: true, message: '请选择宠物', trigger: 'blur' }
  ],
  paymentMethod: [
    { required: true, message: '请选择支付方式', trigger: 'blur' }
  ],
  paymentStatus: [
    { required: true, message: '请选择支付状态', trigger: 'blur' }
  ]
})

// 计算属性：获取订单数据（模拟分页）
const ordersData = computed(() => {
  return orderStore.orders
})

// 获取状态对应的类型
const getStatusType = (status: string) => {
  switch (status) {
    case 'pending':
      return 'warning'
    case 'paid':
    case 'completed':
      return 'success'
    case 'cancelled':
      return 'danger'
    default:
      return 'info'
  }
}

// 获取状态文本
const getStatusText = (status: string) => {
  switch (status) {
    case 'pending':
      return '待支付'
    case 'paid':
      return '已支付'
    case 'completed':
      return '已完成'
    case 'cancelled':
      return '已取消'
    default:
      return status
  }
}

// 获取支付方式文本
const getPaymentMethodText = (method: string) => {
  switch (method) {
    case 'cash':
      return '现金'
    case 'wechat':
      return '微信'
    case 'alipay':
      return '支付宝'
    case 'bank':
      return '银行卡'
    default:
      return method || '-'
  }
}

// 获取可用的项目列表（根据选择的类型）
const getAvailableItems = () => {
  return newItemType.value === 'service' ? services.value : products.value
}

// 加载数据
const loadData = async () => {
  loading.value = true
  try {
    // 加载订单列表
    await orderStore.fetchOrders({
      ...searchForm,
      pageNum: pagination.currentPage,
      pageSize: pagination.pageSize
    })
    
    // 加载其他相关数据
    await Promise.all([
      loadAppointments(),
      loadPets(),
      loadServices(),
      loadProducts(),
      loadCoupons()
    ])
    
    // 更新分页总数
    pagination.total = orderStore.totalCount
  } catch (error) {
    ElMessage.error('加载数据失败')
    console.error('Failed to load data:', error)
  } finally {
    loading.value = false
  }
}

// 加载预约列表
const loadAppointments = async () => {
  // 实际应调用后端API，这里模拟数据
  appointments.value = [
    { appointmentId: 1, appointmentNo: 'APT20230601001', customerName: '张先生', petName: '小白', status: 'confirmed' },
    { appointmentId: 2, appointmentNo: 'APT20230601002', customerName: '李女士', petName: '可可', status: 'confirmed' },
    { appointmentId: 3, appointmentNo: 'APT20230601003', customerName: '王先生', petName: '奥利奥', status: 'confirmed' }
  ]
}

// 加载宠物列表
const loadPets = async () => {
  // 实际应调用后端API，这里模拟数据
  pets.value = [
    { petId: 1, petName: '小白', petBreed: '金毛' },
    { petId: 2, petName: '可可', petBreed: '布偶猫' },
    { petId: 3, petName: '奥利奥', petBreed: '边牧' },
    { petId: 4, petName: '豆豆', petBreed: '泰迪' }
  ]
}

// 加载服务项目
const loadServices = async () => {
  // 实际应调用后端API，这里模拟数据
  services.value = [
    { id: 1, name: '基础洗护', price: 80, type: 'service' },
    { id: 2, name: '全身美容', price: 200, type: 'service' },
    { id: 3, name: 'SPA护理', price: 150, type: 'service' },
    { id: 4, name: '指甲修剪', price: 30, type: 'service' }
  ]
}

// 加载商品列表
const loadProducts = async () => {
  // 实际应调用后端API，这里模拟数据
  products.value = [
    { id: 101, name: '宠物沐浴露', price: 45, type: 'product' },
    { id: 102, name: '宠物粮食', price: 120, type: 'product' },
    { id: 103, name: '牵引绳', price: 60, type: 'product' },
    { id: 104, name: '宠物玩具', price: 30, type: 'product' }
  ]
}

// 加载优惠券
const loadCoupons = async () => {
  // 实际应调用后端API，这里模拟数据
  availableCoupons.value = [
    { couponId: 1, name: '新人优惠', discountAmount: 20 },
    { couponId: 2, name: '满200减30', discountAmount: 30 },
    { couponId: 3, name: 'VIP专享', discountAmount: 50 }
  ]
}

// 搜索订单
const handleSearch = () => {
  pagination.currentPage = 1
  loadData()
}

// 重置搜索
const handleReset = () => {
  Object.assign(searchForm, {
    orderNo: '',
    customerName: '',
    orderStatus: '',
    paymentMethod: '',
    orderDateRange: []
  })
  pagination.currentPage = 1
  loadData()
}

// 分页大小变更
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  loadData()
}

// 当前页变更
const handleCurrentChange = (current: number) => {
  pagination.currentPage = current
  loadData()
}

// 选择变更
const handleSelectionChange = (selection: any[]) => {
  selectedOrders.value = selection
}

// 创建订单
const handleCreateOrder = () => {
  dialogType.value = 'create'
  resetOrderForm()
  dialogVisible.value = true
}

// 编辑订单
const handleEditOrder = (order: any) => {
  dialogType.value = 'edit'
  Object.assign(orderForm, order)
  dialogVisible.value = true
}

// 查看订单详情
const handleViewOrder = async (order: any) => {
  selectedOrder.value = { ...order }
  
  // 加载操作日志
  try {
    // 实际应调用后端API，这里模拟数据
    orderOperationLogs.value = [
      { id: 1, operationTime: '2023-06-01 14:30:00', operator: '管理员', operationContent: '创建订单' },
      { id: 2, operationTime: '2023-06-01 14:35:00', operator: '客户', operationContent: '支付订单' },
      { id: 3, operationTime: '2023-06-01 15:40:00', operator: '美容师', operationContent: '服务完成' }
    ]
  } catch (error) {
    ElMessage.error('加载操作日志失败')
    console.error('Failed to load operation logs:', error)
  }
  
  detailDialogVisible.value = true
}

// 取消订单
const handleCancelOrder = (order: any) => {
  ElMessageBox.confirm(
    `确定要取消订单 ${order.orderNo} 吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  )
    .then(async () => {
      try {
        // 实际应调用后端API，这里模拟
        await orderStore.cancelOrder(order.orderId)
        ElMessage.success('订单已取消')
        loadData()
      } catch (error) {
        ElMessage.error('取消订单失败')
        console.error('Failed to cancel order:', error)
      }
    })
    .catch(() => {})
}

// 导出订单
const handleExportOrders = async () => {
  try {
    // 实际应调用后端API，这里模拟下载
    ElMessage.success('订单导出成功')
  } catch (error) {
    ElMessage.error('导出订单失败')
    console.error('Failed to export orders:', error)
  }
}

// 预约变更处理
const handleAppointmentChange = (appointmentId: string) => {
  if (!appointmentId) return
  
  // 查找对应的预约信息
  const appointment = appointments.value.find(a => a.appointmentId === appointmentId)
  if (appointment) {
    // 可以根据预约信息自动填充客户和宠物信息
    // 这里简化处理，实际应用中可能需要从服务器获取更详细的信息
  }
}

// 宠物变更处理
const handlePetChange = (petId: string) => {
  if (!petId) return
  
  const pet = pets.value.find(p => p.petId === petId)
  if (pet) {
    orderForm.petName = pet.petName
    orderForm.petBreed = pet.petBreed
  }
}

// 新选择项目变更
const handleNewItemChange = (itemId: string) => {
  // 无需特别处理，添加时会获取完整信息
}

// 添加项目
const handleAddItem = () => {
  if (!newItemId.value || !newItemQuantity.value) {
    ElMessage.warning('请选择项目并设置数量')
    return
  }
  
  // 获取项目信息
  const itemList = getAvailableItems()
  const item = itemList.find(i => i.id === newItemId.value)
  
  if (!item) {
    ElMessage.warning('项目不存在')
    return
  }
  
  // 检查是否已添加
  const existingItem = orderForm.orderDetails.find(d => 
    d.itemType === newItemType.value && d.itemId === newItemId.value
  )
  
  if (existingItem) {
    // 如果已存在，则增加数量
    existingItem.quantity += newItemQuantity.value
    existingItem.amount = existingItem.quantity * existingItem.unitPrice
  } else {
    // 否则添加新项目
    orderForm.orderDetails.push({
      id: Date.now(), // 临时ID
      itemType: newItemType.value,
      itemId: newItemId.value,
      itemName: item.name,
      quantity: newItemQuantity.value,
      unitPrice: item.price,
      amount: newItemQuantity.value * item.price
    })
  }
  
  // 重置选择
  newItemId.value = ''
  newItemQuantity.value = 1
  
  // 更新金额汇总
  updateOrderAmounts()
}

// 更新项目数量
const handleUpdateItemQuantity = (index: number) => {
  const item = orderForm.orderDetails[index]
  if (item) {
    item.amount = item.quantity * item.unitPrice
    updateOrderAmounts()
  }
}

// 移除项目
const handleRemoveItem = (index: number) => {
  orderForm.orderDetails.splice(index, 1)
  updateOrderAmounts()
}

// 优惠券变更
const handleCouponChange = (couponId: string) => {
  if (!couponId) {
    orderForm.discount = 0
  } else {
    const coupon = availableCoupons.value.find(c => c.couponId === couponId)
    orderForm.discount = coupon ? coupon.discountAmount : 0
  }
  updateOrderAmounts()
}

// 更新订单金额
const updateOrderAmounts = () => {
  let productTotal = 0
  let serviceTotal = 0
  
  orderForm.orderDetails.forEach(detail => {
    if (detail.itemType === 'product') {
      productTotal += detail.amount
    } else {
      serviceTotal += detail.amount
    }
  })
  
  orderForm.productTotal = productTotal
  orderForm.serviceTotal = serviceTotal
  
  // 计算总金额（减去优惠）
  const subtotal = productTotal + serviceTotal
  orderForm.totalAmount = Math.max(0, subtotal - orderForm.discount)
}

// 提交订单
const handleSubmitOrder = async () => {
  try {
    await orderFormRef.value.validate()
    
    if (orderForm.orderDetails.length === 0) {
      ElMessage.warning('请添加至少一个订单项目')
      return
    }
    
    const orderData = { ...orderForm }
    
    if (dialogType.value === 'create') {
      // 创建新订单
      await orderStore.createOrder(orderData)
      ElMessage.success('订单创建成功')
    } else {
      // 更新订单
      await orderStore.updateOrder(orderData)
      ElMessage.success('订单更新成功')
    }
    
    dialogVisible.value = false
    loadData()
  } catch (error) {
    if (error !== false) { // 排除表单验证失败的情况
      ElMessage.error(dialogType.value === 'create' ? '创建订单失败' : '更新订单失败')
      console.error('Failed to submit order:', error)
    }
  }
}

// 重置订单表单
const resetOrderForm = () => {
  Object.assign(orderForm, {
    orderId: '',
    orderNo: '',
    appointmentId: '',
    customerName: '',
    customerPhone: '',
    petId: '',
    petName: '',
    petBreed: '',
    orderDetails: [],
    couponId: '',
    productTotal: 0,
    serviceTotal: 0,
    discount: 0,
    totalAmount: 0,
    paymentMethod: 'cash',
    paymentStatus: 'pending',
    paymentTime: '',
    paymentTransactionId: '',
    remark: ''
  })
  
  if (orderFormRef.value) {
    orderFormRef.value.resetFields()
  }
}

// 关闭对话框
const handleDialogClose = () => {
  dialogVisible.value = false
  resetOrderForm()
}

// 关闭详情对话框
const handleCloseDetailDialog = () => {
  detailDialogVisible.value = false
  selectedOrder.value = {
    orderId: '',
    orderNo: '',
    customerName: '',
    customerPhone: '',
    petName: '',
    petBreed: '',
    orderDetails: [],
    productTotal: 0,
    serviceTotal: 0,
    discount: 0,
    totalAmount: 0,
    paymentMethod: '',
    paymentStatus: '',
    orderTime: '',
    paymentTime: '',
    paymentTransactionId: '',
    remark: ''
  }
  orderOperationLogs.value = []
}

// 初始化
onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
.order-management {
  padding: 20px;
  
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    h2 {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
    }
    
    .header-actions {
      display: flex;
      gap: 10px;
    }
  }
  
  // 搜索筛选区域
  .search-filter {
    margin-bottom: 20px;
    
    .search-form {
      .el-form-item {
        margin-bottom: 15px;
      }
    }
  }
  
  // 订单列表样式
  .order-list {
    .pagination-container {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
  
  // 订单详情展开行
  .order-details {
    padding: 20px;
    
    .detail-section {
      margin-bottom: 20px;
      
      h4 {
        margin: 0 0 15px 0;
        font-size: 16px;
        font-weight: 500;
        color: #303133;
      }
    }
    
    .order-summary {
      margin-top: 20px;
      padding-top: 20px;
      border-top: 1px solid #ebeef5;
      text-align: right;
      
      .summary-item {
        margin-bottom: 10px;
        font-size: 14px;
        
        &.total {
          font-size: 16px;
          font-weight: 600;
          color: #303133;
          margin-top: 15px;
          padding-top: 15px;
          border-top: 1px dashed #ebeef5;
        }
        
        .discount {
          color: #f56c6c;
        }
      }
    }
  }
  
  // 客户和宠物信息样式
  .customer-phone,
  .pet-breed {
    font-size: 12px;
    color: #909399;
    margin-top: 2px;
  }
  
  // 订单对话框样式
  .order-items {
    .add-item-section {
      margin-bottom: 15px;
      display: flex;
      align-items: center;
    }
  }
  
  .order-summary-form {
    border-top: 1px dashed #ebeef5;
    padding-top: 15px;
    margin-top: 15px;
    
    .summary-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 10px;
      font-size: 14px;
      
      &.total {
        font-size: 16px;
        font-weight: 600;
        margin-top: 15px;
        padding-top: 15px;
        border-top: 1px solid #ebeef5;
      }
      
      .discount {
        color: #f56c6c;
      }
    }
  }
  
  // 订单详情对话框样式
  .order-detail-content {
    .detail-header {
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 1px solid #ebeef5;
      
      .detail-title {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 15px;
        
        h3 {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
        }
      }
      
      .detail-time {
        display: flex;
        gap: 30px;
        font-size: 14px;
        color: #606266;
        
        p {
          margin: 0;
        }
      }
    }
    
    .detail-section {
      margin-bottom: 30px;
      
      h4 {
        margin: 0 0 15px 0;
        font-size: 16px;
        font-weight: 500;
        color: #303133;
      }
    }
    
    .info-row {
      display: flex;
      flex-wrap: wrap;
      gap: 20px;
      font-size: 14px;
      
      .label {
        color: #606266;
      }
      
      .value {
        color: #303133;
        font-weight: 500;
      }
    }
    
    .summary-detail {
      border-top: 1px dashed #ebeef5;
      padding-top: 15px;
      text-align: right;
      
      .summary-item {
        margin-bottom: 10px;
        font-size: 14px;
        
        &.total {
          font-size: 16px;
          font-weight: 600;
          color: #303133;
          margin-top: 15px;
          padding-top: 15px;
          border-top: 1px solid #ebeef5;
        }
        
        .discount {
          color: #f56c6c;
        }
      }
    }
    
    .remark-text {
      padding: 10px 15px;
      background-color: #f5f7fa;
      border-radius: 4px;
      font-size: 14px;
      color: #606266;
      line-height: 1.6;
    }
  }
}

// 响应式设计
@media (max-width: 1200px) {
  .order-management {
    .search-filter {
      .search-form {
        .el-form-item {
          margin-right: 0;
          width: 45%;
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .order-management {
    padding: 10px;
    
    .header {
      flex-direction: column;
      align-items: flex-start;
      gap: 15px;
      
      h2 {
        font-size: 20px;
      }
      
      .header-actions {
        width: 100%;
        flex-direction: column;
        
        .el-button {
          width: 100%;
        }
      }
    }
    
    .search-filter {
      .search-form {
        display: flex;
        flex-direction: column;
        
        .el-form-item {
          width: 100%;
          margin-right: 0 !important;
        }
        
        .el-input,
        .el-select,
        .el-date-picker {
          width: 100% !important;
        }
      }
    }
    
    .order-details {
      padding: 10px;
    }
    
    .order-summary {
      text-align: left !important;
    }
    
    .order-detail-content {
      .detail-header {
        .detail-title {
          flex-direction: column;
          align-items: flex-start;
          gap: 10px;
        }
        
        .detail-time {
          flex-direction: column;
          gap: 5px;
        }
      }
      
      .info-row {
        flex-direction: column;
        gap: 5px;
      }
      
      .summary-detail {
        text-align: left;
      }
    }
  }
}

@media (max-width: 480px) {
  .order-management {
    .order-items {
      .add-item-section {
        flex-direction: column;
        align-items: stretch;
        gap: 10px;
        
        .el-select,
        .el-input-number {
          width: 100%;
          margin-right: 0 !important;
        }
      }
    }
  }
}
</style>