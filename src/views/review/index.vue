<template>
  <div class="review-management">
    <!-- 页面标题和操作栏 -->
    <div class="page-header">
      <h1>客户评价管理</h1>
      <div class="header-actions">
        <el-button type="primary" plain :icon="Refresh" @click="handleRefresh">
          刷新数据
        </el-button>
      </div>
    </div>

    <!-- 标签页导航 -->
    <el-tabs v-model="activeTab" class="tabs-container">
      <!-- 评价概览标签页 -->
      <el-tab-pane label="评价概览" name="overview">
        <el-card class="content-card">
          <!-- 统计卡片 -->
          <div class="stats-cards">
            <el-card class="stat-card">
              <template #header>
                <div class="card-header">
                  <span>评价总数</span>
                  <el-badge :value="statistics?.totalReviews || 0" type="primary" />
                </div>
              </template>
              <div class="stat-content">
                <div class="stat-number">{{ statistics?.totalReviews || 0 }}</div>
                <div class="stat-label">条评价</div>
              </div>
            </el-card>

            <el-card class="stat-card">
              <template #header>
                <div class="card-header">
                  <span>平均评分</span>
                </div>
              </template>
              <div class="stat-content">
                <div class="stat-rating">
                  <el-rate
                    v-model="statistics?.averageRating || 0"
                    disabled
                    score-template="{value}"
                    :max="5"
                  />
                </div>
                <div class="stat-label">{{ (statistics?.averageRating || 0).toFixed(1) }}/5.0</div>
              </div>
            </el-card>

            <el-card class="stat-card">
              <template #header>
                <div class="card-header">
                  <span>待处理评价</span>
                </div>
              </template>
              <div class="stat-content">
                <div class="stat-number pending">{{ reviewStore.pendingReviewsCount }}</div>
                <div class="stat-label">条评价</div>
              </div>
            </el-card>

            <el-card class="stat-card">
              <template #header>
                <div class="card-header">
                  <span>已处理评价</span>
                </div>
              </template>
              <div class="stat-content">
                <div class="stat-number processed">{{ reviewStore.processedReviewsCount }}</div>
                <div class="stat-label">条评价</div>
              </div>
            </el-card>
          </div>

          <!-- 图表区域 -->
          <div class="charts-container">
            <!-- 评分分布饼图 -->
            <el-card class="chart-card">
              <template #header>
                <div class="card-header">
                  <span>评分分布</span>
                </div>
              </template>
              <div class="chart-content">
                <div id="ratingDistributionChart" ref="ratingChartRef" class="chart"></div>
              </div>
            </el-card>

            <!-- 维度评分柱状图 -->
            <el-card class="chart-card">
              <template #header>
                <div class="card-header">
                  <span>各维度评分</span>
                </div>
              </template>
              <div class="chart-content">
                <div id="dimensionScoresChart" ref="dimensionChartRef" class="chart"></div>
              </div>
            </el-card>

            <!-- 月度趋势图 -->
            <el-card class="chart-card full-width">
              <template #header>
                <div class="card-header">
                  <span>评价趋势</span>
                </div>
              </template>
              <div class="chart-content">
                <div id="monthlyTrendChart" ref="trendChartRef" class="chart"></div>
              </div>
            </el-card>
          </div>

          <!-- 最近评价 -->
          <el-card class="content-card">
            <template #header>
              <div class="card-header">
                <span>最近评价</span>
                <el-button size="small" @click="activeTab = 'list'">查看全部</el-button>
              </div>
            </template>
            <el-table
              v-loading="reviewStore.loading"
              :data="statistics?.recentReviews || []"
              style="width: 100%"
              stripe
            >
              <el-table-column prop="customerName" label="客户" width="120" />
              <el-table-column prop="petName" label="宠物" width="100" />
              <el-table-column prop="employeeName" label="美容师" width="120" />
              <el-table-column prop="rating" label="评分" width="80">
                <template #default="scope">
                  <el-rate v-model="scope.row.rating" disabled show-score score-template="{value}" />
                </template>
              </el-table-column>
              <el-table-column prop="content" label="评价内容" min-width="300" />
              <el-table-column prop="createdAt" label="评价时间" width="150" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="scope">
                  <el-tag :type="getStatusTagType(scope.row.status)">
                    {{ getStatusText(scope.row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-card>
      </el-tab-pane>

      <!-- 评价列表标签页 -->
      <el-tab-pane label="评价列表" name="list">
        <el-card class="content-card">
          <!-- 搜索筛选区域 -->
          <div class="search-filter">
            <el-form :model="searchParams" label-width="100px" size="small">
              <el-row :gutter="20">
                <el-col :span="6">
                  <el-form-item label="客户姓名">
                    <el-input v-model="searchParams.customerName" placeholder="请输入客户姓名" />
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="美容师">
                    <el-select v-model="searchParams.employeeId" placeholder="请选择美容师">
                      <el-option label="全部" value="" />
                      <el-option v-for="employee in employees" :key="employee.id" :label="employee.name" :value="employee.id" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="评分">
                    <el-rate
                      v-model="searchParams.minRating"
                      show-score
                      score-template="{value}"
                      @change="handleRatingChange"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="状态">
                    <el-select v-model="searchParams.status" placeholder="请选择状态">
                      <el-option label="全部" value="" />
                      <el-option label="待处理" :value="ReviewStatus.PENDING" />
                      <el-option label="已处理" :value="ReviewStatus.PROCESSED" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="开始日期">
                    <el-date-picker
                      v-model="searchParams.startDate"
                      type="date"
                      placeholder="选择开始日期"
                      value-format="YYYY-MM-DD"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="结束日期">
                    <el-date-picker
                      v-model="searchParams.endDate"
                      type="date"
                      placeholder="选择结束日期"
                      value-format="YYYY-MM-DD"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="其他筛选">
                    <el-checkbox-group v-model="searchParams.otherFilters">
                      <el-checkbox label="hasImage">包含图片</el-checkbox>
                      <el-checkbox label="anonymous">匿名评价</el-checkbox>
                    </el-checkbox-group>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="24" style="text-align: right">
                  <el-button type="primary" @click="handleSearch">搜索</el-button>
                  <el-button @click="handleReset">重置</el-button>
                </el-col>
              </el-row>
            </el-form>
          </div>

          <!-- 评价列表 -->
          <el-table
            v-loading="reviewStore.loading"
            :data="reviewStore.currentPageReviews"
            style="width: 100%"
            border
            stripe
            @row-click="handleReviewClick"
          >
            <el-table-column type="index" label="序号" width="60" />
            <el-table-column prop="customerName" label="客户" width="120">
              <template #default="scope">
                <div class="customer-info">
                  <el-avatar :size="40" :src="scope.row.customerAvatar" icon="User" />
                  <span>{{ scope.row.customerName }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="petName" label="宠物" width="100" />
            <el-table-column prop="employeeName" label="美容师" width="120" />
            <el-table-column prop="rating" label="评分" width="100">
              <template #default="scope">
                <el-rate v-model="scope.row.rating" disabled show-score score-template="{value}" />
              </template>
            </el-table-column>
            <el-table-column label="维度评分" min-width="200">
              <template #default="scope">
                <div v-for="dim in scope.row.dimensions" :key="dim.id" class="dimension-score">
                  <span class="dimension-name">{{ dim.name }}:</span>
                  <el-rate
                    v-model="dim.score"
                    disabled
                    show-score
                    score-template="{value}"
                    :max="5"
                    style="margin-left: 8px"
                  />
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="content" label="评价内容" min-width="300" />
            <el-table-column prop="images" label="评价图片" width="100">
              <template #default="scope">
                <el-tooltip
                  v-if="scope.row.images && scope.row.images.length > 0"
                  :content="`${scope.row.images.length}张图片`"
                >
                  <el-image
                    :src="scope.row.images[0].url"
                    :preview-src-list="scope.row.images.map(img => img.url)"
                    style="width: 40px; height: 40px; border-radius: 4px"
                    :initial-index="0"
                    fit="cover"
                  />
                </el-tooltip>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column prop="createdAt" label="评价时间" width="150" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getStatusTagType(scope.row.status)">
                  {{ getStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="scope">
                <el-button type="primary" size="small" @click.stop="handleReplyReview(scope.row)">
                  {{ scope.row.status === ReviewStatus.PENDING ? '回复' : '查看回复' }}
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <!-- 分页 -->
          <div class="pagination">
            <el-pagination
              v-model:current-page="reviewStore.currentPage"
              v-model:page-size="reviewStore.pageSize"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              :total="reviewStore.total"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </el-card>
      </el-tab-pane>

      <!-- 员工评价排名标签页 -->
      <el-tab-pane label="员工评价排名" name="employeeRanking">
        <el-card class="content-card">
          <!-- 图表区域 -->
          <el-card class="chart-card full-width">
            <template #header>
              <div class="card-header">
                <span>员工评价排名</span>
              </div>
            </template>
            <div class="chart-content">
              <div id="employeeRankingChart" ref="rankingChartRef" class="chart"></div>
            </div>
          </el-card>

          <!-- 员工评价详情列表 -->
          <el-table
            v-loading="reviewStore.loading"
            :data="reviewStore.employeeRatings"
            style="width: 100%"
            border
            stripe
          >
            <el-table-column prop="rank" label="排名" width="80">
              <template #default="scope">
                <div class="rank-number" :class="getRankClass(scope.row.rank)">
                  {{ scope.row.rank }}
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="employeeName" label="员工姓名" width="120" />
            <el-table-column prop="totalReviews" label="评价数量" width="120" />
            <el-table-column prop="averageRating" label="平均评分" width="120">
              <template #default="scope">
                <el-rate
                  v-model="scope.row.averageRating"
                  disabled
                  show-score
                  score-template="{value}"
                  :max="5"
                />
              </template>
            </el-table-column>
            <el-table-column label="各维度评分" min-width="300">
              <template #default="scope">
                <div v-for="(score, key) in scope.row.dimensionScores" :key="key" class="dimension-score">
                  <span class="dimension-name">{{ getDimensionName(key) }}:</span>
                  <el-rate
                    v-model="score"
                    disabled
                    show-score
                    score-template="{value}"
                    :max="5"
                    style="margin-left: 8px"
                  />
                </div>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="scope">
                <el-button type="primary" size="small" @click="handleViewEmployeeReviews(scope.row.employeeId)">
                  查看详情
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <!-- 评价详情对话框 -->
    <el-dialog
      v-model="reviewDetailVisible"
      title="评价详情"
      width="800px"
      :close-on-click-modal="false"
    >
      <div v-if="currentReview" class="review-detail">
        <!-- 基本信息 -->
        <div class="review-basic">
          <div class="customer-info">
            <el-avatar :size="60" :src="currentReview.customerAvatar" icon="User" />
            <div class="info-text">
              <div class="customer-name">{{ currentReview.customerName }}</div>
              <div class="review-time">{{ formatDate(currentReview.createdAt) }}</div>
            </div>
          </div>
          <div class="rating-info">
            <div class="rating-score">
              <el-rate v-model="currentReview.rating" disabled show-score score-template="{value}" />
            </div>
            <div class="pet-info">
              宠物：{{ currentReview.petName }}
            </div>
            <div class="employee-info">
              美容师：{{ currentReview.employeeName }}
            </div>
          </div>
        </div>

        <!-- 维度评分 -->
        <div class="dimension-ratings">
          <h3>各维度评分</h3>
          <div v-for="dim in currentReview.dimensions" :key="dim.id" class="dimension-item">
            <div class="dimension-header">
              <span class="dimension-name">{{ dim.name }}</span>
              <span class="dimension-score">{{ dim.score }}分</span>
            </div>
            <el-progress :percentage="(dim.score / 5) * 100" :color="getProgressColor(dim.score)" />
          </div>
        </div>

        <!-- 评价内容 -->
        <div class="review-content">
          <h3>评价内容</h3>
          <p>{{ currentReview.content }}</p>
        </div>

        <!-- 评价图片 -->
        <div v-if="currentReview.images && currentReview.images.length > 0" class="review-images">
          <h3>评价图片</h3>
          <div class="image-grid">
            <el-image
              v-for="image in currentReview.images"
              :key="image.id"
              :src="image.url"
              :preview-src-list="currentReview.images.map(img => img.url)"
              style="width: 120px; height: 120px; margin-right: 10px; margin-bottom: 10px"
              :initial-index="currentReview.images.findIndex(img => img.id === image.id)"
              fit="cover"
            />
          </div>
        </div>

        <!-- 管理员回复 -->
        <div v-if="currentReview.response" class="review-response">
          <h3>管理员回复</h3>
          <div class="response-content">
            <p>{{ currentReview.response }}</p>
            <div class="response-time">
              回复时间：{{ currentReview.respondedAt ? formatDate(currentReview.respondedAt) : '' }}
            </div>
          </div>
        </div>

        <!-- 回复评价表单 -->
        <div v-if="currentReview.status === ReviewStatus.PENDING" class="reply-form">
          <h3>回复评价</h3>
          <el-form ref="replyFormRef" :model="replyForm" :rules="replyFormRules" label-width="80px">
            <el-form-item label="回复内容" prop="response">
              <el-input
                v-model="replyForm.response"
                type="textarea"
                rows="4"
                placeholder="请输入回复内容"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSubmitReply">提交回复</el-button>
              <el-button @click="reviewDetailVisible = false">取消</el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="reviewDetailVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 员工详情对话框 -->
    <el-dialog
      v-model="employeeReviewVisible"
      title="员工评价详情"
      width="800px"
      :close-on-click-modal="false"
    >
      <div class="employee-reviews">
        <el-table
          v-loading="reviewStore.loading"
          :data="currentEmployeeReviews"
          style="width: 100%"
          stripe
        >
          <el-table-column prop="customerName" label="客户" width="120" />
          <el-table-column prop="petName" label="宠物" width="100" />
          <el-table-column prop="rating" label="评分" width="80">
            <el-template #default="scope">
              <el-rate v-model="scope.row.rating" disabled show-score score-template="{value}" />
            </el-template>
          </el-table-column>
          <el-table-column prop="content" label="评价内容" min-width="300" />
          <el-table-column prop="createdAt" label="评价时间" width="150" />
        </el-table>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="employeeReviewVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, watch, nextTick } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useRouter } from 'vue-router';
import * as echarts from 'echarts';
import { ReviewStatus } from '@/types/review';
import { useReviewStore } from '@/store/modules/review';
import { Refresh } from '@element-plus/icons-vue';

// Store
const reviewStore = useReviewStore();
const router = useRouter();

// 状态管理
const activeTab = ref('overview');
const reviewDetailVisible = ref(false);
const employeeReviewVisible = ref(false);
const currentReview = ref<any>(null);
const currentEmployeeReviews = ref<any[]>([]);
const statistics = ref<any>({
  totalReviews: 0,
  averageRating: 0,
  recentReviews: [],
  ratingDistribution: [],
  dimensionScores: {}
});

// 组件引用
const ratingChartRef = ref<HTMLElement | null>(null);
const dimensionChartRef = ref<HTMLElement | null>(null);
const trendChartRef = ref<HTMLElement | null>(null);
const rankingChartRef = ref<HTMLElement | null>(null);
const replyFormRef = ref<any>(null);

// 图表实例
let ratingChart: echarts.ECharts | null = null;
let dimensionChart: echarts.ECharts | null = null;
let trendChart: echarts.ECharts | null = null;
let rankingChart: echarts.ECharts | null = null;

// 搜索参数
const searchParams = reactive({
  customerName: '',
  employeeId: '',
  minRating: 0,
  status: '',
  startDate: '',
  endDate: '',
  otherFilters: []
});

// 回复表单
const replyForm = reactive({
  response: ''
});

// 表单验证规则
const replyFormRules = {
  response: [
    { required: true, message: '请输入回复内容', trigger: 'blur' },
    { min: 5, message: '回复内容至少5个字符', trigger: 'blur' }
  ]
};

// 模拟员工数据
const employees = ref([
  { id: '1', name: '张三' },
  { id: '2', name: '李四' },
  { id: '3', name: '王五' },
  { id: '4', name: '赵六' }
]);

// 初始化
onMounted(() => {
  loadReviews();
  loadStatistics();
});

// 监听标签页变化
watch(activeTab, (newTab) => {
  if (newTab === 'overview' || newTab === 'employeeRanking') {
    nextTick(() => {
      initCharts();
    });
  }
});

// 加载评价数据
async function loadReviews() {
  try {
    await reviewStore.getReviews(searchParams);
    await reviewStore.getEmployeeRatings();
  } catch (error) {
    ElMessage.error('加载评价数据失败');
    console.error(error);
  }
}

// 加载统计数据
async function loadStatistics() {
  try {
    await reviewStore.getStatistics();
    statistics.value = reviewStore.statistics;
    nextTick(() => {
      initCharts();
    });
  } catch (error) {
    ElMessage.error('加载统计数据失败');
    console.error(error);
  }
}

// 初始化图表
function initCharts() {
  if (activeTab.value === 'overview') {
    initRatingDistributionChart();
    initDimensionScoresChart();
    initMonthlyTrendChart();
  } else if (activeTab.value === 'employeeRanking') {
    initEmployeeRankingChart();
  }
}

// 初始化评分分布图表
function initRatingDistributionChart() {
  if (!ratingChartRef.value) return;
  
  ratingChart = echarts.init(ratingChartRef.value);
  const distribution = statistics.value.ratingDistribution || [];
  
  const option = {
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
        name: '评分分布',
        type: 'pie',
        radius: '50%',
        data: distribution.map((item: any) => ({
          value: item.count,
          name: `${item.score}星`
        })),
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  };
  
  ratingChart.setOption(option);
}

// 初始化维度评分图表
function initDimensionScoresChart() {
  if (!dimensionChartRef.value) return;
  
  dimensionChart = echarts.init(dimensionChartRef.value);
  const dimensionScores = statistics.value.dimensionScores || {};
  
  const categories = Object.keys(dimensionScores);
  const scores = Object.values(dimensionScores);
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    xAxis: {
      type: 'category',
      data: categories.map(key => getDimensionName(key))
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 5
    },
    series: [
      {
        name: '平均评分',
        type: 'bar',
        data: scores,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: '#83bff6'
            },
            {
              offset: 0.5,
              color: '#188df0'
            },
            {
              offset: 1,
              color: '#188df0'
            }
          ])
        }
      }
    ]
  };
  
  dimensionChart.setOption(option);
}

// 初始化月度趋势图表
function initMonthlyTrendChart() {
  if (!trendChartRef.value) return;
  
  trendChart = echarts.init(trendChartRef.value);
  const monthlyTrends = statistics.value.monthlyTrends || [];
  
  const months = monthlyTrends.map((item: any) => item.month);
  const reviewCounts = monthlyTrends.map((item: any) => item.count);
  const averageRatings = monthlyTrends.map((item: any) => item.averageRating);
  
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['评价数量', '平均评分']
    },
    xAxis: {
      type: 'category',
      data: months
    },
    yAxis: [
      {
        type: 'value',
        name: '评价数量',
        position: 'left'
      },
      {
        type: 'value',
        name: '平均评分',
        position: 'right',
        min: 0,
        max: 5
      }
    ],
    series: [
      {
        name: '评价数量',
        type: 'bar',
        data: reviewCounts
      },
      {
        name: '平均评分',
        type: 'line',
        yAxisIndex: 1,
        data: averageRatings
      }
    ]
  };
  
  trendChart.setOption(option);
}

