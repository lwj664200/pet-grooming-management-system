import { defineStore } from 'pinia';
import { 
  DashboardData, 
  AnalyticsQueryParams, 
  CustomerFlowData,
  ServiceRankData,
  RevenueTrendData,
  KeyMetricData,
  RevenuePredictionData,
  CustomerSegmentData,
  EmployeePerformanceData,
  HourlyCustomerData
} from '@/types/analytics';

// 模拟数据生成函数
function generateMockData() {
  // 生成近30天日期
  const getDatesInRange = (days: number) => {
    const dates: string[] = [];
    const today = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      dates.push(date.toISOString().split('T')[0]);
    }
    return dates;
  };

  // 生成随机数（范围内）
  const randomInRange = (min: number, max: number) => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  };

  // 生成随机小数（范围内）
  const randomFloatInRange = (min: number, max: number, decimals: number = 2) => {
    return Number((Math.random() * (max - min) + min).toFixed(decimals));
  };

  // 生成小时客流分布
  const generateHourlyDistribution = (): HourlyCustomerData[] => {
    const hourly: HourlyCustomerData[] = [];
    for (let hour = 0; hour < 24; hour++) {
      // 模拟高峰期（10点-18点）流量更大
      const isPeakHour = hour >= 10 && hour <= 18;
      hourly.push({
        hour,
        count: isPeakHour ? randomInRange(5, 15) : randomInRange(0, 5)
      });
    }
    return hourly;
  };

  // 生成客流量数据
  const generateCustomerFlowData = (dates: string[]): CustomerFlowData[] => {
    return dates.map(date => {
      const totalCustomers = randomInRange(15, 40);
      const newCustomers = randomInRange(3, 10);
      return {
        date,
        totalCustomers,
        newCustomers,
        returningCustomers: totalCustomers - newCustomers,
        hourlyDistribution: generateHourlyDistribution()
      };
    });
  };

  // 生成服务排行数据
  const generateServiceRankData = (): ServiceRankData[] => {
    return [
      { serviceId: '1', serviceName: '精修剪毛', orderCount: 128, revenue: 12800, growthRate: 15.2 },
      { serviceId: '2', serviceName: '全套洗护', orderCount: 105, revenue: 8400, growthRate: 8.7 },
      { serviceId: '3', serviceName: '宠物SPA', orderCount: 87, revenue: 10440, growthRate: 22.1 },
      { serviceId: '4', serviceName: '基础洗护', orderCount: 96, revenue: 5760, growthRate: 5.3 },
      { serviceId: '5', serviceName: '特色造型', orderCount: 63, revenue: 9450, growthRate: 18.5 }
    ];
  };

  // 生成营收趋势数据
  const generateRevenueTrendData = (dates: string[]): RevenueTrendData[] => {
    return dates.map((date, index) => {
      const serviceRevenue = randomInRange(5000, 15000);
      const productRevenue = randomInRange(1000, 5000);
      const totalRevenue = serviceRevenue + productRevenue;
      
      // 模拟增长率（有升有降）
      const monthOnMonthGrowth = randomFloatInRange(-5, 10);
      const yearOnYearGrowth = randomFloatInRange(3, 20);
      
      return {
        label: date,
        serviceRevenue,
        productRevenue,
        totalRevenue,
        monthOnMonthGrowth,
        yearOnYearGrowth
      };
    });
  };

  // 生成关键指标数据
  const generateKeyMetricData = (): KeyMetricData => {
    return {
      dailyOrders: randomInRange(35, 50),
      repurchaseRate: randomFloatInRange(65, 85),
      averageOutputPerEmployee: randomInRange(8000, 12000),
      averageOrderValue: randomInRange(280, 350),
      customerSatisfaction: randomFloatInRange(4.2, 4.8, 1),
      serviceCompletionRate: randomFloatInRange(95, 99)
    };
  };

  // 生成营收预测数据
  const generateRevenuePredictionData = (): RevenuePredictionData[] => {
    const predictions: RevenuePredictionData[] = [];
    const today = new Date();
    
    for (let i = 1; i <= 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      const baseRevenue = randomInRange(10000, 20000);
      
      predictions.push({
        date: date.toISOString().split('T')[0],
        predictedRevenue: baseRevenue,
        lowerBound: baseRevenue * 0.85,
        upperBound: baseRevenue * 1.15
      });
    }
    
    return predictions;
  };

  // 生成客户群体分析数据
  const generateCustomerSegmentData = (): CustomerSegmentData[] => {
    return [
      { segmentType: '会员客户', customerCount: 320, revenue: 485000, revenuePercentage: 45.2 },
      { segmentType: '高频客户', customerCount: 245, revenue: 298000, revenuePercentage: 27.8 },
      { segmentType: '散客', customerCount: 410, revenue: 172000, revenuePercentage: 16.0 },
      { segmentType: '新客户', customerCount: 185, revenue: 118000, revenuePercentage: 11.0 }
    ];
  };

  // 生成员工绩效数据
  const generateEmployeePerformanceData = (): EmployeePerformanceData[] => {
    return [
      { employeeId: '1', employeeName: '张三', completedOrders: 187, totalRevenue: 158950, averageRating: 4.8, efficiencyScore: 95.2 },
      { employeeId: '2', employeeName: '李四', completedOrders: 165, totalRevenue: 138600, averageRating: 4.7, efficiencyScore: 92.8 },
      { employeeId: '3', employeeName: '王五', completedOrders: 178, totalRevenue: 146740, averageRating: 4.6, efficiencyScore: 94.1 },
      { employeeId: '4', employeeName: '赵六', completedOrders: 152, totalRevenue: 121600, averageRating: 4.5, efficiencyScore: 90.5 }
    ];
  };

  // 组合生成仪表板数据
  const dates = getDatesInRange(30);
  return {
    keyMetrics: generateKeyMetricData(),
    todayData: {
      currentRevenue: 12500,
      currentOrders: 38,
      currentCustomers: 32,
      comparedToYesterday: {
        revenueChange: 12.5,
        ordersChange: 8.6,
        customersChange: 5.4
      }
    },
    customerFlow: generateCustomerFlowData(dates),
    hotServices: generateServiceRankData(),
    revenueTrend: generateRevenueTrendData(dates),
    customerSegments: generateCustomerSegmentData(),
    employeePerformance: generateEmployeePerformanceData(),
    revenuePrediction: generateRevenuePredictionData()
  };
}

