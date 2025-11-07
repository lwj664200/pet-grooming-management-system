<template>
  <div class="profile-container">
    <div class="page-header">
      <h1>个人中心</h1>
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
              <el-tag :type="getRoleType()">
                {{ getRoleText() }}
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
                <el-col :span="24" v-if="userInfo?.role === 'customer'">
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
          
          <el-tab-pane label="我的记录" v-if="userInfo?.role === 'customer'">
            <div class="my-records">
              <el-tabs v-model="recordsTab">
                <el-tab-pane label="预约记录">
                  <div class="empty-tip">
                    <el-empty description="暂无预约记录" />
                  </div>
                </el-tab-pane>
                <el-tab-pane label="消费记录">
                  <div class="empty-tip">
                    <el-empty description="暂无消费记录" />
                  </div>
                </el-tab-pane>
                <el-tab-pane label="宠物信息">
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
          <el-button type="primary" @click="handleChangePassword">确认修改</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { ElMessage, ElEmpty } from 'element-plus'
import type { FormInstance, FormRules } from '@element-plus/components/form'
import { useUserStore } from '@/store/modules/user'
import type { UserInfo } from '@/types/user'

// 状态管理
const userStore = useUserStore()
const userInfo = computed(() => userStore.userInfo)

// 响应式数据
const activeTab = ref('0')
const recordsTab = ref('0')
const showPasswordDialog = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)
const formRef = ref<FormInstance>()
const passwordFormRef = ref<FormInstance>()

// 表单数据
const formData = reactive({
  name: '',
  phone: '',
  email: '',
  bio: '',
  address: ''
})

// 密码表单
const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 表单验证规则
const formRules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入真实姓名', trigger: 'blur' },
    { min: 1, max: 20, message: '姓名长度在 1 到 20 个字符', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  email: [
    { pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, message: '请输入正确的邮箱地址', trigger: 'blur' }
  ]
})

// 密码验证规则
const passwordRules = reactive<FormRules>({
  currentPassword: [
    { required: true, message: '请输入当前密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能小于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
})

// 方法
// 获取角色对应的标签类型
const getRoleType = () => {
  const role = userInfo.value?.role
  const typeMap: Record<string, string> = {
    admin: 'danger',
    staff: 'warning',
    customer: 'success'
  }
  return typeMap[role || ''] || 'info'
}

// 获取角色文本
const getRoleText = () => {
  const role = userInfo.value?.role
  const textMap: Record<string, string> = {
    admin: '管理员',
    staff: '员工',
    customer: '客户'
  }
  return textMap[role || ''] || '未知角色'
}

// 格式化最后登录时间
const formatLastLogin = () => {
  const lastLogin = userInfo.value?.lastLogin
  if (!lastLogin) return '-'
  
  const date = new Date(lastLogin)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

// 处理头像上传
const handleAvatarUpload = () => {
  nextTick(() => {
    fileInputRef.value?.click()
  })
}

// 文件选择处理
const onFileSelected = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  
  // 限制文件大小为2MB
  if (file.size > 2 * 1024 * 1024) {
    ElMessage.error('文件大小不能超过2MB')
    return
  }
  
  // 限制文件类型
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif']
  if (!validTypes.includes(file.type)) {
    ElMessage.error('请上传JPG、PNG或GIF格式的图片')
    return
  }
  
  // 预览并上传头像
  const reader = new FileReader()
  reader.onload = (e) => {
    const avatarUrl = e.target?.result as string
    // 模拟上传，实际项目中应该调用上传接口
    userStore.updateUserInfo({ avatar: avatarUrl })
    ElMessage.success('头像更新成功')
  }
  reader.readAsDataURL(file)
  
  // 重置input，以便能重复选择同一文件
  target.value = ''
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    
    const success = await userStore.updateUserInfo({
      name: formData.name,
      phone: formData.phone,
      email: formData.email,
      bio: formData.bio,
      address: formData.address
    })
    
    if (success) {
      ElMessage.success('个人信息更新成功')
    }
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

// 取消修改
const handleCancel = () => {
  initFormData()
  formRef.value?.resetFields()
}

// 修改密码
const handleChangePassword = async () => {
  if (!passwordFormRef.value) return
  
  try {
    await passwordFormRef.value.validate()
    
    // 模拟修改密码请求
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    ElMessage.success('密码修改成功')
    showPasswordDialog.value = false
    
    // 重置表单
    passwordForm.currentPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
  } catch (error) {
    console.error('密码修改失败:', error)
  }
}

// 初始化表单数据
const initFormData = () => {
  if (!userInfo.value) return
  
  formData.name = userInfo.value.name || ''
  formData.phone = userInfo.value.phone || ''
  formData.email = userInfo.value.email || ''
  formData.bio = userInfo.value.bio || ''
  formData.address = userInfo.value.address || ''
}

// 生命周期
onMounted(() => {
  initFormData()
  
  // 如果用户信息未加载，尝试获取
  if (!userInfo.value && userStore.isLoggedIn) {
    userStore.getUserInfo().then(() => {
      initFormData()
    })
  }
})
</script>

<style scoped>
.profile-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  font-size: 24px;
  font-weight: 600;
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
  padding-bottom: 20px;
  border-bottom: 1px solid #ebeef5;
  margin-bottom: 20px;
}

.avatar-container {
  position: relative;
  margin-right: 30px;
}

.avatar {
  cursor: pointer;
  transition: transform 0.3s;
}

.avatar:hover {
  transform: scale(1.05);
}

.upload-btn {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  display: none;
  background-color: rgba(0, 0, 0, 0.6);
  border: none;
}

.avatar-container:hover .upload-btn {
  display: block;
}

.user-info {
  flex: 1;
}

.user-name {
  font-size: 24px;
  font-weight: 600;
  margin: 0 0 10px 0;
  color: #303133;
}

.user-role {
  margin-bottom: 15px;
}

.user-meta {
  display: flex;
  gap: 30px;
  color: #606266;
  font-size: 14px;
}

.profile-tabs {
  margin-top: 20px;
}

.profile-form {
  padding: 20px 0;
}

.form-actions {
  margin-top: 30px;
  text-align: center;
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
  padding: 60px 0;
}

/* 响应式设计 */
@media screen and (max-width: 768px) {
  .profile-container {
    padding: 12px;
  }
  
  .profile-header {
    flex-direction: column;
    text-align: center;
  }
  
  .avatar-container {
    margin-right: 0;
    margin-bottom: 20px;
  }
  
  .user-meta {
    flex-direction: column;
    gap: 10px;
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