<template>
  <div class="client-info">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1>信息查询</h1>
        <div class="header-actions">
          <el-button type="primary" @click="goToClientHome">返回首页</el-button>
        </div>
      </div>
    </div>

    <!-- 导航标签页 -->
    <el-tabs v-model="activeTab" type="card" class="info-tabs">
      <!-- 门店信息 -->
      <el-tab-pane label="门店信息" name="stores">
        <div class="stores-content">
          <div class="search-box">
            <el-input
              v-model="storeSearchKeyword"
              placeholder="搜索门店名称或地址"
              clearable
              prefix-icon="Search"
            />
            <div class="sort-options" style="margin-top: 10px;">
              <span>排序方式：</span>
              <el-radio-group v-model="storeSortBy" size="small">
                <el-radio-button label="rating">评分最高</el-radio-button>
                <el-radio-button label="distance">距离最近</el-radio-button>
                <el-radio-button label="reviews">评价最多</el-radio-button>
              </el-radio-group>
            </div>
          </div>

          <div class="store-list">
            <el-card
              v-for="store in sortedStores"
              :key="store.id"
              class="store-card"
              :body-style="{ padding: '0' }"
            >
              <div class="store-header">
                <div class="store-banner">
                  <el-image :src="store.banner || ''" fit="cover">
                    <template #error>
                      <div class="image-placeholder">门店图片</div>
                    </template>
                  </el-image>
                </div>
                <div class="store-info-overlay">
                <h3 class="store-name">{{ store.name }}</h3>
                <div class="store-distance" v-if="store.distance">
                  <el-icon><Location /></el-icon> 距离 {{ store.distance }}km
                </div>
                <div class="store-rating">
                  <el-rate
                    v-model="store.rating"
                    disabled
                    :texts="['', '', '', '', '']"
                    show-score
                    score-template="{{ value }}分"
                  />
                  <span class="review-count">({{ store.reviewCount }}条评价)</span>
                </div>
              </div>
              </div>

              <div class="store-body">
                <div class="store-details">
                  <div class="detail-item">
                    <el-icon class="icon"><LocationFilled /></el-icon>
                    <span class="detail-label">地址：</span>
                    <span class="detail-value">{{ store.address }}</span>
                  </div>
                  <div class="detail-item">
                    <el-icon class="icon"><PhoneFilled /></el-icon>
                    <span class="detail-label">电话：</span>
                    <span class="detail-value phone-number">{{ store.phone }}</span>
                  </div>
                  <div class="detail-item">
                    <el-icon class="icon"><Timer /></el-icon>
                    <span class="detail-label">营业时间：</span>
                    <span class="detail-value">{{ store.businessHours }}</span>
                  </div>
                  <div class="detail-item">
                    <el-icon class="icon"><TrendCharts /></el-icon>
                    <span class="detail-label">特色服务：</span>
                    <span class="detail-value tags">
                      <el-tag size="small" v-for="tag in store.tags" :key="tag">{{ tag }}</el-tag>
                    </span>
                  </div>
                </div>

                <div class="store-map">
                  <el-image :src="store.mapImage || ''" fit="cover" class="map-image">
                    <template #error>
                      <div class="map-placeholder">地图加载中...</div>
                    </template>
                  </el-image>
                  <el-button type="primary" size="small" class="navigate-btn" @click="navigateToStore(store)">
                    <el-icon><Location /></el-icon> 导航到店
                  </el-button>
                </div>
              </div>

              <div class="store-footer">
                <el-button type="text" @click="viewStoreServices(store.id)">查看服务项目</el-button>
                <el-button type="text" @click="viewStoreReviews(store.id)">查看客户评价</el-button>
                <el-button type="primary" @click="makeAppointment(store.id)">立即预约</el-button>
              </div>
            </el-card>
          </div>

          <div v-if="filteredStores.length === 0" class="empty-state">
            <el-empty description="暂无门店信息" />
          </div>
        </div>
      </el-tab-pane>

      <!-- 美容师信息 -->
      <el-tab-pane label="美容师信息" name="stylists">
        <div class="stylists-content">
          <div class="search-box">
            <el-input
              v-model="stylistSearchKeyword"
              placeholder="搜索美容师姓名或擅长领域"
              clearable
              prefix-icon="Search"
            />
          </div>

          <div class="filter-buttons">
            <el-radio-group v-model="stylistFilter" size="small">
              <el-radio-button label="all">全部</el-radio-button>
              <el-radio-button label="dog">擅长狗狗</el-radio-button>
              <el-radio-button label="cat">擅长猫咪</el-radio-button>
              <el-radio-button label="senior">高级美容师</el-radio-button>
            </el-radio-group>
          </div>

          <div class="stylist-grid">
            <el-card
              v-for="stylist in filteredStylists"
              :key="stylist.id"
              class="stylist-card"
              :body-style="{ padding: '0' }"
            >
              <div class="stylist-header">
                <div class="stylist-avatar">
                  <el-image :src="stylist.avatar || ''" fit="cover">
                    <template #error>
                      <div class="avatar-placeholder">{{ stylist.name.charAt(0) }}</div>
                    </template>
                  </el-image>
                </div>
                <div class="stylist-info">
                  <h3 class="stylist-name">{{ stylist.name }}</h3>
                  <div class="stylist-title">{{ stylist.title }}</div>
                  <div class="stylist-rating">
                    <el-rate
                      v-model="stylist.rating"
                      disabled
                      :max="5"
                      :texts="['', '', '', '', '']"
                      show-score
                      score-template="{{ value }}分"
                    />
                  </div>
                  <div class="stylist-status" :class="stylist.onlineStatus || 'offline'">
                    <span class="status-dot" :class="stylist.onlineStatus || 'offline'"></span>
                    <span>{{ (stylist.onlineStatus || 'offline') === 'online' ? '在线' : '离线' }}</span>
                  </div>
                  <div class="available-now" v-if="(stylist.onlineStatus || 'offline') === 'online'">
                    <el-tag size="small" type="success">可立即预约</el-tag>
                  </div>
                </div>
              </div>

              <div class="stylist-body">
                <div class="expertise-section">
                  <h4>擅长领域</h4>
                  <div class="expertise-tags">
                    <el-tag size="small" v-for="skill in stylist.expertise" :key="skill">{{ skill }}</el-tag>
                  </div>
                </div>

                <div class="experience-section">
                  <h4>工作经验</h4>
                  <p>{{ stylist.experience }}</p>
                </div>

                <div class="introduction-section">
                  <h4>个人简介</h4>
                  <p class="introduction-text">{{ stylist.introduction }}</p>
                </div>

                <div class="review-preview">
                  <h4>客户评价</h4>
                  <div v-if="stylist.reviews.length > 0" class="review-samples">
                    <div v-for="(review, index) in stylist.reviews.slice(0, 2)" :key="index" class="review-item">
                      <div class="review-content">{{ review.content }}</div>
                      <div class="review-footer">
                        <span class="reviewer">{{ review.reviewer }}</span>
                        <span class="review-time">{{ formatDate(review.date) }}</span>
                      </div>
                    </div>
                  </div>
                  <div v-else class="no-reviews">暂无评价</div>
                </div>
              </div>

              <div class="stylist-footer">
                <el-button type="text" @click="viewStylistReviews(stylist.id)">查看全部评价</el-button>
                <el-button 
                  type="primary" 
                  @click="bookStylist(stylist.id)"
                  :disabled="(stylist.onlineStatus || 'offline') !== 'online'"
                >
                  {{ (stylist.onlineStatus || 'offline') === 'online' ? '立即预约' : '离线' }}
                </el-button>
              </div>
            </el-card>
          </div>

          <div v-if="filteredStylists.length === 0" class="empty-state">
            <el-empty description="暂无美容师信息" />
          </div>
        </div>
      </el-tab-pane>

      <!-- 服务与商品价格 -->
      <el-tab-pane label="服务与价格" name="services">
        <div class="services-content">
          <div class="search-box">
            <el-input
              v-model="serviceSearchKeyword"
              placeholder="搜索服务项目或商品"
              clearable
              prefix-icon="Search"
            />
          </div>

          <div class="category-tabs">
            <el-tabs v-model="activeCategory" type="border-card" @tab-click="handleCategoryClick">
              <el-tab-pane label="美容服务" name="grooming" />
              <el-tab-pane label="洗护服务" name="washing" />
              <el-tab-pane label="健康服务" name="health" />
              <el-tab-pane label="宠物商品" name="products" />
            </el-tabs>
          </div>

          <div class="compare-section" v-if="selectedServices.length > 0">
              <div class="compare-info">
                <span>已选择 {{ selectedServices.length }} 个服务</span>
                <el-button type="primary" @click="compareServices" :disabled="selectedServices.length < 2">
                  对比服务
                </el-button>
                <el-button type="text" @click="clearServiceSelection">清除选择</el-button>
              </div>
            </div>

            <div class="service-list">
              <el-collapse v-model="activeServices">
                <el-collapse-item
                  v-for="service in filteredServices"
                  :key="service.id"
                  :title="getServiceTitle(service)"
                  :name="service.id.toString()"
                  class="service-collapse-item"
                >
                  <div class="service-header">
                    <div class="service-select">
                      <el-checkbox 
                        v-model="selectedServices" 
                        :label="service.id"
                        @change="() => toggleServiceSelection(service.id)"
                      >选择对比</el-checkbox>
                    </div>
                  </div>
                <div class="service-detail">
                  <div class="service-info">
                    <div class="service-image">
                      <el-image :src="service.image || ''" fit="cover">
                        <template #error>
                          <div class="service-image-placeholder">服务图片</div>
                        </template>
                      </el-image>
                    </div>
                    <div class="service-description">
                      <h4>{{ service.name }}</h4>
                      <p class="description-text">{{ service.description }}</p>
                      <div class="service-specs">
                        <div class="spec-item" v-for="(spec, index) in service.specs" :key="index">
                          <span class="spec-name">{{ spec.name }}:</span>
                          <span class="spec-value">{{ spec.value }}</span>
                        </div>
                      </div>
                      <div class="service-features">
                        <el-tag size="small" type="info" v-for="feature in service.features" :key="feature">{{ feature }}</el-tag>
                      </div>
                    </div>
                    <div class="service-price-section">
                      <div class="service-price">
                        <span class="currency">¥</span>
                        <span class="price">{{ service.price }}</span>
                      </div>
                      <div class="service-duration" v-if="service.duration">
                        <el-icon><Timer /></el-icon>
                        {{ service.duration }}
                      </div>
                      <el-button type="primary" @click="bookService(service.id)">立即预约</el-button>
                    </div>
                  </div>

                  <div class="service-stores" v-if="service.availableStores.length > 0">
                    <h5>提供门店</h5>
                    <div class="available-stores">
                      <el-tag size="small" v-for="store in service.availableStores" :key="store.id">
                        {{ store.name }}
                      </el-tag>
                    </div>
                  </div>

                  <div class="service-reviews" v-if="service.reviews.length > 0">
                    <h5>用户评价 ({{ service.reviews.length }})</h5>
                    <div class="review-preview-list">
                      <div v-for="(review, index) in service.reviews.slice(0, 3)" :key="index" class="review-card">
                        <div class="review-header">
                          <span class="reviewer-name">{{ review.reviewer }}</span>
                          <el-rate v-model="review.rating" disabled :max="5" show-score />
                          <span class="review-date">{{ formatDate(review.date) }}</span>
                        </div>
                        <div class="review-content">{{ review.content }}</div>
                      </div>
                    </div>
                    <el-button type="text" @click="viewServiceReviews(service.id)">查看更多评价</el-button>
                  </div>
                </div>
              </el-collapse-item>
            </el-collapse>
          </div>

          <div v-if="filteredServices.length === 0" class="empty-state">
            <el-empty description="暂无相关服务" />
          </div>
        </div>
      </el-tab-pane>
        </el-tabs>
        <!-- 服务对比对话框 -->
        <el-dialog
          v-model="serviceComparisonVisible"
          title="服务对比"
          width="80%"
          :before-close="handleCloseComparison"
        >
          <div v-if="selectedServiceDetails.length > 0" class="comparison-content">
            <div class="comparison-header">
              <div class="comparison-row">
                <div class="comparison-label">对比项目</div>
                <div 
                  v-for="(service, index) in selectedServiceDetails" 
                  :key="service.id"
                  class="comparison-value"
                >
                  <div class="service-item-header">
                    <span class="service-name">{{ service.name }}</span>
                    <el-button 
                      type="text" 
                      size="small" 
                      @click="removeFromComparison(service.id)"
                    >
                      <el-icon><Close /></el-icon>
                    </el-button>
                  </div>
                </div>
              </div>
            </div>
            <div class="comparison-body">
              <!-- 价格对比 -->
              <div class="comparison-row">
                <div class="comparison-label">价格</div>
                <div v-for="service in selectedServiceDetails" :key="service.id" class="comparison-value">
                  <span class="price-tag">¥{{ service.price }}</span>
                </div>
              </div>
              <!-- 时长对比 -->
              <div class="comparison-row">
                <div class="comparison-label">服务时长</div>
                <div v-for="service in selectedServiceDetails" :key="service.id" class="comparison-value">
                  {{ service.duration }}分钟
                </div>
              </div>
              <!-- 适用宠物类型对比 -->
              <div class="comparison-row">
                <div class="comparison-label">适用宠物类型</div>
                <div v-for="service in selectedServiceDetails" :key="service.id" class="comparison-value">
                  <el-tag size="small" v-for="type in service.petTypes" :key="type">{{ type }}</el-tag>
                </div>
              </div>
              <!-- 服务内容对比 -->
              <div class="comparison-row">
                <div class="comparison-label">服务内容</div>
                <div v-for="service in selectedServiceDetails" :key="service.id" class="comparison-value">
                  <ul class="service-content-list">
                    <li v-for="(item, index) in service.content" :key="index">{{ item }}</li>
                  </ul>
                </div>
              </div>
              <!-- 评价对比 -->
              <div class="comparison-row">
                <div class="comparison-label">客户评价</div>
                <div v-for="service in selectedServiceDetails" :key="service.id" class="comparison-value">
                  <div class="rating-info">
                    <el-rate
                      v-model="service.rating"
                      disabled
                      :texts="['', '', '', '', '']"
                      show-score
                      score-template="{{ value }}分"
                    />
                    <span class="review-count">({{ service.reviewCount }}条评价)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div v-else class="empty-comparison">
            <el-empty description="请选择需要对比的服务" />
          </div>
          <template #footer>
            <el-button @click="clearServiceSelection">清空选择</el-button>
            <el-button type="primary" @click="handleCloseComparison">关闭</el-button>
          </template>
        </el-dialog>
      </div>
    </template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElNotification, ElMessageBox, ElEmpty } from 'element-plus'
