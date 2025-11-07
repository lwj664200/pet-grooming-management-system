<template>
  <div class="client-profile">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1>个人中心</h1>
        <el-button type="primary" @click="goToClientHome">返回首页</el-button>
      </div>
    </div>
    
    <el-card class="profile-card">
      <div class="profile-content">
        <!-- 个人信息概览 -->
        <div class="profile-header">
          <div class="avatar-container">
            <el-avatar :size="120" class="avatar" :src="userInfo?.avatar || ''">
              {{ userInfo?.name?.charAt(0) || '?' }}
            </el-avatar>
            <el-button 
              type="primary" 
              size="small" 
              class="upload-btn"
              @click="handleAvatarUpload"
            >
              更换头像
            </el-button>
            <input 
              ref="fileInputRef" 
              type="file" 
              accept="image/*" 
              style="display: none"
              @change="onFileSelected"
            />
          </div>
          <div class="user-info">
            <h2 class="user-name">{{ userInfo?.name || '未登录' }}</h2>
            <div class="user-role">
              <el-tag type="success">
                客户
              </el-tag>
            </div>
            <div class="user-meta">
              <span>账号: {{ userInfo?.username || '-' }}</span>
              <span>上次登录: {{ formatLastLogin() }}</span>
            </div>
          </div>
        </div>
        
        <!-- 个人信息编辑 -->
        <el-tabs v-model="activeTab" class="profile-tabs">
          <el-tab-pane label="基本信息">
            <el-form 
              ref="formRef" 
              :model="formData" 
              :rules="formRules" 
              label-width="120px"
              class="profile-form"
            >
              <el-row :gutter="20">
                <el-col :span="24">
                  <el-form-item label="真实姓名" prop="name">
                    <el-input v-model="formData.name" placeholder="请输入真实姓名" />
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="联系电话" prop="phone">
                    <el-input v-model="formData.phone" placeholder="请输入联系电话" />
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="电子邮箱" prop="email">
                    <el-input v-model="formData.email" placeholder="请输入电子邮箱" type="email" />
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="个人简介" prop="bio">
                    <el-input 
                      v-model="formData.bio" 
                      placeholder="请输入个人简介" 
                      type="textarea" 
                      rows="3"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="地址信息" prop="address">
                    <el-input 
                      v-model="formData.address" 
                      placeholder="请输入地址信息" 
                      type="textarea" 
                      rows="2"
                    />
                  </el-form-item>
                </el-col>
              </el-row>
              
              <div class="form-actions">
                <el-button type="primary" @click="handleSubmit">保存修改</el-button>
                <el-button @click="handleCancel">取消</el-button>
              </div>
            </el-form>
          </el-tab-pane>
          
          <el-tab-pane label="安全设置">
            <div class="security-settings">
              <el-form label-width="150px">
                <el-form-item label="修改密码">
                  <div class="password-action">
                    <span>定期修改密码可以保障账号安全</span>
                    <el-button type="primary" @click="showPasswordDialog = true">修改密码</el-button>
                  </div>
                </el-form-item>
                
                <el-form-item label="账号绑定">
                  <div class="binding-item">
                    <span>手机号绑定</span>
                    <el-tag :type="userInfo?.phone ? 'success' : 'danger'">
                      {{ userInfo?.phone ? '已绑定' : '未绑定' }}
                    </el-tag>
                    <el-button 
                      v-if="!userInfo?.phone" 
                      type="primary" 
                      size="small"
                    >
                      立即绑定
                    </el-button>
                  </div>
                  <div class="binding-item">
                    <span>邮箱绑定</span>
                    <el-tag :type="userInfo?.email ? 'success' : 'danger'">
                      {{ userInfo?.email ? '已绑定' : '未绑定' }}
                    </el-tag>
                    <el-button 
                      v-if="!userInfo?.email" 
                      type="primary" 
                      size="small"
                    >
                      立即绑定
                    </el-button>
                  </div>
                </el-form-item>
              </el-form>
            </div>
          </el-tab-pane>
          
          <el-tab-pane label="我的记录">
            <div class="my-records">
              <el-tabs v-model="recordsTab">
                <el-tab-pane label="预约记录">
                  <el-button type="primary" size="small" class="mb-4" @click="goToAppointments">
                    查看全部预约
                  </el-button>
                  <div class="empty-tip">
                    <el-empty description="暂无预约记录" />
                  </div>
                </el-tab-pane>
                <el-tab-pane label="消费记录">
                  <el-button type="primary" size="small" class="mb-4" @click="goToOrders">
                    查看全部订单
                  </el-button>
                  <div class="empty-tip">
                    <el-empty description="暂无消费记录" />
                  </div>
                </el-tab-pane>
                <el-tab-pane label="宠物信息">
                  <el-button type="primary" size="small" class="mb-4" @click="goToPets">
                    管理宠物信息
                  </el-button>
                  <div class="empty-tip">
                    <el-empty description="暂无宠物信息" />
                  </div>
                </el-tab-pane>
              </el-tabs>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-card>
    
    <!-- 修改密码弹窗 -->
    <el-dialog
      v-model="showPasswordDialog"
      title="修改密码"
      width="400px"
    >
      <el-form 
        ref="passwordFormRef" 
        :model="passwordForm" 
        :rules="passwordRules" 
        label-width="100px"
      >
        <el-form-item label="当前密码" prop="currentPassword">
          <el-input v-model="passwordForm.currentPassword" type="password" placeholder="请输入当前密码" />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input 
            v-model="passwordForm.newPassword" 
            type="password" 
            placeholder="请输入新密码" 
            show-password
          />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input 
            v-model="passwordForm.confirmPassword" 
            type="password" 
            placeholder="请确认新密码" 
            show-password
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showPasswordDialog = false">取消</el-button>
          <el-button type="primary" @click="handleChangePassword">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store/modules/user'
