// 商品分类类型
export interface Category {
  id: number
  name: string
  parentId?: number
  level: number
  description?: string
  createdAt: string
  updatedAt: string
}

// 商品信息类型
export interface Product {
  id: number
  name: string
  categoryId: number
  categoryName: string
  type: 'shampoo' | 'tool' | 'consumable' | 'other'
  unit: string
  purchasePrice: number
  salePrice: number
  currentStock: number
  minStockThreshold: number
  description?: string
  brand?: string
  supplierId?: number
  supplierName?: string
  createdAt: string
  updatedAt: string
}

// 库存变动记录类型
export interface InventoryRecord {
  id: number
  productId: number
  productName: string
  type: 'in' | 'out'
  quantity: number
  unitPrice?: number
  totalAmount?: number
  reason: string
  relatedOrderId?: number
  relatedOrderType?: 'appointment' | 'sale'
  operatedBy: string
  createdAt: string
}

// 盘点记录类型
export interface InventoryCheck {
  id: number
  checkDate: string
  operator: string
  status: 'pending' | 'completed'
  differenceAmount: number
  notes?: string
  createdAt: string
  updatedAt: string
}

// 盘点明细类型
export interface InventoryCheckDetail {
  id: number
  checkId: number
  productId: number
  productName: string
  systemStock: number
  actualStock: number
  difference: number
  unitPrice: number
  differenceAmount: number
  notes?: string
}