import {
  Search,
  LocationFilled,
  PhoneFilled,
  Timer,
  TrendCharts,
  Location,
  StarFilled,
  Close
} from '@element-plus/icons-vue'

const router = useRouter()

// 标签页状态
const activeTab = ref('stores')

// 门店数据
const stores = ref([
  {
    id: 1,
    name: '萌宠乐园旗舰店',
    address: '北京市朝阳区建国路88号SOHO现代城B座105',
    phone: '010-88888888',
    businessHours: '周一至周日 9:00-21:00',
    rating: 4.8,
    reviewCount: 356,
    banner: '',
    mapImage: '',
    tags: ['24小时营业', '免费停车', '提供接送', '寄养服务'],
    description: '萌宠乐园旗舰店，为您的爱宠提供专业的美容、洗护和健康服务。'
  },
  {
    id: 2,
    name: '宠爱一生分店',
    address: '北京市海淀区中关村大街1号海龙大厦5层',
    phone: '010-77777777',
    businessHours: '周一至周日 10:00-20:00',
    rating: 4.6,
    reviewCount: 218,
    banner: '',
    mapImage: '',
    tags: ['猫咪专区', '宠物用品', '健康咨询'],
    description: '宠爱一生分店，专注于为猫咪提供专业的美容和健康服务。'
  }
])

