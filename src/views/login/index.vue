<template>
  <div class="login-container">
    <!-- 左侧图形区域 -->
    <div class="login-left">
      <!-- 背景装饰 -->
      <div class="circle-decoration-1"></div>
      <div class="circle-decoration-2"></div>
      <div class="circle-decoration-3"></div>
      
      <div class="left-content">
        <h1 class="main-title">文嘉</h1>
        <p class="subtitle">宠物美容店管理平台</p>
        
        <!-- 中央圆形图标 -->
        <div class="center-icon">
          <div class="blue-circle"></div>
          <div class="white-circle"></div>
        </div>
        
        <div class="slogan-text">职联天下 · 慧及未来</div>
      </div>
    </div>
    
    <!-- 右侧登录表单 -->
    <div class="login-right">
      <div class="login-content">
        <div class="login-header">
          <h2 class="title">欢迎登录</h2>
          <p class="subtitle">宠物美容店管理平台</p>
        </div>
        
        <el-form
          ref="loginFormRef"
          :model="loginForm"
          :rules="loginRules"
          class="login-form"
          label-position="top"
        >
          <el-form-item prop="username">
            <el-input
              v-model="loginForm.username"
              placeholder="请输入用户名"
              :disabled="loading"
            />
          </el-form-item>
          
          <el-form-item prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              :disabled="loading"
              @keyup.enter="handleLogin"
            />
          </el-form-item>
          
          <el-form-item>
            <el-button
              type="primary"
              class="login-button"
              :loading="loading"
              @click="handleLogin"
              :disabled="loading"
            >
              登录
            </el-button>
          </el-form-item>
        </el-form>
        
        <div class="login-footer">
          <p>测试账号：</p>
          <div class="test-accounts">
            <span class="account-text">管理员：admin/admin123</span>
            <span class="account-text">员工：staff/staff</span>
            <span class="account-text">客户：customer/customer</span>
          </div>
        </div>
        
        <!-- 右下角卡通元素 -->
        <div class="cartoon-animals">
          <div class="cartoon-pig">
            🐷
          </div>
          <div class="cartoon-tiger">
            🐯
          </div>
          <div class="cartoon-fox">
            🦊
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store/modules/user'

const router = useRouter()
const userStore = useUserStore()

// 响应式数据
const loginFormRef = ref()
const loading = ref(false)
const rememberMe = ref(false)

// 登录表单数据
const loginForm = reactive({
  username: '',
  password: ''
})

// 自定义验证规则
const validateUsername = (rule: any, value: string, callback: Function) => {
  // 用户名只能包含字母、数字和下划线
  const usernameRegex = /^[a-zA-Z0-9_]+$/;
  if (!value) {
    callback(new Error('请输入用户名'));
  } else if (!usernameRegex.test(value)) {
    callback(new Error('用户名只能包含字母、数字和下划线'));
  } else {
    callback();
  }
};

const validatePassword = (rule: any, value: string, callback: Function) => {
  if (!value) {
    callback(new Error('请输入密码'));
  } else if (value.length < 3) {
    callback(new Error('密码长度不能少于3个字符'));
  } else {
    callback();
  }
};

// 表单验证规则
const loginRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符之间', trigger: 'blur' },
    { validator: validateUsername, trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { validator: validatePassword, trigger: 'blur' }
  ]
}

// 方法
const handleLogin = async () => {
  // 表单验证
  if (!loginFormRef.value) return
  
  try {
    await loginFormRef.value.validate()
    loading.value = true
    
    // 调用登录接口
    const loginSuccess = await userStore.login(loginForm)
    
    if (loginSuccess) {
      // 记住密码
      if (rememberMe.value) {
        localStorage.setItem('rememberedUsername', loginForm.username)
      } else {
        localStorage.removeItem('rememberedUsername')
      }
      
      ElMessage.success('登录成功')
      
      // 根据用户角色进行不同的路由跳转
      const userRole = userStore.userRole
      if (userRole === 'customer') {
        // 客户账号登录后直接跳转到客户端首页
        router.push('/client')
      } else {
        // 其他角色（管理员、员工）保持原有跳转逻辑
        router.push('/')
      }
    }
  } catch (error) {
    console.error('登录失败:', error)
    // 登录失败的详细错误处理
    if (error instanceof Error) {
      // 显示具体错误信息
      ElMessage.error(`登录失败: ${error.message}`)
    } else if (typeof error === 'object' && error !== null) {
      // 处理对象类型的错误，特别是表单验证错误
      const errorKeys = Object.keys(error)
      if (errorKeys.length > 0) {
        const firstError = error[errorKeys[0]]
        if (Array.isArray(firstError) && firstError.length > 0) {
          ElMessage.error(`登录失败: ${firstError[0]}`)
        } else {
          ElMessage.error('请检查用户名和密码的格式是否正确')
        }
      } else {
        ElMessage.error('请检查用户名和密码的格式是否正确')
      }
    } else if (error === false) {
      // 表单验证失败的情况
      ElMessage.error('请检查用户名和密码的格式是否正确')
    } else {
      // 其他未知错误，提供更友好的提示
      ElMessage.error('登录时发生错误，请检查网络连接或稍后重试')
    }
  } finally {
    loading.value = false
  }
}