// 初始化员工排名图表
function initEmployeeRankingChart() {
  if (!rankingChartRef.value || !reviewStore.employeeRatings.length) return;
  
  rankingChart = echarts.init(rankingChartRef.value);
  
  const employees = reviewStore.employeeRatings.map(item => item.employeeName);
  const ratings = reviewStore.employeeRatings.map(item => item.averageRating);
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    xAxis: {
      type: 'value',
      min: 0,
      max: 5
    },
    yAxis: {
      type: 'category',
      data: employees
    },
    series: [
      {
        name: '平均评分',
        type: 'bar',
        data: ratings,
        label: {
          show: true,
          position: 'right',
          formatter: '{c}'
        },
        itemStyle: {
          color: function(params: any) {
            const colorList = ['#ff4d4f', '#faad14', '#52c41a', '#1890ff', '#722ed1'];
            return colorList[params.dataIndex % colorList.length];
          }
        }
      }
    ]
  };
  
  rankingChart.setOption(option);
}

// 处理搜索
async function handleSearch() {
  try {
    await reviewStore.getReviews(searchParams);
    ElMessage.success('搜索成功');
  } catch (error) {
    ElMessage.error('搜索失败');
    console.error(error);
  }
}

// 重置搜索条件
function handleReset() {
  Object.assign(searchParams, {
    customerName: '',
    employeeId: '',
    minRating: 0,
    status: '',
    startDate: '',
    endDate: '',
    otherFilters: []
  });
}