// 门店距离计算和排序
const calculateDistance = (store: any) => {
  // 模拟计算距离 - 实际项目中应使用地理位置API
  const distances = [1.2, 3.5, 2.8, 5.6, 4.3]
  return distances[store.id % distances.length]
}

// 为门店添加距离信息
const storesWithDistance = computed(() => {
  return stores.value.map(store => ({
    ...store,
    distance: calculateDistance(store)
  }))
})

// 排序方式
const storeSortBy = ref('rating') // rating, distance, reviews

// 排序后的门店列表
const sortedStores = computed(() => {
  const result = [...storesWithDistance.value]
  
  switch (storeSortBy.value) {
    case 'rating':
      return result.sort((a, b) => b.rating - a.rating)
    case 'distance':
      return result.sort((a, b) => a.distance - b.distance)
    case 'reviews':
      return result.sort((a, b) => b.reviewCount - a.reviewCount)
    default:
      return result
  }
})

// 美容师数据
const stylists = ref([
  {
    id: 1,
    name: '张三',
    title: '高级美容师',
    avatar: '',
    rating: 4.9,
    experience: '8年宠物美容经验，曾获得全国宠物美容大赛金奖',
    expertise: ['狗狗美容', '造型设计', '特殊犬种', '创意修剪'],
    introduction: '张三是我们的首席美容师，擅长各类犬种的美容造型，尤其在泰迪熊造型方面有独特的创意。',
    reviews: [
      {
        id: 1,
        content: '张师傅技术非常好，我家泰迪修剪得特别可爱，下次还来！',
        reviewer: '李先生',
        date: '2024-01-15',
        rating: 5
      },
      {
        id: 2,
        content: '服务态度很好，狗狗也很配合，剪得很满意。',
        reviewer: '王女士',
        date: '2024-01-10',
        rating: 5
      }
    ]
  },
  {
    id: 2,
    name: '李四',
    title: '美容师',
    avatar: '',
    rating: 4.7,
    experience: '5年宠物美容经验，专注猫咪美容',
    expertise: ['猫咪美容', '特殊造型', '长毛猫护理', '猫咪行为安抚'],
    introduction: '李四是专业的猫咪美容师，擅长为各种猫咪提供美容和护理服务，特别有耐心。',
    reviews: [
      {
        id: 1,
        content: '李师傅对猫咪很有耐心，我家猫咪很抗拒美容，但在这里很配合。',
        reviewer: '赵女士',
        date: '2024-01-18'
      }
    ]
  }
])

