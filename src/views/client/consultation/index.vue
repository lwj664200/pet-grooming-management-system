<template>
  <div class="client-consultation">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1>在线咨询</h1>
        <div class="header-actions">
          <el-button type="primary" @click="goToClientHome">返回首页</el-button>
        </div>
      </div>
    </div>

    <div class="consultation-container">
      <!-- 左侧会话列表 -->
      <div class="chat-list-panel">
        <div class="panel-header">
          <h3>我的咨询</h3>
          <el-button type="primary" size="small" @click="startNewConsultation">新建咨询</el-button>
        </div>

        <div class="search-box">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索咨询"
            clearable
            prefix-icon="Search"
          />
        </div>

        <div class="chat-list">
          <div
            v-for="chat in filteredChats"
            :key="chat.id"
            class="chat-item"
            :class="{ 'active': selectedChatId === chat.id }"
            @click="selectChat(chat.id)"
          >
            <div class="chat-avatar">
              <img :src="chat.avatar || ''" alt="" v-if="chat.avatar">
              <div v-else class="avatar-placeholder">
                {{ chat.consultantName.charAt(0) }}
              </div>
            </div>
            <div class="chat-info">
              <div class="chat-header">
                <h4 class="consultant-name">{{ chat.consultantName }}</h4>
                <span class="chat-time">{{ formatTime(chat.lastMessageTime) }}</span>
              </div>
              <div class="chat-preview">
                <span v-if="chat.unreadCount > 0" class="unread-count">{{ chat.unreadCount }}</span>
                <span class="last-message">{{ chat.lastMessage || '暂无消息' }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧聊天内容 -->
      <div class="chat-content-panel" v-if="selectedChat">
        <div class="chat-header-panel">
          <div class="consultant-info">
            <div class="chat-avatar-large">
              <img :src="selectedChat.avatar || ''" alt="" v-if="selectedChat.avatar">
              <div v-else class="avatar-placeholder-large">
                {{ selectedChat.consultantName.charAt(0) }}
              </div>
            </div>
            <div class="consultant-details">
              <h3>{{ selectedChat.consultantName }}</h3>
              <p>{{ selectedChat.consultantTitle }}</p>
              <div class="consultant-status" v-if="selectedChat.status === 'online'">
                <span class="status-indicator online"></span>
                <span>在线</span>
              </div>
              <div class="consultant-status" v-else>
                <span class="status-indicator offline"></span>
                <span>离线</span>
              </div>
            </div>
          </div>
          <div class="chat-actions">
            <el-tooltip content="查看咨询记录">
              <el-button size="small" icon="DocumentCopy" @click="viewHistory" />
            </el-tooltip>
            <el-tooltip content="评价">
              <el-button size="small" icon="Star" @click="rateConsultant" />
            </el-tooltip>
            <el-tooltip content="结束咨询">
              <el-button size="small" icon="Close" @click="endConsultation" />
            </el-tooltip>
          </div>
        </div>

        <div class="chat-messages" ref="chatMessagesRef">
          <div v-if="selectedChat.messages.length === 0" class="no-messages">
            <p>开始与{{ selectedChat.consultantName }}的对话吧！</p>
          </div>
          <div
            v-for="(message, index) in selectedChat.messages"
            :key="index"
            class="message-item"
            :class="message.sender === 'user' ? 'sent' : 'received'"
          >
            <div class="message-avatar" v-if="message.sender === 'received'">
              <img :src="selectedChat.avatar || ''" alt="" v-if="selectedChat.avatar">
              <div v-else class="small-avatar-placeholder">
                {{ selectedChat.consultantName.charAt(0) }}
              </div>
            </div>
            <div class="message-content">
              <div class="message-bubble" :class="message.sender === 'user' ? 'user-bubble' : 'consultant-bubble'">
                <div v-if="message.type === 'text'" class="message-text">
                  {{ message.content }}
                </div>
                <div v-else-if="message.type === 'image'" class="message-image">
                  <el-image :src="message.content" :preview-src-list="[message.content]">
                    <template #error>
                      <div class="image-placeholder">加载失败</div>
                    </template>
                  </el-image>
                </div>
                <div v-else-if="message.type === 'service'" class="message-service">
                  <div class="service-card">
                    <h4>{{ message.data.name }}</h4>
                    <p>{{ message.data.description }}</p>
                    <div class="service-price">¥{{ message.data.price }}</div>
                    <el-button size="small" type="primary" @click.stop="viewServiceDetail(message.data.id)">查看详情</el-button>
                  </div>
                </div>
              </div>
              <div class="message-status" v-if="message.sender === 'user'">
                <span v-if="message.read" class="read-status">已读</span>
                <span v-else class="unread-status">未读</span>
              </div>
              <div class="message-time">{{ formatTime(message.time) }}</div>
            </div>
            <div class="message-avatar" v-if="message.sender === 'user'">
              <div class="small-avatar-placeholder user">
                我
              </div>
            </div>
          </div>
          <!-- 正在输入指示器 -->
          <div v-if="isStaffTyping" class="typing-indicator">
            <div class="message-avatar">
              <img :src="selectedChat.avatar || ''" alt="" v-if="selectedChat.avatar">
              <div v-else class="small-avatar-placeholder">
                {{ selectedChat.consultantName.charAt(0) }}
              </div>
            </div>
            <div class="typing-content">
              <div class="typing-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <span>{{ selectedChat.consultantName }}正在输入...</span>
            </div>
          </div>
        </div>

        <div class="chat-input-panel">
          <div class="input-actions">
            <el-tooltip content="发送图片">
              <el-button 
                size="small" 
                icon="Picture"
                @click="triggerImageUpload"
              />
            </el-tooltip>
            <el-tooltip content="发送文件">
              <el-button 
                size="small" 
                icon="Document"
                @click="triggerFileUpload"
              />
            </el-tooltip>
            <el-tooltip content="常见问题">
              <el-button 
                size="small" 
                icon="HelpFilled"
                @click="showFAQs"
              />
            </el-tooltip>
            <el-tooltip content="发送表情">
              <el-button 
                size="small" 
                icon="HelpFilled"
                @click="showEmojis"
              />
            </el-tooltip>
          </div>
          <el-input
            v-model="messageInput"
            type="textarea"
            :rows="3"
            placeholder="输入消息..."
            resize="none"
            @keyup.enter.ctrl="sendMessage"
            @keyup.enter.meta="sendMessage"
          >
            <template #append>
              <el-button type="primary" @click="sendMessage">发送</el-button>
            </template>
          </el-input>
          <input
            ref="imageUploadRef"
            type="file"
            accept="image/*"
            style="display: none"
            @change="handleImageUpload"
          >
          <input
            ref="fileUploadRef"
            type="file"
            style="display: none"
            @change="handleFileUpload"
          >
        </div>
      </div>

      <!-- 空状态 -->
      <div class="empty-chat-panel" v-else>
        <el-empty description="选择一个咨询开始对话">
          <el-button type="primary" @click="startNewConsultation">开始咨询</el-button>
        </el-empty>
      </div>
    </div>

    <!-- 新建咨询对话框 -->
    <el-dialog
      v-model="newChatDialogVisible"
      title="开始新的咨询"
      width="500px"
    >
      <el-form :model="newChatForm" :rules="newChatFormRules" ref="newChatFormRef">
        <el-form-item label="选择咨询类型" prop="type">
          <el-radio-group v-model="newChatForm.type">
            <el-radio label="service">服务咨询</el-radio>
            <el-radio label="health">健康咨询</el-radio>
            <el-radio label="product">商品咨询</el-radio>
            <el-radio label="other">其他咨询</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="选择咨询对象" prop="consultantId">
          <el-select v-model="newChatForm.consultantId" placeholder="请选择咨询对象">
            <el-option
              v-for="consultant in consultants"
              :key="consultant.id"
              :label="consultant.name + ' - ' + consultant.title"
              :value="consultant.id"
            >
              <div class="consultant-option">
                <div class="option-avatar">
                  {{ consultant.name.charAt(0) }}
                </div>
                <div class="option-info">
                  <div class="option-name">{{ consultant.name }}</div>
                  <div class="option-title">{{ consultant.title }}</div>
                  <div class="option-status" :class="consultant.status">
                    {{ consultant.status === 'online' ? '在线' : '离线' }}
                  </div>
                </div>
              </div>
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="咨询主题" prop="subject">
          <el-input v-model="newChatForm.subject" placeholder="请输入咨询主题" />
        </el-form-item>

        <el-form-item label="咨询内容" prop="content">
          <el-input
            v-model="newChatForm.content"
            type="textarea"
            :rows="3"
            placeholder="请简要描述您的问题"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="newChatDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitNewChat">开始咨询</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 常见问题对话框 -->
    <el-dialog
      v-model="faqsDialogVisible"
      title="常见问题"
      width="600px"
    >
      <el-collapse v-model="activeFaq">
        <el-collapse-item 
          v-for="faq in faqs" 
          :key="faq.id" 
          :title="faq.question"
          :name="faq.id.toString()"
        >
          <div class="faq-answer">
            {{ faq.answer }}
          </div>
        </el-collapse-item>
      </el-collapse>

      <template #footer>
        <el-button @click="faqsDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, ElNotification } from 'element-plus'
import { Search, DocumentCopy, Star, Close, Picture, Document, HelpFilled } from '@element-plus/icons-vue'

const router = useRouter()

// 咨询对象数据
const consultants = ref([
  {
    id: 1,
    name: '客服小A',
    title: '客服专员',
    avatar: '',
    expertise: '服务预约、会员咨询',
    status: 'online',
    rating: 4.8
  },
  {
    id: 2,
    name: '张三',
    title: '高级美容师',
    avatar: '',
    expertise: '狗狗美容、造型设计',
    status: 'online',
    rating: 4.9
  },
  {
    id: 3,
    name: '李四',
    title: '美容师',
    avatar: '',
    expertise: '猫咪美容、特殊造型',
    status: 'offline',
    rating: 4.7
  },
  {
    id: 4,
    name: '宠物医生',
    title: '宠物医师',
    avatar: '',
    expertise: '健康咨询、常见疾病',
    status: 'online',
    rating: 4.9
  }
])

// 聊天数据
const chats = ref([
  {
    id: 1,
    consultantId: 1,
    consultantName: '客服小A',
    consultantTitle: '客服专员',
    avatar: '',
    type: 'service',
    subject: '预约咨询',
    status: 'active',
    startTime: '2024-01-20 15:30:00',
    lastMessageTime: '2024-01-20 15:45:00',
    lastMessage: '好的，已经为您安排了明天下午3点的预约',
    unreadCount: 0,
    messages: [
      {
        id: 1,
        sender: 'user',
        type: 'text',
        content: '你好，我想预约明天的狗狗美容服务',
        time: '2024-01-20 15:30:00'
      },
      {
        id: 2,
        sender: 'consultant',
        type: 'text',
        content: '您好！欢迎咨询，请问您想预约什么时间呢？',
        time: '2024-01-20 15:31:00'
      },
      {
        id: 3,
        sender: 'user',
        type: 'text',
        content: '明天下午3点可以吗？',
        time: '2024-01-20 15:35:00'
      },
      {
        id: 4,
        sender: 'consultant',
        type: 'text',
        content: '好的，已经为您安排了明天下午3点的预约',
        time: '2024-01-20 15:45:00'
      }
    ]
  },
  {
    id: 2,
    consultantId: 3,
    consultantName: '李四',
    consultantTitle: '美容师',
    avatar: '',
    type: 'service',
    subject: '猫咪美容咨询',
    status: 'active',
    startTime: '2024-01-19 10:20:00',
    lastMessageTime: '2024-01-19 10:30:00',
    lastMessage: '猫咪美容大约需要2-3小时，请您合理安排时间',
    unreadCount: 1,
    messages: [
      {
        id: 1,
        sender: 'user',
        type: 'text',
        content: '请问猫咪美容需要多长时间？',
        time: '2024-01-19 10:20:00'
      },
      {
        id: 2,
        sender: 'consultant',
        type: 'text',
        content: '猫咪美容大约需要2-3小时，请您合理安排时间',
        time: '2024-01-19 10:30:00'
      }
    ]
  },
  {
    id: 3,
    consultantId: 4,
    consultantName: '宠物医生',
    consultantTitle: '宠物医师',
    avatar: '',
    type: 'health',
    subject: '狗狗健康咨询',
    status: 'active',
    startTime: '2024-01-18 14:15:00',
    lastMessageTime: '2024-01-18 14:30:00',
    lastMessage: '建议您带狗狗来店里做个检查，我们可以更准确地判断',
    unreadCount: 0,
    messages: [
      {
        id: 1,
        sender: 'user',
        type: 'text',
        content: '医生您好，我家狗狗最近食欲不太好，精神也一般，是怎么回事？',
        time: '2024-01-18 14:15:00'
      },
      {
        id: 2,
        sender: 'consultant',
        type: 'text',
        content: '您好，狗狗的这种情况可能有多种原因，比如天气变化、消化不良或者其他健康问题。请问狗狗有呕吐、腹泻的症状吗？',
        time: '2024-01-18 14:20:00'
      },
      {
        id: 3,
        sender: 'user',
        type: 'text',
        content: '没有呕吐和腹泻，就是吃得比平时少了',
        time: '2024-01-18 14:25:00'
      },
      {
        id: 4,
        sender: 'consultant',
        type: 'text',
        content: '建议您带狗狗来店里做个检查，我们可以更准确地判断',
        time: '2024-01-18 14:30:00'
      }
    ]
  }
])

// 常见问题
const faqs = ref([
  {
    id: 1,
    question: '如何预约宠物美容服务？',
    answer: '您可以通过我们的APP在线预约，选择服务项目、门店、美容师和时间段，或者拨打客服电话进行预约。'
  },
  {
    id: 2,
    question: '宠物美容需要多长时间？',
    answer: '根据宠物种类、体型和服务项目不同，时间会有所差异。小型犬通常需要1-2小时，大型犬需要2-3小时，猫咪美容一般需要1.5-2.5小时。'
  },
  {
    id: 3,
    question: '可以自带宠物用品吗？',
    answer: '当然可以，您可以自带宠物喜欢的洗护用品、毛巾等物品。如果您有特殊要求，请提前告知我们。'
  },
  {
    id: 4,
    question: '如何为宠物选择合适的美容师？',
    answer: '您可以在预约时查看每个美容师的简介、擅长领域和客户评价，根据您宠物的品种和需求选择合适的美容师。'
  },
  {
    id: 5,
    question: '预约后可以更改或取消吗？',
    answer: '可以的，您可以在预约服务开始前4小时通过APP或电话更改或取消预约。如需在4小时内取消，可能会收取一定的取消费用。'
  }
])

// 搜索和筛选
const searchKeyword = ref('')
const selectedChatId = ref<number | null>(chats.value.length > 0 ? chats.value[0].id : null)
const messageInput = ref('')

// 对话框相关
const newChatDialogVisible = ref(false)
const faqsDialogVisible = ref(false)
const activeFaq = ref<string[]>([])

// 表单相关
const newChatFormRef = ref()
const newChatForm = reactive({
  type: 'service',
  consultantId: '',
  subject: '',
  content: ''
})

const newChatFormRules = reactive({
  consultantId: [
    { required: true, message: '请选择咨询对象', trigger: 'blur' }
  ],
  subject: [
    { required: true, message: '请输入咨询主题', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入咨询内容', trigger: 'blur' }
  ]
})

// 引用
const chatMessagesRef = ref()
const imageUploadRef = ref()
const fileUploadRef = ref()

// 计算属性
const filteredChats = computed(() => {
  if (!searchKeyword.value) {
    return chats.value
  }
  const keyword = searchKeyword.value.toLowerCase()
  return chats.value.filter(chat => 
    chat.consultantName.toLowerCase().includes(keyword) ||
    chat.subject.toLowerCase().includes(keyword) ||
    chat.lastMessage.toLowerCase().includes(keyword)
  )
})

const selectedChat = computed(() => {
  return chats.value.find(chat => chat.id === selectedChatId.value) || null
})

// 选择聊天
const selectChat = (chatId: number) => {
  selectedChatId.value = chatId
  // 清空未读消息数
  const chat = chats.value.find(c => c.id === chatId)
  if (chat) {
    chat.unreadCount = 0
  }
  // 滚动到底部
  nextTick(() => {
    scrollToBottom()
  })
}

// 开始新咨询
const startNewConsultation = () => {
  // 重置表单
  Object.assign(newChatForm, {
    type: 'service',
    consultantId: '',
    subject: '',
    content: ''
  })
  newChatDialogVisible.value = true
}

// 提交新咨询
const submitNewChat = () => {
  if (newChatFormRef.value) {
    newChatFormRef.value.validate((valid: boolean) => {
      if (valid) {
        const consultant = consultants.value.find(c => c.id === newChatForm.consultantId)
        if (consultant) {
          const now = new Date().toISOString().replace('T', ' ').substring(0, 19)
          const newChat = {
            id: Date.now(),
            consultantId: newChatForm.consultantId,
            consultantName: consultant.name,
            consultantTitle: consultant.title,
            avatar: consultant.avatar,
            type: newChatForm.type,
            subject: newChatForm.subject,
            status: 'active',
            startTime: now,
            lastMessageTime: now,
            lastMessage: newChatForm.content,
            unreadCount: 0,
            messages: [
              {
                id: Date.now(),
                sender: 'user',
                type: 'text',
                content: newChatForm.content,
                time: now
              }
            ]
          }
          chats.value.unshift(newChat)
          selectedChatId.value = newChat.id
          newChatDialogVisible.value = false
          ElMessage.success('咨询已发起')
          
          // 模拟客服回复
          setTimeout(() => {
            const replyMessage = {
              id: Date.now() + 1,
              sender: 'consultant',
              type: 'text',
              content: '您好，感谢您的咨询，我是' + consultant.name + '，很高兴为您服务！',
              time: new Date().toISOString().replace('T', ' ').substring(0, 19)
            }
            const chatIndex = chats.value.findIndex(c => c.id === newChat.id)
            if (chatIndex !== -1) {
              chats.value[chatIndex].messages.push(replyMessage)
              chats.value[chatIndex].lastMessageTime = replyMessage.time
              chats.value[chatIndex].lastMessage = replyMessage.content
              scrollToBottom()
            }
          }, 2000)
        }
      }
    })
  }
}

// 发送消息
const sendMessage = () => {
  if (!messageInput.value.trim() || !selectedChat.value) return
  
  const now = new Date().toISOString().replace('T', ' ').substring(0, 19)
  const newMessage = {
    id: Date.now(),
    sender: 'user',
    type: 'text',
    content: messageInput.value.trim(),
    time: now,
    read: false
  }
  
  // 添加消息到选中的聊天
  const chatIndex = chats.value.findIndex(c => c.id === selectedChatId.value)
  if (chatIndex !== -1) {
    chats.value[chatIndex].messages.push(newMessage)
    chats.value[chatIndex].lastMessageTime = now
    chats.value[chatIndex].lastMessage = newMessage.content
  }
  
  // 清空输入
  messageInput.value = ''
  
  // 滚动到底部
  scrollToBottom()
  
  // 模拟消息已读状态
  setTimeout(() => {
    newMessage.read = true
  }, 2000)
  
  // 模拟回复
  simulateReply()
}

// 模拟美容师输入状态
const isStaffTyping = ref(false)

// 模拟回复
const simulateReply = () => {
  if (!selectedChat.value) return
  
  // 模拟输入状态
  isStaffTyping.value = true
  
  const replies = [
    '好的，我明白了，正在为您查询相关信息...',
    '请稍等，我需要确认一下具体细节',
    '您的问题我已经记录，稍后会给您详细的解答',
    '感谢您的咨询，请问还有其他需要帮助的吗？'
  ]
  
  const randomReply = replies[Math.floor(Math.random() * replies.length)]
  
  setTimeout(() => {
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19)
    const replyMessage = {
      id: Date.now(),
      sender: 'consultant',
      type: 'text',
      content: randomReply,
      time: now
    }
    
    const chatIndex = chats.value.findIndex(c => c.id === selectedChatId.value)
    if (chatIndex !== -1) {
      chats.value[chatIndex].messages.push(replyMessage)
      chats.value[chatIndex].lastMessageTime = now
      chats.value[chatIndex].lastMessage = replyMessage.content
      isStaffTyping.value = false
      scrollToBottom()
    }
  }, 1500 + Math.random() * 1500) // 1.5-3秒随机延迟
}

// 触发图片上传
const triggerImageUpload = () => {
  if (imageUploadRef.value) {
    imageUploadRef.value.click()
  }
}

// 处理图片上传
const handleImageUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    const file = target.files[0]
    const reader = new FileReader()
    
    reader.onload = (e) => {
      if (e.target && selectedChat.value) {
        const now = new Date().toISOString().replace('T', ' ').substring(0, 19)
        const imageMessage = {
          id: Date.now(),
          sender: 'user',
          type: 'image',
          content: e.target.result as string,
          time: now
        }
        
        const chatIndex = chats.value.findIndex(c => c.id === selectedChatId.value)
        if (chatIndex !== -1) {
          chats.value[chatIndex].messages.push(imageMessage)
          chats.value[chatIndex].lastMessageTime = now
          chats.value[chatIndex].lastMessage = '[图片]'
          scrollToBottom()
        }
      }
    }
    
    reader.readAsDataURL(file)
    // 清空input
    target.value = ''
  }
}

