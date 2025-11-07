import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import { setupStore } from './store'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import { ElMessage } from 'element-plus'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import { useUserStore } from '@/store/modules/user'

// 创建Vue应用实例
const app = createApp(App)

// 注册Element Plus
app.use(ElementPlus, {
  locale: zhCn,
})

// 注册Element Plus图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

// 注册Pinia状态管理（先于路由注册）
setupStore(app)

// 注册路由
app.use(router)

// 初始化应用
const initApp = async () => {
  try {
    // 现在应用已创建，可以使用store了
    const userStore = useUserStore()
    userStore.initUserState()
    
    // 全局错误处理
    app.config.errorHandler = (err, instance, info) => {
      console.error('全局错误:', err, info)
      ElMessage.error('发生错误，请稍后重试')
    }
    
    // 全局警告处理
    app.config.warnHandler = (msg, instance, trace) => {
      console.warn('全局警告:', msg, trace)
    }
    
    // 挂载应用
    app.mount('#app')
    
    console.log('宠物美容店管理系统启动成功')
  } catch (error) {
    // 更详细的错误记录，便于调试
    console.error('应用初始化失败:', error)
    // 记录错误堆栈信息
    if (error instanceof Error) {
      console.error('错误堆栈:', error.stack)
    }
    
    // 提供更具体的错误提示给用户
    const errorMessage = error instanceof Error ? error.message : String(error)
    ElMessage.error({
      message: '应用启动失败，请刷新页面重试',
      duration: 5000, // 延长提示显示时间
      showClose: true // 允许用户关闭提示
    })
    
    // 记录错误到错误日志系统（如果有）
    // logErrorToSystem('应用初始化失败', error)
    
    // 即使初始化失败也尝试挂载应用以避免白屏
    try {
      app.mount('#app')
      console.log('即使在错误情况下也尝试挂载了应用')
    } catch (mountError) {
      console.error('应用挂载失败:', mountError)
    }
  }
}

// 启动应用
initApp()