// 美容师在线状态模拟
const getStylistOnlineStatus = (id: number) => {
  // 模拟在线状态 - 实际项目中应从后端获取实时状态
  return id % 2 === 0 ? 'online' : 'offline'
}

// 美容师可用时间段
const getAvailableTimeSlots = (stylistId: number) => {
  // 模拟可用时间段 - 实际项目中应从后端获取
  const slots = [
    { date: '今天', times: ['10:00', '14:00', '16:00'] },
    { date: '明天', times: ['9:00', '11:00', '15:00', '17:00'] },
    { date: '后天', times: ['10:30', '13:30', '16:30'] }
  ]
  return slots
}

// 为美容师添加在线状态和可用时间段
const stylistsWithStatus = computed(() => {
  return stylists.value.map(stylist => ({
    ...stylist,
    onlineStatus: getStylistOnlineStatus(stylist.id),
    availableSlots: getAvailableTimeSlots(stylist.id)
  }))
})

// 服务数据
const services = ref([
  {
    id: 1,
    name: '标准美容套餐',
    category: 'grooming',
    price: 288,
    duration: '2-3小时',
    image: '',
    description: '包含洗澡、吹干、修剪毛发、修剪指甲、清理耳道等服务，为您的爱宠提供全面的美容体验。',
    specs: [
      { name: '适用犬种', value: '小型犬（5kg以下）' },
      { name: '包含项目', value: '洗澡、吹干、修剪、指甲、耳道' }
    ],
    features: ['专业洗护产品', '精致修剪', '免费接送'],
    availableStores: [
      { id: 1, name: '萌宠乐园旗舰店' },
      { id: 2, name: '宠爱一生分店' }
    ],
    reviews: [
      {
        id: 1,
        content: '服务非常专业，狗狗回来后香喷喷的，毛发修剪得很整齐。',
        reviewer: '张先生',
        date: '2024-01-19',
        rating: 5
      }
    ]
  },
  {
    id: 2,
    name: '猫咪精致洗护',
    category: 'washing',
    price: 168,
    duration: '1-2小时',
    image: '',
    description: '专为猫咪设计的洗护服务，包含洗澡、吹干、梳理毛发、修剪指甲等，让您的猫咪干净舒适。',
    specs: [
      { name: '适用猫种', value: '所有猫种' },
      { name: '包含项目', value: '洗澡、吹干、梳理、指甲' }
    ],
    features: ['猫咪专用洗护', '温和不刺激', '猫咪安抚'],
    availableStores: [
      { id: 2, name: '宠爱一生分店' }
    ],
    reviews: []
  },
  {
    id: 3,
    name: '疫苗接种服务',
    category: 'health',
    price: 120,
    duration: '30分钟',
    image: '',
    description: '提供宠物疫苗接种服务，由专业兽医操作，保障宠物健康。',
    specs: [
      { name: '疫苗类型', value: '进口疫苗' },
      { name: '服务内容', value: '健康检查、疫苗接种、术后观察' }
    ],
    features: ['专业兽医', '进口疫苗', '健康档案'],
    availableStores: [
      { id: 1, name: '萌宠乐园旗舰店' }
    ],
    reviews: []
  },
  {
    id: 4,
    name: '宠物天然粮',
    category: 'products',
    price: 198,
    image: '',
    description: '优质天然宠物粮，富含蛋白质和多种维生素，促进宠物健康成长。',
    specs: [
      { name: '规格', value: '5kg装' },
      { name: '适用年龄', value: '全年龄段' }
    ],
    features: ['天然成分', '营养均衡', '促进消化'],
    availableStores: [
      { id: 1, name: '萌宠乐园旗舰店' },
      { id: 2, name: '宠爱一生分店' }
    ],
    reviews: []
  }
])

