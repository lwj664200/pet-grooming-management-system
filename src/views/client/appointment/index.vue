<template>
  <div class="client-appointment">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1>在线预约</h1>
        <div class="header-actions">
          <el-button type="primary" @click="goBack">返回首页</el-button>
        </div>
      </div>
    </div>

    <!-- 预约表单卡片 -->
    <el-card class="appointment-form-card">
      <template #header>
        <div class="card-header">
          <span>预约信息</span>
        </div>
      </template>

      <el-steps :active="currentStep" finish-status="success" style="margin-bottom: 30px;">
        <el-step title="选择服务" />
        <el-step title="选择时间" />
        <el-step title="确认信息" />
        <el-step title="预约完成" />
      </el-steps>

      <!-- 第一步：选择服务 -->
      <div v-if="currentStep === 0" class="step-content">
        <h3>选择服务项目</h3>
        <div class="service-selection">
          <el-card v-for="service in services" :key="service.id" class="service-card">
            <div class="service-content" @click="toggleService(service.id)">
              <div class="service-header">
                <h4>{{ service.name }}</h4>
                <el-checkbox :checked="selectedServices.includes(service.id)" @change="toggleService(service.id)">
                    ¥{{ service.price }}
                  </el-checkbox>
              </div>
              <p class="service-description">{{ service.description }}</p>
              <div class="service-duration">
                <el-icon><Timer /></el-icon>
                <span>预计时长：{{ service.duration }}分钟</span>
              </div>
            </div>
          </el-card>
        </div>

        <h3 style="margin-top: 30px;">选择套餐（可选）</h3>
        <div class="package-selection">
          <el-card v-for="pkg in packages" :key="pkg.id" class="package-card">
            <div class="package-content" @click="selectPackage(pkg.id)">
              <div class="package-header">
                <h4>{{ pkg.name }}</h4>
                <el-tag type="primary">优惠 ¥{{ pkg.discount }}</el-tag>
              </div>
              <p class="package-description">{{ pkg.description }}</p>
              <div class="package-services">
                <el-tag v-for="serviceName in getPackageServiceNames(pkg.id)" :key="serviceName" size="small" effect="plain">
                  {{ serviceName }}
                </el-tag>
              </div>
              <div class="package-price">
                <span class="original-price">原价：¥{{ pkg.price + pkg.discount }}</span>
                <span class="current-price">¥{{ pkg.price }}</span>
              </div>
            </div>
          </el-card>
        </div>

        <div class="step-actions">
          <el-button type="primary" @click="goToNextStep" :disabled="!hasSelectedServices">下一步</el-button>
        </div>
      </div>

      <!-- 第二步：选择时间 -->
      <div v-if="currentStep === 1" class="step-content">
        <div class="selection-row">
          <div class="selection-group">
            <label>选择门店：</label>
            <el-select v-model="selectedStore" placeholder="请选择门店" style="width: 100%">
              <el-option v-for="store in stores" :key="store.id" :label="`${store.name} - ${store.address} (评分: ${store.rating})`" :value="store.id">
                <div style="display: flex; justify-content: space-between;">
                  <span>{{ store.name }}</span>
                  <el-rate v-model="store.rating" disabled :max="5" show-score style="margin-left: 10px;" />
                </div>
                <div style="color: #606266; font-size: 12px;">{{ store.address }}</div>
                <div style="color: #606266; font-size: 12px;">{{ store.businessHours }}</div>
              </el-option>
            </el-select>
          </div>

          <div class="selection-group">
            <label>选择宠物：</label>
            <el-select v-model="selectedPet" placeholder="请选择宠物">
              <el-option v-for="pet in pets" :key="pet.id" :label="`${pet.name} (${pet.breed})`" :value="pet.id" />
            </el-select>
          </div>
        </div>

        <div class="selection-row" style="margin-top: 20px;">
          <div class="selection-group">
            <label>选择日期：</label>
            <el-date-picker
              v-model="selectedDate"
              type="date"
              placeholder="选择日期"
              :disabled-date="disabledDate"
            />
          </div>

          <div class="selection-group">
            <label>选择美容师（可选）：</label>
            <el-select v-model="selectedStylist" placeholder="请选择美容师" style="width: 100%">
              <el-option v-for="stylist in availableStylists" :key="stylist.id" :label="stylist.name" :value="stylist.id">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span>{{ stylist.name }}</span>
                  <el-tag :type="stylist.onlineStatus === 'online' ? 'success' : 'danger'" size="small">
                    {{ stylist.onlineStatus === 'online' ? '在线' : '离线' }}
                  </el-tag>
                </div>
                <div style="color: #606266; font-size: 12px;">
                  经验：{{ stylist.experience }}年 | 擅长：{{ stylist.skills.join('、') }}
                </div>
                <div style="display: flex; align-items: center; margin-top: 4px;">
                  <el-rate v-model="stylist.rating" disabled :max="5" show-score />
                </div>
              </el-option>
            </el-select>
          </div>
        </div>

        <div class="time-selection" v-if="selectedDate">
          <h3>选择时间段</h3>
          <div class="time-grid">
            <el-button
              v-for="slot in availableTimeSlots"
              :key="slot.time"
              :disabled="!slot.available"
              @click="selectTimeSlot(slot.time)"
              :type="selectedTimeSlot === slot.time ? 'primary' : 'default'"
              size="small"
            >
              {{ slot.time }}
            </el-button>
          </div>
        </div>

        <div class="step-actions">
          <el-button @click="goToPrevStep">上一步</el-button>
          <el-button type="primary" @click="goToNextStep" :disabled="!canProceedToNextStep">下一步</el-button>
        </div>
      </div>

      <!-- 第三步：确认信息 -->
      <div v-if="currentStep === 2" class="step-content">
        <h3>预约信息确认</h3>
        <el-descriptions border :column="1">
          <el-descriptions-item label="服务项目">
            <div v-for="(service, index) in getSelectedServicesInfo()" :key="index" class="selected-service-item">
              {{ service.name }} - ¥{{ service.price }}
            </div>
            <div v-if="selectedPackage" class="selected-package">
              {{ getSelectedPackageInfo().name }} - ¥{{ getSelectedPackageInfo().price }}
            </div>
          </el-descriptions-item>

          <el-descriptions-item label="预约门店">
            <div>
              <strong>{{ getSelectedStoreInfo()?.name || '-' }}</strong>
            </div>
            <div style="color: #606266; font-size: 14px;">
              {{ getSelectedStoreInfo()?.address || '-' }}
            </div>
            <div style="color: #606266; font-size: 14px;">
              {{ getSelectedStoreInfo()?.businessHours || '-' }}
            </div>
          </el-descriptions-item>

          <el-descriptions-item label="预约宠物">
            {{ getSelectedPetInfo()?.name || '-' }} ({{ getSelectedPetInfo()?.breed || '-' }})
          </el-descriptions-item>

          <el-descriptions-item label="预约日期">
            {{ formatDate(selectedDate) }}
          </el-descriptions-item>

          <el-descriptions-item label="预约时间">
            {{ selectedTimeSlot || '-' }}
          </el-descriptions-item>

          <el-descriptions-item label="美容师">
            <div v-if="getSelectedStylistInfo()">
              <strong>{{ getSelectedStylistInfo()?.name }}</strong>
            </div>
            <div v-else>随机安排</div>
            <div v-if="getSelectedStylistInfo()" style="color: #606266; font-size: 14px;">
              擅长：{{ getSelectedStylistInfo()?.skills.join('、') }}
            </div>
          </el-descriptions-item>

          <el-descriptions-item label="联系人">
            {{ userInfo.name || '-' }}
          </el-descriptions-item>

          <el-descriptions-item label="联系电话">
            {{ userInfo.phone || '-' }}
          </el-descriptions-item>

          <el-descriptions-item label="备注">
            <el-input
              v-model="appointmentRemark"
              type="textarea"
              placeholder="如有特殊需求请在此说明"
              :rows="3"
            />
          </el-descriptions-item>
        </el-descriptions>

        <div class="total-amount">
          <span>预估总价：</span>
          <span class="amount">¥{{ calculateTotalPrice() }}</span>
        </div>

        <div class="step-actions">
          <el-button @click="goToPrevStep">上一步</el-button>
          <el-button type="primary" @click="submitAppointment">提交预约</el-button>
        </div>
      </div>

      <!-- 第四步：预约完成 -->
      <div v-if="currentStep === 3" class="step-content">
        <div class="appointment-success">
          <div class="success-icon">
            <el-icon size="64"><CircleCheck /></el-icon>
          </div>
          <h3>预约成功！</h3>
          <p>您的预约申请已提交，请等待工作人员确认</p>
          <div class="appointment-info">
            <p><strong>预约单号：</strong> {{ appointmentNo }}</p>
            <p><strong>预约时间：</strong> {{ formatDate(selectedDate) }} {{ selectedTimeSlot }}</p>
            <p><strong>温馨提示：</strong> 请提前10分钟到达门店，我们会通过短信提醒您</p>
          </div>
          <el-button type="primary" @click="goBack">返回首页</el-button>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Timer, CircleCheck } from '@element-plus/icons-vue'

