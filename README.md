# Pet Grooming Management System 宠物美容店管理系统

A full-featured management system for pet grooming shops, built with Vue 3 + TypeScript + Vite. 为宠物美容店打造的全功能管理系统，前端 Vue 3 + TypeScript + Vite，后端 Java。

## Features 功能模块

- **Dashboard** 仪表盘 — business overview and key metrics
- **Pet Management** 宠物管理 — pet profiles, health records, vaccine records
- **Customer Management** 客户管理 — customer profiles and their pets
- **Appointments** 预约管理 — booking, scheduling, staff assignment
- **Grooming Workflow** 美容流程 — service process tracking from check-in to pickup
- **Orders & Checkout** 订单与收银 — order management and payment checkout
- **Inventory** 库存管理 — stock levels, stock-in/out flow, stocktaking
- **Finance** 财务管理 — revenue and expense tracking
- **Staff & Schedule** 员工与排班 — staff management and shift scheduling
- **Reviews** 评价管理 — customer review management
- **Analytics** 数据分析 — business analytics with ECharts visualizations
- **Permissions** 权限管理 — role-based access control via Vue Router meta

## Tech Stack 技术栈

- Frontend: Vue 3, TypeScript, Vite, Pinia, Vue Router, Element Plus, Axios, ECharts
- Backend: Java (see `backend/`)
- Architecture: three-layer design (presentation / business logic / data access), documented in [ARCHITECTURE.md](./ARCHITECTURE.md)

## Getting Started 快速开始

```bash
npm install
npm run dev
```

Development API base URL is configured in `.env.development`.

## Project Structure

```
src/
├── views/        # pages: dashboard, pet, appointment, grooming, inventory, finance, ...
├── components/   # shared and business components
├── store/        # Pinia stores
├── router/       # Vue Router with permission meta
├── types/        # TypeScript type definitions
└── utils/        # request wrapper and helpers
backend/          # Java backend
```

## License

MIT — see [LICENSE](./LICENSE).