// 搜索关键词
const storeSearchKeyword = ref('')
const stylistSearchKeyword = ref('')
const serviceSearchKeyword = ref('')

// 筛选条件
const stylistFilter = ref('all')
const activeCategory = ref('grooming')
const activeServices = ref<string[]>([])

// 服务对比功能
const selectedServices = ref<number[]>([])
const serviceComparisonVisible = ref(false)
const selectedServiceDetails = computed(() => {
  return services.value.filter(service => 
    selectedServices.value.includes(service.id)
  ).map(service => ({
    ...service,
    // 补充对比所需字段
    petTypes: service.specs?.find(s => s.name.includes('适用'))?.value?.split('、') || ['通用'],
    content: service.description.split('，'),
    reviewCount: service.reviews?.length || 0
  }))
})

const toggleServiceSelection = (serviceId: number) => {
  const index = selectedServices.value.indexOf(serviceId)
  if (index > -1) {
    selectedServices.value.splice(index, 1)
  } else {
    if (selectedServices.value.length >= 3) {
      ElMessage.warning('最多只能对比3个服务')
      return
    }
    selectedServices.value.push(serviceId)
  }
}

const compareServices = () => {
  if (selectedServices.value.length < 2) {
    ElMessage.warning('请至少选择2个服务进行对比')
    return
  }
  serviceComparisonVisible.value = true
}