const router = useRouter()

// 用户信息（模拟数据）
const userInfo = reactive({
  name: '张三',
  phone: '13800138000',
  id: 1
})

// 步骤控制
const currentStep = ref(0)

// 服务选择
const services = ref([
  { id: 1, name: '宠物洗澡', price: 88, duration: 60, description: '专业宠物洗护，去除异味，让宠物焕然一新', suitableFor: ['dog', 'cat'] },
  { id: 2, name: '宠物美容', price: 168, duration: 120, description: '根据宠物品种特点进行专业美容修剪', suitableFor: ['dog'] },
  { id: 3, name: '宠物寄养', price: 120, duration: 1440, description: '提供舒适的寄养环境，包含日常护理和活动空间', suitableFor: ['dog', 'cat'] },
  { id: 4, name: '宠物寄养(豪华间)', price: 200, duration: 1440, description: '豪华单间寄养，提供更多活动空间和专属护理', suitableFor: ['dog', 'cat'] },
  { id: 5, name: '宠物驱虫', price: 98, duration: 30, description: '体内外驱虫，保护宠物健康', suitableFor: ['dog', 'cat'] },
  { id: 6, name: '指甲修剪', price: 30, duration: 20, description: '专业指甲修剪，防止抓挠', suitableFor: ['dog', 'cat'] },
  { id: 7, name: '耳道清洁', price: 50, duration: 20, description: '彻底清洁耳道，预防耳部疾病', suitableFor: ['dog', 'cat'] },
  { id: 8, name: '宠物SPA', price: 198, duration: 90, description: '高级SPA护理，包含精油按摩和深层清洁', suitableFor: ['dog', 'cat'] },
  { id: 9, name: '宠物训练课', price: 200, duration: 90, description: '专业训练课程，包含基础服从训练', suitableFor: ['dog'] },
  { id: 10, name: '健康检查', price: 150, duration: 60, description: '全面健康检查，包含体重和外观检查', suitableFor: ['dog', 'cat'] }
])

