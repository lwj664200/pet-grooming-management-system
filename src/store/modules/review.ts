import { defineStore } from 'pinia'
import type {
  ReviewRecord,
  ReviewStatus,
  ReviewStatistics,
  EmployeeRating,
  ReviewQueryParams,
  ReviewDimensionConfig,
  ReviewAnalysisParams
} from '@/types/review'

// 模拟的评价维度配置
const mockReviewDimensions: ReviewDimensionConfig[] = [
  { id: 'beauty', name: '美容效果', description: '评价宠物美容的效果', isActive: true, order: 1, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'service', name: '服务态度', description: '评价员工的服务态度', isActive: true, order: 2, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'environment', name: '环境卫生', description: '评价店面的环境和卫生', isActive: true, order: 3, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'price', name: '性价比', description: '评价服务的性价比', isActive: true, order: 4, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' }
]

// 模拟评价记录数据
const generateMockReviews = (): ReviewRecord[] => {
  const reviews: ReviewRecord[] = []
  const employees = [
    { id: 'emp001', name: '张明' },
    { id: 'emp002', name: '李华' },
    { id: 'emp003', name: '王芳' }
  ]
  const customers = [
    { id: 'cust001', name: '陈先生', avatar: 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png' },
    { id: 'cust002', name: '林女士', avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png' },
    { id: 'cust003', name: '张先生', avatar: 'https://cube.elemecdn.com/1/8e/3e7be59a8800b2b538399b2558da33png.png' }
  ]
  const pets = [
    { id: 'pet001', name: '小白' },
    { id: 'pet002', name: '小黑' },
    { id: 'pet003', name: '旺财' },
    { id: 'pet004', name: '小花' }
  ]
  
  const statuses = Object.values(ReviewStatus)
  const contents = [
    '服务非常好，宠物美容师很专业，狗狗剪得特别漂亮！',
    '环境干净整洁，员工态度热情，下次还会再来。',
    '价格有点贵，但是效果确实不错，性价比一般。',
    '等待时间有点长，但服务质量很好，理解节假日忙。',
    '非常满意的一次体验，狗狗回家后特别开心！',
    '美容效果一般，没有达到预期，希望下次能改进。'
  ]
  
  const generateDate = (daysAgo: number) => {
    const date = new Date()
    date.setDate(date.getDate() - daysAgo)
    return date.toISOString()
  }
  
  for (let i = 1; i <= 50; i++) {
    const customer = customers[Math.floor(Math.random() * customers.length)]
    const employee = employees[Math.floor(Math.random() * employees.length)]
    const pet = pets[Math.floor(Math.random() * pets.length)]
    const rating = Math.floor(Math.random() * 5) + 1 // 1-5星
    
    // 生成各维度评分
    const dimensions = mockReviewDimensions.map(dim => ({
      id: dim.id,
      name: dim.name,
      score: rating + (Math.random() > 0.7 ? (Math.random() > 0.5 ? 1 : -1) : 0),
      // 确保维度评分在1-5之间
      score: Math.max(1, Math.min(5, rating + (Math.random() > 0.7 ? (Math.random() > 0.5 ? 1 : -1) : 0)))
    }))
    
    const hasImages = Math.random() > 0.5
    const imageCount = hasImages ? Math.floor(Math.random() * 3) + 1 : 0
    const images = []
    
    for (let j = 0; j < imageCount; j++) {
      images.push({
        id: `img_${i}_${j}`,
        url: `https://picsum.photos/seed/${i}_${j}/400/300`,
        petId: pet.id,
        createdAt: generateDate(Math.floor(Math.random() * 30))
      })
    }
    
    const isProcessed = Math.random() > 0.3
    const isAnonymous = Math.random() > 0.8
    
    reviews.push({
      id: `review_${i}`,
      orderId: `order_${1000 + i}`,
      customerId: customer.id,
      customerName: isAnonymous ? '匿名用户' : customer.name,
      customerAvatar: isAnonymous ? undefined : customer.avatar,
      petId: pet.id,
      petName: pet.name,
      employeeId: employee.id,
      employeeName: employee.name,
      appointmentId: `appt_${2000 + i}`,
      rating,
      dimensions,
      content: contents[Math.floor(Math.random() * contents.length)],
      images,
      isAnonymous,
      status: isProcessed ? ReviewStatus.PROCESSED : ReviewStatus.PENDING,
      response: isProcessed && Math.random() > 0.3 ? '感谢您的评价，我们会继续努力提供更好的服务！' : undefined,
      respondedAt: isProcessed && Math.random() > 0.3 ? generateDate(Math.floor(Math.random() * 7)) : undefined,
      respondedBy: isProcessed && Math.random() > 0.3 ? 'admin' : undefined,
      createdAt: generateDate(Math.floor(Math.random() * 90)),
      updatedAt: generateDate(Math.floor(Math.random() * 90))
    })
  }
  
  return reviews
}

export const useReviewStore = defineStore('review', {
  state: () => ({
    reviews: [] as ReviewRecord[],
    reviewDimensions: [...mockReviewDimensions],
    statistics: null as ReviewStatistics | null,
    employeeRatings: [] as EmployeeRating[],
    currentPage: 1,
    pageSize: 10,
    total: 0,
    loading: false,
    error: null as string | null
  }),
  
  getters: {
    // 获取当前页的评价数据
    currentPageReviews: (state) => {
      const start = (state.currentPage - 1) * state.pageSize
      const end = start + state.pageSize
      return state.reviews.slice(start, end)
    },
    
    // 获取待处理的评价数量
    pendingReviewsCount: (state) => {
      return state.reviews.filter(r => r.status === ReviewStatus.PENDING).length
    },
    
    // 获取已处理的评价数量
    processedReviewsCount: (state) => {
      return state.reviews.filter(r => r.status === ReviewStatus.PROCESSED).length
    },
    
    // 获取包含图片的评价
    reviewsWithImages: (state) => {
      return state.reviews.filter(r => r.images && r.images.length > 0)
    },
    
    // 获取匿名评价
    anonymousReviews: (state) => {
      return state.reviews.filter(r => r.isAnonymous)
    }
  },
  
  actions: {
    // 模拟API请求延迟
    async delay(ms: number = 500) {
      return new Promise(resolve => setTimeout(resolve, ms))
    },
    
    // 获取评价列表
    async fetchReviews(params?: ReviewQueryParams) {
      this.loading = true
      this.error = null
      
      try {
        await this.delay()
        
        // 初始化数据（在实际项目中，这里应该从API获取数据）
        if (this.reviews.length === 0) {
          this.reviews = generateMockReviews()
        }
        
        // 应用筛选条件
        let filteredReviews = [...this.reviews]
        
        if (params) {
          if (params.employeeId) {
            filteredReviews = filteredReviews.filter(r => r.employeeId === params.employeeId)
          }
          
          if (params.customerId) {
            filteredReviews = filteredReviews.filter(r => r.customerId === params.customerId)
          }
          
          if (params.petId) {
            filteredReviews = filteredReviews.filter(r => r.petId === params.petId)
          }
          
          if (params.minRating) {
            filteredReviews = filteredReviews.filter(r => r.rating >= params.minRating!)
          }
          
          if (params.maxRating) {
            filteredReviews = filteredReviews.filter(r => r.rating <= params.maxRating!)
          }
          
          if (params.status) {
            if (Array.isArray(params.status)) {
              filteredReviews = filteredReviews.filter(r => params.status!.includes(r.status))
            } else {
              filteredReviews = filteredReviews.filter(r => r.status === params.status)
            }
          }
          
          if (params.startDate) {
            filteredReviews = filteredReviews.filter(r => r.createdAt >= params.startDate!)
          }
          
          if (params.endDate) {
            filteredReviews = filteredReviews.filter(r => r.createdAt <= params.endDate!)
          }
          
          if (params.isAnonymous !== undefined) {
            filteredReviews = filteredReviews.filter(r => r.isAnonymous === params.isAnonymous)
          }
          
          if (params.hasImage) {
            filteredReviews = filteredReviews.filter(r => r.images && r.images.length > 0)
          }
          
          if (params.keyword) {
            const keyword = params.keyword.toLowerCase()
            filteredReviews = filteredReviews.filter(
              r => r.content.toLowerCase().includes(keyword) || 
                   r.customerName.toLowerCase().includes(keyword) ||
                   r.petName.toLowerCase().includes(keyword) ||
                   r.employeeName.toLowerCase().includes(keyword)
            )
          }
        }
        
        // 排序：最新的在前
        filteredReviews.sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        
        this.total = filteredReviews.length
        this.reviews = filteredReviews
        this.currentPage = params?.page || 1
        this.pageSize = params?.pageSize || 10
      } catch (err) {
        this.error = '获取评价列表失败'
        console.error('Failed to fetch reviews:', err)
      } finally {
        this.loading = false
      }
    },
    
    // 获取评价统计数据
    async fetchReviewStatistics() {
      this.loading = true
      this.error = null
      
      try {
        await this.delay()
        
        // 初始化数据
        if (this.reviews.length === 0) {
          this.reviews = generateMockReviews()
        }
        
        // 计算统计数据
        const totalReviews = this.reviews.length
        const averageRating = totalReviews > 0
          ? this.reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
          : 0
        
        // 星级分布
        const ratingDistribution: { [key: string]: number } = {
          '1': 0, '2': 0, '3': 0, '4': 0, '5': 0
        }
        
        // 维度得分统计
        const dimensionCounts: { [key: string]: number } = {}
        const dimensionScores: { [key: string]: number } = {}
        
        this.reviews.forEach(review => {
          // 统计星级分布
          ratingDistribution[review.rating.toString()]++
          
          // 统计各维度得分
          review.dimensions.forEach(dim => {
            dimensionCounts[dim.id] = (dimensionCounts[dim.id] || 0) + 1
            dimensionScores[dim.id] = (dimensionScores[dim.id] || 0) + dim.score
          })
        })
        
        // 计算各维度平均分
        Object.keys(dimensionScores).forEach(dimId => {
          dimensionScores[dimId] = dimensionScores[dimId] / dimensionCounts[dimId]
        })
        
        // 获取最近的10条评价
        const recentReviews = [...this.reviews]
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 10)
        
        // 生成近6个月的趋势数据
        const monthlyTrend = []
        const now = new Date()
        
        for (let i = 5; i >= 0; i--) {
          const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1)
          const monthStr = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}`
          
          const monthReviews = this.reviews.filter(r => r.createdAt.startsWith(monthStr))
          const monthAverageRating = monthReviews.length > 0
            ? monthReviews.reduce((sum, r) => sum + r.rating, 0) / monthReviews.length
            : 0
          
          monthlyTrend.push({
            month: monthStr,
            count: monthReviews.length,
            averageRating: monthAverageRating
          })
        }
        
        this.statistics = {
          totalReviews,
          averageRating,
          ratingDistribution,
          dimensionScores,
          recentReviews,
          monthlyTrend
        }
      } catch (err) {
        this.error = '获取评价统计失败'
        console.error('Failed to fetch review statistics:', err)
      } finally {
        this.loading = false
      }
    },
    
    // 获取员工评分排名
    async fetchEmployeeRatings() {
      this.loading = true
      this.error = null
      
      try {
        await this.delay()
        
        // 初始化数据
        if (this.reviews.length === 0) {
          this.reviews = generateMockReviews()
        }
        
        // 按员工分组计算评分
        const employeeMap = new Map<string, { employeeName: string, totalReviews: number, totalRating: number, dimensionScores: { [key: string]: number } }>()
        
        this.reviews.forEach(review => {
          if (!employeeMap.has(review.employeeId)) {
            employeeMap.set(review.employeeId, {
              employeeName: review.employeeName,
              totalReviews: 0,
              totalRating: 0,
              dimensionScores: {}
            })
          }
          
          const empData = employeeMap.get(review.employeeId)! as any
          empData.totalReviews++
          empData.totalRating += review.rating
          
          // 累计各维度评分
          review.dimensions.forEach(dim => {
            if (!empData.dimensionScores[dim.id]) {
              empData.dimensionScores[dim.id] = { total: 0, count: 0, name: dim.name }
            }
            empData.dimensionScores[dim.id].total += dim.score
            empData.dimensionScores[dim.id].count++
          })
        })
        
        // 计算平均评分和排名
        const ratings: EmployeeRating[] = []
        
        employeeMap.forEach((data, employeeId) => {
          const averageRating = data.totalReviews > 0 ? data.totalRating / data.totalReviews : 0
          
          // 计算各维度平均分
          const dimensionAverages: { [key: string]: number } = {}
          Object.entries(data.dimensionScores).forEach(([dimId, dimData]) => {
            dimensionAverages[dimId] = dimData.total / dimData.count
          })
          
          ratings.push({
            employeeId,
            employeeName: data.employeeName,
            totalReviews: data.totalReviews,
            averageRating,
            dimensionScores: dimensionAverages,
            rank: 0 // 稍后设置
          })
        })
        
        // 按平均评分降序排序
        ratings.sort((a, b) => b.averageRating - a.averageRating)
        
        // 设置排名
        ratings.forEach((rating, index) => {
          rating.rank = index + 1
        })
        
        this.employeeRatings = ratings
      } catch (err) {
        this.error = '获取员工评分失败'
        console.error('Failed to fetch employee ratings:', err)
      } finally {
        this.loading = false
      }
    },
    
    // 回复评价
    async replyReview(reviewId: string, response: string) {
      this.loading = true
      this.error = null
      
      try {
        await this.delay()
        
        const review = this.reviews.find(r => r.id === reviewId)
        if (!review) {
          throw new Error('评价不存在')
        }
        
        // 更新评价
        review.response = response
        review.respondedAt = new Date().toISOString()
        review.respondedBy = 'admin' // 这里应该是当前登录用户
        review.status = ReviewStatus.PROCESSED
        review.updatedAt = new Date().toISOString()
        
        return true
      } catch (err) {
        this.error = '回复评价失败'
        console.error('Failed to reply to review:', err)
        return false
      } finally {
        this.loading = false
      }
    },
    
    // 更新评价状态
    async updateReviewStatus(reviewId: string, status: ReviewStatus) {
      this.loading = true
      this.error = null
      
      try {
        await this.delay()
        
        const review = this.reviews.find(r => r.id === reviewId)
        if (!review) {
          throw new Error('评价不存在')
        }
        
        review.status = status
        review.updatedAt = new Date().toISOString()
        
        return true
      } catch (err) {
        this.error = '更新评价状态失败'
        console.error('Failed to update review status:', err)
        return false
      } finally {
        this.loading = false
      }
    },
    
    // 获取评价分析数据
    async fetchReviewAnalysis(params: ReviewAnalysisParams) {
      this.loading = true
      this.error = null
      
      try {
        await this.delay()
        
        // 初始化数据
        if (this.reviews.length === 0) {
          this.reviews = generateMockReviews()
        }
        
        // 筛选指定时间范围的评价
        let filteredReviews = this.reviews.filter(
          r => r.createdAt >= params.startDate && r.createdAt <= params.endDate
        )
        
        // 按员工筛选
        if (params.employeeId) {
          filteredReviews = filteredReviews.filter(r => r.employeeId === params.employeeId)
        }
        
        // 按维度筛选（如果指定）
        let dimensionName = ''
        if (params.dimensionId) {
          const dimension = this.reviewDimensions.find(d => d.id === params.dimensionId)
          dimensionName = dimension?.name || ''
        }
        
        // 计算分析数据
        const analysisData = {
          totalReviews: filteredReviews.length,
          averageRating: filteredReviews.length > 0
            ? filteredReviews.reduce((sum, r) => sum + r.rating, 0) / filteredReviews.length
            : 0,
          ratingDistribution: {
            '1': 0, '2': 0, '3': 0, '4': 0, '5': 0
          },
          dimensionScores: {},
          dimensionName
        }
        
        // 统计星级分布和维度得分
        const dimensionCounts: { [key: string]: number } = {}
        
        filteredReviews.forEach(review => {
          analysisData.ratingDistribution[review.rating.toString()]++
          
          review.dimensions.forEach(dim => {
            // 如果指定了维度，则只统计该维度
            if (!params.dimensionId || dim.id === params.dimensionId) {
              dimensionCounts[dim.id] = (dimensionCounts[dim.id] || 0) + 1
              analysisData.dimensionScores[dim.id] = 
                (analysisData.dimensionScores[dim.id] || 0) + dim.score
            }
          })
        })
        
        // 计算各维度平均分
        Object.keys(analysisData.dimensionScores).forEach(dimId => {
          analysisData.dimensionScores[dimId] = 
            analysisData.dimensionScores[dimId] / dimensionCounts[dimId]
        })
        
        return analysisData
      } catch (err) {
        this.error = '获取评价分析数据失败'
        console.error('Failed to fetch review analysis:', err)
        return null
      } finally {
        this.loading = false
      }
    }
  }
})