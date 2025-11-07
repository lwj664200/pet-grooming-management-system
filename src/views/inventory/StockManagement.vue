<template>
  <div class="stock-management">
    <div class="header">
      <h2>库存管理系统</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleAddProduct">
          <el-icon><Plus /></el-icon>添加商品
        </el-button>
        <el-button type="success" @click="handleInventoryCheck">
          <el-icon><DocumentCheck /></el-icon>盘点记录
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-icon primary">
            <Goods />
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ totalProducts }}</div>
            <div class="stat-label">商品种类</div>
          </div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-icon success">
            <Storage />
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ lowStockProducts }}</div>
            <div class="stat-label">库存预警</div>
          </div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-icon warning">
            <ShoppingCart />
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ totalInStock }}</div>
            <div class="stat-label">总库存数量</div>
          </div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-icon danger">
            <AlertCircle />
          </div>
          <div class="stat-info">
            <div class="stat-number">{{ outOfStockProducts }}</div>
            <div class="stat-label">缺货商品</div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 搜索筛选区域 -->
    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true" label-width="80px">
        <el-form-item label="商品名称">
          <el-input v-model="searchForm.productName" placeholder="请输入商品名称" />
        </el-form-item>
        <el-form-item label="商品分类">
          <el-cascader
            v-model="searchForm.categoryId"
            :options="categoryOptions"
            :props="{ label: 'name', value: 'id', children: 'children' }"
            placeholder="请选择分类"
          />
        </el-form-item>
        <el-form-item label="库存状态">
          <el-select v-model="searchForm.stockStatus" placeholder="请选择库存状态">
            <el-option label="全部" value="" />
            <el-option label="正常" value="normal" />
            <el-option label="预警" value="warning" />
            <el-option label="缺货" value="out_of_stock" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 库存列表 -->
    <el-card class="stock-list-card">
      <div class="table-header">
        <h3>库存列表</h3>
        <div class="table-actions">
          <el-button type="primary" @click="handleBatchImport">
            <el-icon><Upload /></el-icon>批量导入
          </el-button>
          <el-button @click="handleBatchExport">
            <el-icon><Download /></el-icon>批量导出
          </el-button>
        </div>
      </div>
      
      <el-table
        v-loading="loading"
        :data="filteredProducts"
        style="width: 100%"
        border
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="商品编号" width="120" />
        <el-table-column prop="name" label="商品名称" width="180">
          <template #default="scope">
            <div class="product-info">
              <el-avatar 
                :size="40" 
                :src="scope.row.image || ''" 
                class="product-image"
              >
                {{ scope.row.name.charAt(0) }}
              </el-avatar>
              <span>{{ scope.row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="categoryName" label="分类" width="120" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="currentStock" label="当前库存" width="120">
          <template #default="scope">
            <div class="stock-info">
              <span :class="getStockClass(scope.row)">
                {{ scope.row.currentStock }}
              </span>
              <el-tooltip :content="getStockStatus(scope.row)" placement="top">
                <el-tag :type="getStockTag(scope.row)" size="small" class="ml-2">
                  {{ getStockStatus(scope.row) }}
                </el-tag>
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="minStock" label="最低库存" width="100" />
        <el-table-column prop="costPrice" label="成本价" width="100" show-overflow-tooltip>
          <template #default="scope">
            ¥{{ scope.row.costPrice.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="retailPrice" label="零售价" width="100" show-overflow-tooltip>
          <template #default="scope">
            ¥{{ scope.row.retailPrice.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="supplier" label="供应商" width="150" show-overflow-tooltip />
        <el-table-column prop="location" label="存放位置" width="120" show-overflow-tooltip />
        <el-table-column prop="lastStockTime" label="最后更新时间" width="160">
          <template #default="scope">
            {{ formatDateTime(scope.row.lastStockTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button 
              type="primary" 
              size="small" 
              @click="handleViewProduct(scope.row)"
              style="margin-right: 5px"
            >
              详情
            </el-button>
            <el-button 
              type="success" 
              size="small" 
              @click="handleStockIn(scope.row)"
              style="margin-right: 5px"
            >
              入库
            </el-button>
            <el-button 
              type="warning" 
              size="small" 
              @click="handleStockOut(scope.row)"
            >
              出库
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="filteredProducts.length"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 商品详情对话框 -->
    <el-dialog
      v-model="productDetailVisible"
      title="商品详情"
      width="800px"
      @close="handleCloseProductDetail"
    >
      <div v-if="currentProduct" class="product-detail">
        <div class="detail-header">
          <el-avatar 
            :size="80" 
            :src="currentProduct.image || ''" 
            class="product-detail-image"
          >
            {{ currentProduct.name.charAt(0) }}
          </el-avatar>
          <div class="product-info-main">
            <h3>{{ currentProduct.name }}</h3>
            <div class="product-basic-info">
              <span class="info-item">编号：{{ currentProduct.id }}</span>
              <span class="info-item">分类：{{ currentProduct.categoryName }}</span>
              <span class="info-item">单位：{{ currentProduct.unit }}</span>
            </div>
          </div>
        </div>

        <el-divider />

        <div class="detail-content">
          <div class="detail-section">
            <h4>库存信息</h4>
            <div class="stock-details">
              <div class="detail-group">
                <span class="detail-label">当前库存：</span>
                <span :class="getStockClass(currentProduct)" class="detail-value stock-value">
                  {{ currentProduct.currentStock }}
                </span>
                <el-tag :type="getStockTag(currentProduct)" size="small" class="ml-2">
                  {{ getStockStatus(currentProduct) }}
                </el-tag>
              </div>
              <div class="detail-group">
                <span class="detail-label">最低库存：</span>
                <span class="detail-value">{{ currentProduct.minStock }}</span>
              </div>
              <div class="detail-group">
                <span class="detail-label">成本价：</span>
                <span class="detail-value">¥{{ currentProduct.costPrice.toFixed(2) }}</span>
              </div>
              <div class="detail-group">
                <span class="detail-label">零售价：</span>
                <span class="detail-value">¥{{ currentProduct.retailPrice.toFixed(2) }}</span>
              </div>
              <div class="detail-group">
                <span class="detail-label">库存价值：</span>
                <span class="detail-value">¥{{ calculateStockValue(currentProduct).toFixed(2) }}</span>
              </div>
              <div class="detail-group">
                <span class="detail-label">最后更新时间：</span>
                <span class="detail-value">{{ formatDateTime(currentProduct.lastStockTime) }}</span>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h4>基本信息</h4>
            <div class="basic-details">
              <div class="detail-group">
                <span class="detail-label">供应商：</span>
                <span class="detail-value">{{ currentProduct.supplier }}</span>
              </div>
              <div class="detail-group">
                <span class="detail-label">供应商联系人：</span>
                <span class="detail-value">{{ currentProduct.supplierContact || '-' }}</span>
              </div>
              <div class="detail-group">
                <span class="detail-label">联系电话：</span>
                <span class="detail-value">{{ currentProduct.supplierPhone || '-' }}</span>
              </div>
              <div class="detail-group">
                <span class="detail-label">存放位置：</span>
                <span class="detail-value">{{ currentProduct.location }}</span>
              </div>
              <div class="detail-group">
                <span class="detail-label">规格型号：</span>
                <span class="detail-value">{{ currentProduct.specification || '-' }}</span>
              </div>
              <div class="detail-group">
                <span class="detail-label">描述：</span>
                <span class="detail-value">{{ currentProduct.description || '-' }}</span>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h4>最近库存变动</h4>
            <el-table
              :data="getRecentStockLogs(currentProduct.id)"
              style="width: 100%"
              size="small"
              border
            >
              <el-table-column prop="time" label="时间" width="160">
                <template #default="scope">
                  {{ formatDateTime(scope.row.time) }}
                </template>
              </el-table-column>
              <el-table-column prop="type" label="类型" width="80">
                <template #default="scope">
                  <el-tag :type="scope.row.type === 'in' ? 'success' : 'danger'">
                    {{ scope.row.type === 'in' ? '入库' : '出库' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="quantity" label="数量" width="80" />
              <el-table-column prop="operator" label="操作人" width="100" />
              <el-table-column prop="reason" label="原因" show-overflow-tooltip />
            </el-table>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 添加/编辑商品对话框 -->
    <el-dialog
      v-model="addProductVisible"
      :title="isEdit ? '编辑商品' : '添加商品'"
      width="700px"
      @close="handleCloseAddProduct"
    >
      <el-form
        ref="productFormRef"
        :model="productForm"
        :rules="productFormRules"
        label-width="100px"
      >
        <el-form-item label="商品名称" prop="name">
          <el-input v-model="productForm.name" placeholder="请输入商品名称" />
        </el-form-item>
        
        <el-form-item label="商品分类" prop="categoryId">
          <el-cascader
            v-model="productForm.categoryId"
            :options="categoryOptions"
            :props="{ label: 'name', value: 'id', children: 'children' }"
            placeholder="请选择分类"
          />
        </el-form-item>
        
        <el-form-item label="单位" prop="unit">
          <el-select v-model="productForm.unit" placeholder="请选择单位">
            <el-option label="个" value="个" />
            <el-option label="瓶" value="瓶" />
            <el-option label="袋" value="袋" />
            <el-option label="盒" value="盒" />
            <el-option label="箱" value="箱" />
            <el-option label="千克" value="千克" />
            <el-option label="升" value="升" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="初始库存" prop="currentStock">
          <el-input-number 
            v-model="productForm.currentStock" 
            :min="0" 
            :step="1"
            :disabled="isEdit"
          />
        </el-form-item>
        
        <el-form-item label="最低库存" prop="minStock">
          <el-input-number 
            v-model="productForm.minStock" 
            :min="0" 
            :step="1"
          />
        </el-form-item>
        
        <el-form-item label="成本价" prop="costPrice">
          <el-input-number 
            v-model="productForm.costPrice" 
            :min="0" 
            :step="0.01"
          />
        </el-form-item>
        
        <el-form-item label="零售价" prop="retailPrice">
          <el-input-number 
            v-model="productForm.retailPrice" 
            :min="0" 
            :step="0.01"
          />
        </el-form-item>
        
        <el-form-item label="供应商" prop="supplier">
          <el-input v-model="productForm.supplier" placeholder="请输入供应商名称" />
        </el-form-item>
        
        <el-form-item label="供应商联系人">
          <el-input v-model="productForm.supplierContact" placeholder="请输入联系人姓名" />
        </el-form-item>
        
        <el-form-item label="联系电话">
          <el-input v-model="productForm.supplierPhone" placeholder="请输入联系电话" />
        </el-form-item>
        
        <el-form-item label="存放位置" prop="location">
          <el-input v-model="productForm.location" placeholder="请输入存放位置" />
        </el-form-item>
        
        <el-form-item label="规格型号">
          <el-input v-model="productForm.specification" placeholder="请输入规格型号" />
        </el-form-item>
        
        <el-form-item label="描述">
          <el-input v-model="productForm.description" type="textarea" :rows="3" placeholder="请输入商品描述" />
        </el-form-item>
        
        <el-form-item label="商品图片">
          <el-upload
            action="#"
            :auto-upload="false"
            :on-change="handleImageChange"
            list-type="picture-card"
            accept="image/*"
          >
            <el-icon><Plus /></el-icon>
            <template #tip>
              <div class="el-upload__tip">
                只能上传jpg/png文件，且不超过2MB
              </div>
            </template>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="handleCloseAddProduct">取消</el-button>
        <el-button type="primary" @click="handleSubmitProduct">保存</el-button>
      </template>
    </el-dialog>

    <!-- 入库对话框 -->
    <el-dialog
      v-model="stockInVisible"
      title="商品入库"
      width="500px"
      @close="handleCloseStockIn"
    >
      <div v-if="stockInProduct" class="stock-form">
        <div class="stock-form-header">
          <h4>{{ stockInProduct.name }}</h4>
          <p>当前库存：{{ stockInProduct.currentStock }} {{ stockInProduct.unit }}</p>
        </div>
        
        <el-form
          ref="stockInFormRef"
          :model="stockInForm"
          :rules="stockInFormRules"
          label-width="80px"
        >
          <el-form-item label="入库数量" prop="quantity">
            <el-input-number 
              v-model="stockInForm.quantity" 
              :min="1" 
              :step="1"
            />
          </el-form-item>
          
          <el-form-item label="入库单价" prop="price">
            <el-input-number 
              v-model="stockInForm.price" 
              :min="0" 
              :step="0.01"
              placeholder="请输入本次入库单价"
            />
          </el-form-item>
          
          <el-form-item label="供应商" prop="supplier">
            <el-input v-model="stockInForm.supplier" placeholder="请输入供应商名称" />
          </el-form-item>
          
          <el-form-item label="入库原因" prop="reason">
            <el-select v-model="stockInForm.reason" placeholder="请选择入库原因">
              <el-option label="采购" value="purchase" />
              <el-option label="退货入库" value="return" />
              <el-option label="库存调整" value="adjust" />
              <el-option label="其他" value="other" />
            </el-select>
          </el-option>
          
          <el-form-item label="备注">
            <el-input v-model="stockInForm.notes" type="textarea" :rows="3" placeholder="请输入备注信息" />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="handleCloseStockIn">取消</el-button>
        <el-button type="success" @click="handleSubmitStockIn">确认入库</el-button>
      </template>
    </el-dialog>

    <!-- 出库对话框 -->
    <el-dialog
      v-model="stockOutVisible"
      title="商品出库"
      width="500px"
      @close="handleCloseStockOut"
    >
      <div v-if="stockOutProduct" class="stock-form">
        <div class="stock-form-header">
          <h4>{{ stockOutProduct.name }}</h4>
          <p>当前库存：{{ stockOutProduct.currentStock }} {{ stockOutProduct.unit }}</p>
        </div>
        
        <el-form
          ref="stockOutFormRef"
          :model="stockOutForm"
          :rules="stockOutFormRules"
          label-width="80px"
        >
          <el-form-item label="出库数量" prop="quantity">
            <el-input-number 
              v-model="stockOutForm.quantity" 
              :min="1" 
              :max="stockOutProduct.currentStock"
              :step="1"
            />
          </el-form-item>
          
          <el-form-item label="出库用途" prop="purpose">
            <el-select v-model="stockOutForm.purpose" placeholder="请选择出库用途" @change="handlePurposeChange">
              <el-option label="服务使用" value="service" />
              <el-option label="销售出库" value="sale" />
              <el-option label="退货出库" value="return" />
              <el-option label="库存调整" value="adjust" />
              <el-option label="其他" value="other" />
            </el-select>
          </el-form-item>
          
          <el-form-item v-if="stockOutForm.purpose === 'service'" label="关联预约单" prop="relatedId">
            <el-input v-model="stockOutForm.relatedId" placeholder="请输入预约单号" />
          </el-form-item>
          
          <el-form-item v-if="stockOutForm.purpose === 'sale'" label="关联销售单" prop="relatedId">
            <el-input v-model="stockOutForm.relatedId" placeholder="请输入销售单号" />
          </el-form-item>
          
          <el-form-item label="领用人" prop="operator">
            <el-input v-model="stockOutForm.operator" placeholder="请输入领用人姓名" />
          </el-form-item>
          
          <el-form-item label="备注">
            <el-input v-model="stockOutForm.notes" type="textarea" :rows="3" placeholder="请输入备注信息" />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="handleCloseStockOut">取消</el-button>
        <el-button type="warning" @click="handleSubmitStockOut">确认出库</el-button>
      </template>
    </el-dialog>

    <!-- 盘点记录对话框 -->
    <el-dialog
      v-model="inventoryCheckVisible"
      title="盘点记录"
      width="900px"
      @close="handleCloseInventoryCheck"
    >
      <div class="inventory-check">
        <div class="check-header">
          <h3>历史盘点记录</h3>
          <el-button type="primary" @click="handleCreateInventoryCheck">
            <el-icon><Plus /></el-icon>新建盘点
          </el-button>
        </div>
        
        <el-table
          :data="inventoryChecks"
          style="width: 100%"
          border
          @row-click="handleViewInventoryCheck"
        >
          <el-table-column prop="id" label="盘点单号" width="150" />
          <el-table-column prop="checkDate" label="盘点日期" width="150">
            <template #default="scope">
              {{ formatDate(scope.row.checkDate) }}
            </template>
          </el-table-column>
          <el-table-column prop="checkBy" label="盘点人" width="120" />
          <el-table-column prop="totalProducts" label="盘点商品数" width="120" />
          <el-table-column prop="profitCount" label="盘盈数" width="100">
            <template #default="scope">
              <span class="profit-count">{{ scope.row.profitCount }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="lossCount" label="盘亏数" width="100">
            <template #default="scope">
              <span class="loss-count">{{ scope.row.lossCount }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.status === 'completed' ? 'success' : 'warning'">
                {{ scope.row.status === 'completed' ? '已完成' : '进行中' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150">
            <template #default="scope">
              <el-button 
                type="primary" 
                size="small" 
                @click.stop="handleViewInventoryCheck(scope.row)"
              >
                查看
              </el-button>
              <el-button 
                v-if="scope.row.status === 'in_progress'"
                type="success" 
                size="small" 
                @click.stop="handleCompleteInventoryCheck(scope.row.id)"
                style="margin-left: 5px"
              >
                完成
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Plus, Goods, Storage, ShoppingCart, AlertCircle, 
  Upload, Download, DocumentCheck 
} from '@element-plus/icons-vue'

// 类型定义
interface Category {
  id: number
  name: string
  parentId?: number
  children?: Category[]
}

interface Product {
  id: number
  name: string
  categoryId: number
  categoryName: string
  unit: string
  currentStock: number
  minStock: number
  costPrice: number
  retailPrice: number
  supplier: string
  supplierContact?: string
  supplierPhone?: string
  location: string
  specification?: string
  description?: string
  image?: string
  lastStockTime: string
  createTime: string
}

interface StockLog {
  id: number
  productId: number
  type: 'in' | 'out'
  quantity: number
  price?: number
  time: string
  operator: string
  reason: string
  notes?: string
}

interface InventoryCheck {
  id: number
  checkDate: string
  checkBy: string
  totalProducts: number
  profitCount: number
  lossCount: number
  status: 'in_progress' | 'completed'
  createTime: string
}

// 模拟数据
const categories = ref<Category[]>([
  {
    id: 1,
    name: '洗护类',
    children: [
      { id: 11, name: '沐浴露' },
      { id: 12, name: '护毛素' },
      { id: 13, name: '香波' },
      { id: 14, name: '湿巾' }
    ]
  },
  {
    id: 2,
    name: '工具类',
    children: [
      { id: 21, name: '梳子' },
      { id: 22, name: '剪刀' },
      { id: 23, name: '推子' },
      { id: 24, name: '吹风机' }
    ]
  },
  {
    id: 3,
    name: '耗材类',
    children: [
      { id: 31, name: '垃圾袋' },
      { id: 32, name: '一次性手套' },
      { id: 33, name: '消毒水' },
      { id: 34, name: '纸巾' }
    ]
  },
  {
    id: 4,
    name: '药品类',
    children: [
      { id: 41, name: '驱虫药' },
      { id: 42, name: '耳药' },
      { id: 43, name: '眼药水' },
      { id: 44, name: '皮肤药' }
    ]
  }
])

// 库存商品数据
const products = ref<Product[]>([
  {
    id: 1001,
    name: '宠物专用沐浴露',
    categoryId: 11,
    categoryName: '沐浴露',
    unit: '瓶',
    currentStock: 45,
    minStock: 10,
    costPrice: 35.5,
    retailPrice: 68.0,
    supplier: '宠物用品供应商A',
    supplierContact: '张经理',
    supplierPhone: '13800138001',
    location: 'A区-1-1',
    specification: '500ml/瓶',
    description: '温和配方，适合各种宠物',
    lastStockTime: '2024-01-20T10:00:00',
    createTime: '2023-12-01T00:00:00'
  },
  {
    id: 1002,
    name: '专业宠物剪刀套装',
    categoryId: 22,
    categoryName: '剪刀',
    unit: '套',
    currentStock: 5,
    minStock: 3,
    costPrice: 120.0,
    retailPrice: 288.0,
    supplier: '美容工具供应商B',
    supplierContact: '李经理',
    supplierPhone: '13900139002',
    location: 'B区-2-3',
    specification: '6件套',
    description: '专业美容师推荐，不锈钢材质',
    lastStockTime: '2024-01-18T14:30:00',
    createTime: '2023-12-15T00:00:00'
  },
  {
    id: 1003,
    name: '宠物垃圾袋',
    categoryId: 31,
    categoryName: '垃圾袋',
    unit: '卷',
    currentStock: 200,
    minStock: 50,
    costPrice: 4.5,
    retailPrice: 9.9,
    supplier: '日用耗材供应商C',
    supplierContact: '王经理',
    supplierPhone: '13700137003',
    location: 'C区-3-2',
    specification: '100个/卷',
    description: '加厚环保材质，防渗漏',
    lastStockTime: '2024-01-15T09:00:00',
    createTime: '2023-11-20T00:00:00'
  },
  {
    id: 1004,
    name: '体外驱虫药',
    categoryId: 41,
    categoryName: '驱虫药',
    unit: '盒',
    currentStock: 8,
    minStock: 10,
    costPrice: 45.0,
    retailPrice: 88.0,
    supplier: '宠物药品供应商D',
    supplierContact: '赵经理',
    supplierPhone: '13600136004',
    location: 'D区-4-1',
    specification: '3支/盒',
    description: '有效驱杀跳蚤、虱子等寄生虫',
    lastStockTime: '2024-01-10T16:20:00',
    createTime: '2023-12-05T00:00:00'
  },
  {
    id: 1005,
    name: '宠物梳子',
    categoryId: 21,
    categoryName: '梳子',
    unit: '个',
    currentStock: 0,
    minStock: 5,
    costPrice: 15.0,
    retailPrice: 29.9,
    supplier: '美容工具供应商B',
    supplierContact: '李经理',
    supplierPhone: '13900139002',
    location: 'B区-2-1',
    specification: '不锈钢针梳',
    description: '适合各种毛发类型',
    lastStockTime: '2024-01-19T11:45:00',
    createTime: '2023-11-25T00:00:00'
  }
])

// 库存变动记录
const stockLogs = ref<StockLog[]>([
  {
    id: 1,
    productId: 1001,
    type: 'in',
    quantity: 50,
    price: 35.5,
    time: '2024-01-20T10:00:00',
    operator: '张三',
    reason: 'purchase',
    notes: '常规采购'
  },
  {
    id: 2,
    productId: 1001,
    type: 'out',
    quantity: 5,
    time: '2024-01-21T14:30:00',
    operator: '李四',
    reason: 'service',
    notes: '用于金毛洗澡服务'
  },
  {
    id: 3,
    productId: 1002,
    type: 'in',
    quantity: 10,
    price: 120.0,
    time: '2024-01-18T14:30:00',
    operator: '张三',
    reason: 'purchase',
    notes: '新品入库'
  },
  {
    id: 4,
    productId: 1002,
    type: 'out',
    quantity: 5,
    time: '2024-01-19T10:15:00',
    operator: '王五',
    reason: 'sale',
    notes: '客户购买'
  },
  {
    id: 5,
    productId: 1005,
    type: 'out',
    quantity: 10,
    time: '2024-01-19T11:45:00',
    operator: '李四',
    reason: 'service',
    notes: '美容部领用'
  }
])

// 盘点记录
const inventoryChecks = ref<InventoryCheck[]>([
  {
    id: 101,
    checkDate: '2024-01-15',
    checkBy: '张三',
    totalProducts: 20,
    profitCount: 2,
    lossCount: 1,
    status: 'completed',
    createTime: '2024-01-15T09:00:00'
  },
  {
    id: 102,
    checkDate: '2024-01-20',
    checkBy: '李四',
    totalProducts: 25,
    profitCount: 0,
    lossCount: 0,
    status: 'in_progress',
    createTime: '2024-01-20T10:00:00'
  }
])

// 状态
const loading = ref(false)
const productDetailVisible = ref(false)
const addProductVisible = ref(false)
const stockInVisible = ref(false)
const stockOutVisible = ref(false)
const inventoryCheckVisible = ref(false)
const currentProduct = ref<Product | null>(null)
const stockInProduct = ref<Product | null>(null)
const stockOutProduct = ref<Product | null>(null)
const selectedProducts = ref<Product[]>([])
const isEdit = ref(false)
const productFormRef = ref()
const stockInFormRef = ref()
const stockOutFormRef = ref()

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10
})

// 搜索表单
const searchForm = reactive({
  productName: '',
  categoryId: [],
  stockStatus: ''
})

// 商品表单
const productForm = reactive({
  name: '',
  categoryId: [],
  unit: '个',
  currentStock: 0,
  minStock: 0,
  costPrice: 0,
  retailPrice: 0,
  supplier: '',
  supplierContact: '',
  supplierPhone: '',
  location: '',
  specification: '',
  description: '',
  image: ''
})

const productFormRules = {
  name: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
  categoryId: [{ required: true, message: '请选择商品分类', trigger: 'change' }],
  unit: [{ required: true, message: '请选择单位', trigger: 'change' }],
  currentStock: [{ required: true, message: '请输入初始库存', trigger: 'blur' }],
  minStock: [{ required: true, message: '请输入最低库存', trigger: 'blur' }],
  costPrice: [{ required: true, message: '请输入成本价', trigger: 'blur' }],
  retailPrice: [{ required: true, message: '请输入零售价', trigger: 'blur' }],
  supplier: [{ required: true, message: '请输入供应商', trigger: 'blur' }],
  location: [{ required: true, message: '请输入存放位置', trigger: 'blur' }]
}

// 入库表单
const stockInForm = reactive({
  quantity: 1,
  price: 0,
  supplier: '',
  reason: 'purchase',
  notes: ''
})

const stockInFormRules = {
  quantity: [{ required: true, message: '请输入入库数量', trigger: 'blur' }],
  price: [{ required: true, message: '请输入入库单价', trigger: 'blur' }],
  supplier: [{ required: true, message: '请输入供应商', trigger: 'blur' }],
  reason: [{ required: true, message: '请选择入库原因', trigger: 'change' }]
}

// 出库表单
const stockOutForm = reactive({
  quantity: 1,
  purpose: '',
  relatedId: '',
  operator: '',
  notes: ''
})

const stockOutFormRules = {
  quantity: [{ required: true, message: '请输入出库数量', trigger: 'blur' }],
  purpose: [{ required: true, message: '请选择出库用途', trigger: 'change' }],
  operator: [{ required: true, message: '请输入领用人', trigger: 'blur' }]
}

// 计算属性
const categoryOptions = computed(() => {
  return categories.value
})

const filteredProducts = computed(() => {
  return products.value.filter(product => {
    // 商品名称过滤
    const nameMatch = !searchForm.productName || 
      product.name.toLowerCase().includes(searchForm.productName.toLowerCase())
    
    // 分类过滤
    const categoryMatch = !searchForm.categoryId || searchForm.categoryId.length === 0 || 
      (Array.isArray(searchForm.categoryId) && searchForm.categoryId.includes(product.categoryId))
    
    // 库存状态过滤
    let statusMatch = true
    if (searchForm.stockStatus) {
      switch (searchForm.stockStatus) {
        case 'normal':
          statusMatch = product.currentStock > product.minStock
          break
        case 'warning':
          statusMatch = product.currentStock <= product.minStock && product.currentStock > 0
          break
        case 'out_of_stock':
          statusMatch = product.currentStock === 0
          break
      }
    }
    
    return nameMatch && categoryMatch && statusMatch
  })
})

// 统计数据
const totalProducts = computed(() => products.value.length)
const lowStockProducts = computed(() => 
  products.value.filter(p => p.currentStock <= p.minStock && p.currentStock > 0).length
)
const outOfStockProducts = computed(() => 
  products.value.filter(p => p.currentStock === 0).length
)
const totalInStock = computed(() => 
  products.value.reduce((sum, p) => sum + p.currentStock, 0)
)

// 初始化
onMounted(() => {
  // 检查库存预警
  checkStockWarnings()
})

// 检查库存预警
const checkStockWarnings = () => {
  const lowStockItems = products.value.filter(p => p.currentStock <= p.minStock && p.currentStock > 0)
  const outOfStockItems = products.value.filter(p => p.currentStock === 0)
  
  if (lowStockItems.length > 0) {
    ElMessageBox.alert(
      `有 ${lowStockItems.length} 件商品库存低于预警值，${outOfStockItems.length} 件商品缺货，请及时处理！`,
      '库存预警提醒',
      {
        confirmButtonText: '确定',
        type: 'warning'
      }
    )
  }
}

// 搜索
const handleSearch = () => {
  pagination.currentPage = 1
}

// 重置
const handleReset = () => {
  Object.assign(searchForm, {
    productName: '',
    categoryId: [],
    stockStatus: ''
  })
  pagination.currentPage = 1
}

// 分页处理
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
}

const handleCurrentChange = (current: number) => {
  pagination.currentPage = current
}

// 选择商品
const handleSelectionChange = (selection: Product[]) => {
  selectedProducts.value = selection
}

// 查看商品详情
const handleViewProduct = (product: Product) => {
  currentProduct.value = JSON.parse(JSON.stringify(product)) // 深拷贝
  productDetailVisible.value = true
}

// 关闭商品详情
const handleCloseProductDetail = () => {
  productDetailVisible.value = false
  currentProduct.value = null
}

// 添加商品
const handleAddProduct = () => {
  isEdit.value = false
  resetProductForm()
  addProductVisible.value = true
}

// 编辑商品
const handleEditProduct = (product: Product) => {
  isEdit.value = true
  const categoryPath = findCategoryPath(product.categoryId)
  Object.assign(productForm, {
    ...product,
    categoryId: categoryPath
  })
  addProductVisible.value = true
}

// 重置商品表单
const resetProductForm = () => {
  Object.assign(productForm, {
    name: '',
    categoryId: [],
    unit: '个',
    currentStock: 0,
    minStock: 0,
    costPrice: 0,
    retailPrice: 0,
    supplier: '',
    supplierContact: '',
    supplierPhone: '',
    location: '',
    specification: '',
    description: '',
    image: ''
  })
}

// 关闭添加商品对话框
const handleCloseAddProduct = () => {
  addProductVisible.value = false
  if (productFormRef.value) {
    productFormRef.value.resetFields()
  }
}

// 提交商品表单
const handleSubmitProduct = async () => {
  if (!productFormRef.value) return
  
  try {
    await productFormRef.value.validate()
    
    // 获取分类名称
    const categoryId = Array.isArray(productForm.categoryId) ? productForm.categoryId[productForm.categoryId.length - 1] : productForm.categoryId
    const categoryName = getCategoryName(categoryId)
    
    if (isEdit.value) {
      // 编辑模式
      const index = products.value.findIndex(p => p.id === currentProduct?.id)
      if (index > -1) {
        products.value[index] = {
          ...products.value[index],
          name: productForm.name,
          categoryId,
          categoryName,
          unit: productForm.unit,
          minStock: productForm.minStock,
          costPrice: productForm.costPrice,
          retailPrice: productForm.retailPrice,
          supplier: productForm.supplier,
          supplierContact: productForm.supplierContact,
          supplierPhone: productForm.supplierPhone,
          location: productForm.location,
          specification: productForm.specification,
          description: productForm.description,
          image: productForm.image
        }
        ElMessage.success('商品信息更新成功')
      }
    } else {
      // 添加模式
      const newProduct: Product = {
        id: Date.now(),
        name: productForm.name,
        categoryId,
        categoryName,
        unit: productForm.unit,
        currentStock: productForm.currentStock,
        minStock: productForm.minStock,
        costPrice: productForm.costPrice,
        retailPrice: productForm.retailPrice,
        supplier: productForm.supplier,
        supplierContact: productForm.supplierContact,
        supplierPhone: productForm.supplierPhone,
        location: productForm.location,
        specification: productForm.specification,
        description: productForm.description,
        image: productForm.image,
        lastStockTime: new Date().toISOString(),
        createTime: new Date().toISOString()
      }
      
      products.value.push(newProduct)
      
      // 添加初始库存记录
      stockLogs.value.push({
        id: Date.now(),
        productId: newProduct.id,
        type: 'in',
        quantity: newProduct.currentStock,
        price: newProduct.costPrice,
        time: newProduct.lastStockTime,
        operator: '系统',
        reason: 'initial',
        notes: '初始库存'
      })
      
      ElMessage.success('商品添加成功')
    }
    
    handleCloseAddProduct()
  } catch (error) {
    // 表单验证失败
  }
}

// 图片上传处理
const handleImageChange = (file: any) => {
  // 模拟图片上传，实际项目中需要调用上传接口
  const reader = new FileReader()
  reader.onload = (e) => {
    productForm.image = e.target?.result as string
  }
  reader.readAsDataURL(file.raw)
}

// 商品入库
const handleStockIn = (product: Product) => {
  stockInProduct.value = JSON.parse(JSON.stringify(product)) // 深拷贝
  Object.assign(stockInForm, {
    quantity: 1,
    price: product.costPrice,
    supplier: product.supplier,
    reason: 'purchase',
    notes: ''
  })
  stockInVisible.value = true
}

// 关闭入库对话框
const handleCloseStockIn = () => {
  stockInVisible.value = false
  stockInProduct.value = null
  if (stockInFormRef.value) {
    stockInFormRef.value.resetFields()
  }
}

// 提交入库
const handleSubmitStockIn = async () => {
  if (!stockInFormRef.value || !stockInProduct.value) return
  
  try {
    await stockInFormRef.value.validate()
    
    // 更新库存
    const index = products.value.findIndex(p => p.id === stockInProduct.value?.id)
    if (index > -1) {
      products.value[index].currentStock += stockInForm.quantity
      products.value[index].lastStockTime = new Date().toISOString()
      
      // 重新计算平均成本价
      const totalCost = products.value[index].costPrice * (products.value[index].currentStock - stockInForm.quantity) + 
                        stockInForm.price * stockInForm.quantity
      products.value[index].costPrice = totalCost / products.value[index].currentStock
      
      // 记录库存变动
      stockLogs.value.push({
        id: Date.now(),
        productId: stockInProduct.value.id,
        type: 'in',
        quantity: stockInForm.quantity,
        price: stockInForm.price,
        time: products.value[index].lastStockTime,
        operator: '当前用户', // 实际应该从登录状态获取
        reason: stockInForm.reason,
        notes: stockInForm.notes
      })
      
      ElMessage.success('入库成功')
      handleCloseStockIn()
      
      // 刷新详情页面数据
      if (currentProduct.value && currentProduct.value.id === stockInProduct.value.id) {
        currentProduct.value = JSON.parse(JSON.stringify(products.value[index]))
      }
    }
  } catch (error) {
    // 表单验证失败
  }
}

// 商品出库
const handleStockOut = (product: Product) => {
  if (product.currentStock === 0) {
    ElMessage.warning('当前库存为0，无法出库')
    return
  }
  
  stockOutProduct.value = JSON.parse(JSON.stringify(product)) // 深拷贝
  Object.assign(stockOutForm, {
    quantity: 1,
    purpose: '',
    relatedId: '',
    operator: '',
    notes: ''
  })
  stockOutVisible.value = true
}

// 关闭出库对话框
const handleCloseStockOut = () => {
  stockOutVisible.value = false
  stockOutProduct.value = null
  if (stockOutFormRef.value) {
    stockOutFormRef.value.resetFields()
  }
}

// 出库用途改变
const handlePurposeChange = () => {
  stockOutForm.relatedId = ''
}

// 提交出库
const handleSubmitStockOut = async () => {
  if (!stockOutFormRef.value || !stockOutProduct.value) return
  
  try {
    await stockInFormRef.value.validate()
    
    // 检查库存是否充足
    if (stockOutForm.quantity > stockOutProduct.value.currentStock) {
      ElMessage.error('出库数量超过当前库存')
      return
    }
    
    // 更新库存
    const index = products.value.findIndex(p => p.id === stockOutProduct.value?.id)
    if (index > -1) {
      products.value[index].currentStock -= stockOutForm.quantity
      products.value[index].lastStockTime = new Date().toISOString()
      
      // 记录库存变动
      stockLogs.value.push({
        id: Date.now(),
        productId: stockOutProduct.value.id,
        type: 'out',
        quantity: stockOutForm.quantity,
        time: products.value[index].lastStockTime,
        operator: stockOutForm.operator,
        reason: stockOutForm.purpose,
        notes: stockOutForm.notes
      })
      
      ElMessage.success('出库成功')
      handleCloseStockOut()
      
      // 刷新详情页面数据
      if (currentProduct.value && currentProduct.value.id === stockOutProduct.value.id) {
        currentProduct.value = JSON.parse(JSON.stringify(products.value[index]))
      }
      
      // 检查库存预警
      if (products.value[index].currentStock <= products.value[index].minStock) {
        ElMessage.warning(`商品 ${products.value[index].name} 库存已低于预警值`)
      }
    }
  } catch (error) {
    // 表单验证失败
  }
}

// 盘点记录
const handleInventoryCheck = () => {
  inventoryCheckVisible.value = true
}

// 关闭盘点记录对话框
const handleCloseInventoryCheck = () => {
  inventoryCheckVisible.value = false
}

// 创建盘点
const handleCreateInventoryCheck = () => {
  const newCheck: InventoryCheck = {
    id: Date.now(),
    checkDate: new Date().toISOString().split('T')[0],
    checkBy: '当前用户', // 实际应该从登录状态获取
    totalProducts: products.value.length,
    profitCount: 0,
    lossCount: 0,
    status: 'in_progress',
    createTime: new Date().toISOString()
  }
  
  inventoryChecks.value.unshift(newCheck)
  ElMessage.success('盘点记录创建成功')
}

// 查看盘点详情
const handleViewInventoryCheck = (check: InventoryCheck) => {
  // 这里应该打开盘点详情页面
  ElMessage.info('查看盘点详情功能待实现')
}

// 完成盘点
const handleCompleteInventoryCheck = (checkId: number) => {
  ElMessageBox.confirm('确定要完成此盘点吗？', '完成盘点', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'success'
  }).then(() => {
    const index = inventoryChecks.value.findIndex(c => c.id === checkId)
    if (index > -1) {
      inventoryChecks.value[index].status = 'completed'
      ElMessage.success('盘点已完成')
    }
  })
}

// 批量导入
const handleBatchImport = () => {
  ElMessage.info('批量导入功能待实现')
}

// 批量导出
const handleBatchExport = () => {
  ElMessage.info('批量导出功能待实现')
}

// 辅助函数
const getStockStatus = (product: Product) => {
  if (product.currentStock === 0) return '缺货'
  if (product.currentStock <= product.minStock) return '预警'
  return '正常'
}

const getStockTag = (product: Product) => {
  if (product.currentStock === 0) return 'danger'
  if (product.currentStock <= product.minStock) return 'warning'
  return 'success'
}

const getStockClass = (product: Product) => {
  if (product.currentStock === 0) return 'stock-out'
  if (product.currentStock <= product.minStock) return 'stock-warning'
  return 'stock-normal'
}

const getCategoryName = (categoryId: number): string => {
  // 递归查找分类名称
  const findCategory = (cats: Category[]): string | undefined => {
    for (const cat of cats) {
      if (cat.id === categoryId) return cat.name
      if (cat.children) {
        const found = findCategory(cat.children)
        if (found) return found
      }
    }
    return undefined
  }
  
  return findCategory(categories.value) || '未知分类'
}

const findCategoryPath = (categoryId: number): number[] => {
  // 递归查找分类路径
  const path: number[] = []
  
  const findPath = (cats: Category[], parentPath: number[]): boolean => {
    for (const cat of cats) {
      const currentPath = [...parentPath, cat.id]
      if (cat.id === categoryId) {
        path.push(...currentPath)
        return true
      }
      if (cat.children) {
        if (findPath(cat.children, currentPath)) return true
      }
    }
    return false
  }
  
  findPath(categories.value, [])
  return path
}

const getRecentStockLogs = (productId: number): StockLog[] => {
  return stockLogs.value
    .filter(log => log.productId === productId)
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, 5)
}

const calculateStockValue = (product: Product): number => {
  return product.currentStock * product.costPrice
}

const formatDateTime = (dateTime?: string) => {
  if (!dateTime) return '-'
  
  const date = new Date(dateTime)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatDate = (date?: string) => {
  if (!date) return '-'
  
  const d = new Date(date)
  return d.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}
</script>

<style scoped>
.stock-management {
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.header-actions {
  display: flex;
  gap: 10px;
}

/* 统计卡片样式 */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
}

.stat-icon.primary {
  background-color: #409eff;
}

.stat-icon.success {
  background-color: #67c23a;
}

.stat-icon.warning {
  background-color: #e6a23c;
}

.stat-icon.danger {
  background-color: #f56c6c;
}

.stat-info {
  flex: 1;
}

.stat-number {
  font-size: 32px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  color: #606266;
}

/* 搜索卡片样式 */
.search-card {
  margin-bottom: 20px;
}

/* 库存列表样式 */
.stock-list-card {
  margin-bottom: 20px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.table-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.table-actions {
  display: flex;
  gap: 10px;
}

.product-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.product-image {
  background-color: #f0f2f5;
}

.stock-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stock-normal {
  color: #67c23a;
  font-weight: 500;
}

.stock-warning {
  color: #e6a23c;
  font-weight: 500;
}

.stock-out {
  color: #f56c6c;
  font-weight: 500;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 商品详情样式 */
.product-detail {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-header {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 10px 0;
}

.product-detail-image {
  background-color: #f0f2f5;
}

.product-info-main h3 {
  margin: 0 0 10px 0;
  font-size: 20px;
  font-weight: 600;
  color: #333;
}

.product-basic-info {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.info-item {
  font-size: 14px;
  color: #606266;
}

.detail-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-section h4 {
  margin: 0 0 15px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.stock-details,
.basic-details {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.detail-group {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 200px;
}

.detail-label {
  font-weight: 500;
  color: #606266;
  min-width: 100px;
}

.detail-value {
  color: #303133;
}

.stock-value {
  font-weight: 600;
  font-size: 16px;
}

/* 库存表单样式 */
.stock-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.stock-form-header {
  padding: 10px 0;
  border-bottom: 1px solid #ebeef5;
}

.stock-form-header h4 {
  margin: 0 0 5px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.stock-form-header p {
  margin: 0;
  color: #606266;
}

/* 盘点记录样式 */
.inventory-check {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.check-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.check-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.profit-count {
  color: #67c23a;
  font-weight: 500;
}

.loss-count {
  color: #f56c6c;
  font-weight: 500;
}

/* 响应式设计 */
@media screen and (max-width: 768px) {
  .stock-management {
    padding: 10px;
  }
  
  .header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .stats-cards {
    grid-template-columns: 1fr;
  }
  
  .product-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }
  
  .detail-content {
    flex-direction: column;
  }
  
  .detail-group {
    min-width: 100%;
  }
  
  .stock-details,
  .basic-details {
    flex-direction: column;
    gap: 10px;
  }
  
  .check-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .table-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .pagination {
    justify-content: center;
  }
}