// 套餐选择
const packages = ref([
  { id: 1, name: '基础护理套餐', price: 198, discount: 30, description: '洗澡+指甲修剪+耳道清洁', serviceIds: [1, 6, 7] },
  { id: 2, name: '全面美容套餐', price: 268, discount: 60, description: '美容+洗澡+指甲修剪+耳道清洁', serviceIds: [2, 1, 6, 7] },
  { id: 3, name: '健康呵护套餐', price: 228, discount: 58, description: '洗澡+驱虫+指甲修剪', serviceIds: [1, 5, 6] },
  { id: 4, name: '猫咪专属套餐', price: 248, discount: 40, description: '洗澡+SPA+指甲修剪+耳道清洁', serviceIds: [1, 8, 6, 7] },
  { id: 5, name: '豪华洗护套餐', price: 288, discount: 78, description: '洗澡+美容+SPA+指甲修剪', serviceIds: [1, 2, 8, 6] }
])

// 选择的服务
const selectedServices = ref<number[]>([])
const selectedPackage = ref<number | null>(null)

// 门店信息
const stores = ref([
  { id: 1, name: '中心店', address: '市中心路123号', phone: '13800138001', businessHours: '周一至周日 9:00-21:00', rating: 4.8, reviewCount: 1256 },
  { id: 2, name: '东区店', address: '东区商业街45号', phone: '13800138002', businessHours: '周一至周日 9:00-20:00', rating: 4.6, reviewCount: 852 },
  { id: 3, name: '西区店', address: '西区幸福路67号', phone: '13800138003', businessHours: '周二至周日 9:00-20:00', rating: 4.7, reviewCount: 678 },
  { id: 4, name: '南区店', address: '南区健康路88号', phone: '13800138004', businessHours: '周一至周日 9:30-21:30', rating: 4.9, reviewCount: 2103 }
])

