# Pet Grooming Management System 宠物美容店管理系统

面向中小型宠物美容店的一站式经营管理系统：从客户预约、宠物档案、美容流程跟踪，到订单收银、库存、财务和员工排班，一套系统管完整家店。针对小店买不起昂贵 SaaS、又需要数字化管理的痛点，开源免费、可自部署。

A one-stop management system for small and medium pet grooming shops — from appointments and pet records to grooming workflow, checkout, inventory, finance and staff scheduling. Built for shops that need digital management without expensive SaaS fees: open source, free, self-hostable.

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

## Why This Project 为什么做这个项目

Many small pet grooming shops still run on paper notebooks and chat messages: appointments get double-booked, pet health and vaccine records are scattered, grooming progress is invisible to the front desk, and inventory and finance are reconciled by hand at month end. Commercial SaaS tools exist, but their subscription fees are hard for a small shop to justify.

很多中小型宠物美容店还在用纸质本子和聊天消息管店：预约容易撞单，宠物健康和疫苗记录散落各处，美容进度前台看不见，库存和财务月底靠手工对账。商用 SaaS 有，但订阅费对小店来说很难回本。

This project puts the whole shop workflow into one self-hostable system:

- **One workflow, end to end** — booking → check-in → grooming process tracking → checkout → review, with pet and customer records attached at every step
- **Pet-first records** — health records and vaccine records live with the pet profile, so staff see allergies, temperament and history before handling
- **Owner visibility** — dashboard and ECharts analytics for revenue, orders and service mix; finance and inventory in the same place
- **Role-based access** — front desk, groomers and managers see different menus via Vue Router permission meta
- **Free and self-hostable** — MIT licensed, no subscription, your shop data stays on your own server

## Who It's For 适用场景

- Small and medium pet grooming shops that want digital management without SaaS fees
- Pet service chains prototyping an internal management system
- Developers learning Vue 3 + TypeScript admin systems with a real business domain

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
