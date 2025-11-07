<template>
  <div class="staff-management">
    <!-- 头部操作区 -->
    <div class="header">
      <h1>员工管理</h1>
      <div class="header-actions">
        <el-button type="primary" @click="handleAddStaff">
          <el-icon><Plus /></el-icon>
          新增员工
        </el-button>
        <el-button @click="handleImportStaff">
          <el-icon><Upload /></el-icon>
          导入员工
        </el-button>
        <el-button @click="handleExportStaff">
          <el-icon><Download /></el-icon>
          导出员工
        </el-button>
        <el-button type="success" @click="showActiveStaffStats">
          <el-icon><User /></el-icon>
          员工统计
        </el-button>
      </div>
    </div>

    <!-- 搜索筛选区域 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="员工姓名">
          <el-input v-model="searchForm.name" placeholder="请输入员工姓名" />
        </el-form-item>
        <el-form-item label="职位">
          <el-select v-model="searchForm.position" placeholder="请选择职位">
            <el-option label="美容师" value="groomer" />
            <el-option label="前台接待" value="receptionist" />
            <el-option label="店长" value="manager" />
            <el-option label="助理" value="assistant" />
          </el-select>
        </el-form-item>
        <el-form-item label="工作状态">
          <el-select v-model="searchForm.status" placeholder="请选择工作状态">
            <el-option label="在职" value="active" />
            <el-option label="请假" value="leave" />
            <el-option label="离职" value="inactive" />
          </el-select>
        </el-form-item>
        <el-form-item label="入职日期">
          <el-date-picker
            v-model="searchForm.hireDateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 员工统计卡片 -->
    <div class="stats-cards">
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ totalStaffCount }}</div>
          <div class="stat-label">员工总数</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ activeStaffCount }}</div>
          <div class="stat-label">在职员工</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ groomerCount }}</div>
          <div class="stat-label">美容师</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ avgWorkExperience.toFixed(1) }}年</div>
          <div class="stat-label">平均工作经验</div>
        </div>
      </el-card>
    </div>

    <!-- 员工列表 -->
    <el-card class="table-card">
      <el-table
        v-loading="loading"
        :data="staffList"
        style="width: 100%"
        @selection-change="handleSelectionChange"
        @row-click="handleRowClick"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="员工编号" width="100" />
        <el-table-column prop="name" label="员工姓名" min-width="120">
          <template #default="scope">
            <div class="staff-info">
              <el-avatar :size="40" :src="scope.row.avatar">
                {{ scope.row.name.substring(0, 1) }}
              </el-avatar>
              <span>{{ scope.row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="position" label="职位" min-width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.position === 'groomer'" type="primary">美容师</el-tag>
            <el-tag v-else-if="scope.row.position === 'receptionist'" type="success">前台接待</el-tag>
            <el-tag v-else-if="scope.row.position === 'manager'" type="warning">店长</el-tag>
            <el-tag v-else-if="scope.row.position === 'assistant'" type="info">助理</el-tag>
            <el-tag v-else>{{ scope.row.position }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="联系电话" min-width="120" />
        <el-table-column prop="email" label="电子邮箱" min-width="180" show-overflow-tooltip />
        <el-table-column prop="hireDate" label="入职日期" min-width="120" />
        <el-table-column prop="workExperience" label="工作经验" min-width="100">
          <template #default="scope">
            {{ scope.row.workExperience }}年
          </template>
        </el-table-column>
        <el-table-column prop="status" label="工作状态" min-width="100">
          <template #default="scope">
            <el-tag
              v-if="scope.row.status === 'active'"
              type="success"
            >
              在职
            </el-tag>
            <el-tag
              v-else-if="scope.row.status === 'leave'"
              type="warning"
            >
              请假
            </el-tag>
            <el-tag
              v-else-if="scope.row.status === 'inactive'"
              type="danger"
            >
              离职
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastLoginTime" label="最后登录" min-width="150" show-overflow-tooltip />
        <el-table-column label="操作" min-width="280" fixed="right">
          <template #header>
            <div style="text-align: center;">操作</div>
          </template>
          <template #default="scope">
              <div style="display: flex; justify-content: center; gap: 8px;">
                <el-button
                  type="primary"
                  size="small"
                  @click="handleViewDetails(scope.row)"
                >
                  查看详情
                </el-button>
                <el-button
                  type="success"
                  size="small"
                  @click="handleEditStaff(scope.row)"
                >
                  编辑
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  @click="handleDeleteStaff(scope.row)"
                  :disabled="scope.row.position === 'manager'"
                >
                  删除
                </el-button>
              </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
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

    <!-- 新增/编辑员工对话框 -->
    <el-dialog
      v-model="staffDialogVisible"
      :title="isEditMode ? '编辑员工' : '新增员工'"
      width="700px"
    >
      <el-form :model="staffForm" :rules="staffFormRules" ref="staffFormRef">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="员工姓名" prop="name">
              <el-input v-model="staffForm.name" placeholder="请输入员工姓名" />
            </el-form-item>
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="staffForm.phone" placeholder="请输入联系电话" />
            </el-form-item>
            <el-form-item label="电子邮箱" prop="email">
              <el-input v-model="staffForm.email" placeholder="请输入电子邮箱" />
            </el-form-item>
            <el-form-item label="职位" prop="position">
              <el-select v-model="staffForm.position" placeholder="请选择职位">
                <el-option label="美容师" value="groomer" />
                <el-option label="前台接待" value="receptionist" />
                <el-option label="店长" value="manager" />
                <el-option label="助理" value="assistant" />
              </el-select>
            </el-form-item>
            <el-form-item label="入职日期" prop="hireDate">
              <el-date-picker
                v-model="staffForm.hireDate"
                type="date"
                placeholder="请选择入职日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="工作经验(年)" prop="workExperience">
              <el-input-number
                v-model="staffForm.workExperience"
                :min="0"
                :step="0.5"
                style="width: 100%"
              />
            </el-form-item>
            <el-form-item label="工作状态" prop="status">
              <el-select v-model="staffForm.status" placeholder="请选择工作状态">
                <el-option label="在职" value="active" />
                <el-option label="请假" value="leave" />
                <el-option label="离职" value="inactive" />
              </el-select>
            </el-form-item>
            <el-form-item label="基本工资" prop="basicSalary">
              <el-input-number
                v-model="staffForm.basicSalary"
                :min="0"
                :step="100"
                style="width: 100%"
                prefix-icon="¥"
              />
            </el-form-item>
            <el-form-item label="员工密码" :required="!isEditMode" prop="password">
              <el-input
                v-model="staffForm.password"
                type="password"
                placeholder="请输入密码"
                :show-password="true"
              />
            </el-form-item>
            <el-form-item label="员工头像">
              <el-upload
                class="avatar-uploader"
                :action="uploadUrl"
                :auto-upload="false"
                :on-change="handleFileChange"
                :show-file-list="false"
                accept="image/*"
              >
                <el-avatar
                  v-if="staffForm.avatar"
                  :size="100"
                  :src="staffForm.avatar"
                >
                  {{ staffForm.name?.substring(0, 1) || '?' }}
                </el-avatar>
                <div v-else class="avatar-uploader-icon">
                  <el-icon><Plus /></el-icon>
                  <div class="upload-text">上传头像</div>
                </div>
              </el-upload>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="员工描述">
          <el-input
            v-model="staffForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入员工描述"
          />
        </el-form-item>
        <el-form-item label="权限设置" prop="permissions">
          <el-checkbox-group v-model="staffForm.permissions">
            <el-checkbox value="appointment_manage">预约管理</el-checkbox>
            <el-checkbox value="customer_manage">客户管理</el-checkbox>
            <el-checkbox value="pet_manage">宠物管理</el-checkbox>
            <el-checkbox value="inventory_manage">库存管理</el-checkbox>
            <el-checkbox value="checkout_manage">结账管理</el-checkbox>
            <el-checkbox value="staff_manage">员工管理</el-checkbox>
            <el-checkbox value="analytics_view">数据分析</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closeStaffDialog">取消</el-button>
          <el-button type="primary" @click="submitStaffForm">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 员工详情对话框 -->
    <el-dialog
      v-model="staffDetailsDialogVisible"
      title="员工详情"
      width="600px"
    >
      <div class="staff-details">
        <div class="staff-main-info">
          <el-avatar
            v-if="selectedStaff.avatar"
            :size="120"
            :src="selectedStaff.avatar"
          >
            {{ selectedStaff.name?.substring(0, 1) }}
          </el-avatar>
          <div class="staff-basic-info">
            <h3>{{ selectedStaff.name }}</h3>
            <p><strong>员工编号：</strong>{{ selectedStaff.id }}</p>
            <p><strong>职位：</strong>{{ getPositionName(selectedStaff.position) }}</p>
            <p><strong>联系电话：</strong>{{ selectedStaff.phone }}</p>
            <p><strong>电子邮箱：</strong>{{ selectedStaff.email }}</p>
            <p><strong>入职日期：</strong>{{ selectedStaff.hireDate }}</p>
            <p><strong>工作经验：</strong>{{ selectedStaff.workExperience }}年</p>
          </div>
        </div>
        <div class="staff-description">
          <h4>员工描述</h4>
          <p>{{ selectedStaff.description || '暂无描述' }}</p>
        </div>
        <div class="staff-performance">
          <h4>绩效统计</h4>
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="performance-item">
                <div class="performance-label">本月服务次数</div>
                <div class="performance-value">{{ selectedStaff.monthServiceCount || 0 }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="performance-item">
                <div class="performance-label">本月平均评分</div>
                <div class="performance-value">{{ (selectedStaff.monthAvgRating || 0).toFixed(1) }}/5</div>
              </div>
            </el-col>
          </el-row>
        </div>
        <div class="staff-permissions">
          <h4>权限列表</h4>
          <div class="permissions-list">
            <el-tag
              v-for="permission in selectedStaff.permissions || []"
              :key="permission"
              size="small"
              class="permission-tag"
            >
              {{ getPermissionName(permission) }}
            </el-tag>
          </div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closeStaffDetailsDialog">关闭</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 员工统计对话框 -->
    <el-dialog
      v-model="staffStatsDialogVisible"
      title="员工统计"
      width="800px"
    >
      <div class="staff-stats-content">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="概览" name="overview">
            <div class="overview-stats">
              <el-row :gutter="20">
                <el-col :span="6">
                  <el-card class="overview-card">
                    <div class="overview-number">{{ totalStaffCount }}</div>
                    <div class="overview-label">总员工数</div>
                  </el-card>
                </el-col>
                <el-col :span="6">
                  <el-card class="overview-card">
                    <div class="overview-number">{{ activeStaffCount }}</div>
                    <div class="overview-label">在职员工</div>
                  </el-card>
                </el-col>
                <el-col :span="6">
                  <el-card class="overview-card">
                    <div class="overview-number">{{ leaveStaffCount }}</div>
                    <div class="overview-label">请假员工</div>
                  </el-card>
                </el-col>
                <el-col :span="6">
                  <el-card class="overview-card">
                    <div class="overview-number">{{ inactiveStaffCount }}</div>
                    <div class="overview-label">离职员工</div>
                  </el-card>
                </el-col>
              </el-row>
            </div>
            <div class="position-distribution">
              <h4>职位分布</h4>
              <el-row :gutter="20">
                <el-col :span="6">
                  <el-card class="position-card">
                    <div class="position-name">美容师</div>
                    <div class="position-count">{{ groomerCount }}</div>
                  </el-card>
                </el-col>
                <el-col :span="6">
                  <el-card class="position-card">
                    <div class="position-name">前台接待</div>
                    <div class="position-count">{{ receptionistCount }}</div>
                  </el-card>
                </el-col>
                <el-col :span="6">
                  <el-card class="position-card">
                    <div class="position-name">店长</div>
                    <div class="position-count">{{ managerCount }}</div>
                  </el-card>
                </el-col>
                <el-col :span="6">
                  <el-card class="position-card">
                    <div class="position-name">助理</div>
                    <div class="position-count">{{ assistantCount }}</div>
                  </el-card>
                </el-col>
              </el-row>
            </div>
          </el-tab-pane>
          <el-tab-pane label="绩效排行" name="performance">
            <el-table :data="performanceRanking" style="width: 100%">
              <el-table-column prop="rank" label="排名" width="80" />
              <el-table-column prop="name" label="员工姓名" width="120">
                <template #default="scope">
                  <div class="staff-info">
                    <el-avatar :size="32" :src="scope.row.avatar">
                      {{ scope.row.name.substring(0, 1) }}
                    </el-avatar>
                    <span>{{ scope.row.name }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="position" label="职位" width="100">
                <template #default="scope">
                  <el-tag v-if="scope.row.position === 'groomer'" type="primary">美容师</el-tag>
                  <el-tag v-else-if="scope.row.position === 'receptionist'" type="success">前台接待</el-tag>
                  <el-tag v-else-if="scope.row.position === 'manager'" type="warning">店长</el-tag>
                  <el-tag v-else-if="scope.row.position === 'assistant'" type="info">助理</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="serviceCount" label="服务次数" width="100" />
              <el-table-column prop="avgRating" label="平均评分" width="100">
                <template #default="scope">
                  <div class="rating">
                    {{ scope.row.avgRating.toFixed(1) }}
                    <el-rate
                      :model-value="scope.row.avgRating"
                      disabled
                      :max="5"
                      :precision="0.1"
                      size="small"
                    />
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="satisfactionRate" label="满意度" width="100">
                <template #default="scope">
                  <div class="satisfaction">
                    <el-progress
                      :percentage="scope.row.satisfactionRate"
                      :format="() => `${scope.row.satisfactionRate}%`"
                    />
                  </div>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="staffStatsDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  Plus,
  Search,
  Refresh,
  Upload,
  Download,
  User
} from '@element-plus/icons-vue';

// 定义数据类型
interface Staff {
  id: string;
  name: string;
  phone: string;
  email: string;
  position: string;
  hireDate: string;
  workExperience: number;
  status: string;
  basicSalary: number;
  avatar?: string;
  description?: string;
  permissions: string[];
  lastLoginTime?: string;
  monthServiceCount?: number;
  monthAvgRating?: number;
  satisfactionRate?: number;
}

interface PerformanceRank {
  rank: number;
  id: string;
  name: string;
  position: string;
  avatar?: string;
  serviceCount: number;
  avgRating: number;
  satisfactionRate: number;
}

// 状态定义
const loading = ref(false);
const staffDialogVisible = ref(false);
const staffDetailsDialogVisible = ref(false);
const staffStatsDialogVisible = ref(false);
const isEditMode = ref(false);
const selectedStaff = ref<Staff>({} as Staff);
const selectedStaffs = ref<Staff[]>([]);
const activeTab = ref('overview');
const staffFormRef = ref();

// 搜索表单
const searchForm = reactive({
  name: '',
  position: '',
  status: '',
  hireDateRange: [] as string[]
});

// 员工表单
const staffForm = reactive<Partial<Staff>>({
  name: '',
  phone: '',
  email: '',
  position: '',
  hireDate: '',
  workExperience: 0,
  status: 'active',
  basicSalary: 0,
  avatar: '',
  description: '',
  permissions: []
});

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
});

// 上传配置
const uploadUrl = '/api/upload/image';

// 模拟员工数据
const staffList = ref<Staff[]>([]);
const performanceRanking = ref<PerformanceRank[]>([]);

// 表单验证规则
const staffFormRules = computed(() => ({
  name: [{ required: true, message: '请输入员工姓名', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入电子邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的电子邮箱', trigger: 'blur' }
  ],
  position: [{ required: true, message: '请选择职位', trigger: 'change' }],
  hireDate: [{ required: true, message: '请选择入职日期', trigger: 'change' }],
  workExperience: [{ required: true, message: '请输入工作经验', trigger: 'blur' }],
  status: [{ required: true, message: '请选择工作状态', trigger: 'change' }],
  basicSalary: [{ required: true, message: '请输入基本工资', trigger: 'blur' }],
  password: [{ required: !isEditMode.value, message: '请输入密码', trigger: 'blur' }],
  permissions: [{ required: true, message: '请至少选择一项权限', trigger: 'change' }]
}));

// 计算属性
const totalStaffCount = computed(() => staffList.value.length);
const activeStaffCount = computed(() => 
  staffList.value.filter(item => item.status === 'active').length
);
const leaveStaffCount = computed(() => 
  staffList.value.filter(item => item.status === 'leave').length
);
const inactiveStaffCount = computed(() => 
  staffList.value.filter(item => item.status === 'inactive').length
);
const groomerCount = computed(() => 
  staffList.value.filter(item => item.position === 'groomer').length
);
const receptionistCount = computed(() => 
  staffList.value.filter(item => item.position === 'receptionist').length
);
const managerCount = computed(() => 
  staffList.value.filter(item => item.position === 'manager').length
);
const assistantCount = computed(() => 
  staffList.value.filter(item => item.position === 'assistant').length
);
const avgWorkExperience = computed(() => {
  if (staffList.value.length === 0) return 0;
  const sum = staffList.value.reduce((acc, item) => acc + item.workExperience, 0);
  return sum / staffList.value.length;
});

// 初始化
onMounted(() => {
  loadStaffData();
});

// 加载员工数据
const loadStaffData = () => {
  loading.value = true;
  // 模拟API调用
  setTimeout(() => {
    staffList.value = [
      {
        id: 'STF001',
        name: '张三',
        phone: '13800138001',
        email: 'zhangsan@example.com',
        position: 'manager',
        hireDate: '2022-01-15',
        workExperience: 5,
        status: 'active',
        basicSalary: 8000,
        avatar: 'https://picsum.photos/200/200?random=1',
        description: '店长，负责店铺整体运营管理',
        permissions: ['appointment_manage', 'customer_manage', 'pet_manage', 'inventory_manage', 'checkout_manage', 'staff_manage', 'analytics_view'],
        lastLoginTime: '2023-06-15 10:30:00',
        monthServiceCount: 0,
        monthAvgRating: 0,
        satisfactionRate: 100
      },
      {
        id: 'STF002',
        name: '李四',
        phone: '13800138002',
        email: 'lisi@example.com',
        position: 'groomer',
        hireDate: '2022-03-20',
        workExperience: 3,
        status: 'active',
        basicSalary: 6000,
        avatar: 'https://picsum.photos/200/200?random=2',
        description: '资深美容师，擅长各种宠物造型',
        permissions: ['appointment_manage', 'pet_manage'],
        lastLoginTime: '2023-06-15 09:15:00',
        monthServiceCount: 45,
        monthAvgRating: 4.8,
        satisfactionRate: 96
      },
      {
        id: 'STF003',
        name: '王五',
        phone: '13800138003',
        email: 'wangwu@example.com',
        position: 'receptionist',
        hireDate: '2022-06-10',
        workExperience: 2,
        status: 'active',
        basicSalary: 4500,
        avatar: 'https://picsum.photos/200/200?random=3',
        description: '前台接待，负责客户预约和咨询',
        permissions: ['appointment_manage', 'customer_manage', 'checkout_manage'],
        lastLoginTime: '2023-06-15 11:00:00',
        monthServiceCount: 0,
        monthAvgRating: 0,
        satisfactionRate: 92
      },
      {
        id: 'STF004',
        name: '赵六',
        phone: '13800138004',
        email: 'zhaoliu@example.com',
        position: 'groomer',
        hireDate: '2022-08-05',
        workExperience: 1.5,
        status: 'leave',
        basicSalary: 5000,
        avatar: 'https://picsum.photos/200/200?random=4',
        description: '初级美容师，正在学习中',
        permissions: ['appointment_manage', 'pet_manage'],
        lastLoginTime: '2023-06-12 16:45:00',
        monthServiceCount: 28,
        monthAvgRating: 4.2,
        satisfactionRate: 88
      },
      {
        id: 'STF005',
        name: '钱七',
        phone: '13800138005',
        email: 'qianqi@example.com',
        position: 'assistant',
        hireDate: '2023-01-20',
        workExperience: 0.5,
        status: 'active',
        basicSalary: 3500,
        avatar: 'https://picsum.photos/200/200?random=5',
        description: '助理，协助美容师和前台工作',
        permissions: ['pet_manage'],
        lastLoginTime: '2023-06-15 08:30:00',
        monthServiceCount: 0,
        monthAvgRating: 0,
        satisfactionRate: 0
      }
    ];
    
    // 生成绩效排行
    performanceRanking.value = staffList.value
      .filter(staff => staff.position === 'groomer' && staff.status === 'active')
      .map((staff, index) => ({
        rank: index + 1,
        id: staff.id,
        name: staff.name,
        position: staff.position,
        avatar: staff.avatar,
        serviceCount: staff.monthServiceCount || 0,
        avgRating: staff.monthAvgRating || 0,
        satisfactionRate: staff.satisfactionRate || 0
      }))
      .sort((a, b) => b.serviceCount - a.serviceCount);
    
    pagination.total = staffList.value.length;
    loading.value = false;
  }, 500);
};

// 获取职位名称
const getPositionName = (position: string): string => {
  const positionMap: Record<string, string> = {
    groomer: '美容师',
    receptionist: '前台接待',
    manager: '店长',
    assistant: '助理'
  };
  return positionMap[position] || position;
};

// 获取权限名称
const getPermissionName = (permission: string): string => {
  const permissionMap: Record<string, string> = {
    appointment_manage: '预约管理',
    customer_manage: '客户管理',
    pet_manage: '宠物管理',
    inventory_manage: '库存管理',
    checkout_manage: '结账管理',
    staff_manage: '员工管理',
    analytics_view: '数据分析'
  };
  return permissionMap[permission] || permission;
};

// 处理搜索
const handleSearch = () => {
  pagination.currentPage = 1;
  loadStaffData(); // 实际应用中应该根据搜索条件过滤数据
};

// 处理重置
const handleReset = () => {
  Object.assign(searchForm, {
    name: '',
    position: '',
    status: '',
    hireDateRange: []
  });
  pagination.currentPage = 1;
  loadStaffData();
};

// 分页处理
const handleSizeChange = (size: number) => {
  pagination.pageSize = size;
  loadStaffData();
};

const handleCurrentChange = (current: number) => {
  pagination.currentPage = current;
  loadStaffData();
};

// 选择变化
const handleSelectionChange = (selection: Staff[]) => {
  selectedStaffs.value = selection;
};

// 行点击
const handleRowClick = (row: Staff) => {
  selectedStaff.value = row;
};

// 文件变化
const handleFileChange = (file: any) => {
  // 实际应用中应该上传文件并设置avatar
  staffForm.avatar = URL.createObjectURL(file.raw);
};

// 新增员工
const handleAddStaff = () => {
  isEditMode.value = false;
  Object.assign(staffForm, {
    name: '',
    phone: '',
    email: '',
    position: '',
    hireDate: '',
    workExperience: 0,
    status: 'active',
    basicSalary: 0,
    avatar: '',
    description: '',
    permissions: []
  });
  staffDialogVisible.value = true;
};

// 编辑员工
const handleEditStaff = (staff: Staff) => {
  isEditMode.value = true;
  Object.assign(staffForm, {
    ...staff
  });
  staffDialogVisible.value = true;
};

// 查看详情
const handleViewDetails = (staff: Staff) => {
  selectedStaff.value = staff;
  staffDetailsDialogVisible.value = true;
};

// 删除员工
const handleDeleteStaff = (staff: Staff) => {
  if (staff.position === 'manager') {
    ElMessage.warning('店长不能删除');
    return;
  }
  
  ElMessageBox.confirm(
    `确定要删除员工「${staff.name}」吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  )
    .then(() => {
      // 实际应用中应该调用API删除
      staffList.value = staffList.value.filter(item => item.id !== staff.id);
      pagination.total = staffList.value.length;
      ElMessage.success('删除成功');
    })
    .catch(() => {
      // 取消删除
    });
};

// 导入员工
const handleImportStaff = () => {
  ElMessage.info('导入功能开发中');
};

// 导出员工
const handleExportStaff = () => {
  ElMessage.info('导出功能开发中');
};

// 显示员工统计
const showActiveStaffStats = () => {
  staffStatsDialogVisible.value = true;
};

// 提交员工表单
const submitStaffForm = async () => {
  try {
    await staffFormRef.value.validate();
    
    if (isEditMode.value && selectedStaff.value.id) {
      // 更新员工
      const index = staffList.value.findIndex(item => item.id === selectedStaff.value.id);
      if (index !== -1) {
        staffList.value[index] = {
          ...staffList.value[index],
          ...staffForm,
          lastLoginTime: staffList.value[index].lastLoginTime
        };
        ElMessage.success('更新成功');
      }
    } else {
      // 新增员工
      const newStaff: Staff = {
        id: `STF${String(Date.now()).slice(-6)}`,
        name: staffForm.name || '',
        phone: staffForm.phone || '',
        email: staffForm.email || '',
        position: staffForm.position || '',
        hireDate: staffForm.hireDate || '',
        workExperience: staffForm.workExperience || 0,
        status: staffForm.status || 'active',
        basicSalary: staffForm.basicSalary || 0,
        avatar: staffForm.avatar,
        description: staffForm.description,
        permissions: staffForm.permissions || [],
        lastLoginTime: undefined
      };
      staffList.value.unshift(newStaff);
      pagination.total = staffList.value.length;
      ElMessage.success('新增成功');
    }
    
    staffDialogVisible.value = false;
  } catch (error) {
    // 表单验证失败
    console.error('表单验证失败:', error);
  }
};

// 关闭员工对话框
const closeStaffDialog = () => {
  staffDialogVisible.value = false;
  staffFormRef.value?.resetFields();
};

// 关闭员工详情对话框
const closeStaffDetailsDialog = () => {
  staffDetailsDialogVisible.value = false;
};
</script>

<style scoped lang="scss">
.staff-management {
  padding: 20px;
  
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    h1 {
      margin: 0;
      font-size: 24px;
    }
    
    .header-actions {
      display: flex;
      gap: 10px;
    }
  }
  
  .search-card {
    margin-bottom: 20px;
  }
  
  .search-form {
    display: flex;
    align-items: center;
  }
  
  .stats-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 20px;
    margin-bottom: 20px;
  }
  
  .stat-card {
    .stat-content {
      text-align: center;
      
      .stat-number {
        font-size: 32px;
        font-weight: bold;
        color: #409eff;
      }
      
      .stat-label {
        font-size: 14px;
        color: #606266;
        margin-top: 8px;
      }
    }
  }
  
  .table-card {
    .pagination-container {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
  
  .staff-info {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  
  .staff-details {
    .staff-main-info {
      display: flex;
      gap: 20px;
      margin-bottom: 20px;
      
      .staff-basic-info {
        flex: 1;
        
        h3 {
          margin: 0 0 10px 0;
        }
        
        p {
          margin: 5px 0;
        }
      }
    }
    
    .staff-description,
    .staff-performance,
    .staff-permissions {
      margin-bottom: 20px;
      
      h4 {
        margin: 0 0 10px 0;
        font-size: 16px;
      }
    }
    
    .performance-item {
      text-align: center;
      padding: 10px;
      background-color: #f5f7fa;
      border-radius: 4px;
      
      .performance-label {
        font-size: 14px;
        color: #606266;
        margin-bottom: 5px;
      }
      
      .performance-value {
        font-size: 24px;
        font-weight: bold;
        color: #409eff;
      }
    }
    
    .permissions-list {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    
    .permission-tag {
      margin-bottom: 8px;
    }
  }
  
  .staff-stats-content {
    .overview-card {
      text-align: center;
      padding: 15px 0;
      
      .overview-number {
        font-size: 28px;
        font-weight: bold;
        color: #409eff;
      }
      
      .overview-label {
        font-size: 14px;
        color: #606266;
        margin-top: 5px;
      }
    }
    
    .position-distribution {
      margin-top: 20px;
      
      h4 {
        margin-bottom: 15px;
      }
      
      .position-card {
        text-align: center;
        padding: 15px 0;
        
        .position-name {
          font-size: 16px;
          color: #606266;
          margin-bottom: 5px;
        }
        
        .position-count {
          font-size: 24px;
          font-weight: bold;
          color: #67c23a;
        }
      }
    }
    
    .rating {
      display: flex;
      align-items: center;
      gap: 5px;
    }
    
    .satisfaction {
      padding: 5px 0;
    }
  }
  
  .avatar-uploader-icon {
    width: 100px;
    height: 100px;
    border: 1px dashed #d9d9d9;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    transition: border-color 0.3s;
    
    &:hover {
      border-color: #409eff;
    }
    
    .upload-text {
      font-size: 12px;
      color: #909399;
      margin-top: 4px;
    }
  }
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .staff-management {
    .stats-cards {
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    }
    
    .search-form {
      flex-wrap: wrap;
    }
  }
}

@media (max-width: 992px) {
  .staff-management {
    .header {
      flex-direction: column;
      align-items: flex-start;
      gap: 15px;
    }
    
    .stats-cards {
      grid-template-columns: repeat(2, 1fr);
    }
  }
}

@media (max-width: 768px) {
  .staff-management {
    padding: 10px;
    
    .header {
      .header-actions {
        flex-wrap: wrap;
        width: 100%;
        gap: 8px;
      }
    }
    
    .search-form {
      flex-direction: column;
      align-items: stretch;
      
      .el-form-item {
        width: 100%;
      }
    }
    
    .stats-cards {
      grid-template-columns: 1fr;
    }
    
    .table-card {
      overflow-x: auto;
      display: block;
    }
    
    .el-table {
      min-width: 600px;
    }
    
    .staff-details {
      .staff-main-info {
        flex-direction: column;
        align-items: center;
        text-align: center;
      }
    }
    
    /* 对话框响应式调整 */
    .el-dialog {
      width: 90% !important;
      max-width: 90%;
    }
  }
}

@media (max-width: 480px) {
  .staff-management {
    padding: 5px;
    
    h1 {
      font-size: 20px;
    }
    
    .header-actions {
      flex-direction: column;
    }
    
    .header-actions .el-button {
      width: 100%;
    }
    
    .el-form-item__label {
      width: 80px;
    }
  }
}
</style>