// 宠物信息
const pets = ref([
  { id: 1, name: '旺财', type: '金毛犬', breed: '金毛', age: 3, ownerId: 1 },
  { id: 2, name: '咪咪', type: '猫', breed: '英短', age: 2, ownerId: 1 }
])

// 时间选择
const selectedStore = ref<number | null>(null)
const selectedPet = ref<number | null>(null)
const selectedDate = ref<Date | null>(null)
const selectedTimeSlot = ref<string>('')
const selectedStylist = ref<number | null>(null)
const appointmentRemark = ref('')

// 可用时间段（根据选择的日期和门店动态生成）
const availableTimeSlots = computed(() => {
  if (!selectedDate.value) return []
  
  const slots = []
  const date = new Date(selectedDate.value)
  const day = date.getDay()
  
  // 根据星期几调整可用时间
  const startHour = day === 0 || day === 6 ? 10 : 9
  const endHour = 18
  
  for (let hour = startHour; hour < endHour; hour++) {
    // 模拟部分时间段不可用
    const isUnavailable = selectedStore.value === 1 && hour === 11
    const isLunchBreak = hour === 12
    
    if (!isLunchBreak) {
      slots.push({
        time: `${hour.toString().padStart(2, '0')}:00-${(hour+1).toString().padStart(2, '0')}:00`,
        available: !isUnavailable && Math.random() > 0.3 // 模拟70%的时间段可用
      })
    }
  }
  
  return slots
})

// 可用美容师（根据选择的日期动态生成）
const availableStylists = computed(() => {
  if (!selectedDate.value) return []
  
  const stylists = [
    { id: 1, name: '张三', rating: 4.8, experience: 5, skills: ['金毛', '泰迪', '比熊'], onlineStatus: 'online' },
    { id: 2, name: '李四', rating: 4.9, experience: 3, skills: ['英短', '美短', '布偶'], onlineStatus: 'offline' },
    { id: 3, name: '王五', rating: 4.7, experience: 4, skills: ['边牧', '萨摩耶'], onlineStatus: 'online' },
    { id: 4, name: '赵六', rating: 4.6, experience: 6, skills: ['贵宾', '雪纳瑞'], onlineStatus: 'online' }
  ]
  
  // 根据日期过滤可用美容师
  const date = new Date(selectedDate.value)
  const isWeekend = date.getDay() === 0 || date.getDay() === 6
  
  return stylists.filter(stylist => {
    // 周末只有部分美容师可用
    return !isWeekend || stylist.id % 2 === 1
  })
})

// 预约结果
const appointmentNo = ref('')

// 切换服务选择
const toggleService = (serviceId: number) => {
  const index = selectedServices.value.indexOf(serviceId)
  if (index > -1) {
    selectedServices.value.splice(index, 1)
  } else {
    selectedServices.value.push(serviceId)
  }
  selectedPackage.value = null
}

// 选择套餐
const selectPackage = (packageId: number) => {
  selectedPackage.value = selectedPackage.value === packageId ? null : packageId
  selectedServices.value = []
}

// 选择时间段
const selectTimeSlot = (time: string) => {
  selectedTimeSlot.value = time
}

// 判断是否有选择服务
const hasSelectedServices = computed(() => {
  return selectedServices.value.length > 0 || selectedPackage.value !== null
})

// 判断是否可以进入下一步
const canProceedToNextStep = computed(() => {
  return selectedStore.value !== null && 
         selectedPet.value !== null && 
         selectedDate.value !== null && 
         selectedTimeSlot.value !== ''
})

// 获取已选服务信息
const getSelectedServicesInfo = () => {
  return services.value.filter(service => selectedServices.value.includes(service.id))
}

// 获取已选套餐信息
const getSelectedPackageInfo = () => {
  return packages.value.find(pkg => pkg.id === selectedPackage.value) || { name: '', price: 0, description: '' }
}

// 获取套餐包含的服务名称列表
const getPackageServiceNames = (packageId: number) => {
  const pkg = packages.value.find(p => p.id === packageId)
  if (!pkg) return []
  
  return pkg.serviceIds.map(id => {
    const service = services.value.find(s => s.id === id)
    return service?.name || ''
  }).filter(Boolean)
}

