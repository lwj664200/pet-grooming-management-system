// 宠物基本信息类型
export interface Pet {
  id: number
  name: string
  customerId: number
  customerName: string
  type: 'dog' | 'cat' | 'other'
  breed: string
  age: number
  gender: 'male' | 'female'
  weight: number
  furColor: string
  personality?: string
  allergies?: string
  specialNotes?: string
  avatar: string
  photos?: string[]
  createdAt: string
  updatedAt: string
}

// 健康记录类型
export interface HealthRecord {
  id: number
  petId: number
  recordDate: string
  description: string
  doctor?: string
  notes?: string
  createdAt: string
}

// 疫苗记录类型
export interface VaccineRecord {
  id: number
  petId: number
  vaccineName: string
  vaccinationDate: string
  nextVaccinationDate?: string
  doctor?: string
  notes?: string
  createdAt: string
}