import type { UserInfo } from '@/types/user'

const router = useRouter()
const userStore = useUserStore()

// 响应式数据
const fileInputRef = ref<HTMLInputElement>()
const formRef = ref()
const passwordFormRef = ref()
const activeTab = ref('basic')
const recordsTab = ref('appointments')
const showPasswordDialog = ref(false)

// 用户信息
const userInfo = computed(() => userStore.userInfo)

// 表单数据
const formData = reactive({
  name: '',
  phone: '',
  email: '',
  bio: '',
  address: ''
})

// 表单验证规则
const formRules = {
  name: [
    { required: true, message: '请输入真实姓名', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入电子邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的电子邮箱格式', trigger: 'blur' }
  ],
  bio: [],
  address: []
}

// 密码表单
const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 密码验证规则
const passwordRules = {
  currentPassword: [
    { required: true, message: '请输入当前密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少为6个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule: any, value: string, callback: Function) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 方法
const handleAvatarUpload = () => {
  fileInputRef.value?.click()
}

const onFileSelected = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    // 这里应该上传文件到服务器
    // 现在只是模拟上传成功
    ElMessage.success('头像上传成功')
    // 重置文件输入
    target.value = ''
  }
}

const formatLastLogin = () => {
  if (!userInfo.value?.lastLogin) return '-'  
  const date = new Date(userInfo.value.lastLogin)
  return date.toLocaleString('zh-CN')
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    
    // 更新用户信息
    const success = await userStore.updateUserInfo(formData)
    
    if (success) {
      ElMessage.success('个人信息更新成功')
    }
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

const handleCancel = () => {
  // 重置表单
  if (formRef.value) {
    formRef.value.resetFields()
  }
  // 重新填充用户信息
  fillFormData()
}

const handleChangePassword = async () => {
  if (!passwordFormRef.value) return
  
  try {
    await passwordFormRef.value.validate()
    
    // 这里应该调用修改密码的API
    // 现在只是模拟修改成功
    ElMessage.success('密码修改成功')
    showPasswordDialog.value = false
    
    // 重置密码表单
    passwordForm.currentPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
  } catch (error) {
    console.error('密码修改失败:', error)
  }
}

const fillFormData = () => {
  if (userInfo.value) {
    formData.name = userInfo.value.name || ''
    formData.phone = userInfo.value.phone || ''
    formData.email = userInfo.value.email || ''
    formData.bio = userInfo.value.bio || ''
    formData.address = userInfo.value.address || ''
  }
}

const goToClientHome = () => {
  router.push('/client')
}

const goToAppointments = () => {
  router.push('/client/appointment')
}

const goToOrders = () => {
  router.push('/client/orders')
}

const goToPets = () => {
  router.push('/client/pets')
}

// 生命周期
onMounted(() => {
  // 填充表单数据
  fillFormData()
  console.log('客户端个人中心页面加载完成')
})
</script>

<style scoped>
.client-profile {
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

.profile-card {
  margin-bottom: 20px;
}

.profile-content {
  padding: 20px 0;
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 30px;
  margin-bottom: 40px;
  padding-bottom: 20px;
  border-bottom: 1px solid #ebeef5;
}

.avatar-container {
  position: relative;
}

.avatar {
  background-color: #409eff;
}

.upload-btn {
  position: absolute;
  bottom: -10px;
  left: 50%;
  transform: translateX(-50%);
}

.user-info {
  flex: 1;
}

.user-name {
  margin: 0 0 10px 0;
  font-size: 24px;
  color: #303133;
}

.user-role {
  margin-bottom: 10px;
}

.user-meta {
  display: flex;
  gap: 30px;
  font-size: 14px;
  color: #606266;
}

.profile-tabs {
  margin-top: 20px;
}

.profile-form {
  margin-top: 20px;
}

.form-actions {
  margin-top: 30px;
  display: flex;
  gap: 10px;
}

.security-settings {
  padding: 20px 0;
}

.password-action {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.binding-item {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 15px;
}

.my-records {
  padding: 20px 0;
}

.empty-tip {
  margin-top: 40px;
}

.mb-4 {
  margin-bottom: 16px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .profile-header {
    flex-direction: column;
    text-align: center;
    gap: 20px;
  }
  
  .user-meta {
    flex-direction: column;
    gap: 10px;
    align-items: center;
  }
  
  .password-action {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .binding-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}
</style>