// 处理评分变化
function handleRatingChange(value: number) {
  searchParams.minRating = value;
}

// 处理评价点击
function handleReviewClick(row: any) {
  currentReview.value = row;
  reviewDetailVisible.value = true;
}

// 处理回复评价
function handleReplyReview(row: any) {
  currentReview.value = row;
  reviewDetailVisible.value = true;
  replyForm.response = '';
}

// 提交回复
async function handleSubmitReply() {
  if (!replyFormRef.value) return;
  
  try {
    await replyFormRef.value.validate();
    await reviewStore.updateReviewStatus(currentReview.value.id, ReviewStatus.PROCESSED, replyForm.response);
    ElMessage.success('回复成功');
    currentReview.value.status = ReviewStatus.PROCESSED;
    currentReview.value.response = replyForm.response;
    currentReview.value.respondedAt = new Date().toISOString();
    replyForm.response = '';
    // 刷新统计数据
    await loadStatistics();
  } catch (error) {
    if (error !== false) { // 验证失败不提示错误
      ElMessage.error('回复失败');
      console.error(error);
    }
  }
}

// 查看员工评价
async function handleViewEmployeeReviews(employeeId: string) {
  try {
    const params = { ...searchParams, employeeId };
    await reviewStore.getReviews(params);
    currentEmployeeReviews.value = reviewStore.reviews;
    employeeReviewVisible.value = true;
  } catch (error) {
    ElMessage.error('加载员工评价失败');
    console.error(error);
  }
}

