<template>
  <div class="checkout-management">
    <div class="page-header">
      <div class="header-left">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="'/dashboard'">首页</el-breadcrumb-item>
          <el-breadcrumb-item>结账管理</el-breadcrumb-item>
        </el-breadcrumb>
        <h1>结账管理</h1>
      </div>
      <div class="header-actions">
        <el-button
          type="primary"
          icon="el-icon-Plus"
          @click="openQuickCheckout"
        >
          快速结账
        </el-button>
        <el-button
          type="success"
          icon="el-icon-download"
          @click="exportBills"
        >
          导出账单
        </el-button>
        <el-button
          type="info"
          icon="el-icon-Money"
          @click="showFinancialSummary"
        >
          财务汇总
        </el-button>
      </div>
    </div>
    
    <!-- 搜索筛选区域 -->
    <el-card shadow="hover" class="search-card">
      <div class="search-content">
        <div class="search-row">
          <el-input
            v-model="searchParams.customerName"
            placeholder="客户姓名"
            prefix-icon="el-icon-search"
            clearable
            class="search-input"
          />
          
          <el-input
            v-model="searchParams.orderId"
            placeholder="订单编号"
            prefix-icon="el-icon-DocumentCopy"
            clearable
            class="search-input"
          />
          
          <el-select
            v-model="searchParams.paymentStatus"
            placeholder="支付状态"
            clearable
            class="search-select"
          >
            <el-option label="待支付" value="pending" />
            <el-option label="已支付" value="paid" />
            <el-option label="已退款" value="refunded" />
            <el-option label="部分退款" value="partially_refunded" />
          </el-select>
          
          <el-select
            v-model="searchParams.paymentMethod"
            placeholder="支付方式"
            clearable
            class="search-select"
          >
            <el-option label="微信支付" value="wechat" />
            <el-option label="支付宝" value="alipay" />
            <el-option label="现金" value="cash" />
            <el-option label="银行卡" value="bank" />
            <el-option label="会员余额" value="balance" />
          </el-select>
          
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            class="date-picker"
            @change="handleDateRangeChange"
          />
          
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </div>
        
        <div class="search-row">
          <el-input
            v-model="searchParams.petName"
            placeholder="宠物名称"
            prefix-icon="el-icon-search"
            clearable
            class="search-input"
          />
          
          <el-select
            v-model="searchParams.orderType"
            placeholder="订单类型"
            clearable
            class="search-select"
          >
            <el-option label="服务预约" value="service" />
            <el-option label="商品购买" value="product" />
            <el-option label="寄养服务" value="boarding" />
            <el-option label="会员充值" value="recharge" />
            <el-option label="综合订单" value="comprehensive" />
          </el-select>
          
          <el-select
            v-model="searchParams.employeeId"
            placeholder="操作员"
            clearable
            class="search-select"
          >
            <el-option
              v-for="employee in employees"
              :key="employee.id"
              :label="employee.name"
              :value="employee.id"
            />
          </el-select>
        </div>
      </div>
    </el-card>
    
    <!-- 财务统计卡片 -->
    <div class="financial-stats">
      <el-card shadow="hover" class="stat-card">
        <div class="stat-content">
          <div class="stat-icon income-icon">
            <el-icon><i-ep-Coin /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">¥{{ todayStats.totalIncome.toFixed(2) }}</div>
            <div class="stat-label">今日营收</div>
          </div>
          <div class="stat-change" :class="todayStats.incomeChange >= 0 ? 'positive' : 'negative'">
            <span v-if="todayStats.incomeChange >= 0">↑</span>
            <span v-else>↓</span>
            {{ Math.abs(todayStats.incomeChange).toFixed(2) }}%
          </div>
        </div>
      </el-card>
      
      <el-card shadow="hover" class="stat-card">
        <div class="stat-content">
          <div class="stat-icon order-icon">
            <el-icon><i-ep-Document /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ todayStats.orderCount }}</div>
            <div class="stat-label">今日订单</div>
          </div>
          <div class="stat-change" :class="todayStats.orderChange >= 0 ? 'positive' : 'negative'">
            <span v-if="todayStats.orderChange >= 0">↑</span>
            <span v-else>↓</span>
            {{ Math.abs(todayStats.orderChange).toFixed(2) }}%
          </div>
        </div>
      </el-card>
      
      <el-card shadow="hover" class="stat-card">
        <div class="stat-content">
          <div class="stat-icon pending-icon">
            <el-icon><i-ep-Timer /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">¥{{ todayStats.pendingAmount.toFixed(2) }}</div>
            <div class="stat-label">待支付</div>
          </div>
        </div>
      </el-card>
      
      <el-card shadow="hover" class="stat-card">
        <div class="stat-content">
          <div class="stat-icon refund-icon">
            <el-icon><i-ep-Refresh /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">¥{{ todayStats.refundAmount.toFixed(2) }}</div>
            <div class="stat-label">今日退款</div>
          </div>
        </div>
      </el-card>
    </div>
    
    <!-- 订单列表 -->
    <el-card shadow="hover" class="table-card">
      <div class="table-header">
        <h3>订单列表</h3>
        <div class="table-actions">
          <el-select
            v-model="sortBy"
            placeholder="排序方式"
            class="sort-select"
            @change="handleSort"
          >
            <el-option label="默认排序" value="default" />
            <el-option label="创建时间倒序" value="created_desc" />
            <el-option label="创建时间正序" value="created_asc" />
            <el-option label="金额倒序" value="amount_desc" />
            <el-option label="金额正序" value="amount_asc" />
          </el-select>
          <el-button
            type="danger"
            icon="el-icon-Delete"
            @click="handleBatchDelete"
            :disabled="selectedOrderIds.length === 0"
          >
            批量删除
          </el-button>
        </div>
      </div>
      
      <el-table
        v-loading="ordersLoading"
        :data="paginatedOrders"
        style="width: 100%"
        stripe
        @row-click="handleRowClick"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="orderId" label="订单编号" width="180" show-overflow-tooltip />
        <el-table-column prop="customerName" label="客户姓名" width="120" />
        <el-table-column label="宠物信息" width="150">
          <template #default="scope">
            <div class="pet-info">
              <div class="pet-name">{{ scope.row.petName }}</div>
              <div class="pet-type">{{ getPetTypeText(scope.row.petType) }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="订单内容" min-width="150">
          <template #default="scope">
            <div class="order-items">
              <div
                v-for="(item, index) in scope.row.items"
                :key="index"
                class="order-item"
                :title="`${item.name} x ${item.quantity}  ¥${item.price.toFixed(2)}`"
              >
                {{ item.name }} x {{ item.quantity }}
              </div>
              <div v-if="scope.row.items.length > 3" class="more-items">
                ...等{{ scope.row.items.length }}项
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="订单类型" width="100">
          <template #default="scope">
            <el-tag :type="getOrderTypeTag(scope.row.orderType)">
              {{ getOrderTypeText(scope.row.orderType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="支付状态" width="100">
          <template #default="scope">
            <el-tag :type="getPaymentStatusTag(scope.row.paymentStatus)">
              {{ getPaymentStatusText(scope.row.paymentStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="支付方式" width="100">
          <template #default="scope">
            <div class="payment-method">
              <el-icon v-if="scope.row.paymentMethod === 'wechat'"><i-ep-Fold /></el-icon>
              <el-icon v-else-if="scope.row.paymentMethod === 'alipay'"><i-ep-Fold /></el-icon>
              <el-icon v-else-if="scope.row.paymentMethod === 'cash'"><i-ep-Coin /></el-icon>
              <el-icon v-else-if="scope.row.paymentMethod === 'bank'"><i-ep-Fold /></el-icon>
              <el-icon v-else-if="scope.row.paymentMethod === 'balance'"><i-ep-Fold /></el-icon>
              <span>{{ getPaymentMethodText(scope.row.paymentMethod) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="totalAmount" label="总金额" width="100" align="right">
          <template #default="scope">
            <span class="amount">¥{{ scope.row.totalAmount.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button type="primary" text size="small" @click="handleViewOrder(scope.row)">
              详情
            </el-button>
            <el-button
              v-if="scope.row.paymentStatus === 'pending'"
              type="success" 
              text 
              size="small" 
              @click="handlePayment(scope.row)"
            >
              支付
            </el-button>
            <el-button
              v-if="scope.row.paymentStatus === 'paid'"
              type="warning" 
              text 
              size="small" 
              @click="handleRefund(scope.row)"
            >
              退款
            </el-button>
            <el-button
              v-if="['pending', 'paid'].includes(scope.row.paymentStatus)"
              type="danger" 
              text 
              size="small" 
              @click="handleCancelOrder(scope.row)"
            >
              取消
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination-container">
        <div class="pagination-info">
          共 {{ pagination.total }} 条记录，当前显示第 {{ pagination.startIndex }}-{{ pagination.endIndex }} 条
        </div>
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
    
    <!-- 订单详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="订单详情"
      width="800px"
    >
      <div v-if="selectedOrder" class="order-detail">
        <el-row :gutter="20">
          <el-col :span="12">
            <h3>订单信息</h3>
            <div class="detail-section">
              <div class="detail-item">
                <span class="detail-label">订单编号：</span>
                <span class="detail-value">{{ selectedOrder.orderId }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">订单类型：</span>
                <el-tag :type="getOrderTypeTag(selectedOrder.orderType)">
                  {{ getOrderTypeText(selectedOrder.orderType) }}
                </el-tag>
              </div>
              <div class="detail-item">
                <span class="detail-label">支付状态：</span>
                <el-tag :type="getPaymentStatusTag(selectedOrder.paymentStatus)" size="large">
                  {{ getPaymentStatusText(selectedOrder.paymentStatus) }}
                </el-tag>
              </div>
              <div class="detail-item">
                <span class="detail-label">支付方式：</span>
                <span class="detail-value">{{ getPaymentMethodText(selectedOrder.paymentMethod) }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">操作员：</span>
                <span class="detail-value">{{ getEmployeeName(selectedOrder.employeeId) }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">创建时间：</span>
                <span class="detail-value">{{ selectedOrder.createdAt }}</span>
              </div>
              <div class="detail-item" v-if="selectedOrder.paymentTime">
                <span class="detail-label">支付时间：</span>
                <span class="detail-value">{{ selectedOrder.paymentTime }}</span>
              </div>
            </div>
          </el-col>
          
          <el-col :span="12">
            <h3>客户信息</h3>
            <div class="detail-section">
              <div class="detail-item">
                <span class="detail-label">客户姓名：</span>
                <span class="detail-value">{{ selectedOrder.customerName }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">联系电话：</span>
                <span class="detail-value">{{ selectedOrder.customerPhone }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">宠物名称：</span>
                <span class="detail-value">{{ selectedOrder.petName }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">宠物类型：</span>
                <span class="detail-value">{{ getPetTypeText(selectedOrder.petType) }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">会员卡号：</span>
                <span class="detail-value">{{ selectedOrder.memberCard || '-' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">备注：</span>
                <span class="detail-value">{{ selectedOrder.remark || '-' }}</span>
              </div>
            </div>
          </el-col>
        </el-row>
        
        <el-divider />
        
        <h3>订单明细</h3>
        <el-table :data="selectedOrder.items" style="width: 100%" border>
          <el-table-column prop="name" label="项目名称" min-width="180" />
          <el-table-column prop="category" label="分类" width="100">
            <template #default="scope">
              <el-tag size="small">{{ scope.row.category }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="quantity" label="数量" width="80" align="center" />
          <el-table-column prop="price" label="单价" width="100" align="right">
            <template #default="scope">
              ¥{{ scope.row.price.toFixed(2) }}
            </template>
          </el-table-column>
          <el-table-column label="小计" width="100" align="right">
            <template #default="scope">
              ¥{{ (scope.row.price * scope.row.quantity).toFixed(2) }}
            </template>
          </el-table-column>
        </el-table>
        
        <div class="order-summary">
          <div class="summary-row">
            <span class="summary-label">商品小计：</span>
            <span class="summary-value">¥{{ selectedOrder.subtotal.toFixed(2) }}</span>
          </div>
          <div class="summary-row" v-if="selectedOrder.discount > 0">
            <span class="summary-label">优惠折扣：</span>
            <span class="summary-value discount">-¥{{ selectedOrder.discount.toFixed(2) }}</span>
          </div>
          <div class="summary-row" v-if="selectedOrder.memberDiscount > 0">
            <span class="summary-label">会员折扣：</span>
            <span class="summary-value discount">-¥{{ selectedOrder.memberDiscount.toFixed(2) }}</span>
          </div>
          <div class="summary-row" v-if="selectedOrder.couponAmount > 0">
            <span class="summary-label">优惠券抵扣：</span>
            <span class="summary-value discount">-¥{{ selectedOrder.couponAmount.toFixed(2) }}</span>
          </div>
          <div class="summary-row total-row">
            <span class="summary-label total-label">应付金额：</span>
            <span class="summary-value total-value">¥{{ selectedOrder.totalAmount.toFixed(2) }}</span>
          </div>
        </div>
        
        <el-divider v-if="selectedOrder.paymentStatus === 'refunded' || selectedOrder.paymentStatus === 'partially_refunded'" />
        
        <div v-if="selectedOrder.paymentStatus === 'refunded' || selectedOrder.paymentStatus === 'partially_refunded'">
          <h3>退款信息</h3>
          <div class="detail-section">
            <div class="detail-item">
              <span class="detail-label">退款状态：</span>
              <el-tag :type="selectedOrder.paymentStatus === 'refunded' ? 'danger' : 'warning'">
                {{ selectedOrder.paymentStatus === 'refunded' ? '全额退款' : '部分退款' }}
              </el-tag>
            </div>
            <div class="detail-item">
              <span class="detail-label">退款金额：</span>
              <span class="detail-value refund">¥{{ selectedOrder.refundAmount?.toFixed(2) || '0.00' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">退款原因：</span>
              <span class="detail-value">{{ selectedOrder.refundReason || '-' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">退款时间：</span>
              <span class="detail-value">{{ selectedOrder.refundTime || '-' }}</span>
            </div>
          </div>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button
            v-if="selectedOrder && selectedOrder.paymentStatus === 'pending'"
            type="success"
            @click="handlePayment(selectedOrder, true)"
          >
            立即支付
          </el-button>
          <el-button
            v-if="selectedOrder && selectedOrder.paymentStatus === 'paid'"
            type="warning"
            @click="handleRefund(selectedOrder, true)"
          >
            申请退款
          </el-button>
          <el-button
            v-if="selectedOrder && ['pending', 'paid'].includes(selectedOrder.paymentStatus)"
            type="danger"
            @click="handleCancelOrder(selectedOrder, true)"
          >
            取消订单
          </el-button>
          <el-button
            v-if="selectedOrder"
            type="info"
            @click="handlePrintOrder(selectedOrder)"
          >
            打印小票
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 快速结账对话框 -->
    <el-dialog
      v-model="checkoutDialogVisible"
      title="快速结账"
      width="900px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <el-form
        ref="checkoutFormRef"
        :model="checkoutForm"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户姓名" prop="customerName">
              <el-input
                v-model="checkoutForm.customerName"
                placeholder="请输入客户姓名"
                @input="handleCustomerInput"
              />
              <!-- 客户选择下拉建议 -->
              <el-select
                v-if="customerSuggestions.length > 0 && !checkoutForm.customerId"
                v-model="checkoutForm.customerId"
                placeholder="选择现有客户"
                size="small"
                style="margin-top: 5px; width: 100%"
                @change="handleCustomerSelect"
              >
                <el-option
                  v-for="customer in customerSuggestions"
                  :key="customer.id"
                  :label="`${customer.name} - ${customer.phone}`"
                  :value="customer.id"
                />
              </el-select>
            </el-form-item>
            
            <el-form-item label="联系电话" prop="customerPhone">
              <el-input v-model="checkoutForm.customerPhone" placeholder="请输入联系电话" />
            </el-form-item>
            
            <el-form-item label="宠物信息" prop="petName">
              <el-input
                v-model="checkoutForm.petName"
                placeholder="请输入宠物名称"
                @input="handlePetInput"
              />
              <!-- 宠物选择下拉建议 -->
              <el-select
                v-if="petSuggestions.length > 0 && !checkoutForm.petId"
                v-model="checkoutForm.petId"
                placeholder="选择现有宠物"
                size="small"
                style="margin-top: 5px; width: 100%"
                @change="handlePetSelect"
              >
                <el-option
                  v-for="pet in petSuggestions"
                  :key="pet.id"
                  :label="`${pet.name} (${getPetTypeText(pet.type)})`"
                  :value="pet.id"
                />
              </el-select>
            </el-form-item>
            
            <el-form-item label="宠物类型" prop="petType">
              <el-select v-model="checkoutForm.petType" placeholder="请选择宠物类型">
                <el-option label="狗狗" value="dog" />
                <el-option label="猫咪" value="cat" />
                <el-option label="其他" value="other" />
              </el-select>
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="商品/服务" prop="selectedItems">
              <el-select
                v-model="selectedItemId"
                placeholder="搜索商品或服务"
                style="width: 100%"
                filterable
                @change="handleItemSelect"
              >
                <el-option-group
                  v-for="group in itemGroups"
                  :key="group.name"
                  :label="group.name"
                >
                  <el-option
                    v-for="item in group.items"
                    :key="item.id"
                    :label="`${item.name} - ¥${item.price.toFixed(2)}`"
                    :value="item.id"
                  />
                </el-option-group>
              </el-select>
            </el-form-item>
            
            <el-form-item label="数量" prop="quantity">
              <el-input-number
                v-model="checkoutForm.quantity"
                :min="1"
                :step="1"
                style="width: 100%"
              />
            </el-form-item>
            
            <el-form-item label="操作员">
              <el-select v-model="checkoutForm.employeeId" placeholder="选择操作员">
                <el-option
                  v-for="employee in employees"
                  :key="employee.id"
                  :label="employee.name"
                  :value="employee.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-divider />
        
        <div class="order-items-section">
          <h3>已选项目</h3>
          <el-table :data="checkoutForm.items" style="width: 100%" border>
            <el-table-column prop="name" label="项目名称" min-width="180" />
            <el-table-column prop="category" label="分类" width="100">
              <template #default="scope">
                <el-tag size="small">{{ scope.row.category }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="price" label="单价" width="100" align="right">
              <template #default="scope">
                ¥{{ scope.row.price.toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="quantity" label="数量" width="100" align="center">
              <template #default="scope">
                <el-input-number
                  v-model="scope.row.quantity"
                  :min="1"
                  :step="1"
                  size="small"
                  @change="updateSubtotal"
                />
              </template>
            </el-table-column>
            <el-table-column label="小计" width="100" align="right">
              <template #default="scope">
                ¥{{ (scope.row.price * scope.row.quantity).toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80" align="center">
              <template #default="scope">
                <el-button
                  type="danger"
                  text
                  size="small"
                  @click="removeOrderItem(scope.row.id)"
                >
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          
          <div class="checkout-summary">
            <div class="summary-row">
              <span class="summary-label">商品小计：</span>
              <span class="summary-value">¥{{ checkoutForm.subtotal.toFixed(2) }}</span>
            </div>
            
            <el-form-item label="优惠折扣" prop="discount">
              <el-input-number
                v-model="checkoutForm.discount"
                :min="0"
                :precision="2"
                :step="0.01"
                style="width: 150px"
                @change="updateTotal"
              />
            </el-form-item>
            
            <el-form-item label="会员卡号" prop="memberCard">
              <el-input
                v-model="checkoutForm.memberCard"
                placeholder="输入会员卡号获取折扣"
                @input="checkMemberDiscount"
              />
            </el-form-item>
            
            <div class="summary-row" v-if="checkoutForm.memberDiscount > 0">
              <span class="summary-label">会员折扣：</span>
              <span class="summary-value discount">-¥{{ checkoutForm.memberDiscount.toFixed(2) }}</span>
            </div>
            
            <div class="summary-row total-row">
              <span class="summary-label total-label">应付金额：</span>
              <span class="summary-value total-value">¥{{ checkoutForm.totalAmount.toFixed(2) }}</span>
            </div>
          </div>
        </div>
        
        <el-form-item label="支付方式" prop="paymentMethod">
          <el-radio-group v-model="checkoutForm.paymentMethod">
            <el-radio value="wechat">微信支付</el-radio>
            <el-radio value="alipay">支付宝</el-radio>
            <el-radio value="cash">现金</el-radio>
            <el-radio value="bank">银行卡</el-radio>
            <el-radio value="balance">会员余额</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="checkoutForm.remark"
            type="textarea"
            rows="2"
            placeholder="请输入备注信息（选填）"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="checkoutDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleCheckout" :disabled="checkoutForm.items.length === 0">
            确认结账
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 支付对话框 -->
    <el-dialog
      v-model="paymentDialogVisible"
      title="订单支付"
      width="500px"
      :close-on-click-modal="false"
    >
      <div class="payment-container" v-if="paymentOrder">
        <div class="payment-info">
          <div class="payment-order-id">订单编号：{{ paymentOrder.orderId }}</div>
          <div class="payment-amount">支付金额：¥{{ paymentOrder.totalAmount.toFixed(2) }}</div>
        </div>
        
        <el-form-item label="支付方式" prop="paymentMethod">
          <el-radio-group v-model="paymentForm.paymentMethod">
            <el-radio value="wechat">微信支付</el-radio>
            <el-radio value="alipay">支付宝</el-radio>
            <el-radio value="cash">现金</el-radio>
            <el-radio value="bank">银行卡</el-radio>
            <el-radio value="balance">会员余额</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <div v-if="paymentForm.paymentMethod === 'wechat' || paymentForm.paymentMethod === 'alipay'" class="payment-qrcode">
          <div class="qrcode-placeholder">
            <el-icon><i-ep-View /></el-icon>
            <div>扫码支付</div>
          </div>
          <div class="qrcode-tip">请使用{{ paymentForm.paymentMethod === 'wechat' ? '微信' : '支付宝' }}扫描二维码完成支付</div>
        </div>
        
        <el-form-item v-if="paymentForm.paymentMethod === 'cash'" label="实付金额" prop="paidAmount">
          <el-input-number
            v-model="paymentForm.paidAmount"
            :min="paymentOrder.totalAmount"
            :precision="2"
            :step="0.01"
            style="width: 100%"
          />
        </el-form-item>
        
        <div v-if="paymentForm.paymentMethod === 'cash' && paymentForm.paidAmount > paymentOrder.totalAmount" class="change-amount">
          应找零：¥{{ (paymentForm.paidAmount - paymentOrder.totalAmount).toFixed(2) }}
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="paymentDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmPayment">确认支付</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 退款对话框 -->
    <el-dialog
      v-model="refundDialogVisible"
      title="申请退款"
      width="600px"
    >
      <div v-if="refundOrder" class="refund-container">
        <div class="refund-info">
          <div class="refund-order-id">订单编号：{{ refundOrder.orderId }}</div>
          <div class="refund-amount">可退款金额：¥{{ refundOrder.totalAmount.toFixed(2) }}</div>
        </div>
        
        <el-form-item label="退款金额" prop="refundAmount">
          <el-input-number
            v-model="refundForm.refundAmount"
            :min="0.01"
            :max="refundOrder.totalAmount"
            :precision="2"
            :step="0.01"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="退款原因" prop="refundReason">
          <el-select v-model="refundForm.refundReason" placeholder="请选择退款原因">
            <el-option label="客户取消服务" value="customer_cancel" />
            <el-option label="服务不满意" value="service_dissatisfaction" />
            <el-option label="重复付款" value="duplicate_payment" />
            <el-option label="价格错误" value="price_error" />
            <el-option label="其他原因" value="other" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="详细说明" prop="refundDescription">
          <el-input
            v-model="refundForm.refundDescription"
            type="textarea"
            rows="3"
            placeholder="请输入详细退款说明（选填）"
          />
        </el-form-item>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="refundDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmRefund">确认退款</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 财务汇总对话框 -->
    <el-dialog
      v-model="financialSummaryDialogVisible"
      title="财务汇总"
      width="800px"
    >
      <div class="financial-summary-container">
        <el-tabs v-model="financialTab" type="card">
          <el-tab-pane label="日统计" name="daily">
            <div class="date-selector">
              <el-date-picker
                v-model="financialParams.date"
                type="date"
                placeholder="选择日期"
                style="width: 200px;"
              />
              <el-button type="primary" @click="loadFinancialData">查询</el-button>
            </div>
            
            <div class="summary-cards">
              <el-card shadow="hover" class="summary-card">
                <div class="summary-content">
                  <div class="summary-icon primary">
                    <el-icon><i-ep-Coin /></el-icon>
                  </div>
                  <div class="summary-info">
                    <div class="summary-label">当日营收</div>
                    <div class="summary-value">¥{{ dailyFinancialData.totalIncome.toFixed(2) }}</div>
                  </div>
                </div>
              </el-card>
              
              <el-card shadow="hover" class="summary-card">
                <div class="summary-content">
                  <div class="summary-icon success">
                    <el-icon><i-ep-Document /></el-icon>
                  </div>
                  <div class="summary-info">
                    <div class="summary-label">订单数量</div>
                    <div class="summary-value">{{ dailyFinancialData.orderCount }}</div>
                  </div>
                </div>
              </el-card>
              
              <el-card shadow="hover" class="summary-card">
                <div class="summary-content">
                  <div class="summary-icon warning">
                    <el-icon><i-ep-Refresh /></el-icon>
                  </div>
                  <div class="summary-info">
                    <div class="summary-label">退款金额</div>
                    <div class="summary-value refund">¥{{ dailyFinancialData.refundAmount.toFixed(2) }}</div>
                  </div>
                </div>
              </el-card>
              
              <el-card shadow="hover" class="summary-card">
                <div class="summary-content">
                  <div class="summary-icon info">
                    <el-icon><i-ep-Average /></el-icon>
                  </div>
                  <div class="summary-info">
                    <div class="summary-label">客单价</div>
                    <div class="summary-value">¥{{ dailyFinancialData.averageOrder.toFixed(2) }}</div>
                  </div>
                </div>
              </el-card>
            </div>
            
            <div class="charts-container">
              <div class="chart-section">
                <h4>支付方式分布</h4>
                <div class="chart" ref="paymentMethodChartRef"></div>
              </div>
              <div class="chart-section">
                <h4>业务类型占比</h4>
                <div class="chart" ref="businessTypeChartRef"></div>
              </div>
            </div>
          </el-tab-pane>
          
          <el-tab-pane label="时间段统计" name="range">
            <div class="date-selector">
              <el-date-picker
                v-model="financialParams.dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                style="width: 300px;"
              />
              <el-button type="primary" @click="loadFinancialData">查询</el-button>
            </div>
            
            <div class="range-summary">
              <h4>统计结果</h4>
              <div class="summary-grid">
                <div class="summary-item">
                  <div class="summary-label">统计期间</div>
                  <div class="summary-value">{{ formatDateRange(financialParams.dateRange) }}</div>
                </div>
                <div class="summary-item">
                  <div class="summary-label">总营收</div>
                  <div class="summary-value amount">¥{{ rangeFinancialData.totalIncome.toFixed(2) }}</div>
                </div>
                <div class="summary-item">
                  <div class="summary-label">订单总数</div>
                  <div class="summary-value">{{ rangeFinancialData.orderCount }}</div>
                </div>
                <div class="summary-item">
                  <div class="summary-label">总退款</div>
                  <div class="summary-value refund">¥{{ rangeFinancialData.refundAmount.toFixed(2) }}</div>
                </div>
                <div class="summary-item">
                  <div class="summary-label">日均营收</div>
                  <div class="summary-value">¥{{ rangeFinancialData.averageDaily.toFixed(2) }}</div>
                </div>
                <div class="summary-item">
                  <div class="summary-label">平均订单</div>
                  <div class="summary-value">¥{{ rangeFinancialData.averageOrder.toFixed(2) }}</div>
                </div>
              </div>
            </div>
            
            <div class="chart-section full-width">
              <h4>营收趋势</h4>
              <div class="chart full-height" ref="revenueTrendChartRef"></div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from '@element-plus/components/form'
import { format } from 'date-fns'
import * as echarts from 'echarts'

// 类型定义
interface Customer {
  id: number
  name: string
  phone: string
  email?: string
}

interface Pet {
  id: number
  name: string
  type: string
  breed?: string
  customerId: number
}

interface OrderItem {
  id: number
  name: string
  category: string
  price: number
  quantity: number
}

interface Order {
  id: number
  orderId: string
  customerId: number
  customerName: string
  customerPhone: string
  petId: number
  petName: string
  petType: string
  items: OrderItem[]
  subtotal: number
  discount: number
  memberDiscount: number
  couponAmount: number
  totalAmount: number
  paymentStatus: string
  paymentMethod: string
  paymentTime?: string
  orderType: string
  employeeId: number
  remark?: string
  createdAt: string
  updatedAt: string
  memberCard?: string
  refundAmount?: number
  refundReason?: string
  refundTime?: string
}

interface Employee {
  id: number
  name: string
  role: string
}

interface SearchParams {
  customerName: string
  petName: string
  orderId: string
  paymentStatus: string
  paymentMethod: string
  orderType: string
  employeeId: number
  startDate: string
  endDate: string
}

interface Pagination {
  currentPage: number
  pageSize: number
  total: number
  startIndex: number
  endIndex: number
}

interface CheckoutForm {
  customerId: number
  customerName: string
  customerPhone: string
  petId: number
  petName: string
  petType: string
  items: OrderItem[]
  subtotal: number
  discount: number
  memberDiscount: number
  couponAmount: number
  totalAmount: number
  paymentMethod: string
  employeeId: number
  remark: string
  memberCard: string
  quantity: number
}

interface PaymentForm {
  paymentMethod: string
  paidAmount: number
}

interface RefundForm {
  refundAmount: number
  refundReason: string
  refundDescription: string
}

interface FinancialParams {
  date: string
  dateRange: [string, string]
}

interface FinancialData {
  totalIncome: number
  orderCount: number
  refundAmount: number
  averageOrder: number
  averageDaily: number
}

interface TodayStats {
  totalIncome: number
  orderCount: number
  pendingAmount: number
  refundAmount: number
  incomeChange: number
  orderChange: number
}

interface ItemGroup {
  name: string
  items: any[]
}

// 响应式数据
const orders = ref<Order[]>([])
const ordersLoading = ref(false)
const selectedOrderIds = ref<number[]>([])
const detailDialogVisible = ref(false)
const checkoutDialogVisible = ref(false)
const paymentDialogVisible = ref(false)
const refundDialogVisible = ref(false)
const financialSummaryDialogVisible = ref(false)
const selectedOrder = ref<Order | null>(null)
const paymentOrder = ref<Order | null>(null)
const refundOrder = ref<Order | null>(null)
const checkoutFormRef = ref<FormInstance>()
const sortBy = ref('default')
const dateRange = ref<[string, string] | null>(null)
const financialTab = ref('daily')
const selectedItemId = ref(0)

// 图表引用
const paymentMethodChartRef = ref<HTMLElement>()
const businessTypeChartRef = ref<HTMLElement>()
const revenueTrendChartRef = ref<HTMLElement>()
let paymentMethodChart: echarts.ECharts | null = null
let businessTypeChart: echarts.ECharts | null = null
let revenueTrendChart: echarts.ECharts | null = null

// 模拟数据
const employees = ref<Employee[]>([
  { id: 1, name: '张三', role: '前台' },
  { id: 2, name: '李四', role: '美容师' },
  { id: 3, name: '王五', role: '医生' },
  { id: 4, name: '赵六', role: '店长' }
])

// 商品和服务数据
const itemGroups = ref<ItemGroup[]>([
  {
    name: '洗护服务',
    items: [
      { id: 1, name: '全身洗护套餐', category: '洗护', price: 128.00 },
      { id: 2, name: '基础洗澡', category: '洗护', price: 68.00 },
      { id: 3, name: '专业美容修剪', category: '洗护', price: 228.00 },
      { id: 4, name: '深层清洁除味', category: '洗护', price: 168.00 }
    ]
  },
  {
    name: '医疗服务',
    items: [
      { id: 5, name: '疫苗接种', category: '医疗', price: 180.00 },
      { id: 6, name: '宠物基础体检', category: '医疗', price: 98.00 },
      { id: 7, name: '驱虫服务', category: '医疗', price: 88.00 },
      { id: 8, name: '伤口处理', category: '医疗', price: 150.00 }
    ]
  },
  {
    name: '寄养服务',
    items: [
      { id: 9, name: '标准寄养（小型犬）', category: '寄养', price: 50.00 },
      { id: 10, name: '标准寄养（中型犬）', category: '寄养', price: 70.00 },
      { id: 11, name: '标准寄养（大型犬）', category: '寄养', price: 90.00 },
      { id: 12, name: '标准寄养（猫咪）', category: '寄养', price: 60.00 }
    ]
  },
  {
    name: '宠物用品',
    items: [
      { id: 13, name: '宠物香波', category: '用品', price: 35.00 },
      { id: 14, name: '牵引绳', category: '用品', price: 45.00 },
      { id: 15, name: '宠物零食礼包', category: '用品', price: 68.00 },
      { id: 16, name: '项圈', category: '用品', price: 25.00 }
    ]
  }
])

// 客户建议列表
const customerSuggestions = ref<Customer[]>([])
// 宠物建议列表
const petSuggestions = ref<Pet[]>([])

// 搜索参数
const searchParams = reactive<SearchParams>({
  customerName: '',
  petName: '',
  orderId: '',
  paymentStatus: '',
  paymentMethod: '',
  orderType: '',
  employeeId: 0,
  startDate: '',
  endDate: ''
})

// 分页配置
const pagination = reactive<Pagination>({
  currentPage: 1,
  pageSize: 10,
  total: 0,
  startIndex: 1,
  endIndex: 10
})

// 结账表单
const checkoutForm = reactive<CheckoutForm>({
  customerId: 0,
  customerName: '',
  customerPhone: '',
  petId: 0,
  petName: '',
  petType: 'dog',
  items: [],
  subtotal: 0,
  discount: 0,
  memberDiscount: 0,
  couponAmount: 0,
  totalAmount: 0,
  paymentMethod: 'wechat',
  employeeId: 1,
  remark: '',
  memberCard: '',
  quantity: 1
})

// 支付表单
const paymentForm = reactive<PaymentForm>({
  paymentMethod: 'wechat',
  paidAmount: 0
})

// 退款表单
const refundForm = reactive<RefundForm>({
  refundAmount: 0,
  refundReason: '',
  refundDescription: ''
})

// 财务参数
const financialParams = reactive<FinancialParams>({
  date: format(new Date(), 'yyyy-MM-dd'),
  dateRange: [
    format(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
    format(new Date(), 'yyyy-MM-dd')
  ]
})

// 日财务数据
const dailyFinancialData = reactive<FinancialData>({
  totalIncome: 0,
  orderCount: 0,
  refundAmount: 0,
  averageOrder: 0,
  averageDaily: 0
})

// 时间段财务数据
const rangeFinancialData = reactive<FinancialData>({
  totalIncome: 0,
  orderCount: 0,
  refundAmount: 0,
  averageOrder: 0,
  averageDaily: 0
})

// 计算属性
// 今日统计
const todayStats = computed<TodayStats>(() => {
  const today = format(new Date(), 'yyyy-MM-dd')
  const yesterday = format(new Date(Date.now() - 24 * 60 * 60 * 1000), 'yyyy-MM-dd')
  
  const todayOrders = orders.value.filter(order => order.createdAt.startsWith(today))
  const yesterdayOrders = orders.value.filter(order => order.createdAt.startsWith(yesterday))
  
  const todayIncome = todayOrders
    .filter(order => order.paymentStatus === 'paid')
    .reduce((sum, order) => sum + order.totalAmount, 0)
  
  const yesterdayIncome = yesterdayOrders
    .filter(order => order.paymentStatus === 'paid')
    .reduce((sum, order) => sum + order.totalAmount, 0)
  
  const todayRefund = todayOrders
    .filter(order => ['refunded', 'partially_refunded'].includes(order.paymentStatus))
    .reduce((sum, order) => sum + (order.refundAmount || 0), 0)
  
  const pendingAmount = todayOrders
    .filter(order => order.paymentStatus === 'pending')
    .reduce((sum, order) => sum + order.totalAmount, 0)
  
  const incomeChange = yesterdayIncome > 0 
    ? ((todayIncome - yesterdayIncome) / yesterdayIncome) * 100 
    : todayIncome > 0 ? 100 : 0
    
  const orderChange = yesterdayOrders.length > 0 
    ? ((todayOrders.length - yesterdayOrders.length) / yesterdayOrders.length) * 100 
    : todayOrders.length > 0 ? 100 : 0
  
  return {
    totalIncome: todayIncome,
    orderCount: todayOrders.length,
    pendingAmount,
    refundAmount: todayRefund,
    incomeChange,
    orderChange
  }
})

// 筛选后的订单列表
const filteredOrders = computed(() => {
  let filtered = [...orders.value]
  
  // 客户姓名搜索
  if (searchParams.customerName) {
    const keyword = searchParams.customerName.toLowerCase()
    filtered = filtered.filter(order => order.customerName.toLowerCase().includes(keyword))
  }
  
  // 宠物名称搜索
  if (searchParams.petName) {
    const keyword = searchParams.petName.toLowerCase()
    filtered = filtered.filter(order => order.petName.toLowerCase().includes(keyword))
  }
  
  // 订单编号搜索
  if (searchParams.orderId) {
    filtered = filtered.filter(order => order.orderId.includes(searchParams.orderId))
  }
  
  // 支付状态筛选
  if (searchParams.paymentStatus) {
    filtered = filtered.filter(order => order.paymentStatus === searchParams.paymentStatus)
  }
  
  // 支付方式筛选
  if (searchParams.paymentMethod) {
    filtered = filtered.filter(order => order.paymentMethod === searchParams.paymentMethod)
  }
  
  // 订单类型筛选
  if (searchParams.orderType) {
    filtered = filtered.filter(order => order.orderType === searchParams.orderType)
  }
  
  // 操作员筛选
  if (searchParams.employeeId) {
    filtered = filtered.filter(order => order.employeeId === searchParams.employeeId)
  }
  
  // 日期范围筛选
  if (searchParams.startDate) {
    filtered = filtered.filter(order => order.createdAt >= searchParams.startDate)
  }
  if (searchParams.endDate) {
    filtered = filtered.filter(order => order.createdAt <= searchParams.endDate)
  }
  
  return filtered
})

// 排序后的订单列表
const sortedOrders = computed(() => {
  const sorted = [...filteredOrders.value]
  
  switch (sortBy.value) {
    case 'created_asc':
      sorted.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      break
    case 'created_desc':
      sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      break
    case 'amount_asc':
      sorted.sort((a, b) => a.totalAmount - b.totalAmount)
      break
    case 'amount_desc':
      sorted.sort((a, b) => b.totalAmount - a.totalAmount)
      break
    default:
      // 默认排序：创建时间倒序
      sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }
  
  return sorted
})

// 分页后的订单列表
const paginatedOrders = computed(() => {
  pagination.total = sortedOrders.value.length
  
  const startIndex = (pagination.currentPage - 1) * pagination.pageSize
  const endIndex = startIndex + pagination.pageSize
  
  // 更新分页信息
  pagination.startIndex = pagination.total > 0 ? startIndex + 1 : 0
  pagination.endIndex = Math.min(endIndex, pagination.total)
  
  return sortedOrders.value.slice(startIndex, endIndex)
})

// 方法
// 获取宠物类型文本
const getPetTypeText = (petType: string): string => {
  const typeMap: Record<string, string> = {
    dog: '狗狗',
    cat: '猫咪',
    other: '其他'
  }
  return typeMap[petType] || petType
}

// 获取订单类型文本
const getOrderTypeText = (orderType: string): string => {
  const typeMap: Record<string, string> = {
    service: '服务预约',
    product: '商品购买',
    boarding: '寄养服务',
    recharge: '会员充值',
    comprehensive: '综合订单'
  }
  return typeMap[orderType] || orderType
}

// 获取订单类型标签类型
const getOrderTypeTag = (orderType: string): string => {
  const tagMap: Record<string, string> = {
    service: 'primary',
    product: 'success',
    boarding: 'warning',
    recharge: 'info',
    comprehensive: 'danger'
  }
  return tagMap[orderType] || 'default'
}

// 获取支付状态文本
const getPaymentStatusText = (status: string): string => {
  const statusMap: Record<string, string> = {
    pending: '待支付',
    paid: '已支付',
    refunded: '已退款',
    partially_refunded: '部分退款'
  }
  return statusMap[status] || status
}

// 获取支付状态标签类型
const getPaymentStatusTag = (status: string): string => {
  const tagMap: Record<string, string> = {
    pending: 'warning',
    paid: 'success',
    refunded: 'danger',
    partially_refunded: 'info'
  }
  return tagMap[status] || 'default'
}

// 获取支付方式文本
const getPaymentMethodText = (method: string): string => {
  const methodMap: Record<string, string> = {
    wechat: '微信支付',
    alipay: '支付宝',
    cash: '现金',
    bank: '银行卡',
    balance: '会员余额'
  }
  return methodMap[method] || method
}

// 获取员工姓名
const getEmployeeName = (employeeId: number): string => {
  const employee = employees.value.find(e => e.id === employeeId)
  return employee ? employee.name : '未知'
}

// 格式化日期范围
const formatDateRange = (range: [string, string]): string => {
  if (!range || range.length !== 2) return ''
  return `${range[0]} 至 ${range[1]}`
}

// 搜索处理
const handleSearch = () => {
  pagination.currentPage = 1
}

// 重置搜索
const resetSearch = () => {
  Object.assign(searchParams, {
    customerName: '',
    petName: '',
    orderId: '',
    paymentStatus: '',
    paymentMethod: '',
    orderType: '',
    employeeId: 0,
    startDate: '',
    endDate: ''
  })
  dateRange.value = null
  pagination.currentPage = 1
  sortBy.value = 'default'
}

// 日期范围变更
const handleDateRangeChange = (dates: [string, string] | null) => {
  if (dates) {
    searchParams.startDate = dates[0]
    searchParams.endDate = dates[1]
  } else {
    searchParams.startDate = ''
    searchParams.endDate = ''
  }
}

// 排序处理
const handleSort = () => {
  pagination.currentPage = 1
}

// 选择变更
const handleSelectionChange = (selection: any[]) => {
  selectedOrderIds.value = selection.map(item => item.id)
}

// 行点击
const handleRowClick = (row: Order, column: any, event: Event) => {
  if (!column || column.type !== 'selection') {
    handleViewOrder(row)
  }
}

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.currentPage = 1
}

// 当前页变化
const handleCurrentChange = (current: number) => {
  pagination.currentPage = current
}

// 查看订单详情
const handleViewOrder = (order: Order) => {
  selectedOrder.value = { ...order }
  detailDialogVisible.value = true
}

// 打开快速结账
const openQuickCheckout = () => {
  // 重置结账表单
  Object.assign(checkoutForm, {
    customerId: 0,
    customerName: '',
    customerPhone: '',
    petId: 0,
    petName: '',
    petType: 'dog',
    items: [],
    subtotal: 0,
    discount: 0,
    memberDiscount: 0,
    couponAmount: 0,
    totalAmount: 0,
    paymentMethod: 'wechat',
    employeeId: 1,
    remark: '',
    memberCard: '',
    quantity: 1
  })
  selectedItemId.value = 0
  customerSuggestions.value = []
  petSuggestions.value = []
  checkoutDialogVisible.value = true
}

// 客户输入处理
const handleCustomerInput = (value: string) => {
  if (value.length >= 2) {
    // 模拟搜索客户建议
    // 实际项目中应该调用API获取客户数据
    customerSuggestions.value = [
      { id: 1, name: '张三', phone: '13800138001' },
      { id: 2, name: '李四', phone: '13900139001' },
      { id: 3, name: '王五', phone: '13700137001' }
    ].filter(customer => customer.name.includes(value))
  } else {
    customerSuggestions.value = []
    checkoutForm.customerId = 0
  }
}

// 客户选择处理
const handleCustomerSelect = (customerId: number) => {
  const customer = [
    { id: 1, name: '张三', phone: '13800138001' },
    { id: 2, name: '李四', phone: '13900139001' },
    { id: 3, name: '王五', phone: '13700137001' }
  ].find(c => c.id === customerId)
  
  if (customer) {
    checkoutForm.customerName = customer.name
    checkoutForm.customerPhone = customer.phone
    customerSuggestions.value = []
  }
}

// 宠物输入处理
const handlePetInput = (value: string) => {
  if (value.length >= 1) {
    // 模拟搜索宠物建议
    // 实际项目中应该调用API获取宠物数据
    petSuggestions.value = [
      { id: 1, name: '贝贝', type: 'dog', breed: '金毛', customerId: 1 },
      { id: 2, name: '可乐', type: 'cat', breed: '英短', customerId: 2 },
      { id: 3, name: '旺财', type: 'dog', breed: '哈士奇', customerId: 3 }
    ].filter(pet => 
      pet.name.includes(value) && 
      (!checkoutForm.customerId || pet.customerId === checkoutForm.customerId)
    )
  } else {
    petSuggestions.value = []
    checkoutForm.petId = 0
  }
}

// 宠物选择处理
const handlePetSelect = (petId: number) => {
  const pet = [
    { id: 1, name: '贝贝', type: 'dog', breed: '金毛', customerId: 1 },
    { id: 2, name: '可乐', type: 'cat', breed: '英短', customerId: 2 },
    { id: 3, name: '旺财', type: 'dog', breed: '哈士奇', customerId: 3 }
  ].find(p => p.id === petId)
  
  if (pet) {
    checkoutForm.petName = pet.name
    checkoutForm.petType = pet.type
    petSuggestions.value = []
    
    // 如果客户未选择且宠物有对应的客户，自动填充客户信息
    if (!checkoutForm.customerId) {
      const customer = [
        { id: 1, name: '张三', phone: '13800138001' },
        { id: 2, name: '李四', phone: '13900139001' },
        { id: 3, name: '王五', phone: '13700137001' }
      ].find(c => c.id === pet.customerId)
      
      if (customer) {
        checkoutForm.customerId = customer.id
        checkoutForm.customerName = customer.name
        checkoutForm.customerPhone = customer.phone
      }
    }
  }
}

// 商品选择处理
const handleItemSelect = (itemId: number) => {
  if (!itemId) return
  
  // 查找选中的商品或服务
  let selectedItem: any = null
  for (const group of itemGroups.value) {
    const item = group.items.find(i => i.id === itemId)
    if (item) {
      selectedItem = { ...item }
      break
    }
  }
  
  if (selectedItem) {
    // 检查是否已添加过该商品
    const existingItemIndex = checkoutForm.items.findIndex(item => item.id === selectedItem.id)
    
    if (existingItemIndex >= 0) {
      // 已存在则增加数量
      checkoutForm.items[existingItemIndex].quantity += checkoutForm.quantity
    } else {
      // 不存在则添加新项
      checkoutForm.items.push({
        ...selectedItem,
        quantity: checkoutForm.quantity
      })
    }
    
    // 更新小计和总价
    updateSubtotal()
    
    // 重置选择
    selectedItemId.value = 0
  }
}

// 更新小计
const updateSubtotal = () => {
  // 计算商品小计
  checkoutForm.subtotal = checkoutForm.items.reduce((sum, item) => {
    return sum + item.price * item.quantity
  }, 0)
  
  // 更新总价
  updateTotal()
}

// 更新总价
const updateTotal = () => {
  // 计算最终总价
  checkoutForm.totalAmount = Math.max(0, checkoutForm.subtotal - checkoutForm.discount - checkoutForm.memberDiscount - checkoutForm.couponAmount)
}

// 移除订单商品
const removeOrderItem = (itemId: number) => {
  const index = checkoutForm.items.findIndex(item => item.id === itemId)
  if (index >= 0) {
    checkoutForm.items.splice(index, 1)
    updateSubtotal()
  }
}

// 检查会员折扣
const checkMemberDiscount = () => {
  if (checkoutForm.memberCard) {
    // 模拟会员折扣检查
    // 实际项目中应该调用API验证会员卡并获取折扣信息
    checkoutForm.memberDiscount = checkoutForm.subtotal * 0.1 // 假设会员享受9折优惠
  } else {
    checkoutForm.memberDiscount = 0
  }
  updateTotal()
}

// 处理结账
const handleCheckout = async () => {
  if (checkoutForm.items.length === 0) {
    ElMessage.warning('请添加商品或服务')
    return
  }
  
  // 表单验证
  if (!checkoutForm.customerName || !checkoutForm.customerPhone) {
    ElMessage.warning('请填写客户信息')
    return
  }
  
  if (!checkoutForm.petName) {
    ElMessage.warning('请填写宠物信息')
    return
  }
  
  // 模拟创建订单
  // 实际项目中应该调用API创建订单
  const newOrder: Order = {
    id: Date.now(),
    orderId: 'ORD' + Date.now(),
    customerId: checkoutForm.customerId,
    customerName: checkoutForm.customerName,
    customerPhone: checkoutForm.customerPhone,
    petId: checkoutForm.petId,
    petName: checkoutForm.petName,
    petType: checkoutForm.petType,
    items: [...checkoutForm.items],
    subtotal: checkoutForm.subtotal,
    discount: checkoutForm.discount,
    memberDiscount: checkoutForm.memberDiscount,
    couponAmount: checkoutForm.couponAmount,
    totalAmount: checkoutForm.totalAmount,
    paymentStatus: 'pending',
    paymentMethod: checkoutForm.paymentMethod,
    orderType: checkoutForm.items.some(item => item.category === '医疗') ? 'service' : 'comprehensive',
    employeeId: checkoutForm.employeeId,
    remark: checkoutForm.remark,
    createdAt: format(new Date(), 'yyyy-MM-dd HH:mm:ss'),
    updatedAt: format(new Date(), 'yyyy-MM-dd HH:mm:ss'),
    memberCard: checkoutForm.memberCard
  }
  
  // 如果选择了支付方式，直接处理支付
  if (checkoutForm.paymentMethod) {
    paymentOrder.value = newOrder
    paymentForm.paymentMethod = checkoutForm.paymentMethod
    paymentForm.paidAmount = newOrder.totalAmount
    
    // 关闭结账对话框，打开支付对话框
    checkoutDialogVisible.value = false
    paymentDialogVisible.value = true
  } else {
    // 保存订单，显示待支付状态
    orders.value.unshift(newOrder)
    ElMessage.success('订单创建成功')
    checkoutDialogVisible.value = false
  }
}

// 处理支付
const handlePayment = (order: Order, fromDetail: boolean = false) => {
  paymentOrder.value = { ...order }
  paymentForm.paymentMethod = order.paymentMethod || 'wechat'
  paymentForm.paidAmount = order.totalAmount
  paymentDialogVisible.value = true
  
  if (fromDetail) {
    detailDialogVisible.value = false
  }
}

// 确认支付
const confirmPayment = async () => {
  if (!paymentOrder.value) return
  
  // 模拟支付处理
  // 实际项目中应该调用支付API
  ElMessageBox.confirm(
    `确认支付订单 ${paymentOrder.value.orderId}，金额：¥${paymentOrder.value.totalAmount.toFixed(2)}？`,
    '支付确认',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  )
  .then(async () => {
    // 查找并更新订单
    const orderIndex = orders.value.findIndex(o => o.id === paymentOrder.value?.id)
    
    if (orderIndex >= 0) {
      const updatedOrder = {
        ...orders.value[orderIndex],
        paymentStatus: 'paid',
        paymentMethod: paymentForm.paymentMethod,
        paymentTime: format(new Date(), 'yyyy-MM-dd HH:mm:ss'),
        updatedAt: format(new Date(), 'yyyy-MM-dd HH:mm:ss')
      }
      
      orders.value.splice(orderIndex, 1)
      orders.value.unshift(updatedOrder)
      
      ElMessage.success('支付成功')
      paymentDialogVisible.value = false
      
      // 如果是新创建的订单，显示订单详情
      if (paymentOrder.value.id === updatedOrder.id && !orders.value.find(o => o.id === paymentOrder.value?.id && o.paymentStatus === 'pending')) {
        selectedOrder.value = updatedOrder
        detailDialogVisible.value = true
      }
    }
  })
  .catch(() => {
    // 取消支付
  })
}

// 处理退款
const handleRefund = (order: Order, fromDetail: boolean = false) => {
  refundOrder.value = { ...order }
  refundForm.refundAmount = order.totalAmount
  refundForm.refundReason = ''
  refundForm.refundDescription = ''
  refundDialogVisible.value = true
  
  if (fromDetail) {
    detailDialogVisible.value = false
  }
}

// 确认退款
const confirmRefund = async () => {
  if (!refundOrder.value) return
  
  // 验证退款表单
  if (!refundForm.refundAmount || refundForm.refundAmount <= 0) {
    ElMessage.warning('请输入退款金额')
    return
  }
  
  if (!refundForm.refundReason) {
    ElMessage.warning('请选择退款原因')
    return
  }
  
  ElMessageBox.confirm(
    `确认退款订单 ${refundOrder.value.orderId}，退款金额：¥${refundForm.refundAmount.toFixed(2)}？`,
    '退款确认',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  )
  .then(async () => {
    // 查找并更新订单
    const orderIndex = orders.value.findIndex(o => o.id === refundOrder.value?.id)
    
    if (orderIndex >= 0) {
      const isFullRefund = refundForm.refundAmount === orders.value[orderIndex].totalAmount
      const updatedOrder = {
        ...orders.value[orderIndex],
        paymentStatus: isFullRefund ? 'refunded' : 'partially_refunded',
        refundAmount: refundForm.refundAmount,
        refundReason: refundForm.refundReason,
        refundTime: format(new Date(), 'yyyy-MM-dd HH:mm:ss'),
        updatedAt: format(new Date(), 'yyyy-MM-dd HH:mm:ss')
      }
      
      orders.value.splice(orderIndex, 1, updatedOrder)
      
      ElMessage.success('退款成功')
      refundDialogVisible.value = false
      
      // 更新详情对话框中的订单信息
      if (selectedOrder.value && selectedOrder.value.id === updatedOrder.id) {
        selectedOrder.value = updatedOrder
      }
    }
  })
  .catch(() => {
    // 取消退款
  })
}

// 取消订单
const handleCancelOrder = (order: Order, fromDetail: boolean = false) => {
  ElMessageBox.confirm(
    `确认取消订单 ${order.orderId}？`,
    '取消订单确认',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'danger'
    }
  )
  .then(async () => {
    // 查找并更新订单
    const orderIndex = orders.value.findIndex(o => o.id === order.id)
    
    if (orderIndex >= 0) {
      const updatedOrder = {
        ...orders.value[orderIndex],
        paymentStatus: order.paymentStatus === 'paid' ? 'refunded' : 'refunded',
        refundAmount: order.paymentStatus === 'paid' ? order.totalAmount : 0,
        refundReason: 'customer_cancel',
        refundTime: order.paymentStatus === 'paid' ? format(new Date(), 'yyyy-MM-dd HH:mm:ss') : undefined,
        updatedAt: format(new Date(), 'yyyy-MM-dd HH:mm:ss')
      }
      
      orders.value.splice(orderIndex, 1, updatedOrder)
      
      ElMessage.success('订单已取消')
      
      if (fromDetail) {
        detailDialogVisible.value = false
        selectedOrder.value = updatedOrder
        detailDialogVisible.value = true
      }
    }
  })
  .catch(() => {
    // 取消操作
  })
}

// 批量删除
const handleBatchDelete = () => {
  if (selectedOrderIds.value.length === 0) {
    ElMessage.warning('请选择要删除的订单')
    return
  }
  
  ElMessageBox.confirm(
    `确认删除选中的 ${selectedOrderIds.value.length} 个订单？`,
    '删除确认',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'danger'
    }
  )
  .then(() => {
    // 删除选中的订单
    orders.value = orders.value.filter(order => !selectedOrderIds.value.includes(order.id))
    selectedOrderIds.value = []
    ElMessage.success('删除成功')
  })
  .catch(() => {
    // 取消删除
  })
}

// 打印订单
const handlePrintOrder = (order: Order) => {
  // 模拟打印功能
  // 实际项目中应该调用打印API或打开打印预览
  ElMessage.success(`订单 ${order.orderId} 打印中...`)
}

// 导出账单
const exportBills = () => {
  // 模拟导出功能
  // 实际项目中应该调用导出API
  ElMessage.success('账单导出成功')
}

// 显示财务汇总
const showFinancialSummary = () => {
  financialSummaryDialogVisible.value = true
  loadFinancialData()
}

// 加载财务数据
const loadFinancialData = () => {
  // 模拟加载财务数据
  // 实际项目中应该调用API获取财务数据
  if (financialTab.value === 'daily') {
    // 日统计数据
    const date = financialParams.date || format(new Date(), 'yyyy-MM-dd')
    const dayOrders = orders.value.filter(order => order.createdAt.startsWith(date) && order.paymentStatus === 'paid')
    
    dailyFinancialData.totalIncome = dayOrders.reduce((sum, order) => sum + order.totalAmount, 0)
    dailyFinancialData.orderCount = dayOrders.length
    dailyFinancialData.refundAmount = dayOrders.reduce((sum, order) => sum + (order.refundAmount || 0), 0)
    dailyFinancialData.averageOrder = dayOrders.length > 0 ? dailyFinancialData.totalIncome / dayOrders.length : 0
    
    // 初始化图表
    nextTick(() => {
      initPaymentMethodChart()
      initBusinessTypeChart()
    })
  } else {
    // 时间段统计数据
    const [startDate, endDate] = financialParams.dateRange || [
      format(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
      format(new Date(), 'yyyy-MM-dd')
    ]
    
    const rangeOrders = orders.value.filter(
      order => 
        order.createdAt >= startDate && 
        order.createdAt <= endDate && 
        order.paymentStatus === 'paid'
    )
    
    rangeFinancialData.totalIncome = rangeOrders.reduce((sum, order) => sum + order.totalAmount, 0)
    rangeFinancialData.orderCount = rangeOrders.length
    rangeFinancialData.refundAmount = rangeOrders.reduce((sum, order) => sum + (order.refundAmount || 0), 0)
    rangeFinancialData.averageOrder = rangeOrders.length > 0 ? rangeFinancialData.totalIncome / rangeOrders.length : 0
    
    // 计算日期间隔天数
    const days = Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1
    rangeFinancialData.averageDaily = rangeFinancialData.totalIncome / days
    
    // 初始化趋势图
    nextTick(() => {
      initRevenueTrendChart()
    })
  }
}

// 初始化支付方式图表
const initPaymentMethodChart = () => {
  if (!paymentMethodChartRef.value) return
  
  const date = financialParams.date || format(new Date(), 'yyyy-MM-dd')
  const dayOrders = orders.value.filter(order => order.createdAt.startsWith(date) && order.paymentStatus === 'paid')
  
  // 统计支付方式数据
  const paymentMethodData: Record<string, number> = {
    'wechat': 0,
    'alipay': 0,
    'cash': 0,
    'bank': 0,
    'balance': 0
  }
  
  dayOrders.forEach(order => {
    if (paymentMethodData.hasOwnProperty(order.paymentMethod)) {
      paymentMethodData[order.paymentMethod] += order.totalAmount
    }
  })
  
  // 准备图表数据
  const pieData = Object.entries(paymentMethodData)
    .filter(([_, value]) => value > 0)
    .map(([key, value]) => ({
      name: getPaymentMethodText(key),
      value: value
    }))
  
  // 销毁旧图表
  if (paymentMethodChart) {
    paymentMethodChart.dispose()
  }
  
  // 创建新图表
  paymentMethodChart = echarts.init(paymentMethodChartRef.value)
  
  paymentMethodChart.setOption({
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '支付方式',
        type: 'pie',
        radius: '50%',
        data: pieData,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  })
}

// 初始化业务类型图表
const initBusinessTypeChart = () => {
  if (!businessTypeChartRef.value) return
  
  const date = financialParams.date || format(new Date(), 'yyyy-MM-dd')
  const dayOrders = orders.value.filter(order => order.createdAt.startsWith(date) && order.paymentStatus === 'paid')
  
  // 统计业务类型数据
  const businessTypeData: Record<string, number> = {
    '洗护': 0,
    '医疗': 0,
    '寄养': 0,
    '用品': 0
  }
  
  dayOrders.forEach(order => {
    order.items.forEach(item => {
      if (businessTypeData.hasOwnProperty(item.category)) {
        businessTypeData[item.category] += item.price * item.quantity
      }
    })
  })
  
  // 准备图表数据
  const pieData = Object.entries(businessTypeData)
    .filter(([_, value]) => value > 0)
    .map(([key, value]) => ({
      name: key,
      value: value
    }))
  
  // 销毁旧图表
  if (businessTypeChart) {
    businessTypeChart.dispose()
  }
  
  // 创建新图表
  businessTypeChart = echarts.init(businessTypeChartRef.value)
  
  businessTypeChart.setOption({
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '业务类型',
        type: 'pie',
        radius: '50%',
        data: pieData,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  })
}

// 初始化营收趋势图表
const initRevenueTrendChart = () => {
  if (!revenueTrendChartRef.value) return
  
  const [startDate, endDate] = financialParams.dateRange || [
    format(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
    format(new Date(), 'yyyy-MM-dd')
  ]
  
  // 生成日期数组
  const dates: string[] = []
  const revenueData: number[] = []
  
  const currentDate = new Date(startDate)
  const lastDate = new Date(endDate)
  
  while (currentDate <= lastDate) {
    const dateStr = format(currentDate, 'yyyy-MM-dd')
    dates.push(format(currentDate, 'MM-dd'))
    
    // 计算当天营收
    const dayOrders = orders.value.filter(order => order.createdAt.startsWith(dateStr) && order.paymentStatus === 'paid')
    const dayRevenue = dayOrders.reduce((sum, order) => sum + order.totalAmount, 0)
    revenueData.push(dayRevenue)
    
    // 增加一天
    currentDate.setDate(currentDate.getDate() + 1)
  }
  
  // 销毁旧图表
  if (revenueTrendChart) {
    revenueTrendChart.dispose()
  }
  
  // 创建新图表
  revenueTrendChart = echarts.init(revenueTrendChartRef.value)
  
  revenueTrendChart.setOption({
    tooltip: {
      trigger: 'axis',
      formatter: function (params: any) {
        const data = params[0]
        return `${data.name}<br/>营收: ¥${data.value.toFixed(2)}`
      }
    },
    xAxis: {
      type: 'category',
      data: dates,
      axisLabel: {
        interval: Math.floor(dates.length / 10), // 控制显示的标签数量
        rotate: 45
      }
    },
    yAxis: {
      type: 'value',
      name: '营收金额',
      axisLabel: {
        formatter: function (value: number) {
          return '¥' + value
        }
      }
    },
    series: [
      {
        name: '营收',
        type: 'line',
        data: revenueData,
        smooth: true,
        areaStyle: {
          opacity: 0.3
        },
        markLine: {
          data: [
            {
              type: 'average',
              name: '平均值'
            }
          ],
          label: {
            formatter: function (params: any) {
              return '平均值: ¥' + params.value.toFixed(2)
            }
          }
        }
      }
    ]
  })
}

// 初始化模拟订单数据
const initMockOrders = () => {
  // 生成模拟订单数据
  const mockOrders: Order[] = []
  const statusList = ['pending', 'paid', 'refunded', 'partially_refunded']
  const paymentMethods = ['wechat', 'alipay', 'cash', 'bank', 'balance']
  const orderTypes = ['service', 'product', 'boarding', 'comprehensive']
  const customerNames = ['张三', '李四', '王五', '赵六', '钱七']
  const petNames = ['贝贝', '可乐', '旺财', '小白', '小花']
  const petTypes = ['dog', 'cat', 'other']
  const employeeIds = [1, 2, 3, 4]
  
  // 生成过去30天的订单
  for (let i = 0; i < 100; i++) {
    const daysAgo = Math.floor(Math.random() * 30)
    const createTime = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000)
    const randomHour = Math.floor(Math.random() * 12) + 9 // 9点到21点
    createTime.setHours(randomHour, Math.floor(Math.random() * 60), Math.floor(Math.random() * 60))
    
    const status = statusList[Math.floor(Math.random() * statusList.length)]
    const hasPayment = status !== 'pending'
    const paymentTime = hasPayment ? new Date(createTime.getTime() + Math.random() * 60 * 60 * 1000) : undefined
    const hasRefund = ['refunded', 'partially_refunded'].includes(status)
    const refundTime = hasRefund ? new Date(paymentTime!.getTime() + Math.random() * 24 * 60 * 60 * 1000) : undefined
    
    // 随机选择商品/服务项目
    const itemCount = Math.floor(Math.random() * 3) + 1
    const items: OrderItem[] = []
    let subtotal = 0
    
    for (let j = 0; j < itemCount; j++) {
      const groupIndex = Math.floor(Math.random() * itemGroups.value.length)
      const itemIndex = Math.floor(Math.random() * itemGroups.value[groupIndex].items.length)
      const itemData = itemGroups.value[groupIndex].items[itemIndex]
      const quantity = Math.floor(Math.random() * 3) + 1
      
      items.push({
        id: Date.now() + i * 100 + j,
        name: itemData.name,
        category: itemData.category,
        price: itemData.price,
        quantity: quantity
      })
      
      subtotal += itemData.price * quantity
    }
    
    // 计算折扣
    const discount = Math.random() > 0.7 ? Math.floor(subtotal * 0.1 * 100) / 100 : 0
    const memberDiscount = Math.random() > 0.8 ? Math.floor(subtotal * 0.1 * 100) / 100 : 0
    const totalAmount = Math.max(0, subtotal - discount - memberDiscount)
    
    // 计算退款金额
    const refundAmount = hasRefund 
      ? status === 'refunded' 
        ? totalAmount 
        : Math.floor(totalAmount * Math.random() * 0.7 * 100) / 100
      : undefined
    
    mockOrders.push({
      id: Date.now() + i,
      orderId: 'ORD' + (100000 + i),
      customerId: i % 5 + 1,
      customerName: customerNames[i % customerNames.length],
      customerPhone: '138' + String(10000000 + i).padStart(8, '0'),
      petId: i % 5 + 1,
      petName: petNames[i % petNames.length],
      petType: petTypes[Math.floor(Math.random() * petTypes.length)],
      items: items,
      subtotal: subtotal,
      discount: discount,
      memberDiscount: memberDiscount,
      couponAmount: 0,
      totalAmount: totalAmount,
      paymentStatus: status,
      paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
      paymentTime: paymentTime ? format(paymentTime, 'yyyy-MM-dd HH:mm:ss') : undefined,
      orderType: orderTypes[Math.floor(Math.random() * orderTypes.length)],
      employeeId: employeeIds[Math.floor(Math.random() * employeeIds.length)],
      remark: Math.random() > 0.8 ? '会员客户' : '',
      createdAt: format(createTime, 'yyyy-MM-dd HH:mm:ss'),
      updatedAt: format(createTime, 'yyyy-MM-dd HH:mm:ss'),
      memberCard: Math.random() > 0.6 ? 'M' + (1000 + i) : undefined,
      refundAmount: refundAmount,
      refundReason: hasRefund ? 'customer_cancel' : undefined,
      refundTime: refundTime ? format(refundTime, 'yyyy-MM-dd HH:mm:ss') : undefined
    })
  }
  
  // 按创建时间倒序排序
  mockOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  
  orders.value = mockOrders
}

// 生命周期钩子
onMounted(() => {
  // 初始化模拟数据
  initMockOrders()
  
  // 监听窗口大小变化，调整图表大小
  window.addEventListener('resize', () => {
    paymentMethodChart?.resize()
    businessTypeChart?.resize()
    revenueTrendChart?.resize()
  })
})

// 监听财务标签页变化，加载对应数据
watch(financialTab, () => {
  loadFinancialData()
})

// 组件销毁前清理图表实例
watch([detailDialogVisible, paymentDialogVisible, refundDialogVisible, financialSummaryDialogVisible], () => {
  if (!detailDialogVisible.value && !paymentDialogVisible.value && !refundDialogVisible.value && !financialSummaryDialogVisible.value) {
    // 重置表单状态
    selectedOrder.value = null
    paymentOrder.value = null
    refundOrder.value = null
  }
})
</script>

<style scoped lang="scss">
.checkout-management {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
  
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 20px;
    
    .header-left {
      h1 {
        margin: 10px 0 0 0;
        font-size: 24px;
        font-weight: 600;
      }
    }
    
    .header-actions {
      display: flex;
      gap: 10px;
    }
  }
  
  .search-card {
    margin-bottom: 20px;
    
    .search-content {
      .search-row {
        display: flex;
        gap: 15px;
        margin-bottom: 15px;
        align-items: end;
        
        &:last-child {
          margin-bottom: 0;
        }
        
        .search-input {
          width: 200px;
        }
        
        .search-select {
          width: 160px;
        }
        
        .date-picker {
          width: 300px;
        }
      }
    }
  }
  
  .financial-stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 20px;
    margin-bottom: 20px;
    
    .stat-card {
      height: 120px;
      
      .stat-content {
        display: flex;
        align-items: center;
        height: 100%;
        
        .stat-icon {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          margin-right: 15px;
          
          &.income-icon {
            background-color: #e6f7ff;
            color: #1890ff;
          }
          
          &.order-icon {
            background-color: #f6ffed;
            color: #52c41a;
          }
          
          &.pending-icon {
            background-color: #fff7e6;
            color: #fa8c16;
          }
          
          &.refund-icon {
            background-color: #fff2f0;
            color: #ff4d4f;
          }
        }
        
        .stat-info {
          flex: 1;
          
          .stat-value {
            font-size: 24px;
            font-weight: 600;
            margin-bottom: 5px;
          }
          
          .stat-label {
            font-size: 14px;
            color: #666;
          }
        }
        
        .stat-change {
          font-size: 14px;
          font-weight: 500;
          
          &.positive {
            color: #52c41a;
          }
          
          &.negative {
            color: #ff4d4f;
          }
        }
      }
    }
  }
  
  .table-card {
    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      
      h3 {
        margin: 0;
        font-size: 18px;
        font-weight: 600;
      }
      
      .table-actions {
        display: flex;
        gap: 10px;
        
        .sort-select {
          width: 180px;
        }
      }
    }
    
    .pagination-container {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 20px;
      
      .pagination-info {
        font-size: 14px;
        color: #666;
      }
    }
  }
  
  .pet-info {
    .pet-name {
      font-weight: 500;
    }
    
    .pet-type {
      font-size: 12px;
      color: #999;
    }
  }
  
  .order-items {
    max-height: 60px;
    overflow: hidden;
    
    .order-item {
      margin-bottom: 5px;
      font-size: 13px;
      
      &:last-child {
        margin-bottom: 0;
      }
    }
    
    .more-items {
      font-size: 12px;
      color: #999;
      margin-top: 5px;
    }
  }
  
  .payment-method {
    display: flex;
    align-items: center;
    gap: 5px;
  }
  
  .amount {
    font-weight: 600;
    color: #ff4d4f;
  }
  
  // 订单详情样式
  .order-detail {
    .detail-section {
      margin-bottom: 15px;
      
      .detail-item {
        display: flex;
        align-items: center;
        margin-bottom: 10px;
        
        &:last-child {
          margin-bottom: 0;
        }
        
        .detail-label {
          width: 80px;
          color: #666;
          flex-shrink: 0;
        }
        
        .detail-value {
          flex: 1;
        }
        
        .refund {
          color: #ff4d4f;
          font-weight: 600;
        }
      }
    }
    
    .order-summary {
      margin-top: 20px;
      padding: 15px;
      background-color: #f9f9f9;
      border-radius: 4px;
      
      .summary-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 10px;
        
        &:last-child {
          margin-bottom: 0;
        }
        
        &.total-row {
          margin-top: 10px;
          padding-top: 10px;
          border-top: 1px dashed #ddd;
          
          .summary-label {
            font-size: 16px;
            font-weight: 600;
          }
          
          .summary-value {
            font-size: 20px;
            font-weight: 600;
            color: #ff4d4f;
          }
        }
        
        .discount {
          color: #ff4d4f;
        }
      }
    }
  }
  
  // 快速结账样式
  .order-items-section {
    margin-top: 20px;
    
    h3 {
      margin-bottom: 15px;
      font-size: 16px;
      font-weight: 600;
    }
  }
  
  .checkout-summary {
    margin-top: 20px;
    padding: 15px;
    background-color: #f9f9f9;
    border-radius: 4px;
    
    .summary-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 10px;
      
      &:last-child {
        margin-bottom: 0;
      }
      
      &.total-row {
        margin-top: 10px;
        padding-top: 10px;
        border-top: 1px dashed #ddd;
        
        .summary-label {
          font-size: 16px;
          font-weight: 600;
        }
        
        .summary-value {
          font-size: 20px;
          font-weight: 600;
          color: #ff4d4f;
        }
      }
      
      .discount {
        color: #ff4d4f;
      }
    }
  }
  
  // 支付对话框样式
  .payment-container {
    .payment-info {
      margin-bottom: 20px;
      
      .payment-order-id {
        margin-bottom: 10px;
        font-weight: 500;
      }
      
      .payment-amount {
        font-size: 20px;
        font-weight: 600;
        color: #ff4d4f;
      }
    }
    
    .payment-qrcode {
      display: flex;
      flex-direction: column;
      align-items: center;
      margin: 20px 0;
      
      .qrcode-placeholder {
        width: 200px;
        height: 200px;
        border: 1px solid #ddd;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background-color: #f9f9f9;
        font-size: 18px;
        
        .el-icon {
          font-size: 48px;
          margin-bottom: 10px;
          color: #999;
        }
      }
      
      .qrcode-tip {
        margin-top: 10px;
        color: #666;
      }
    }
    
    .change-amount {
      margin-top: 10px;
      font-size: 16px;
      color: #52c41a;
      font-weight: 500;
      text-align: center;
    }
  }
  
  // 退款对话框样式
  .refund-container {
    .refund-info {
      margin-bottom: 20px;
      
      .refund-order-id {
        margin-bottom: 10px;
        font-weight: 500;
      }
      
      .refund-amount {
        font-size: 20px;
        font-weight: 600;
        color: #ff4d4f;
      }
    }
  }
  
  // 财务汇总样式
  .financial-summary-container {
    .date-selector {
      margin-bottom: 20px;
      display: flex;
      gap: 10px;
      align-items: end;
    }
    
    .summary-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 15px;
      margin-bottom: 20px;
      
      .summary-card {
        height: 100px;
        
        .summary-content {
          display: flex;
          align-items: center;
          height: 100%;
          
          .summary-icon {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
            margin-right: 12px;
            
            &.primary {
              background-color: #e6f7ff;
              color: #1890ff;
            }
            
            &.success {
              background-color: #f6ffed;
              color: #52c41a;
            }
            
            &.warning {
              background-color: #fff7e6;
              color: #fa8c16;
            }
            
            &.info {
              background-color: #f0f5ff;
              color: #722ed1;
            }
          }
          
          .summary-info {
            .summary-label {
              font-size: 14px;
              color: #666;
              margin-bottom: 5px;
            }
            
            .summary-value {
              font-size: 20px;
              font-weight: 600;
              
              &.refund {
                color: #ff4d4f;
              }
            }
          }
        }
      }
    }
    
    .charts-container {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-top: 20px;
      
      .chart-section {
        h4 {
          margin-bottom: 15px;
          font-size: 16px;
          font-weight: 600;
        }
        
        .chart {
          height: 300px;
        }
        
        &.full-width {
          grid-column: 1 / -1;
          
          .chart {
            height: 400px;
          }
        }
      }
    }
    
    .range-summary {
      margin: 20px 0;
      
      h4 {
        margin-bottom: 15px;
        font-size: 16px;
        font-weight: 600;
      }
      
      .summary-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 15px;
        
        .summary-item {
          padding: 15px;
          background-color: #f9f9f9;
          border-radius: 4px;
          
          .summary-label {
            font-size: 14px;
            color: #666;
            margin-bottom: 5px;
          }
          
          .summary-value {
            font-size: 18px;
            font-weight: 600;
            
            &.amount {
              color: #1890ff;
            }
            
            &.refund {
              color: #ff4d4f;
            }
          }
        }
      }
    }
  }
}

// 响应式设计
@media (max-width: 1200px) {
  .checkout-management {
    .financial-stats {
      grid-template-columns: repeat(2, 1fr);
    }
    
    .financial-summary-container {
      .charts-container {
        grid-template-columns: 1fr;
      }
    }
  }
}

@media (max-width: 768px) {
  .checkout-management {
    padding: 10px;
    
    .page-header {
      flex-direction: column;
      gap: 15px;
      
      .header-actions {
        flex-wrap: wrap;
        justify-content: center;
      }
    }
    
    .search-card {
      .search-content {
        .search-row {
          flex-direction: column;
          gap: 10px;
          
          .search-input,
          .search-select,
          .date-picker {
            width: 100%;
          }
        }
      }
    }
    
    .financial-stats {
      grid-template-columns: 1fr;
    }
    
    .table-card {
      .table-header {
        flex-direction: column;
        gap: 15px;
        align-items: stretch;
        
        .table-actions {
          justify-content: space-between;
          
          .sort-select {
            flex: 1;
          }
        }
      }
      
      .pagination-container {
        flex-direction: column;
        gap: 15px;
        align-items: stretch;
      }
    }
    
    .financial-summary-container {
      .date-selector {
        flex-direction: column;
        align-items: stretch;
      }
      
      .summary-grid {
        grid-template-columns: 1fr;
      }
    }
  }
}
</style>