// 触发文件上传
const triggerFileUpload = () => {
  ElMessage.info('文件上传功能开发中...')
}

// 处理文件上传
const handleFileUpload = () => {
  // 暂未实现
}

// 显示常见问题
const showFAQs = () => {
  faqsDialogVisible.value = true
}

// 显示表情
const showEmojis = () => {
  ElMessage.info('表情功能开发中...')
}

// 查看历史记录
const viewHistory = () => {
  ElMessage.info('查看历史记录功能开发中...')
}

// 评价咨询
const rateConsultant = () => {
  ElMessage.info('评价功能开发中...')
}

// 结束咨询
const endConsultation = () => {
  if (!selectedChat.value) return
  
  ElMessageBox.confirm('确定要结束当前咨询吗？', '确认结束', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const chatIndex = chats.value.findIndex(c => c.id === selectedChatId.value)
    if (chatIndex !== -1) {
      chats.value[chatIndex].status = 'ended'
      ElMessage.success('咨询已结束')
      selectedChatId.value = null
    }
  })
}

// 查看服务详情
const viewServiceDetail = (serviceId: number) => {
  ElMessage.info('查看服务详情功能开发中...')
}

// 格式化时间
const formatTime = (timeStr: string) => {
  const date = new Date(timeStr)
  const now = new Date()
  const diffTime = Math.abs(now.getTime() - date.getTime())
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) {
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  } else if (diffDays === 1) {
    return '昨天 ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  } else if (diffDays < 7) {
    return diffDays + '天前'
  } else {
    return date.toLocaleDateString('zh-CN')
  }
}

