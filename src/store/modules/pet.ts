import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Pet, HealthRecord, VaccineRecord } from '@/types/pet'
import axios from '@/utils/request'

export const usePetStore = defineStore('pet', () => {
  // 状态
  const pets = ref<Pet[]>([])
  const loading = ref<boolean>(false)
  const currentPage = ref<number>(1)
  const pageSize = ref<number>(20)
  const total = ref<number>(0)
  
  // 计算属性
  const petList = computed(() => {
    return pets.value
  })
  
  // 方法
  // 获取宠物列表
  const fetchPets = async (params?: any) => {
    loading.value = true
    try {
      // 模拟接口调用
      // const res = await axios.get('/api/pets', { params })
      
      // 模拟数据
      const mockPets: Pet[] = [
        {
          id: 1,
          name: '小白',
          customerId: 1,
          customerName: '李先生',
          type: 'dog',
          breed: '金毛',
          age: 2,
          gender: 'male',
          weight: 25.5,
          furColor: '金黄色',
          personality: '温顺，活泼',
          allergies: '无',
          specialNotes: '喜欢吃零食',
          avatar: '',
          photos: [],
          createdAt: '2023-12-15 10:30:00',
          updatedAt: '2023-12-15 10:30:00'
        },
        {
          id: 2,
          name: '咪咪',
          customerId: 2,
          customerName: '张女士',
          type: 'cat',
          breed: '英短',
          age: 3,
          gender: 'female',
          weight: 4.2,
          furColor: '蓝灰色',
          personality: '安静，独立',
          allergies: '对海鲜过敏',
          specialNotes: '胆小，怕生人',
          avatar: '',
          photos: [],
          createdAt: '2023-11-20 14:20:00',
          updatedAt: '2023-11-20 14:20:00'
        }
      ]
      
      pets.value = mockPets
      total.value = mockPets.length
      
      return { data: mockPets, total: mockPets.length }
    } catch (error) {
      console.error('获取宠物列表失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }
  
  // 获取宠物详情
  const fetchPetDetail = async (id: number) => {
    loading.value = true
    try {
      // 模拟接口调用
      // const res = await axios.get(`/api/pets/${id}`)
      
      // 模拟数据
      const pet = pets.value.find(p => p.id === id)
      if (!pet) {
        throw new Error('宠物不存在')
      }
      
      return { data: pet }
    } catch (error) {
      console.error('获取宠物详情失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }
  
  // 创建宠物
  const createPet = async (petData: Omit<Pet, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      // 模拟接口调用
      // const res = await axios.post('/api/pets', petData)
      
      // 模拟数据
      const newPet: Pet = {
        ...petData,
        id: Date.now(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        photos: []
      }
      
      pets.value.unshift(newPet)
      total.value++
      
      return { data: newPet }
    } catch (error) {
      console.error('创建宠物失败:', error)
      throw error
    }
  }
  
  // 更新宠物信息
  const updatePet = async (id: number, petData: Partial<Pet>) => {
    try {
      // 模拟接口调用
      // const res = await axios.put(`/api/pets/${id}`, petData)
      
      // 更新本地状态
      const index = pets.value.findIndex(item => item.id === id)
      if (index !== -1) {
        pets.value[index] = {
          ...pets.value[index],
          ...petData,
          updatedAt: new Date().toISOString()
        }
      }
      
      return { success: true }
    } catch (error) {
      console.error('更新宠物信息失败:', error)
      throw error
    }
  }
  
  // 删除宠物
  const deletePet = async (id: number) => {
    try {
      // 模拟接口调用
      // const res = await axios.delete(`/api/pets/${id}`)
      
      // 更新本地状态
      const index = pets.value.findIndex(item => item.id === id)
      if (index !== -1) {
        pets.value.splice(index, 1)
        total.value--
      }
      
      return { success: true }
    } catch (error) {
      console.error('删除宠物失败:', error)
      throw error
    }
  }
  
  // 上传宠物照片
  const uploadPetPhotos = async (id: number, file: File) => {
    try {
      const formData = new FormData()
      formData.append('file', file)
      
      // 模拟接口调用
      // const res = await axios.post(`/api/pets/${id}/photos`, formData)
      
      // 模拟返回数据
      const photoUrl = `/uploads/pets/${id}/${file.name}`
      
      // 更新本地状态
      const index = pets.value.findIndex(item => item.id === id)
      if (index !== -1) {
        pets.value[index].photos?.push(photoUrl)
      }
      
      return { data: { url: photoUrl } }
    } catch (error) {
      console.error('上传宠物照片失败:', error)
      throw error
    }
  }
  
  // 获取健康记录
  const fetchHealthRecords = async (petId: number) => {
    try {
      // 模拟接口调用
      // const res = await axios.get(`/api/pets/${petId}/health-records`)
      
      // 模拟数据
      const mockHealthRecords: HealthRecord[] = [
        {
          id: 1,
          petId,
          recordDate: '2024-01-10',
          description: '年度体检',
          doctor: '王医生',
          notes: '健康状况良好',
          createdAt: '2024-01-10 15:30:00'
        }
      ]
      
      return { data: mockHealthRecords }
    } catch (error) {
      console.error('获取健康记录失败:', error)
      throw error
    }
  }
  
  // 添加疫苗记录
  const addVaccineRecord = async (petId: number, vaccineData: Omit<VaccineRecord, 'id' | 'petId' | 'createdAt'>) => {
    try {
      // 模拟接口调用
      // const res = await axios.post(`/api/pets/${petId}/vaccine-records`, vaccineData)
      
      // 模拟数据
      const newVaccine: VaccineRecord = {
        ...vaccineData,
        id: Date.now(),
        petId,
        createdAt: new Date().toISOString()
      }
      
      return { data: newVaccine }
    } catch (error) {
      console.error('添加疫苗记录失败:', error)
      throw error
    }
  }
  
  return {
    // 状态
    pets,
    loading,
    currentPage,
    pageSize,
    total,
    
    // 计算属性
    petList,
    
    // 方法
    fetchPets,
    fetchPetDetail,
    createPet,
    updatePet,
    deletePet,
    uploadPetPhotos,
    fetchHealthRecords,
    addVaccineRecord
  }
})