const clearServiceSelection = () => {
  selectedServices.value = []
  serviceComparisonVisible.value = false
}

const getSelectedServiceDetails = () => {
  return services.value.filter(service => 
    selectedServices.value.includes(service.id)
  )
}

const removeFromComparison = (serviceId: number) => {
  const index = selectedServices.value.indexOf(serviceId)
  if (index > -1) {
    selectedServices.value.splice(index, 1)
  }
}

const handleCloseComparison = () => {
  serviceComparisonVisible.value = false
}

// 计算属性
const filteredStores = computed(() => {
  if (!storeSearchKeyword.value) {
    return stores.value
  }
  const keyword = storeSearchKeyword.value.toLowerCase()
  return stores.value.filter(store => 
    store.name.toLowerCase().includes(keyword) ||
    store.address.toLowerCase().includes(keyword) ||
    store.tags.some(tag => tag.toLowerCase().includes(keyword))
  )
})

const filteredStylists = computed(() => {
  let result = stylists.value
  
  // 按关键词筛选
  if (stylistSearchKeyword.value) {
    const keyword = stylistSearchKeyword.value.toLowerCase()
    result = result.filter(stylist => 
      stylist.name.toLowerCase().includes(keyword) ||
      stylist.title.toLowerCase().includes(keyword) ||
      stylist.expertise.some(skill => skill.toLowerCase().includes(keyword)) ||
      stylist.introduction.toLowerCase().includes(keyword)
    )
  }
  
  // 按类型筛选
  if (stylistFilter.value !== 'all') {
    result = result.filter(stylist => {
      if (stylistFilter.value === 'dog') {
        return stylist.expertise.some(skill => skill.includes('狗'))
      } else if (stylistFilter.value === 'cat') {
        return stylist.expertise.some(skill => skill.includes('猫'))
      } else if (stylistFilter.value === 'senior') {
        return stylist.title.includes('高级')
      }
      return true
    })
  }
  
  return result
})

const filteredServices = computed(() => {
  let result = services.value
  
  // 按分类筛选
  result = result.filter(service => service.category === activeCategory.value)
  
  // 按关键词筛选
  if (serviceSearchKeyword.value) {
    const keyword = serviceSearchKeyword.value.toLowerCase()
    result = result.filter(service => 
      service.name.toLowerCase().includes(keyword) ||
      service.description.toLowerCase().includes(keyword) ||
      service.features.some(feature => feature.toLowerCase().includes(keyword))
    )
  }
  
  return result
})

// 方法
const navigateToStore = (store: any) => {
  ElMessage.info(`正在导航到${store.name}...`)
  // 实际项目中这里可以调用地图API
  console.log('导航到门店:', store.name, store.address)
}

const viewStoreServices = (storeId: number) => {
  ElMessage.info('查看门店服务功能开发中...')
}