// 滚动到底部
const scrollToBottom = () => {
  if (chatMessagesRef.value) {
    const element = chatMessagesRef.value
    element.scrollTop = element.scrollHeight
  }
}

// 返回客户端首页
const goToClientHome = () => {
  router.push('/client')
}

// 页面加载
onMounted(() => {
  // 初始滚动到底部
  nextTick(() => {
    scrollToBottom()
  })
  console.log('在线咨询页面加载完成')
})

// 自动滚动到最新消息
watch(selectedChatId, () => {
  if (selectedChat.value) {
    nextTick(() => {
      scrollToBottom()
    })
  }
})
</script>

<style scoped>
.client-consultation {
  padding: 20px;
  height: calc(100vh - 80px);
  display: flex;
  flex-direction: column;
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

.consultation-container {
  flex: 1;
  display: flex;
  gap: 20px;
  height: calc(100vh - 150px);
}

/* 左侧会话列表 */
.chat-list-panel {
  width: 320px;
  display: flex;
  flex-direction: column;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  overflow: hidden;
}

.panel-header {
  padding: 15px;
  background-color: #f5f7fa;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.panel-header h3 {
  margin: 0;
  color: #303133;
}

.search-box {
  padding: 15px;
  border-bottom: 1px solid #ebeef5;
}

.chat-list {
  flex: 1;
  overflow-y: auto;
}

.chat-item {
  display: flex;
  padding: 15px;
  gap: 15px;
  cursor: pointer;
  transition: all 0.3s;
  border-bottom: 1px solid #ebeef5;
}

.chat-item:hover,
.chat-item.active {
  background-color: #f5f7fa;
}

.chat-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.chat-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  background-color: #409eff;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 18px;
}