// 刷新数据
async function handleRefresh() {
  try {
    await loadReviews();
    await loadStatistics();
    ElMessage.success('数据刷新成功');
  } catch (error) {
    ElMessage.error('数据刷新失败');
    console.error(error);
  }
}

// 分页处理
function handleSizeChange(size: number) {
  reviewStore.pageSize = size;
  loadReviews();
}

function handleCurrentChange(current: number) {
  reviewStore.currentPage = current;
  loadReviews();
}

// 工具函数
function getStatusText(status: ReviewStatus): string {
  switch (status) {
    case ReviewStatus.PENDING:
      return '待处理';
    case ReviewStatus.PROCESSED:
      return '已处理';
    default:
      return '';
  }
}

function getStatusTagType(status: ReviewStatus): string {
  switch (status) {
    case ReviewStatus.PENDING:
      return 'warning';
    case ReviewStatus.PROCESSED:
      return 'success';
    default:
      return 'info';
  }
}

function getDimensionName(key: string): string {
  const dimensionMap: Record<string, string> = {
    'beautyEffect': '美容效果',
    'serviceAttitude': '服务态度',
    'environment': '环境卫生',
    'costPerformance': '性价比'
  };
  return dimensionMap[key] || key;
}

function getProgressColor(score: number): string {
  if (score >= 4.5) return '#52c41a';
  if (score >= 3.5) return '#faad14';
  return '#ff4d4f';
}