// 生命周期
onMounted(() => {
  // 恢复记住的用户名
  const rememberedUsername = localStorage.getItem('rememberedUsername')
  if (rememberedUsername) {
    loginForm.username = rememberedUsername
    rememberMe.value = true
  }
})
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  width: 100%;
  overflow: hidden;
  font-family: 'Arial', sans-serif;
}

/* 左侧图形区域 */
.login-left {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #e6f7ff;
  position: relative;
  overflow: hidden;
}

/* 背景装饰 */
.circle-decoration-1 {
  position: absolute;
  width: 300px;
  height: 300px;
  border-radius: 50%;
  background-color: #bae7ff;
  opacity: 0.5;
  top: -150px;
  right: -150px;
}

.circle-decoration-2 {
  position: absolute;
  width: 150px;
  height: 150px;
  border-radius: 50%;
  background-color: #91d5ff;
  opacity: 0.3;
  bottom: -75px;
  left: -75px;
}

.circle-decoration-3 {
  position: absolute;
  width: 200px;
  height: 200px;
  border-radius: 50%;
  background-color: #69c0ff;
  opacity: 0.2;
  top: 50%;
  left: 30%;
  transform: translate(-50%, -50%);
}

/* 左侧内容 */
.left-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  position: relative;
  z-index: 1;
  padding: 40px;
}

/* 标题样式 */
.main-title {
  font-size: 48px;
  font-weight: bold;
  color: #1890ff;
  margin: 0 0 10px 0;
  letter-spacing: 2px;
}

.left-content .subtitle {
  font-size: 18px;
  color: #666;
  margin: 0 0 60px 0;
  letter-spacing: 1px;
}

/* 中央圆形图标 */
.center-icon {
  position: relative;
  width: 150px;
  height: 150px;
  margin-bottom: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.blue-circle {
  position: absolute;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background-color: #1890ff;
  opacity: 0.8;
}

.white-circle {
  position: absolute;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: white;
  opacity: 0.9;
}

/* 标语文字 */
.slogan-text {
  font-size: 16px;
  color: #666;
  letter-spacing: 1px;
}

/* 右侧登录表单 */
.login-right {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  padding: 40px;
  position: relative;
}

.login-content {
  width: 100%;
  max-width: 400px;
}

.login-header {
  text-align: center;
  margin-bottom: 40px;
}

.login-header .title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin: 0 0 10px 0;
}

.login-header .subtitle {
  font-size: 14px;
  color: #999;
  margin: 0;
}

/* 表单样式 */
.login-form {
  margin-bottom: 30px;
}

.login-form .el-form-item {
  margin-bottom: 25px;
}

.login-form .el-input__wrapper {
  border-radius: 4px;
  --el-input-border-color: #d9d9d9;
}

.login-form .el-input__wrapper:focus-within {
  --el-input-border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.login-button {
  width: 100%;
  height: 40px;
  font-size: 16px;
  border-radius: 4px;
  background-color: #1890ff;
  border-color: #1890ff;
  color: white;
}

.login-button:hover {
  background-color: #40a9ff;
  border-color: #40a9ff;
}

/* 登录页脚 */
.login-footer {
  margin-top: 20px;
  text-align: center;
}

.login-footer p {
  color: #666;
  font-size: 14px;
  margin: 0 0 10px 0;
}

.test-accounts {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
}

.account-text {
  font-size: 13px;
  color: #666;
  padding: 5px 10px;
  border-radius: 4px;
  background-color: #f5f5f5;
}

/* 卡通动物元素容器 */
.cartoon-animals {
  position: absolute;
  bottom: 20px;
  right: 20px;
  display: flex;
  gap: 20px;
}

/* 卡通小猪 */
.cartoon-pig {
  font-size: 60px;
  animation: float 3s ease-in-out infinite;
}

/* 卡通老虎 */
.cartoon-tiger {
  font-size: 60px;
  animation: float 3s ease-in-out infinite 0.5s;
}

/* 卡通狐狸 */
.cartoon-fox {
  font-size: 60px;
  animation: float 3s ease-in-out infinite 1s;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

/* 响应式设计 */
@media screen and (max-width: 768px) {
  .login-container {
    flex-direction: column;
  }
  
  .login-left {
    height: 300px;
  }
  
  .main-title {
    font-size: 36px;
  }
  
  .center-icon {
    width: 100px;
    height: 100px;
    margin-bottom: 30px;
  }
  
  .blue-circle {
    width: 80px;
    height: 80px;
  }
  
  .white-circle {
    width: 40px;
    height: 40px;
  }
  
  .cartoon-animals {
    bottom: 10px;
    right: 10px;
    gap: 10px;
  }
  
  .cartoon-pig,
  .cartoon-tiger,
  .cartoon-fox {
    font-size: 40px;
  }
}
</style>