.chat-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 5px;
}

.consultant-name {
  margin: 0;
  font-size: 16px;
  color: #303133;
  font-weight: bold;
}

.chat-time {
  font-size: 12px;
  color: #909399;
}

.chat-preview {
  display: flex;
  align-items: center;
  gap: 8px;
  overflow: hidden;
}

.unread-count {
  background-color: #f56c6c;
  color: white;
  font-size: 12px;
  padding: 0 6px;
  border-radius: 10px;
  min-width: 20px;
  text-align: center;
}

.last-message {
  font-size: 14px;
  color: #606266;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

/* 右侧聊天内容 */
.chat-content-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  overflow: hidden;
}

.chat-header-panel {
  padding: 15px 20px;
  background-color: #f5f7fa;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.consultant-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.chat-avatar-large {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  overflow: hidden;
}

.chat-avatar-large img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder-large {
  width: 100%;
  height: 100%;
  background-color: #409eff;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 20px;
}

.consultant-details h3 {
  margin: 0 0 5px 0;
  color: #303133;
}

.consultant-details p {
  margin: 0 0 5px 0;
  color: #606266;
  font-size: 14px;
}

.consultant-status {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 14px;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-indicator.online {
  background-color: #67c23a;
}

.status-indicator.offline {
  background-color: #909399;
}

.chat-actions {
  display: flex;
  gap: 8px;
}

.chat-messages {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background-color: #fafafa;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.no-messages {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  color: #909399;
}

.message-item {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  max-width: 70%;
}

.message-item.sent {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.message-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.message-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.small-avatar-placeholder {
  width: 100%;
  height: 100%;
  background-color: #409eff;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 14px;
}

.small-avatar-placeholder.user {
  background-color: #67c23a;
}

.message-content {
  display: flex;
  flex-direction: column;
  gap: 5px;
  max-width: 100%;
}

.message-bubble {
  padding: 10px 15px;
  border-radius: 10px;
  word-wrap: break-word;
}

.message-bubble.user-bubble {
  background-color: #409eff;
  color: white;
  border-bottom-right-radius: 4px;
}

.message-bubble.consultant-bubble {
  background-color: white;
  color: #303133;
  border-bottom-left-radius: 4px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.message-text {
  line-height: 1.5;
}

.message-image {
  max-width: 200px;
}

.message-image img {
  max-width: 100%;
  border-radius: 4px;
}

.image-placeholder {
  width: 100%;
  height: 150px;
  background-color: #f0f0f0;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #909399;
}

.message-service {
  width: 250px;
}

.service-card {
  background-color: #f5f7fa;
  padding: 15px;
  border-radius: 8px;
  border: 1px solid #ebeef5;
}

.service-card h4 {
  margin: 0 0 8px 0;
  color: #303133;
}

.service-card p {
  margin: 0 0 10px 0;
  color: #606266;
  font-size: 14px;
}

.service-price {
  font-size: 18px;
  font-weight: bold;
  color: #f56c6c;
  margin-bottom: 10px;
}

.message-time {
  font-size: 12px;
  color: #909399;
  text-align: center;
}

.chat-input-panel {
  padding: 15px 20px;
  background-color: white;
  border-top: 1px solid #ebeef5;
}

.input-actions {
    display: flex;
    gap: 10px;
    margin-bottom: 10px;
  }
  
  /* 输入状态指示器 */
  .typing-indicator {
    display: flex;
    align-items: center;
    padding: 10px 20px;
    animation: fadeIn 0.3s ease-in-out;
  }
  
  .typing-content {
    margin-left: 10px;
    background: #f0f0f0;
    padding: 10px 15px;
    border-radius: 18px;
    font-size: 14px;
    color: #666;
  }
  
  .typing-dots {
    display: inline-block;
    margin-right: 5px;
  }
  
  .typing-dots span {
    display: inline-block;
    width: 8px;
    height: 8px;
    background: #999;
    border-radius: 50%;
    margin: 0 2px;
    animation: typing 1.4s infinite ease-in-out both;
  }
  
  .typing-dots span:nth-child(1) {
    animation-delay: -0.32s;
  }
  
  .typing-dots span:nth-child(2) {
    animation-delay: -0.16s;
  }
  
  @keyframes typing {
    0%, 80%, 100% {
      transform: scale(0);
    }
    40% {
      transform: scale(1);
    }
  }
  
  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
  
  /* 消息已读状态 */
  .message-status {
    font-size: 12px;
    color: #909399;
    margin-left: 10px;
    display: inline-block;
  }
  
  .read-status {
    color: #67c23a;
  }
  
  .unread-status {
    color: #909399;
  }

/* 空状态 */
.empty-chat-panel {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
}

/* 对话框样式 */
.consultant-option {
  display: flex;
  align-items: center;
  gap: 12px;
}

.option-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #409eff;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 16px;
}

.option-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.option-name {
  font-weight: bold;
  color: #303133;
}

.option-title {
  font-size: 12px;
  color: #606266;
}

.option-status {
  font-size: 12px;
}

.option-status.online {
  color: #67c23a;
}

.option-status.offline {
  color: #909399;
}

.faq-answer {
  line-height: 1.6;
  color: #606266;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .consultation-container {
    flex-direction: column;
  }
  
  .chat-list-panel {
    width: 100%;
    max-height: 200px;
  }
  
  .message-item {
    max-width: 85%;
  }
  
  .chat-header-panel {
    padding: 10px 15px;
  }
  
  .consultant-info {
    gap: 10px;
  }
  
  .chat-avatar-large {
    width: 48px;
    height: 48px;
  }
  
  .consultant-details h3 {
    font-size: 16px;
  }
  
  .consultant-details p {
    font-size: 12px;
  }
}
</style>