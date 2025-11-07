<template>
  <div class="review-management">
    <div class="header">
      <h2>客户评价系统</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleExportReviews">
          <el-icon><Download /></el-icon>导出评价数据
        </el-button>
        <el-button @click="handleRefresh">
          <el-icon><Refresh /></el-icon>刷新数据
        </el-button>
      </div>
    </div>

    <!-- 选项卡 -->
    <el-tabs v-model="activeTab" class="review-tabs" @tab-click="handleTabChange">
      <!-- 评价列表 -->
      <el-tab-pane label="评价列表" name="reviews">
        <div class="review-list-container">
          <!-- 筛选条件 -->
          <el-card class="filter-card">
            <el-form :model="reviewFilter" :inline="true" label-width="80px">
              <el-form-item label="评价状态">
                <el-select v-model="reviewFilter.status" placeholder="请选择状态">
                  <el-option label="全部" value="" />
                  <el-option label="已回复" value="replied" />
                  <el-option label="未回复" value="pending" />
                </el-select>
              </el-form-item>
              <el-form-item label="服务人员">
                <el-select v-model="reviewFilter.employeeId" placeholder="请选择服务人员">
                  <el-option label="全部" value="" />
                  <el-option 
                    v-for="employee in employeeList" 
                    :key="employee.id" 
                    :label="employee.name" 
                    :value="employee.id"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="评分范围">
                <el-rate
                  v-model="reviewFilter.minScore"
                  :max="5"
                  :texts="['1星', '2星', '3星', '4星', '5星']"
                  show-score
                  show-text
                  style="width: 200px;"
                />
              </el-form-item>
              <el-form-item label="评价时间">
                <el-date-picker
                  v-model="reviewFilter.dateRange"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  style="width: 300px;"
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleSearchReviews">查询</el-button>
                <el-button @click="handleResetReviews">重置</el-button>
              </el-form-item>
            </el-form>
          </el-card>

          <!-- 评价列表 -->
          <el-table
            v-loading="reviewsLoading"
            :data="filteredReviews"
            style="width: 100%"
            border
            @selection-change="handleSelectionChange"
          >
            <el-table-column type="selection" width="55" />
            <el-table-column prop="id" label="评价ID" width="80" />
            <el-table-column prop="orderId" label="订单号" width="120" />
            <el-table-column prop="customerName" label="客户姓名" width="100" />
            <el-table-column prop="petName" label="宠物名称" width="100" />
            <el-table-column label="综合评分" width="120">
              <template #default="scope">
                <div class="review-score">
                  <el-rate
                    v-model="scope.row.overallScore"
                    :max="5"
                    disabled
                    style="margin-right: 5px;"
                  />
                  <span class="score-value">{{ scope.row.overallScore }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="评价内容" min-width="200" show-overflow-tooltip>
              <template #default="scope">
                <div class="review-content" @click="handleViewReviewDetail(scope.row)">
                  {{ scope.row.content }}
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="employeeName" label="服务人员" width="100" />

            <el-table-column prop="status" label="状态" width="80">
              <template #default="scope">
                <el-tag :type="scope.row.status === 'replied' ? 'success' : 'warning'">
                  {{ scope.row.status === 'replied' ? '已回复' : '未回复' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="评价时间" width="150">
              <template #default="scope">
                {{ formatDateTime(scope.row.createTime) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="scope">
                <el-button 
                  v-if="scope.row.status === 'pending'"
                  type="primary" 
                  size="small" 
                  @click="handleReplyReview(scope.row)"
                >
                  回复
                </el-button>
                <el-button 
                  v-else
                  type="info" 
                  size="small" 
                  @click="handleViewReviewDetail(scope.row)"
                >
                  查看
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>

      <!-- 评价统计 -->
      <el-tab-pane label="评价统计" name="statistics">
        <div class="statistics-container">
          <!-- 统计概览 -->
          <div class="stats-overview">
            <el-card class="stats-card">
              <div class="stats-item">
                <div class="stats-number">{{ totalReviews }}</div>
                <div class="stats-label">总评价数</div>
              </div>
            </el-card>
            <el-card class="stats-card">
              <div class="stats-item">
                <div class="stats-number">{{ averageScore.toFixed(1) }}</div>
                <div class="stats-label">平均评分</div>
              </div>
            </el-card>
            <el-card class="stats-card">
              <div class="stats-item">
                <div class="stats-number">{{ replyRate }}%</div>
                <div class="stats-label">回复率</div>
              </div>
            </el-card>
            <el-card class="stats-card">
              <div class="stats-item">
                <div class="stats-number">{{ photoRate }}%</div>
                <div class="stats-label">带图率</div>
              </div>
            </el-card>
          </div>

          <!-- 图表区域 -->
          <div class="charts-container">
            <el-card class="chart-card">
              <template #header>
                <div class="card-header">
                  <span>评分分布</span>
                  <el-select v-model="chartPeriod" size="small" @change="refreshCharts">
                    <el-option label="近7天" value="7" />
                    <el-option label="近30天" value="30" />
                    <el-option label="近90天" value="90" />
                    <el-option label="全部" value="0" />
                  </el-select>
                </div>
              </template>
              <div class="chart-content">
                <div id="scoreDistributionChart" style="width: 100%; height: 300px;"></div>
              </div>
            </el-card>

            <el-card class="chart-card">
              <template #header>
                <div class="card-header">
                  <span>评价趋势</span>
                  <el-select v-model="chartPeriod" size="small" @change="refreshCharts">
                    <el-option label="近7天" value="7" />
                    <el-option label="近30天" value="30" />
                    <el-option label="近90天" value="90" />
                    <el-option label="全部" value="0" />
                  </el-select>
                </div>
              </template>
              <div class="chart-content">
                <div id="reviewTrendChart" style="width: 100%; height: 300px;"></div>
              </div>
            </el-card>
          </div>

          <!-- 员工评分排行 -->
          <el-card class="ranking-card">
            <template #header>
              <div class="card-header">
                <span>员工评分排行</span>
                <el-select v-model="rankingPeriod" size="small" @change="refreshRankings">
                  <el-option label="本月" value="month" />
                  <el-option label="本季度" value="quarter" />
                  <el-option label="本年度" value="year" />
                </el-select>
              </div>
            </template>
            <el-table
              :data="employeeRankings"
              style="width: 100%"
              border
            >
              <el-table-column label="排名" width="80">
                <template #default="scope">
                  <div class="ranking-number" :class="getRankingClass(scope.$index)">
                    {{ scope.$index + 1 }}
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="employeeName" label="员工姓名" width="120" />
              <el-table-column label="平均评分" width="120">
                <template #default="scope">
                  <div class="employee-score">
                    <el-rate
                      v-model="scope.row.averageScore"
                      :max="5"
                      disabled
                      style="margin-right: 5px;"
                    />
                    <span class="score-value">{{ scope.row.averageScore.toFixed(1) }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="reviewCount" label="评价数量" width="100" />
              <el-table-column prop="effectivenessScore" label="绩效得分" width="100">
                <template #default="scope">
                  <span class="effectiveness-score" :class="getEffectivenessClass(scope.row.effectivenessScore)">
                    {{ scope.row.effectivenessScore }}
                  </span>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </div>
      </el-tab-pane>

      <!-- 客户反馈 -->
      <el-tab-pane label="客户反馈" name="feedback">
        <div class="feedback-container">
          <div class="feedback-filter">
            <el-select v-model="feedbackType" placeholder="请选择反馈类型">
              <el-option label="全部" value="" />
              <el-option label="表扬" value="praise" />
              <el-option label="建议" value="suggestion" />
              <el-option label="投诉" value="complaint" />
            </el-select>
            <el-button type="primary" @click="handleSearchFeedback">查询</el-button>
          </div>

          <div class="feedback-list">
            <el-card 
              v-for="item in filteredFeedback" 
              :key="item.id"
              class="feedback-card"
              :class="getFeedbackTypeClass(item.type)"
            >
              <div class="feedback-header">
                <div class="feedback-type">
                  <el-tag :type="getFeedbackTypeTag(item.type)">{{ getFeedbackTypeText(item.type) }}</el-tag>
                </div>
                <div class="feedback-time">{{ formatDateTime(item.createTime) }}</div>
              </div>
              <div class="feedback-content">{{ item.content }}</div>
              <div class="feedback-info">
                <span>客户：{{ item.customerName }}</span>
                <span>宠物：{{ item.petName }}</span>
                <span>服务人员：{{ item.employeeName || '无' }}</span>
              </div>
              <div class="feedback-status">
                <el-tag :type="item.status === 'processed' ? 'success' : 'warning'">
                  {{ item.status === 'processed' ? '已处理' : '待处理' }}
                </el-tag>
                <el-button 
                  v-if="item.status === 'pending'"
                  type="primary" 
                  size="small" 
                  @click="handleProcessFeedback(item)"
                  style="margin-left: 10px;"
                >
                  处理
                </el-button>
              </div>
            </el-card>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 评价回复对话框 -->
    <el-dialog
      v-model="replyDialogVisible"
      title="回复评价"
      width="600px"
      @close="handleCloseReplyDialog"
    >
      <div class="reply-dialog-content">
        <div class="review-info">
          <h4>评价详情</h4>
          <div class="review-detail">
            <div class="review-meta">
              <span>客户：{{ currentReview?.customerName }}</span>
              <span>宠物：{{ currentReview?.petName }}</span>
              <span>服务人员：{{ currentReview?.employeeName }}</span>
              <span>时间：{{ formatDateTime(currentReview?.createTime) }}</span>
            </div>
            <div class="review-scores">
              <div class="score-item">
                <span class="score-label">美容效果：</span>
                <el-rate
                  :model-value="currentReview?.beautyScore || 0"
                  :max="5"
                  disabled
                  show-score
                  style="margin-left: 10px;"
                />
              </div>
              <div class="score-item">
                <span class="score-label">服务态度：</span>
                <el-rate
                  :model-value="currentReview?.serviceScore || 0"
                  :max="5"
                  disabled
                  show-score
                  style="margin-left: 10px;"
                />
              </div>
              <div class="score-item">
                <span class="score-label">环境卫生：</span>
                <el-rate
                  :model-value="currentReview?.environmentScore || 0"
                  :max="5"
                  disabled
                  show-score
                  style="margin-left: 10px;"
                />
              </div>
              <div class="score-item">
                <span class="score-label">性价比：</span>
                <el-rate
                  :model-value="currentReview?.valueScore || 0"
                  :max="5"
                  disabled
                  show-score
                  style="margin-left: 10px;"
                />
              </div>
            </div>
            <div class="review-comment">
              <h5>评价内容：</h5>
              <p>{{ currentReview?.content }}</p>
            </div>
            <div class="review-photos" v-if="currentReview?.photos && currentReview.photos.length > 0">
              <h5>评价图片：</h5>
              <el-image
                v-for="(photo, index) in currentReview.photos"
                :key="index"
                :src="photo"
                :preview-src-list="currentReview.photos"
                style="width: 100px; height: 100px; margin-right: 10px; margin-bottom: 10px;"
                fit="cover"
              />
            </div>
          </div>
        </div>
        <div class="reply-form">
          <h4>回复内容</h4>
          <el-form :model="replyForm" :rules="replyRules" ref="replyFormRef">
            <el-form-item prop="replyContent">
              <el-input
                v-model="replyForm.replyContent"
                type="textarea"
                rows="5"
                placeholder="请输入回复内容"
              />
            </el-form-item>
            <el-form-item prop="isPublic">
              <el-checkbox v-model="replyForm.isPublic">公开回复（客户可在客户端查看）</el-checkbox>
            </el-form-item>
          </el-form>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleCloseReplyDialog">取消</el-button>
          <el-button type="primary" @click="handleSaveReply">保存回复</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 评价详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="评价详情"
      width="600px"
      @close="handleCloseDetailDialog"
    >
      <div class="review-detail-dialog">
        <div class="review-meta">
          <span>客户：{{ currentReview?.customerName }}</span>
          <span>宠物：{{ currentReview?.petName }}</span>
          <span>服务人员：{{ currentReview?.employeeName }}</span>
          <span>时间：{{ formatDateTime(currentReview?.createTime) }}</span>
        </div>
        <div class="review-scores">
          <div class="score-item">
            <span class="score-label">美容效果：</span>
            <el-rate
              :model-value="currentReview?.beautyScore || 0"
              :max="5"
              disabled
              show-score
              style="margin-left: 10px;"
            />
          </div>
          <div class="score-item">
            <span class="score-label">服务态度：</span>
            <el-rate
              :model-value="currentReview?.serviceScore || 0"
              :max="5"
              disabled
              show-score
              style="margin-left: 10px;"
            />
          </div>
          <div class="score-item">
            <span class="score-label">环境卫生：</span>
            <el-rate
              :model-value="currentReview?.environmentScore || 0"
              :max="5"
              disabled
              show-score
              style="margin-left: 10px;"
            />
          </div>
          <div class="score-item">
            <span class="score-label">性价比：</span>
            <el-rate
              :model-value="currentReview?.valueScore || 0"
              :max="5"
              disabled
              show-score
              style="margin-left: 10px;"
            />
          </div>
        </div>
        <div class="review-comment">
          <h5>评价内容：</h5>
          <p>{{ currentReview?.content }}</p>
        </div>
        <div class="review-photos" v-if="currentReview?.photos && currentReview.photos.length > 0">
          <h5>评价图片：</h5>
          <el-image
            v-for="(photo, index) in currentReview.photos"
            :key="index"
            :src="photo"
            :preview-src-list="currentReview.photos"
            style="width: 100px; height: 100px; margin-right: 10px; margin-bottom: 10px;"
            fit="cover"
          />
        </div>
        <div class="review-reply" v-if="currentReview?.reply">
          <h5>商家回复：</h5>
          <div class="reply-content">
            <p>{{ currentReview.reply.content }}</p>
            <div class="reply-time">回复时间：{{ formatDateTime(currentReview.reply.createTime) }}</div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Download, Refresh, Search, Star, Message, Warning } from '@element-plus/icons-vue'
// 这里应该导入 ECharts，但由于是模拟环境，我们先使用占位符
// import * as echarts from 'echarts'

// 类型定义
interface Employee {
  id: number
  name: string
  position: string
}

interface Review {
  id: number
  orderId: string
  customerId: number
  customerName: string
  petId: number
  petName: string
  employeeId: number
  employeeName: string
  beautyScore: number
  serviceScore: number
  environmentScore: number
  valueScore: number
  overallScore: number
  content: string
  photos?: string[]
  hasPhotos: boolean
  isAnonymous: boolean
  status: 'pending' | 'replied'
  createTime: string
  reply?: {
    id: number
    content: string
    isPublic: boolean
    createTime: string
    replyBy: string
  }
}

interface EmployeeRanking {
  employeeId: number
  employeeName: string
  averageScore: number
  reviewCount: number
  effectivenessScore: number
}

interface CustomerFeedback {
  id: number
  customerId: number
  customerName: string
  petId: number
  petName: string
  employeeId?: number
  employeeName?: string
  type: 'praise' | 'suggestion' | 'complaint'
  content: string
  status: 'pending' | 'processed'
  createTime: string
  processTime?: string
  processor?: string
}

// 模拟数据 - 员工列表
const employeeList = ref<Employee[]>([
  { id: 1, name: '张三', position: '高级美容师' },
  { id: 2, name: '李四', position: '美容师' },
  { id: 3, name: '王五', position: '洗护专员' },
  { id: 4, name: '赵六', position: '前台' },
  { id: 5, name: '孙七', position: '助理' }
])

// 模拟数据 - 评价列表
const reviewsList = ref<Review[]>([
  {
    id: 1,
    orderId: 'ORD20240115001',
    customerId: 1,
    customerName: '陈女士',
    petId: 1,
    petName: '贝贝',
    employeeId: 1,
    employeeName: '张三',
    beautyScore: 5,
    serviceScore: 5,
    environmentScore: 5,
    valueScore: 4,
    overallScore: 4.8,
    content: '服务非常好，美容师很专业，贝贝很开心，下次还会来！',
    photos: ['https://picsum.photos/400/300?random=1', 'https://picsum.photos/400/300?random=2'],
    hasPhotos: true,
    isAnonymous: false,
    status: 'replied',
    createTime: '2024-01-15T15:30:00',
    reply: {
      id: 1,
      content: '感谢您的好评和支持，我们会继续努力提供更好的服务！',
      isPublic: true,
      createTime: '2024-01-15T16:45:00',
      replyBy: '管理员'
    }
  },
  {
    id: 2,
    orderId: 'ORD20240116002',
    customerId: 2,
    customerName: '李先生',
    petId: 2,
    petName: '旺财',
    employeeId: 2,
    employeeName: '李四',
    beautyScore: 4,
    serviceScore: 5,
    environmentScore: 4,
    valueScore: 5,
    overallScore: 4.5,
    content: '美容效果不错，服务态度很好，环境干净整洁，价格合理。',
    hasPhotos: false,
    isAnonymous: false,
    status: 'pending',
    createTime: '2024-01-16T14:20:00'
  },
  {
    id: 3,
    orderId: 'ORD20240117003',
    customerId: 3,
    customerName: '王女士',
    petId: 3,
    petName: '咪咪',
    employeeId: 3,
    employeeName: '王五',
    beautyScore: 5,
    serviceScore: 5,
    environmentScore: 5,
    valueScore: 5,
    overallScore: 5.0,
    content: '洗护很细致，咪咪很享受，店员对猫咪很有耐心，非常满意！',
    photos: ['https://picsum.photos/400/300?random=3'],
    hasPhotos: true,
    isAnonymous: true,
    status: 'replied',
    createTime: '2024-01-17T11:00:00',
    reply: {
      id: 2,
      content: '非常感谢您的认可！我们会继续用心对待每一位客户和宠物。',
      isPublic: true,
      createTime: '2024-01-17T13:30:00',
      replyBy: '管理员'
    }
  },
  {
    id: 4,
    orderId: 'ORD20240118004',
    customerId: 4,
    customerName: '张先生',
    petId: 4,
    petName: '小黑',
    employeeId: 1,
    employeeName: '张三',
    beautyScore: 3,
    serviceScore: 4,
    environmentScore: 5,
    valueScore: 3,
    overallScore: 3.8,
    content: '美容效果一般，没有达到预期，希望下次能做得更好。',
    hasPhotos: false,
    isAnonymous: false,
    status: 'pending',
    createTime: '2024-01-18T16:45:00'
  },
  {
    id: 5,
    orderId: 'ORD20240119005',
    customerId: 5,
    customerName: '刘女士',
    petId: 5,
    petName: '小白',
    employeeId: 2,
    employeeName: '李四',
    beautyScore: 5,
    serviceScore: 5,
    environmentScore: 4,
    valueScore: 5,
    overallScore: 4.8,
    content: '服务态度超级好，美容效果也很满意，小白回家后一直很开心！',
    photos: ['https://picsum.photos/400/300?random=4', 'https://picsum.photos/400/300?random=5'],
    hasPhotos: true,
    isAnonymous: false,
    status: 'pending',
    createTime: '2024-01-19T10:15:00'
  }
])

// 模拟数据 - 员工评分排行
const employeeRankingsList = ref<EmployeeRanking[]>([
  { employeeId: 1, employeeName: '张三', averageScore: 4.3, reviewCount: 15, effectivenessScore: 92 },
  { employeeId: 3, employeeName: '王五', averageScore: 4.8, reviewCount: 12, effectivenessScore: 96 },
  { employeeId: 2, employeeName: '李四', averageScore: 4.6, reviewCount: 18, effectivenessScore: 94 },
  { employeeId: 5, employeeName: '孙七', averageScore: 4.2, reviewCount: 8, effectivenessScore: 88 },
  { employeeId: 4, employeeName: '赵六', averageScore: 4.0, reviewCount: 5, effectivenessScore: 85 }
])

// 模拟数据 - 客户反馈
const customerFeedbackList = ref<CustomerFeedback[]>([
  {
    id: 1,
    customerId: 1,
    customerName: '陈女士',
    petId: 1,
    petName: '贝贝',
    employeeId: 1,
    employeeName: '张三',
    type: 'praise',
    content: '美容师技术非常好，贝贝的造型很可爱，服务也很周到！',
    status: 'processed',
    createTime: '2024-01-15T15:45:00',
    processTime: '2024-01-15T16:00:00',
    processor: '管理员'
  },
  {
    id: 2,
    customerId: 4,
    customerName: '张先生',
    petId: 4,
    petName: '小黑',
    employeeId: 1,
    employeeName: '张三',
    type: 'suggestion',
    content: '希望店内能提供更多宠物零食供主人等待时使用，环境可以再安静一些。',
    status: 'pending',
    createTime: '2024-01-18T17:00:00'
  },
  {
    id: 3,
    customerId: 6,
    customerName: '杨女士',
    petId: 6,
    petName: '豆豆',
    employeeId: 2,
    employeeName: '李四',
    type: 'complaint',
    content: '预约时间到了但等待了很久，希望能提高准时服务的效率。',
    status: 'pending',
    createTime: '2024-01-20T14:30:00'
  }
])

// 状态
const activeTab = ref('reviews')
const reviewsLoading = ref(false)
const selectedReviews = ref<Review[]>([])

// 筛选条件
const reviewFilter = reactive({
  status: '',
  employeeId: '',
  minScore: 0,
  dateRange: null as [Date, Date] | null
})

const feedbackType = ref('')
const chartPeriod = ref('30')
const rankingPeriod = ref('month')

// 对话框状态
const replyDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const currentReview = ref<Review | null>(null)

// 回复表单
const replyForm = reactive({
  replyContent: '',
  isPublic: true
})

const replyRules = {
  replyContent: [
    { required: true, message: '请输入回复内容', trigger: 'blur' },
    { min: 5, max: 500, message: '回复内容长度在 5 到 500 个字符', trigger: 'blur' }
  ]
}

const replyFormRef = ref<InstanceType<typeof ElForm>>()

// 计算属性 - 过滤后的评价列表
const filteredReviews = computed(() => {
  return reviewsList.value.filter(review => {
    // 状态筛选
    if (reviewFilter.status && review.status !== reviewFilter.status) {
      return false
    }
    
    // 员工筛选
    if (reviewFilter.employeeId && review.employeeId.toString() !== reviewFilter.employeeId) {
      return false
    }
    
    // 评分筛选
    if (reviewFilter.minScore > 0 && review.overallScore < reviewFilter.minScore) {
      return false
    }
    
    // 时间范围筛选
    if (reviewFilter.dateRange && reviewFilter.dateRange.length === 2) {
      const reviewDate = new Date(review.createTime)
      const startDate = reviewFilter.dateRange[0]
      const endDate = reviewFilter.dateRange[1]
      
      // 设置结束日期为当天的23:59:59
      endDate.setHours(23, 59, 59, 999)
      
      if (reviewDate < startDate || reviewDate > endDate) {
        return false
      }
    }
    
    return true
  })
})

// 计算属性 - 过滤后的客户反馈
const filteredFeedback = computed(() => {
  if (!feedbackType.value) {
    return customerFeedbackList.value
  }
  
  return customerFeedbackList.value.filter(feedback => feedback.type === feedbackType.value)
})

// 计算属性 - 统计数据
const totalReviews = computed(() => reviewsList.value.length)
const averageScore = computed(() => {
  if (totalReviews.value === 0) return 0
  const sum = reviewsList.value.reduce((acc, review) => acc + review.overallScore, 0)
  return sum / totalReviews.value
})
const replyRate = computed(() => {
  if (totalReviews.value === 0) return 0
  const repliedCount = reviewsList.value.filter(review => review.status === 'replied').length
  return Math.round((repliedCount / totalReviews.value) * 100)
})
const photoRate = computed(() => {
  if (totalReviews.value === 0) return 0
  const photoCount = reviewsList.value.filter(review => review.hasPhotos).length
  return Math.round((photoCount / totalReviews.value) * 100)
})

// 计算属性 - 员工评分排行（已排序）
const employeeRankings = computed(() => {
  return [...employeeRankingsList.value].sort((a, b) => b.averageScore - a.averageScore)
})

// 初始化
onMounted(() => {
  // 确保不初始化未定义的图表功能
  console.log('组件已挂载');
})

// 方法
const formatDate = (dateStr: string): string => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const formatDateTime = (dateStr: string): string => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${formatDate(dateStr)} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

const getFeedbackTypeText = (type: string): string => {
  const typeMap: Record<string, string> = {
    praise: '表扬',
    suggestion: '建议',
    complaint: '投诉'
  }
  return typeMap[type] || type
}

const getFeedbackTypeTag = (type: string): string => {
  const tagMap: Record<string, string> = {
    praise: 'success',
    suggestion: 'info',
    complaint: 'danger'
  }
  return tagMap[type] || 'default'
}

const getFeedbackTypeClass = (type: string): string => {
  return `feedback-${type}`
}

const getRankingClass = (index: number): string => {
  if (index === 0) return 'ranking-first'
  if (index === 1) return 'ranking-second'
  if (index === 2) return 'ranking-third'
  return ''
}

const getEffectivenessClass = (score: number): string => {
  if (score >= 95) return 'effectiveness-excellent'
  if (score >= 90) return 'effectiveness-good'
  if (score >= 85) return 'effectiveness-average'
  return 'effectiveness-poor'
}

// 事件处理
const handleTabChange = (tab: { name: string }) => {
  activeTab.value = tab.name
  
  // 切换到统计标签时，避免调用图表刷新
  if (tab.name === 'statistics') {
    nextTick(() => {
      // 避免调用refreshCharts()以防止错误
      console.log('已切换到统计标签');
    })
  }
}

const handleSearchReviews = () => {
  // 搜索评价
}

const handleResetReviews = () => {
  reviewFilter.status = ''
  reviewFilter.employeeId = ''
  reviewFilter.minScore = 0
  reviewFilter.dateRange = null
}

const handleSelectionChange = (val: Review[]) => {
  selectedReviews.value = val
}

const handleReplyReview = (review: Review) => {
  currentReview.value = review
  replyForm.replyContent = ''
  replyForm.isPublic = true
  replyDialogVisible.value = true
}

const handleViewReviewDetail = (review: Review) => {
  currentReview.value = review
  detailDialogVisible.value = true
}

const handleSaveReply = async () => {
  if (!replyFormRef.value || !currentReview.value) return
  
  try {
    await replyFormRef.value.validate()
    
    // 找到对应的评价并添加回复
    const index = reviewsList.value.findIndex(r => r.id === currentReview.value?.id)
    if (index >= 0) {
      reviewsList.value[index].reply = {
        id: Date.now(),
        content: replyForm.replyContent,
        isPublic: replyForm.isPublic,
        createTime: new Date().toISOString(),
        replyBy: '管理员'
      }
      reviewsList.value[index].status = 'replied'
    }
    
    ElMessage.success('回复成功')
    replyDialogVisible.value = false
  } catch (error) {
    // 表单验证失败
  }
}

const handleCloseReplyDialog = () => {
  replyDialogVisible.value = false
  if (replyFormRef.value) {
    replyFormRef.value.resetFields()
  }
}

const handleCloseDetailDialog = () => {
  detailDialogVisible.value = false
}

const handleSearchFeedback = () => {
  // 搜索客户反馈
}

const handleProcessFeedback = (feedback: CustomerFeedback) => {
  ElMessageBox.prompt('请输入处理意见', '处理反馈', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    inputType: 'textarea'
  }).then(({ value }) => {
    // 找到对应的反馈并更新状态
    const index = customerFeedbackList.value.findIndex(f => f.id === feedback.id)
    if (index >= 0) {
      customerFeedbackList.value[index].status = 'processed'
      customerFeedbackList.value[index].processTime = new Date().toISOString()
      customerFeedbackList.value[index].processor = '管理员'
    }
    ElMessage.success('反馈处理成功')
  }).catch(() => {
    // 取消处理
  })
}

const handleExportReviews = () => {
  ElMessage.success('评价数据导出成功')
}

const handleRefresh = () => {
  reviewsLoading.value = true
  
  // 模拟加载
  setTimeout(() => {
    reviewsLoading.value = false
    ElMessage.success('数据刷新成功')
  }, 500)
}

const refreshCharts = () => {
  // 确保不调用未定义的图表功能
  console.log('图表刷新功能已禁用');
}

const refreshRankings = () => {
  // 确保不调用未定义的排行功能
  console.log('排行刷新功能已禁用');
}
</script>

<style lang="scss" scoped>
.review-management {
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
  
  .review-tabs {
    background: #fff;
    border-radius: 8px;
    padding: 20px;
  }
  
  // 评价列表样式
  .review-list-container {
    .filter-card {
      margin-bottom: 20px;
    }
    
    .review-score {
      display: flex;
      align-items: center;
      
      .score-value {
        font-weight: 600;
        color: #f7ba2a;
      }
    }
    
    .review-content {
      color: #606266;
      cursor: pointer;
      
      &:hover {
        color: #409eff;
        text-decoration: underline;
      }
    }
  }
  
  // 统计页面样式
  .statistics-container {
    .stats-overview {
      display: flex;
      gap: 20px;
      margin-bottom: 20px;
      
      .stats-card {
        flex: 1;
        min-width: 0;
        
        .stats-item {
          text-align: center;
          
          .stats-number {
            font-size: 32px;
            font-weight: 700;
            color: #409eff;
            margin-bottom: 8px;
          }
          
          .stats-label {
            font-size: 14px;
            color: #606266;
          }
        }
      }
    }
    
    .charts-container {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 20px;
      
      .chart-card {
        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }
        
        .chart-content {
          height: 300px;
        }
      }
    }
    
    .ranking-card {
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 10px;
      }
      
      .ranking-number {
        font-size: 18px;
        font-weight: 700;
        text-align: center;
        
        &.ranking-first {
          color: #ffd700;
        }
        
        &.ranking-second {
          color: #c0c0c0;
        }
        
        &.ranking-third {
          color: #cd7f32;
        }
      }
      
      .employee-score {
        display: flex;
        align-items: center;
        
        .score-value {
          font-weight: 600;
          color: #f7ba2a;
          margin-left: 5px;
        }
      }
      
      .effectiveness-score {
        font-weight: 600;
        
        &.effectiveness-excellent {
          color: #67c23a;
        }
        
        &.effectiveness-good {
          color: #409eff;
        }
        
        &.effectiveness-average {
          color: #e6a23c;
        }
        
        &.effectiveness-poor {
          color: #f56c6c;
        }
      }
    }
  }
  
  // 客户反馈样式
  .feedback-container {
    .feedback-filter {
      margin-bottom: 20px;
      display: flex;
      gap: 10px;
      
      .el-select {
        width: 200px;
      }
    }
    
    .feedback-list {
      .feedback-card {
        margin-bottom: 15px;
        border-left: 4px solid #dcdfe6;
        
        &.feedback-praise {
          border-left-color: #67c23a;
        }
        
        &.feedback-suggestion {
          border-left-color: #409eff;
        }
        
        &.feedback-complaint {
          border-left-color: #f56c6c;
        }
        
        .feedback-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }
        
        .feedback-content {
          margin-bottom: 10px;
          padding: 10px;
          background: #f5f7fa;
          border-radius: 4px;
          color: #606266;
          line-height: 1.6;
        }
        
        .feedback-info {
          display: flex;
          gap: 15px;
          margin-bottom: 10px;
          font-size: 14px;
          color: #909399;
        }
        
        .feedback-status {
          display: flex;
          justify-content: flex-end;
          align-items: center;
        }
      }
    }
  }
  
  // 对话框样式
  .reply-dialog-content {
    max-height: 60vh;
    overflow-y: auto;
  }
  
  .review-info {
    margin-bottom: 20px;
    padding-bottom: 20px;
    border-bottom: 1px solid #ebeef5;
    
    h4 {
      margin-bottom: 15px;
    }
    
    .review-meta {
      display: flex;
      gap: 15px;
      margin-bottom: 15px;
      font-size: 14px;
      color: #606266;
    }
    
    .review-scores {
      margin-bottom: 15px;
      
      .score-item {
        display: flex;
        align-items: center;
        margin-bottom: 8px;
        
        .score-label {
          width: 100px;
          font-size: 14px;
          color: #606266;
        }
      }
    }
    
    .review-comment {
      margin-bottom: 15px;
      
      h5 {
        margin-bottom: 8px;
        font-size: 14px;
        font-weight: 600;
      }
      
      p {
        padding: 10px;
        background: #f5f7fa;
        border-radius: 4px;
        color: #606266;
        line-height: 1.6;
        margin: 0;
      }
    }
    
    .review-photos {
      
      h5 {
        margin-bottom: 10px;
        font-size: 14px;
        font-weight: 600;
      }
    }
  }
  
  .reply-form {
    
    h4 {
      margin-bottom: 15px;
    }
  }
  
  .review-detail-dialog {
    max-height: 60vh;
    overflow-y: auto;
    
    .review-meta {
      display: flex;
      gap: 15px;
      margin-bottom: 15px;
      font-size: 14px;
      color: #606266;
    }
    
    .review-scores {
      margin-bottom: 15px;
      
      .score-item {
        display: flex;
        align-items: center;
        margin-bottom: 8px;
        
        .score-label {
          width: 100px;
          font-size: 14px;
          color: #606266;
        }
      }
    }
    
    .review-comment {
      margin-bottom: 15px;
      
      h5 {
        margin-bottom: 8px;
        font-size: 14px;
        font-weight: 600;
      }
      
      p {
        padding: 10px;
        background: #f5f7fa;
        border-radius: 4px;
        color: #606266;
        line-height: 1.6;
        margin: 0;
      }
    }
    
    .review-photos {
      margin-bottom: 15px;
      
      h5 {
        margin-bottom: 10px;
        font-size: 14px;
        font-weight: 600;
      }
    }
    
    .review-reply {
      margin-top: 20px;
      padding-top: 20px;
      border-top: 1px solid #ebeef5;
      
      h5 {
        margin-bottom: 10px;
        font-size: 14px;
        font-weight: 600;
      }
      
      .reply-content {
        padding: 10px;
        background: #f0f9ff;
        border-radius: 4px;
        border-left: 3px solid #409eff;
        
        p {
          margin: 0 0 8px 0;
          color: #606266;
          line-height: 1.6;
        }
        
        .reply-time {
          font-size: 12px;
          color: #909399;
          text-align: right;
        }
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .review-management {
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
        
        .el-button {
          flex: 1;
        }
      }
    }
    
    .statistics-container {
      .stats-overview {
        flex-direction: column;
      }
      
      .charts-container {
        grid-template-columns: 1fr;
      }
    }
    
    .feedback-container {
      .feedback-filter {
        flex-direction: column;
        
        .el-select {
          width: 100%;
        }
      }
    }
    
    .review-scores {
      .score-item {
        flex-direction: column;
        align-items: flex-start;
        
        .score-label {
          margin-bottom: 5px;
        }
      }
    }
  }
}

@media (max-width: 480px) {
  .review-management {
    .review-tabs {
      padding: 15px 10px;
    }
    
    .review-meta {
      flex-direction: column;
      gap: 5px !important;
    }
    
    .feedback-info {
      flex-direction: column;
      gap: 5px !important;
    }
    
    .header {
      h2 {
        font-size: 18px;
      }
    }
    
    .stats-card {
      .stats-item {
        .stats-number {
          font-size: 24px;
        }
      }
    }
  }
}
</style>