export const useAnalyticsStore = defineStore('analytics', {
  state: () => ({
    // 仪表板数据
    dashboardData: null as DashboardData | null,
    // 加载状态
    loading: false,
    // 错误信息
    error: null as string | null,
    // 查询参数
    queryParams: {} as AnalyticsQueryParams
  }),

  getters: {
    // 获取客流量统计数据
    getCustomerFlowData: (state) => {
      return state.dashboardData?.customerFlow || [];
    },

    // 获取热门服务排行数据（前5名）
    getTopServices: (state) => {
      return state.dashboardData?.hotServices.slice(0, 5) || [];
    },

    // 获取营收趋势数据
    getRevenueTrendData: (state) => {
      return state.dashboardData?.revenueTrend || [];
    },

    // 获取今日实时数据
    getTodayRealTimeData: (state) => {
      return state.dashboardData?.todayData || {
        currentRevenue: 0,
        currentOrders: 0,
        currentCustomers: 0,
        comparedToYesterday: {
          revenueChange: 0,
          ordersChange: 0,
          customersChange: 0
        }
      };
    },

    // 获取客户群体分析数据
    getCustomerSegmentData: (state) => {
      return state.dashboardData?.customerSegments || [];
    },

    // 获取员工绩效数据
    getEmployeePerformanceData: (state) => {
      return state.dashboardData?.employeePerformance || [];
    },

    // 获取营收预测数据
    getRevenuePredictionData: (state) => {
      return state.dashboardData?.revenuePrediction || [];
    },

    // 获取客流量高峰时段
    getCustomerPeakHours: (state) => {
      if (!state.dashboardData?.customerFlow.length) return [];
      
      // 汇总所有日期的小时数据
      const hourlySums: Record<number, number> = {};
      
      state.dashboardData.customerFlow.forEach(dayData => {
        dayData.hourlyDistribution.forEach(hourData => {
          hourlySums[hourData.hour] = (hourlySums[hourData.hour] || 0) + hourData.count;
        });
      });
      
      // 转换为数组并排序
      return Object.entries(hourlySums)
        .map(([hour, count]) => ({ hour: parseInt(hour), count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);
    },

    // 计算总营收
    totalRevenue: (state) => {
      if (!state.dashboardData?.revenueTrend.length) return 0;
      return state.dashboardData.revenueTrend.reduce((sum, item) => sum + item.totalRevenue, 0);
    },

    // 计算平均日营收
    averageDailyRevenue: (state) => {
      if (!state.dashboardData?.revenueTrend.length) return 0;
      const total = state.dashboardData.revenueTrend.reduce((sum, item) => sum + item.totalRevenue, 0);
      return Math.round(total / state.dashboardData.revenueTrend.length);
    }
  },

  actions: {
    /**
     * 获取仪表板数据
     * @param params 查询参数
     */
    async getDashboardData(params?: AnalyticsQueryParams) {
      this.loading = true;
      this.error = null;
      
      try {
        // 在实际应用中，这里应该是API调用
        // const response = await api.getDashboardData(params);
        // this.dashboardData = response.data;
        
        // 使用模拟数据
        // 模拟网络延迟
        await new Promise(resolve => setTimeout(resolve, 500));
        this.dashboardData = generateMockData();
        this.queryParams = params || {};
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
        this.error = '获取仪表板数据失败，请重试';
        // 使用模拟数据作为fallback
        this.dashboardData = generateMockData();
      } finally {
        this.loading = false;
      }
    },

    /**
     * 获取客流量统计
     * @param params 查询参数
     */
    async getCustomerFlowStatistics(params?: AnalyticsQueryParams) {
      this.loading = true;
      this.error = null;
      
      try {
        // 在实际应用中，这里应该是API调用
        // const response = await api.getCustomerFlow(params);
        // return response.data;
        
        // 使用模拟数据
        await new Promise(resolve => setTimeout(resolve, 300));
        const mockData = generateMockData();
        return mockData.customerFlow;
      } catch (error) {
        console.error('Failed to load customer flow data:', error);
        this.error = '获取客流量数据失败，请重试';
        return [];
      } finally {
        this.loading = false;
      }
    },

    /**
     * 获取热门服务排行
     * @param limit 返回数量限制
     */
    async getTopServices(limit: number = 5) {
      this.loading = true;
      this.error = null;
      
      try {
        // 在实际应用中，这里应该是API调用
        // const response = await api.getTopServices({ limit });
        // return response.data;
        
        // 使用模拟数据
        await new Promise(resolve => setTimeout(resolve, 300));
        const mockData = generateMockData();
        return mockData.hotServices.slice(0, limit);
      } catch (error) {
        console.error('Failed to load top services data:', error);
        this.error = '获取热门服务数据失败，请重试';
        return [];
      } finally {
        this.loading = false;
      }
    },

    /**
     * 获取营收趋势
     * @param params 查询参数
     */
    async getRevenueTrend(params?: AnalyticsQueryParams) {
      this.loading = true;
      this.error = null;
      
      try {
        // 在实际应用中，这里应该是API调用
        // const response = await api.getRevenueTrend(params);
        // return response.data;
        
        // 使用模拟数据
        await new Promise(resolve => setTimeout(resolve, 300));
        const mockData = generateMockData();
        return mockData.revenueTrend;
      } catch (error) {
        console.error('Failed to load revenue trend data:', error);
        this.error = '获取营收趋势数据失败，请重试';
        return [];
      } finally {
        this.loading = false;
      }
    },

    /**
     * 获取营收预测
     * @param days 预测天数
     */
    async getRevenuePrediction(days: number = 30) {
      this.loading = true;
      this.error = null;
      
      try {
        // 在实际应用中，这里应该是API调用
        // const response = await api.getRevenuePrediction({ days });
        // return response.data;
        
        // 使用模拟数据
        await new Promise(resolve => setTimeout(resolve, 300));
        const mockData = generateMockData();
        return mockData.revenuePrediction.slice(0, days);
      } catch (error) {
        console.error('Failed to load revenue prediction data:', error);
        this.error = '获取营收预测数据失败，请重试';
        return [];
      } finally {
        this.loading = false;
      }
    },

    /**
     * 刷新数据
     */
    async refreshData() {
      await this.getDashboardData(this.queryParams);
    },

    /**
     * 重置错误状态
     */
    clearError() {
      this.error = null;
    }
  }
});