const viewStoreReviews = (storeId: number) => {
  ElMessage.info('查看门店评价功能开发中...')
}

const makeAppointment = (storeId: number) => {
  router.push({
    path: '/client/appointment',
    query: { storeId: storeId.toString() }
  })
}

const viewStylistReviews = (stylistId: number) => {
  ElMessage.info('查看美容师评价功能开发中...')
}

const bookStylist = (stylistId: number) => {
  router.push({
    path: '/client/appointment',
    query: { stylistId: stylistId.toString() }
  })
}

const handleCategoryClick = () => {
  // 切换分类时重置展开的服务
  activeServices.value = []
}

const getServiceTitle = (service: any) => {
  return `${service.name} - ¥${service.price} ${service.duration ? '(' + service.duration + ')' : ''}`
}

const bookService = (serviceId: number) => {
  router.push({
    path: '/client/appointment',
    query: { serviceId: serviceId.toString() }
  })
}

const viewServiceReviews = (serviceId: number) => {
  ElMessage.info('查看服务评价功能开发中...')
}

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN')
}

const goToClientHome = () => {
  router.push('/client')
}

// 页面加载
onMounted(() => {
  console.log('信息查询页面加载完成')
})
</script>

<style scoped>
.client-info {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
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

.info-tabs {
  margin-top: 20px;
}

/* 门店距离样式 */
  .store-distance {
    display: flex;
    align-items: center;
    color: #409EFF;
    font-size: 14px;
    margin: 5px 0;
  }
  
  .sort-options {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  
  /* 美容师在线状态 */
  .stylist-status {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 14px;
    margin-top: 5px;
  }
  
  .status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    display: inline-block;
  }
  
  .status-dot.online {
    background-color: #67c23a;
  }
  
  .status-dot.offline {
    background-color: #909399;
  }
  
  .stylist-status.online {
    color: #67c23a;
  }
  
  .stylist-status.offline {
    color: #909399;
  }
  
  .available-now {
    margin-top: 5px;
  }
  
  /* 服务对比样式 */
  .compare-section {
    background-color: #f5f7fa;
    padding: 15px;
    margin-bottom: 20px;
    border-radius: 4px;
  }
  
  .compare-info {
    display: flex;
    align-items: center;
    gap: 15px;
  }
  
  .service-header {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 10px;
  }
  
  .service-select {
    display: flex;
    align-items: center;
  }
  
  /* 门店信息样式 */
  .stores-content {
    padding: 20px 0;
  }

.search-box {
  margin-bottom: 20px;
}

.store-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.store-card {
  overflow: hidden;
  transition: all 0.3s;
}

.store-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.store-header {
  position: relative;
  height: 200px;
}

.store-banner {
  width: 100%;
  height: 100%;
}

.store-banner img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  background-color: #f0f0f0;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #909399;
  font-size: 20px;
}

.store-info-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
  padding: 20px;
  color: white;
}

.store-name {
  margin: 0 0 10px 0;
  font-size: 24px;
}

.store-rating {
  display: flex;
  align-items: center;
  gap: 10px;
}

.review-count {
  font-size: 14px;
  opacity: 0.8;
}

.store-body {
  padding: 20px;
  display: flex;
  gap: 20px;
}

.store-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.detail-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.detail-item .icon {
  color: #409eff;
  margin-top: 2px;
}

.detail-label {
  font-weight: bold;
  color: #303133;
  min-width: 70px;
}

.detail-value {
  color: #606266;
  flex: 1;
}

.phone-number {
  color: #409eff;
  cursor: pointer;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.store-map {
  width: 300px;
  height: 200px;
  position: relative;
  border-radius: 4px;
  overflow: hidden;
}

.map-image {
  width: 100%;
  height: 100%;
}

.map-placeholder {
  width: 100%;
  height: 100%;
  background-color: #f0f0f0;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #909399;
}

.navigate-btn {
  position: absolute;
  bottom: 10px;
  right: 10px;
}

.store-footer {
  padding: 15px 20px;
  background-color: #f5f7fa;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  border-top: 1px solid #ebeef5;
}

/* 美容师信息样式 */
.stylists-content {
  padding: 20px 0;
}

.filter-buttons {
  margin-bottom: 20px;
}

.stylist-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}

.stylist-card {
  overflow: hidden;
  transition: all 0.3s;
}

.stylist-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stylist-header {
  padding: 20px;
  display: flex;
  gap: 20px;
  border-bottom: 1px solid #ebeef5;
}

