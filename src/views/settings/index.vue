<template>
  <div class="system-settings">
    <!-- 头部操作区 -->
    <div class="header">
      <h1>系统设置</h1>
      <div class="header-actions">
        <el-button type="primary" @click="handleSaveSettings">
          <el-icon><Save /></el-icon>
          保存设置
        </el-button>
        <el-button @click="handleResetSettings">
          <el-icon><Refresh /></el-icon>
          恢复默认
        </el-button>
      </div>
    </div>

    <!-- 设置导航 -->
    <el-tabs v-model="activeTab" type="card" class="settings-tabs">
      <!-- 基本设置 -->
      <el-tab-pane label="基本设置" name="basic">
        <el-card class="settings-card">
          <template #header>
            <div class="card-header">
              <span>店铺信息</span>
            </div>
          </template>
          <el-form :model="shopSettings" :rules="shopSettingsRules" ref="shopSettingsRef">
            <el-form-item label="店铺名称" prop="name">
              <el-input v-model="shopSettings.name" placeholder="请输入店铺名称" />
            </el-form-item>
            <el-form-item label="店铺LOGO" prop="logo">
              <el-upload
                class="avatar-uploader"
                :action="'/api/upload'"
                :show-file-list="false"
                :on-success="handleLogoUpload"
                :before-upload="beforeLogoUpload"
              >
                <img v-if="shopSettings.logo" :src="shopSettings.logo" class="avatar" />
                <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
              </el-upload>
              <div class="upload-tip">支持 JPG、PNG 格式，文件大小不超过 2MB</div>
            </el-form-item>
            <el-form-item label="店铺描述" prop="description">
              <el-input
                v-model="shopSettings.description"
                type="textarea"
                :rows="3"
                placeholder="请输入店铺描述"
              />
            </el-form-item>
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="shopSettings.phone" placeholder="请输入联系电话" />
            </el-form-item>
            <el-form-item label="电子邮箱" prop="email">
              <el-input v-model="shopSettings.email" placeholder="请输入电子邮箱" />
            </el-form-item>
            <el-form-item label="店铺地址" prop="address">
              <el-input v-model="shopSettings.address" placeholder="请输入店铺地址" />
            </el-form-item>
            <el-form-item label="营业时间" prop="businessHours">
              <el-input v-model="shopSettings.businessHours" placeholder="如：周一至周日 09:00-21:00" />
            </el-form-item>
            <el-form-item label="网站URL" prop="website">
              <el-input v-model="shopSettings.website" placeholder="请输入店铺网站URL" />
            </el-form-item>
            <el-form-item label="社交媒体链接">
              <el-form-item label="微信公众号" prop="wechat" class="social-input">
                <el-input v-model="shopSettings.social.wechat" placeholder="请输入微信公众号" />
              </el-form-item>
              <el-form-item label="微博" prop="weibo" class="social-input">
                <el-input v-model="shopSettings.social.weibo" placeholder="请输入微博账号" />
              </el-form-item>
              <el-form-item label="抖音" prop="douyin" class="social-input">
                <el-input v-model="shopSettings.social.douyin" placeholder="请输入抖音账号" />
              </el-form-item>
            </el-form-item>
          </el-form>
        </el-card>
      </el-tab-pane>

      <!-- 服务设置 -->
      <el-tab-pane label="服务设置" name="services">
        <el-card class="settings-card">
          <template #header>
            <div class="card-header">
              <span>服务类型管理</span>
              <el-button type="primary" size="small" @click="handleAddServiceType">
                <el-icon><Plus /></el-icon>
                新增服务类型
              </el-button>
            </div>
          </template>
          <el-table
            :data="serviceTypes"
            style="width: 100%"
            @selection-change="handleServiceTypeSelectionChange"
          >
            <el-table-column type="selection" width="55" />
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="name" label="服务名称" width="150" />
            <el-table-column prop="description" label="服务描述" min-width="200" />
            <el-table-column prop="price" label="基础价格" width="100">
              <template #default="scope">
                ¥{{ scope.row.price.toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="duration" label="预计时长" width="100">
              <template #default="scope">
                {{ scope.row.duration }} 分钟
              </template>
            </el-table-column>
            <el-table-column prop="isActive" label="是否启用" width="100">
              <template #default="scope">
                <el-switch
                  v-model="scope.row.isActive"
                  active-text="启用"
                  inactive-text="禁用"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="scope">
                <el-button
                  type="primary"
                  size="small"
                  @click="handleEditServiceType(scope.row)"
                >
                  编辑
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  @click="handleDeleteServiceType(scope.row)"
                >
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- 预约设置 -->
      <el-tab-pane label="预约设置" name="appointment">
        <el-card class="settings-card">
          <template #header>
            <div class="card-header">
              <span>预约相关设置</span>
            </div>
          </template>
          <el-form :model="appointmentSettings" :rules="appointmentSettingsRules" ref="appointmentSettingsRef">
            <el-form-item label="可预约天数" prop="maxAdvanceDays">
              <el-input-number
                v-model="appointmentSettings.maxAdvanceDays"
                :min="1"
                :max="30"
                :step="1"
                placeholder="请输入可预约天数"
              />
              <div class="setting-tip">客户最多可以提前多少天预约</div>
            </el-form-item>
            <el-form-item label="预约间隔" prop="timeSlotInterval">
              <el-input-number
                v-model="appointmentSettings.timeSlotInterval"
                :min="15"
                :max="120"
                :step="15"
                placeholder="请输入预约间隔"
              />
              <div class="setting-tip">每个预约时间段的间隔（分钟）</div>
            </el-form-item>
            <el-form-item label="每个时间段最多预约数" prop="maxAppointmentsPerSlot">
              <el-input-number
                v-model="appointmentSettings.maxAppointmentsPerSlot"
                :min="1"
                :max="10"
                :step="1"
                placeholder="请输入每个时间段最多预约数"
              />
              <div class="setting-tip">每个时间段最多可以接受的预约数量</div>
            </el-form-item>
            <el-form-item label="取消预约截止时间" prop="cancelBeforeHours">
              <el-input-number
                v-model="appointmentSettings.cancelBeforeHours"
                :min="1"
                :max="24"
                :step="1"
                placeholder="请输入取消预约截止时间"
              />
              <div class="setting-tip">预约开始前多少小时内不可取消</div>
            </el-form-item>
            <el-form-item label="自动确认预约" prop="autoConfirm">
              <el-switch v-model="appointmentSettings.autoConfirm" />
              <div class="setting-tip">是否自动确认客户预约</div>
            </el-form-item>
            <el-form-item label="预约前提醒" prop="reminderBeforeHours">
              <el-input-number
                v-model="appointmentSettings.reminderBeforeHours"
                :min="0"
                :max="24"
                :step="1"
                placeholder="请输入预约前提醒时间"
              />
              <div class="setting-tip">预约开始前多少小时发送提醒（0表示不提醒）</div>
            </el-form-item>
          </el-form>
        </el-card>
      </el-tab-pane>

      <!-- 通知设置 -->
      <el-tab-pane label="通知设置" name="notifications">
        <el-card class="settings-card">
          <template #header>
            <div class="card-header">
              <span>通知配置</span>
            </div>
          </template>
          <el-form :model="notificationSettings" :rules="notificationSettingsRules" ref="notificationSettingsRef">
            <el-form-item label="客户通知">
              <el-form-item label="预约确认通知" prop="customer.appointmentConfirmed" class="notification-item">
                <el-switch v-model="notificationSettings.customer.appointmentConfirmed" />
              </el-form-item>
              <el-form-item label="预约取消通知" prop="customer.appointmentCancelled" class="notification-item">
                <el-switch v-model="notificationSettings.customer.appointmentCancelled" />
              </el-form-item>
              <el-form-item label="预约变更通知" prop="customer.appointmentChanged" class="notification-item">
                <el-switch v-model="notificationSettings.customer.appointmentChanged" />
              </el-form-item>
              <el-form-item label="预约提醒通知" prop="customer.appointmentReminder" class="notification-item">
                <el-switch v-model="notificationSettings.customer.appointmentReminder" />
              </el-form-item>
            </el-form-item>
            
            <el-form-item label="员工通知">
              <el-form-item label="新预约通知" prop="staff.newAppointment" class="notification-item">
                <el-switch v-model="notificationSettings.staff.newAppointment" />
              </el-form-item>
              <el-form-item label="预约状态变更通知" prop="staff.appointmentStatusChanged" class="notification-item">
                <el-switch v-model="notificationSettings.staff.appointmentStatusChanged" />
              </el-form-item>
            </el-form-item>
            
            <el-form-item label="通知方式">
              <el-form-item label="短信通知" prop="methods.sms" class="notification-item">
                <el-switch v-model="notificationSettings.methods.sms" />
              </el-form-item>
              <el-form-item label="邮件通知" prop="methods.email" class="notification-item">
                <el-switch v-model="notificationSettings.methods.email" />
              </el-form-item>
              <el-form-item label="站内消息通知" prop="methods.message" class="notification-item">
                <el-switch v-model="notificationSettings.methods.message" />
              </el-form-item>
            </el-form-item>
          </el-form>
        </el-card>
      </el-tab-pane>

      <!-- 支付设置 -->
      <el-tab-pane label="支付设置" name="payment">
        <el-card class="settings-card">
          <template #header>
            <div class="card-header">
              <span>支付方式配置</span>
            </div>
          </template>
          <el-form :model="paymentSettings" :rules="paymentSettingsRules" ref="paymentSettingsRef">
            <el-form-item label="支持的支付方式">
              <el-form-item label="现金支付" prop="methods.cash" class="payment-item">
                <el-switch v-model="paymentSettings.methods.cash" />
              </el-form-item>
              <el-form-item label="微信支付" prop="methods.wechatPay" class="payment-item">
                <el-switch v-model="paymentSettings.methods.wechatPay" />
              </el-form-item>
              <el-form-item label="支付宝" prop="methods.alipay" class="payment-item">
                <el-switch v-model="paymentSettings.methods.alipay" />
              </el-form-item>
              <el-form-item label="银行卡支付" prop="methods.bankCard" class="payment-item">
                <el-switch v-model="paymentSettings.methods.bankCard" />
              </el-form-item>
            </el-form-item>
            
            <el-form-item label="预付款设置" prop="requireDeposit">
              <el-switch v-model="paymentSettings.requireDeposit" />
              <div class="setting-tip">是否需要客户预约时支付预付款</div>
            </el-form-item>
            
            <el-form-item
              v-if="paymentSettings.requireDeposit"
              label="预付款比例"
              prop="depositPercentage"
            >
              <el-input-number
                v-model="paymentSettings.depositPercentage"
                :min="10"
                :max="100"
                :step="5"
                placeholder="请输入预付款比例"
              />
              <span class="unit">%</span>
              <div class="setting-tip">预约服务价格的百分比</div>
            </el-form-item>
          </el-form>
        </el-card>
      </el-tab-pane>

      <!-- 数据备份 -->
      <el-tab-pane label="数据备份" name="backup">
        <el-card class="settings-card">
          <template #header>
            <div class="card-header">
              <span>数据备份与恢复</span>
            </div>
          </template>
          <div class="backup-section">
            <el-form :model="backupSettings">
              <el-form-item label="自动备份">
                <el-switch v-model="backupSettings.autoBackup" />
              </el-form-item>
              
              <el-form-item
                v-if="backupSettings.autoBackup"
                label="备份频率"
                prop="backupFrequency"
              >
                <el-select v-model="backupSettings.backupFrequency" placeholder="请选择备份频率">
                  <el-option label="每天" value="daily" />
                  <el-option label="每周" value="weekly" />
                  <el-option label="每月" value="monthly" />
                </el-select>
              </el-form-item>
              
              <el-form-item
                v-if="backupSettings.autoBackup && backupSettings.backupFrequency === 'daily'"
                label="备份时间"
                prop="backupTime"
              >
                <el-time-picker
                  v-model="backupSettings.backupTime"
                  placeholder="请选择备份时间"
                  format="HH:mm"
                  value-format="HH:mm"
                />
              </el-form-item>
              
              <el-form-item
                v-if="backupSettings.autoBackup && backupSettings.backupFrequency === 'weekly'"
                label="备份日期"
                prop="backupDay"
              >
                <el-select v-model="backupSettings.backupDay" placeholder="请选择备份日期">
                  <el-option label="周一" value="1" />
                  <el-option label="周二" value="2" />
                  <el-option label="周三" value="3" />
                  <el-option label="周四" value="4" />
                  <el-option label="周五" value="5" />
                  <el-option label="周六" value="6" />
                  <el-option label="周日" value="0" />
                </el-select>
                <el-time-picker
                  v-model="backupSettings.backupTime"
                  placeholder="请选择备份时间"
                  format="HH:mm"
                  value-format="HH:mm"
                  style="margin-left: 10px"
                />
              </el-form-item>
              
              <el-form-item
                v-if="backupSettings.autoBackup && backupSettings.backupFrequency === 'monthly'"
                label="备份日期"
                prop="backupDay"
              >
                <el-input-number
                  v-model="backupSettings.backupDay"
                  :min="1"
                  :max="31"
                  :step="1"
                  placeholder="请输入备份日期"
                />
                <span class="unit">号</span>
                <el-time-picker
                  v-model="backupSettings.backupTime"
                  placeholder="请选择备份时间"
                  format="HH:mm"
                  value-format="HH:mm"
                  style="margin-left: 10px"
                />
              </el-form-item>
            </el-form>
            
            <div class="backup-actions">
              <el-button type="primary" @click="handleManualBackup">
                <el-icon><Download /></el-icon>
                手动备份
              </el-button>
              <el-button type="danger" @click="handleRestoreData">
                <el-icon><Upload /></el-icon>
                恢复数据
              </el-button>
            </div>
            
            <div class="backup-history" v-if="backupHistory.length > 0">
              <h3>备份历史</h3>
              <el-table :data="backupHistory" style="width: 100%">
                <el-table-column prop="id" label="ID" width="80" />
                <el-table-column prop="fileName" label="备份文件名" min-width="200" />
                <el-table-column prop="size" label="文件大小" width="100" />
                <el-table-column prop="createdAt" label="备份时间" width="180" />
                <el-table-column label="操作" width="120" fixed="right">
                  <template #default="scope">
                    <el-button type="primary" size="small" @click="handleDownloadBackup(scope.row)">
                      下载
                    </el-button>
                    <el-button type="danger" size="small" @click="handleDeleteBackup(scope.row)">
                      删除
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <!-- 新增/编辑服务类型对话框 -->
    <el-dialog
      v-model="serviceTypeDialogVisible"
      :title="isEditServiceType ? '编辑服务类型' : '新增服务类型'"
      width="500px"
    >
      <el-form :model="serviceTypeForm" :rules="serviceTypeFormRules" ref="serviceTypeFormRef">
        <el-form-item label="服务名称" prop="name">
          <el-input v-model="serviceTypeForm.name" placeholder="请输入服务名称" />
        </el-form-item>
        <el-form-item label="服务描述" prop="description">
          <el-input
            v-model="serviceTypeForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入服务描述"
          />
        </el-form-item>
        <el-form-item label="基础价格" prop="price">
          <el-input-number
            v-model="serviceTypeForm.price"
            :min="0"
            :step="0.01"
            placeholder="请输入基础价格"
          />
        </el-form-item>
        <el-form-item label="预计时长" prop="duration">
          <el-input-number
            v-model="serviceTypeForm.duration"
            :min="15"
            :step="15"
            placeholder="请输入预计时长"
          />
          <span class="unit">分钟</span>
        </el-form-item>
        <el-form-item label="是否启用" prop="isActive">
          <el-switch v-model="serviceTypeForm.isActive" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closeServiceTypeDialog">取消</el-button>
          <el-button type="primary" @click="submitServiceTypeForm">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  Check as Save,
  Refresh,
  Plus,
  Download,
  Upload
} from '@element-plus/icons-vue';

// 定义数据类型
interface ShopSettings {
  name: string;
  logo: string;
  description: string;
  phone: string;
  email: string;
  address: string;
  businessHours: string;
  website: string;
  social: {
    wechat: string;
    weibo: string;
    douyin: string;
  };
}

interface AppointmentSettings {
  maxAdvanceDays: number;
  timeSlotInterval: number;
  maxAppointmentsPerSlot: number;
  cancelBeforeHours: number;
  autoConfirm: boolean;
  reminderBeforeHours: number;
}

interface NotificationSettings {
  customer: {
    appointmentConfirmed: boolean;
    appointmentCancelled: boolean;
    appointmentChanged: boolean;
    appointmentReminder: boolean;
  };
  staff: {
    newAppointment: boolean;
    appointmentStatusChanged: boolean;
  };
  methods: {
    sms: boolean;
    email: boolean;
    message: boolean;
  };
}

interface PaymentSettings {
  methods: {
    cash: boolean;
    wechatPay: boolean;
    alipay: boolean;
    bankCard: boolean;
  };
  requireDeposit: boolean;
  depositPercentage: number;
}

interface BackupSettings {
  autoBackup: boolean;
  backupFrequency: string;
  backupDay: number | string;
  backupTime: string;
}

interface ServiceType {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  isActive: boolean;
}

interface BackupFile {
  id: string;
  fileName: string;
  size: string;
  createdAt: string;
}

// 状态定义
const activeTab = ref('basic');
const shopSettingsRef = ref();
const appointmentSettingsRef = ref();
const notificationSettingsRef = ref();
const paymentSettingsRef = ref();
const serviceTypeFormRef = ref();
const serviceTypeDialogVisible = ref(false);
const isEditServiceType = ref(false);
const selectedServiceTypes = ref<ServiceType[]>([]);

// 店铺设置
const shopSettings = reactive<ShopSettings>({
  name: '',
  logo: '',
  description: '',
  phone: '',
  email: '',
  address: '',
  businessHours: '',
  website: '',
  social: {
    wechat: '',
    weibo: '',
    douyin: ''
  }
});

// 预约设置
const appointmentSettings = reactive<AppointmentSettings>({
  maxAdvanceDays: 7,
  timeSlotInterval: 30,
  maxAppointmentsPerSlot: 3,
  cancelBeforeHours: 2,
  autoConfirm: true,
  reminderBeforeHours: 2
});

// 通知设置
const notificationSettings = reactive<NotificationSettings>({
  customer: {
    appointmentConfirmed: true,
    appointmentCancelled: true,
    appointmentChanged: true,
    appointmentReminder: true
  },
  staff: {
    newAppointment: true,
    appointmentStatusChanged: true
  },
  methods: {
    sms: true,
    email: true,
    message: true
  }
});

// 支付设置
const paymentSettings = reactive<PaymentSettings>({
  methods: {
    cash: true,
    wechatPay: true,
    alipay: true,
    bankCard: false
  },
  requireDeposit: false,
  depositPercentage: 20
});

// 备份设置
const backupSettings = reactive<BackupSettings>({
  autoBackup: true,
  backupFrequency: 'daily',
  backupDay: 1,
  backupTime: '00:00'
});

// 服务类型
const serviceTypes = ref<ServiceType[]>([]);

// 备份历史
const backupHistory = ref<BackupFile[]>([
  {
    id: '1',
    fileName: 'backup_20231201_000000.zip',
    size: '12.5MB',
    createdAt: '2023-12-01 00:00:00'
  },
  {
    id: '2',
    fileName: 'backup_20231130_000000.zip',
    size: '12.3MB',
    createdAt: '2023-11-30 00:00:00'
  },
  {
    id: '3',
    fileName: 'backup_20231129_000000.zip',
    size: '12.1MB',
    createdAt: '2023-11-29 00:00:00'
  }
]);

// 服务类型表单
const serviceTypeForm = reactive<Partial<ServiceType>>({
  name: '',
  description: '',
  price: 0,
  duration: 30,
  isActive: true
});

// 表单验证规则
const shopSettingsRules = {
  name: [{ required: true, message: '请输入店铺名称', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3456789]\d{9}$/, message: '请输入有效的手机号码', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入电子邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入有效的电子邮箱地址', trigger: 'blur' }
  ],
  address: [{ required: true, message: '请输入店铺地址', trigger: 'blur' }],
  businessHours: [{ required: true, message: '请输入营业时间', trigger: 'blur' }]
};

const appointmentSettingsRules = {
  maxAdvanceDays: [{ required: true, message: '请输入可预约天数', trigger: 'change' }],
  timeSlotInterval: [{ required: true, message: '请输入预约间隔', trigger: 'change' }],
  maxAppointmentsPerSlot: [{ required: true, message: '请输入每个时间段最多预约数', trigger: 'change' }],
  cancelBeforeHours: [{ required: true, message: '请输入取消预约截止时间', trigger: 'change' }],
  reminderBeforeHours: [{ required: true, message: '请输入预约前提醒时间', trigger: 'change' }]
};

const notificationSettingsRules = {};

const paymentSettingsRules = {
  depositPercentage: [
    {
      required: () => paymentSettings.requireDeposit,
      message: '请输入预付款比例',
      trigger: 'change'
    }
  ]
};

const serviceTypeFormRules = {
  name: [{ required: true, message: '请输入服务名称', trigger: 'blur' }],
  description: [{ required: true, message: '请输入服务描述', trigger: 'blur' }],
  price: [
    { required: true, message: '请输入基础价格', trigger: 'change' },
    { type: 'number', min: 0, message: '价格不能为负数', trigger: 'change' }
  ],
  duration: [
    { required: true, message: '请输入预计时长', trigger: 'change' },
    { type: 'number', min: 15, message: '时长至少为15分钟', trigger: 'change' }
  ]
};

// 初始化
onMounted(() => {
  loadSettings();
  loadServiceTypes();
});

// 加载设置
const loadSettings = () => {
  // 模拟API调用，加载系统设置
  setTimeout(() => {
    Object.assign(shopSettings, {
      name: '宠宠欲动宠物美容店',
      logo: 'https://picsum.photos/200/200',
      description: '专业的宠物美容、洗护、寄养服务，为您的爱宠提供全方位的呵护。',
      phone: '13800138000',
      email: 'service@petbeauty.com',
      address: '北京市朝阳区建国路88号',
      businessHours: '周一至周日 09:00-21:00',
      website: 'https://www.petbeauty.com',
      social: {
        wechat: 'petbeauty_official',
        weibo: '@petbeauty_official',
        douyin: 'petbeauty_official'
      }
    });
  }, 500);
};

// 加载服务类型
const loadServiceTypes = () => {
  // 模拟API调用，加载服务类型
  setTimeout(() => {
    serviceTypes.value = [
      {
        id: '1',
        name: '标准洗护',
        description: '包含洗澡、吹干、简单梳理等基础服务',
        price: 128,
        duration: 60,
        isActive: true
      },
      {
        id: '2',
        name: '精致洗护',
        description: '包含深层清洁、去异味、美容修剪等服务',
        price: 268,
        duration: 90,
        isActive: true
      },
      {
        id: '3',
        name: '特殊美容',
        description: '定制宠物造型、染色等特殊美容服务',
        price: 398,
        duration: 120,
        isActive: true
      },
      {
        id: '4',
        name: '宠物寄养',
        description: '提供舒适的宠物住宿和日常护理服务',
        price: 88,
        duration: 1440,
        isActive: true
      },
      {
        id: '5',
        name: '宠物训练',
        description: '基础服从训练和行为纠正训练',
        price: 198,
        duration: 120,
        isActive: true
      }
    ];
  }, 500);
};

// 保存设置
const handleSaveSettings = async () => {
  try {
    // 根据当前激活的标签页验证对应的表单
    if (activeTab.value === 'basic') {
      await shopSettingsRef.value.validate();
    } else if (activeTab.value === 'appointment') {
      await appointmentSettingsRef.value.validate();
    } else if (activeTab.value === 'payment') {
      await paymentSettingsRef.value.validate();
    }
    
    // 模拟API调用，保存设置
    setTimeout(() => {
      ElMessage.success('设置保存成功');
    }, 500);
  } catch (error) {
    // 表单验证失败
  }
};

// 恢复默认设置
const handleResetSettings = () => {
  ElMessageBox.confirm(
    '确定要恢复默认设置吗？这将清除所有自定义配置。',
    '恢复默认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  )
    .then(() => {
      // 模拟API调用，恢复默认设置
      setTimeout(() => {
        // 重置各设置项
        if (activeTab.value === 'basic') {
          Object.assign(shopSettings, {
            name: '',
            logo: '',
            description: '',
            phone: '',
            email: '',
            address: '',
            businessHours: '',
            website: '',
            social: {
              wechat: '',
              weibo: '',
              douyin: ''
            }
          });
        } else if (activeTab.value === 'appointment') {
          Object.assign(appointmentSettings, {
            maxAdvanceDays: 7,
            timeSlotInterval: 30,
            maxAppointmentsPerSlot: 3,
            cancelBeforeHours: 2,
            autoConfirm: true,
            reminderBeforeHours: 2
          });
        } else if (activeTab.value === 'notifications') {
          Object.assign(notificationSettings, {
            customer: {
              appointmentConfirmed: true,
              appointmentCancelled: true,
              appointmentChanged: true,
              appointmentReminder: true
            },
            staff: {
              newAppointment: true,
              appointmentStatusChanged: true
            },
            methods: {
              sms: true,
              email: true,
              message: true
            }
          });
        } else if (activeTab.value === 'payment') {
          Object.assign(paymentSettings, {
            methods: {
              cash: true,
              wechatPay: true,
              alipay: true,
              bankCard: false
            },
            requireDeposit: false,
            depositPercentage: 20
          });
        } else if (activeTab.value === 'backup') {
          Object.assign(backupSettings, {
            autoBackup: true,
            backupFrequency: 'daily',
            backupDay: 1,
            backupTime: '00:00'
          });
        }
        
        ElMessage.success('已恢复默认设置');
      }, 500);
    })
    .catch(() => {
      // 取消恢复
    });
};

// 新增服务类型
const handleAddServiceType = () => {
  isEditServiceType.value = false;
  Object.assign(serviceTypeForm, {
    name: '',
    description: '',
    price: 0,
    duration: 30,
    isActive: true
  });
  serviceTypeDialogVisible.value = true;
};

// 编辑服务类型
const handleEditServiceType = (serviceType: ServiceType) => {
  isEditServiceType.value = true;
  Object.assign(serviceTypeForm, {
    id: serviceType.id,
    name: serviceType.name,
    description: serviceType.description,
    price: serviceType.price,
    duration: serviceType.duration,
    isActive: serviceType.isActive
  });
  serviceTypeDialogVisible.value = true;
};

// 删除服务类型
const handleDeleteServiceType = (serviceType: ServiceType) => {
  ElMessageBox.confirm(
    `确定要删除服务类型「${serviceType.name}」吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  )
    .then(() => {
      // 实际应用中应该调用API删除
      serviceTypes.value = serviceTypes.value.filter(item => item.id !== serviceType.id);
      ElMessage.success('删除成功');
    })
    .catch(() => {
      // 取消删除
    });
};

// 提交服务类型表单
const submitServiceTypeForm = async () => {
  try {
    await serviceTypeFormRef.value.validate();
    
    if (isEditServiceType.value) {
      // 更新服务类型
      const index = serviceTypes.value.findIndex(item => item.id === serviceTypeForm.id);
      if (index !== -1) {
        serviceTypes.value[index] = {
          ...serviceTypes.value[index],
          name: serviceTypeForm.name || '',
          description: serviceTypeForm.description || '',
          price: serviceTypeForm.price || 0,
          duration: serviceTypeForm.duration || 30,
          isActive: serviceTypeForm.isActive || false
        };
        ElMessage.success('更新成功');
      }
    } else {
      // 新增服务类型
      const newServiceType: ServiceType = {
        id: Date.now().toString(),
        name: serviceTypeForm.name || '',
        description: serviceTypeForm.description || '',
        price: serviceTypeForm.price || 0,
        duration: serviceTypeForm.duration || 30,
        isActive: serviceTypeForm.isActive || false
      };
      serviceTypes.value.push(newServiceType);
      ElMessage.success('新增成功');
    }
    
    serviceTypeDialogVisible.value = false;
  } catch (error) {
    // 表单验证失败
  }
};

// 关闭服务类型对话框
const closeServiceTypeDialog = () => {
  serviceTypeDialogVisible.value = false;
  serviceTypeFormRef.value?.resetFields();
};

// 处理服务类型选择变化
const handleServiceTypeSelectionChange = (selection: ServiceType[]) => {
  selectedServiceTypes.value = selection;
};

// 手动备份
const handleManualBackup = () => {
  ElMessageBox.confirm(
    '确定要立即执行数据备份吗？这可能需要一些时间。',
    '手动备份',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  )
    .then(() => {
      // 模拟API调用，执行备份
      ElMessage.info('正在执行备份，请稍候...');
      setTimeout(() => {
        ElMessage.success('备份完成');
        // 添加到备份历史
        const newBackup: BackupFile = {
          id: (backupHistory.value.length + 1).toString(),
          fileName: `backup_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}_${new Date().toISOString().slice(11, 19).replace(/:/g, '')}.zip`,
          size: `${(10 + Math.random() * 5).toFixed(1)}MB`,
          createdAt: new Date().toISOString().slice(0, 19).replace('T', ' ')
        };
        backupHistory.value.unshift(newBackup);
      }, 2000);
    })
    .catch(() => {
      // 取消备份
    });
};

// 恢复数据
const handleRestoreData = () => {
  ElMessageBox.confirm(
    '确定要恢复数据吗？这将覆盖当前数据，且无法撤销！',
    '恢复数据',
    {
      confirmButtonText: '确定恢复',
      cancelButtonText: '取消',
      type: 'danger'
    }
  )
    .then(() => {
      // 模拟API调用，恢复数据
      ElMessage.info('正在恢复数据，请稍候...');
      setTimeout(() => {
        ElMessage.success('数据恢复成功');
      }, 2000);
    })
    .catch(() => {
      // 取消恢复
    });
};

// 下载备份
const handleDownloadBackup = (backup: BackupFile) => {
  ElMessage.info(`正在下载备份文件: ${backup.fileName}`);
  // 实际应用中应该调用API下载文件
};

// 删除备份
const handleDeleteBackup = (backup: BackupFile) => {
  ElMessageBox.confirm(
    `确定要删除备份文件「${backup.fileName}」吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  )
    .then(() => {
      // 实际应用中应该调用API删除
      backupHistory.value = backupHistory.value.filter(item => item.id !== backup.id);
      ElMessage.success('删除成功');
    })
    .catch(() => {
      // 取消删除
    });
};

// 处理LOGO上传
const handleLogoUpload = (response: any, file: any, fileList: any) => {
  // 模拟上传成功，设置logo路径
  shopSettings.logo = URL.createObjectURL(file.raw);
  ElMessage.success('Logo上传成功');
};

// 上传前验证
const beforeLogoUpload = (file: File) => {
  const isJPG = file.type === 'image/jpeg' || file.type === 'image/png';
  const isLt2M = file.size / 1024 / 1024 < 2;

  if (!isJPG) {
    ElMessage.error('上传Logo图片只能是 JPG/PNG 格式!');
  }
  if (!isLt2M) {
    ElMessage.error('上传Logo图片大小不能超过 2MB!');
  }
  return isJPG && isLt2M;
};
</script>

<style scoped lang="scss">
.system-settings {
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
  
  .settings-tabs {
    margin-bottom: 20px;
  }
  
  .settings-card {
    margin-bottom: 20px;
  }
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: bold;
  }
  
  .avatar-uploader {
    .avatar {
      width: 120px;
      height: 120px;
      display: block;
    }
    
    .avatar-uploader-icon {
      font-size: 28px;
      color: #c0c4cc;
      width: 120px;
      height: 120px;
      line-height: 120px;
      text-align: center;
      border: 1px dashed #d9d9d9;
      border-radius: 6px;
      cursor: pointer;
    }
  }
  
  .upload-tip {
    font-size: 12px;
    color: #909399;
    margin-top: 5px;
  }
  
  .social-input,
  .notification-item,
  .payment-item {
    margin-left: 100px;
    margin-bottom: 10px;
  }
  
  .setting-tip {
    font-size: 12px;
    color: #909399;
    margin-top: 5px;
  }
  
  .unit {
    margin-left: 5px;
  }
  
  .backup-section {
    .backup-actions {
      margin: 20px 0;
      display: flex;
      gap: 10px;
    }
    
    .backup-history {
      h3 {
        margin-bottom: 10px;
        font-size: 16px;
      }
    }
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .system-settings {
    padding: 10px;
    
    .header {
      flex-direction: column;
      align-items: stretch;
      gap: 15px;
    }
    
    .social-input,
    .notification-item,
    .payment-item {
      margin-left: 0;
    }
    
    .backup-actions {
      flex-direction: column;
    }
  }
}
</style>