function getRankClass(rank: number): string {
  if (rank === 1) return 'rank-first';
  if (rank === 2) return 'rank-second';
  if (rank === 3) return 'rank-third';
  return '';
}

function formatDate(dateString: string): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// 监听窗口大小变化，调整图表大小
window.addEventListener('resize', () => {
  ratingChart?.resize();
  dimensionChart?.resize();
  trendChart?.resize();
  rankingChart?.resize();
});
</script>

<style scoped>
.review-management {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.tabs-container {
  margin-top: 20px;
}

.content-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 统计卡片样式 */
.stats-cards {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  flex: 1;
  min-width: 200px;
}

.stat-content {
  text-align: center;
  padding: 10px 0;
}

.stat-number {
  font-size: 32px;
  font-weight: bold;
  color: #1890ff;
}

.stat-number.pending {
  color: #faad14;
}

.stat-number.processed {
  color: #52c41a;
}

.stat-label {
  margin-top: 8px;
  color: #909399;
}

.stat-rating {
  display: flex;
  justify-content: center;
  margin-bottom: 5px;
}

/* 图表样式 */
.charts-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.chart-card {
  min-height: 300px;
}

.chart-card.full-width {
  grid-column: 1 / -1;
}

.chart-content {
  height: 300px;
}

.chart {
  width: 100%;
  height: 100%;
}

/* 搜索筛选样式 */
.search-filter {
  margin-bottom: 20px;
}

/* 表格样式 */
.customer-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.dimension-score {
  display: flex;
  align-items: center;
  margin-bottom: 5px;
}

.dimension-name {
  min-width: 80px;
  font-size: 14px;
}

/* 评价详情样式 */
.review-detail {
  max-height: 600px;
  overflow-y: auto;
}

.review-basic {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #ebeef5;
}

.customer-name {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 5px;
}

.rating-info {
  text-align: right;
}

.rating-score {
  margin-bottom: 10px;
}

.pet-info,
.employee-info {
  margin-bottom: 5px;
  color: #606266;
}

.dimension-ratings {
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #ebeef5;
}

.dimension-item {
  margin-bottom: 15px;
}

.dimension-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
}

.review-content {
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #ebeef5;
}

.review-content p {
  line-height: 1.6;
  color: #303133;
}

.review-images {
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #ebeef5;
}

.image-grid {
  display: flex;
  flex-wrap: wrap;
}

.review-response {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.response-time {
  margin-top: 10px;
  text-align: right;
  color: #909399;
  font-size: 12px;
}

/* 排名样式 */
.rank-number {
  font-size: 16px;
  font-weight: bold;
  text-align: center;
}

.rank-first {
  color: #ffd700;
}

.rank-second {
  color: #c0c0c0;
}

.rank-third {
  color: #cd7f32;
}

/* 分页样式 */
.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .stats-cards {
    flex-direction: column;
  }
  
  .charts-container {
    grid-template-columns: 1fr;
  }
  
  .review-basic {
    flex-direction: column;
  }
  
  .rating-info {
    text-align: left;
    margin-top: 15px;
  }
}
</style>