.stylist-avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.stylist-avatar img {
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
  font-size: 32px;
  font-weight: bold;
}

.stylist-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
}

.stylist-name {
  margin: 0;
  font-size: 20px;
  color: #303133;
}

.stylist-title {
  color: #606266;
  font-size: 14px;
}

.stylist-body {
  padding: 20px;
}

.expertise-section,
.experience-section,
.introduction-section,
.review-preview {
  margin-bottom: 20px;
}

.stylist-body h4 {
  margin: 0 0 10px 0;
  color: #303133;
  font-size: 16px;
}

.expertise-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.experience-section p,
.introduction-text {
  margin: 0;
  color: #606266;
  line-height: 1.6;
}

.review-samples {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.review-item {
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.review-content {
  color: #303133;
  margin-bottom: 5px;
  line-height: 1.5;
}

.review-footer {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #909399;
}

.no-reviews {
  color: #909399;
  font-size: 14px;
  text-align: center;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.stylist-footer {
  padding: 15px 20px;
  background-color: #f5f7fa;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  border-top: 1px solid #ebeef5;
}

/* 服务与价格样式 */
.services-content {
  padding: 20px 0;
}

.category-tabs {
  margin-bottom: 20px;
}

.service-collapse-item {
  margin-bottom: 15px;
}

.service-detail {
  padding: 20px 0;
}

.service-info {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.service-image {
  width: 200px;
  height: 150px;
  flex-shrink: 0;
  border-radius: 4px;
  overflow: hidden;
}

.service-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.service-image-placeholder {
  width: 100%;
  height: 100%;
  background-color: #f0f0f0;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #909399;
}

.service-description {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.service-description h4 {
  margin: 0;
  color: #303133;
  font-size: 18px;
}

.description-text {
  margin: 0;
  color: #606266;
  line-height: 1.6;
}

.service-specs {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
}

.spec-item {
  display: flex;
  gap: 5px;
}

.spec-name {
  font-weight: bold;
  color: #303133;
}

.spec-value {
  color: #606266;
}

.service-features {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.service-price-section {
  width: 200px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 15px;
  text-align: center;
}

.service-price {
  display: flex;
  align-items: baseline;
  gap: 5px;
}

.currency {
  font-size: 20px;
  color: #f56c6c;
}

.price {
  font-size: 32px;
  font-weight: bold;
  color: #f56c6c;
}

.service-duration {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #606266;
}

.service-stores,
.service-reviews {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

.service-stores h5,
.service-reviews h5 {
  margin: 0 0 10px 0;
  color: #303133;
}

.available-stores {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.review-preview-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.review-card {
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.reviewer-name {
  font-weight: bold;
  color: #303133;
}

.review-date {
  font-size: 12px;
  color: #909399;
}

.review-card .review-content {
  color: #606266;
  line-height: 1.6;
}

/* 空状态 */
.empty-state {
  padding: 50px 0;
  text-align: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .store-body {
    flex-direction: column;
  }
  
  .store-map {
    width: 100%;
  }
  
  .stylist-grid {
    grid-template-columns: 1fr;
  }
  
  .service-info {
    flex-direction: column;
  }
  
  .service-image,
  .service-price-section {
    width: 100%;
  }
  
  .service-price-section {
    flex-direction: row;
    justify-content: space-around;
  }
}
  /* 服务对比相关样式 */
  .comparison-content {
    overflow-x: auto;
  }
  
  .comparison-row {
    display: flex;
    border-bottom: 1px solid #ebeef5;
    padding: 15px 0;
  }
  
  .comparison-label {
    flex: 0 0 100px;
    font-weight: bold;
    color: #303133;
  }
  
  .comparison-value {
    flex: 1;
    padding: 0 15px;
    border-left: 1px solid #ebeef5;
    min-width: 200px;
  }
  
  .service-item-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
  }
  
  .service-name {
    font-weight: bold;
    color: #303133;
  }
  
  .price-tag {
    font-size: 18px;
    font-weight: bold;
    color: #f56c6c;
  }
  
  .service-content-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  
  .service-content-list li {
    padding: 3px 0;
    color: #606266;
  }
  
  .rating-info {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  
  .review-count {
    color: #909399;
    font-size: 14px;
  }
  
  .empty-comparison {
    text-align: center;
    padding: 40px 0;
  }
  
  .comparison-header .comparison-label {
    color: #909399;
  }
  
  .comparison-body .comparison-row:last-child {
    border-bottom: none;
  }
</style>