// 获取已选门店信息
const getSelectedStoreInfo = () => {
  return stores.value.find(store => store.id === selectedStore.value)
}

// 获取已选宠物信息
const getSelectedPetInfo = () => {
  return pets.value.find(pet => pet.id === selectedPet.value)
}

// 获取已选美容师信息
const getSelectedStylistInfo = () => {
  return availableStylists.value.find(stylist => stylist.id === selectedStylist.value)
}

// 计算总价
const calculateTotalPrice = () => {
  if (selectedPackage.value) {
    const pkg = getSelectedPackageInfo()
    return pkg.price
  }
  return selectedServices.value.reduce((total, serviceId) => {
    const service = services.value.find(s => s.id === serviceId)
    return total + (service?.price || 0)
  }, 0)
}

// 日期格式化
const formatDate = (date: Date | null) => {
  if (!date) return ''
  return new Date(date).toLocaleDateString('zh-CN')
}

// 禁用过去的日期
const disabledDate = (time: Date) => {
  return time.getTime() < Date.now() - 8.64e7
}

// 进入下一步
const goToNextStep = () => {
  if (currentStep.value < 3) {
    currentStep.value++
  }
}

// 返回上一步
const goToPrevStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--
  }
}

// 提交预约
const submitAppointment = () => {
  const timestamp = new Date().getTime()
  appointmentNo.value = `APT${timestamp}`
  
  // 构建预约数据对象
  const appointmentData = {
    appointmentNo: appointmentNo.value,
    services: getSelectedServicesInfo(),
    package: selectedPackage.value ? getSelectedPackageInfo() : null,
    store: getSelectedStoreInfo(),
    pet: getSelectedPetInfo(),
    date: selectedDate.value,
    time: selectedTimeSlot.value,
    stylist: getSelectedStylistInfo(),
    remark: appointmentRemark.value,
    totalPrice: calculateTotalPrice(),
    userId: userInfo.id,
    status: 'pending'
  }
  
  console.log('预约数据:', appointmentData)
  
  // 模拟API调用延迟
  setTimeout(() => {
    ElMessage.success('预约提交成功！我们会尽快确认您的预约。')
    goToNextStep()
  }, 1000)
}

// 返回客户端首页
const goBack = () => {
  router.push('/client')
}
</script>

<style scoped>
.client-appointment {
  padding: 20px;
}

.page-header {
  margin-bottom: 30px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-content h1 {
  margin: 0;
  font-size: 28px;
  font-weight: 500;
}

.appointment-form-card {
  margin-bottom: 30px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.step-content {
  padding: 20px 0;
}

.service-selection,
.package-selection {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.service-card,
.package-card {
  cursor: pointer;
  transition: all 0.3s ease;
}

.service-card:hover,
.package-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.service-header,
.package-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.service-description,
.package-description {
  color: #606266;
  margin-bottom: 15px;
}

.service-duration {
  display: flex;
  align-items: center;
  color: #909399;
}

.service-duration .el-icon {
  margin-right: 5px;
}

.package-price {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.original-price {
  color: #909399;
  text-decoration: line-through;
  font-size: 14px;
}

.current-price {
  color: #f56c6c;
  font-size: 20px;
  font-weight: bold;
}

.selection-row {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.selection-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.selection-group label {
  font-weight: 500;
}

.time-selection {
  margin-top: 30px;
}

.time-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 10px;
  margin-top: 15px;
}

.step-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 30px;
}

.selected-service-item,
.selected-package {
  padding: 5px 0;
}

.total-amount {
  margin-top: 20px;
  text-align: right;
  font-size: 18px;
  font-weight: bold;
}

.total-amount .amount {
  color: #f56c6c;
  font-size: 24px;
}

.appointment-success {
  text-align: center;
  padding: 40px 0;
}

.success-icon {
  color: #67c23a;
  margin-bottom: 20px;
}

.appointment-success h3 {
  margin-bottom: 10px;
}

.appointment-info {
  margin: 20px 0;
  text-align: left;
  display: inline-block;
}

.appointment-info p {
  margin: 10px 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .service-selection,
  .package-selection {
    grid-template-columns: 1fr;
  }
  
  .selection-row {
    grid-template-columns: 1fr;
  }
  
  .time-grid {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  }
}
</style>