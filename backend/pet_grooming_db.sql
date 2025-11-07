-- 宠物美容店管理系统数据库脚本
-- 数据库名: penss
-- 密码: 392698

-- 创建数据库
CREATE DATABASE IF NOT EXISTS penss CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE penss;

-- 创建用户表
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL COMMENT 'admin, staff, customer',
    avatar VARCHAR(255),
    phone VARCHAR(20),
    email VARCHAR(100),
    last_login DATETIME,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    status TINYINT NOT NULL DEFAULT 1 COMMENT '0: 禁用, 1: 启用',
    INDEX idx_username (username),
    INDEX idx_role (role),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建员工表
CREATE TABLE IF NOT EXISTS employees (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100),
    position VARCHAR(50) NOT NULL,
    skill_level VARCHAR(20) COMMENT 'junior, senior, expert',
    pet_types TEXT COMMENT '存储为JSON数组字符串',
    status VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT 'active, inactive',
    hire_date DATE NOT NULL,
    avatar VARCHAR(255),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name),
    INDEX idx_position (position),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建商品分类表
CREATE TABLE IF NOT EXISTS categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    parent_id BIGINT,
    level INT NOT NULL DEFAULT 1,
    description TEXT,
    status TINYINT NOT NULL DEFAULT 1 COMMENT '0: 禁用, 1: 启用',
    sort INT NOT NULL DEFAULT 0,
    INDEX idx_name (name),
    INDEX idx_parent_id (parent_id),
    INDEX idx_status (status),
    FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建商品表
CREATE TABLE IF NOT EXISTS products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    category_id BIGINT NOT NULL,
    category_name VARCHAR(100) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    current_stock INT NOT NULL DEFAULT 0,
    min_stock INT NOT NULL DEFAULT 0,
    description TEXT,
    image VARCHAR(255),
    status TINYINT NOT NULL DEFAULT 1 COMMENT '0: 禁用, 1: 启用',
    bar_code VARCHAR(100),
    supplier VARCHAR(200),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name),
    INDEX idx_category_id (category_id),
    INDEX idx_status (status),
    INDEX idx_bar_code (bar_code),
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建库存变动记录表
CREATE TABLE IF NOT EXISTS inventory_records (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL,
    product_name VARCHAR(200) NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    type VARCHAR(20) NOT NULL COMMENT 'in: 入库, out: 出库',
    usage_type VARCHAR(20) COMMENT 'service: 服务使用, sale: 销售, internal: 内部使用',
    related_id BIGINT,
    operator_id BIGINT NOT NULL,
    operator_name VARCHAR(100) NOT NULL,
    remark TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_product_id (product_id),
    INDEX idx_type (type),
    INDEX idx_operator_id (operator_id),
    INDEX idx_created_at (created_at),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建宠物表
CREATE TABLE IF NOT EXISTS pets (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    customer_id BIGINT NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL COMMENT 'dog, cat, other',
    breed VARCHAR(100),
    age INT,
    gender VARCHAR(10) COMMENT 'male, female',
    weight DECIMAL(6, 2),
    fur_color VARCHAR(100),
    personality TEXT,
    allergies TEXT,
    special_notes TEXT,
    avatar VARCHAR(255),
    photos TEXT COMMENT '存储为JSON字符串',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name),
    INDEX idx_customer_id (customer_id),
    INDEX idx_type (type),
    FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建宠物健康记录表
CREATE TABLE IF NOT EXISTS health_records (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    pet_id BIGINT NOT NULL,
    record_date DATE NOT NULL,
    description TEXT,
    doctor VARCHAR(100),
    notes TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_pet_id (pet_id),
    INDEX idx_record_date (record_date),
    FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建宠物疫苗记录表
CREATE TABLE IF NOT EXISTS vaccine_records (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    pet_id BIGINT NOT NULL,
    vaccine_name VARCHAR(200) NOT NULL,
    vaccination_date DATE NOT NULL,
    next_vaccination_date DATE,
    doctor VARCHAR(100),
    notes TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_pet_id (pet_id),
    INDEX idx_vaccination_date (vaccination_date),
    INDEX idx_next_vaccination_date (next_vaccination_date),
    FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建预约服务项目表
CREATE TABLE IF NOT EXISTS appointment_services (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    duration INT NOT NULL DEFAULT 0 COMMENT '服务时长（分钟）',
    description TEXT,
    status TINYINT NOT NULL DEFAULT 1 COMMENT '0: 禁用, 1: 启用',
    sort INT NOT NULL DEFAULT 0,
    INDEX idx_name (name),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建预约表
CREATE TABLE IF NOT EXISTS appointments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    pet_id BIGINT NOT NULL,
    pet_name VARCHAR(100) NOT NULL,
    pet_type VARCHAR(20) NOT NULL,
    pet_breed VARCHAR(100),
    services TEXT COMMENT '存储为JSON数组字符串',
    appointment_date DATE NOT NULL,
    appointment_time VARCHAR(20) NOT NULL,
    duration INT NOT NULL DEFAULT 0,
    staff_id BIGINT,
    staff_name VARCHAR(100),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT 'pending, confirmed, in_service, completed, cancelled',
    notes TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100),
    service_started_at DATETIME,
    service_ended_at DATETIME,
    actual_duration INT,
    cancel_reason TEXT,
    INDEX idx_customer_id (customer_id),
    INDEX idx_pet_id (pet_id),
    INDEX idx_staff_id (staff_id),
    INDEX idx_appointment_date (appointment_date),
    INDEX idx_status (status),
    FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE,
    FOREIGN KEY (staff_id) REFERENCES employees(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建预约服务项目关联表
CREATE TABLE IF NOT EXISTS appointment_service_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    appointment_id BIGINT NOT NULL,
    service_id BIGINT NOT NULL,
    service_name VARCHAR(200) NOT NULL,
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    quantity INT NOT NULL DEFAULT 1,
    INDEX idx_appointment_id (appointment_id),
    INDEX idx_service_id (service_id),
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE,
    FOREIGN KEY (service_id) REFERENCES appointment_services(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建员工排班表
CREATE TABLE IF NOT EXISTS schedules (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    employee_id BIGINT NOT NULL,
    employee_name VARCHAR(100) NOT NULL,
    work_date DATE NOT NULL,
    shift_type VARCHAR(20) NOT NULL COMMENT 'morning, afternoon, full_day',
    status VARCHAR(20) NOT NULL DEFAULT 'available' COMMENT 'available, busy, off',
    max_appointments INT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_employee_id (employee_id),
    INDEX idx_work_date (work_date),
    INDEX idx_status (status),
    UNIQUE KEY uk_employee_date (employee_id, work_date),
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建评价表
CREATE TABLE IF NOT EXISTS reviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    appointment_id BIGINT NOT NULL,
    customer_id BIGINT NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    staff_id BIGINT NOT NULL,
    staff_name VARCHAR(100) NOT NULL,
    pet_id BIGINT NOT NULL,
    pet_name VARCHAR(100) NOT NULL,
    rating INT NOT NULL COMMENT '1-5星',
    content TEXT,
    images TEXT COMMENT '存储为JSON数组字符串',
    status TINYINT NOT NULL DEFAULT 0 COMMENT '0: 待审核, 1: 已发布, 2: 已拒绝',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_appointment_id (appointment_id),
    INDEX idx_customer_id (customer_id),
    INDEX idx_staff_id (staff_id),
    INDEX idx_pet_id (pet_id),
    INDEX idx_rating (rating),
    INDEX idx_status (status),
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE,
    FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (staff_id) REFERENCES employees(id) ON DELETE CASCADE,
    FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建初始管理员账户
INSERT INTO users (username, password, name, role, phone, email, status) 
VALUES ('admin', '$2a$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', '系统管理员', 'admin', '13800138000', 'admin@example.com', 1);

-- 密码加密说明：上面的密码是'admin123'使用BCrypt加密后的结果
-- 在实际部署时，应该使用安全的方式生成密码

-- 创建一些初始数据（可选）
INSERT INTO appointment_services (name, price, duration, description, status, sort) 
VALUES 
('基础洗护', 68.00, 60, '宠物基础洗澡和吹干服务', 1, 1),
('全身洗护套餐', 128.00, 90, '包含洗澡、吹干、基础修剪服务', 1, 2),
('专业美容修剪', 228.00, 120, '专业美容师提供的精细修剪服务', 1, 3),
('深层清洁除味', 168.00, 80, '深层清洁和除味护理', 1, 4);

INSERT INTO categories (name, parent_id, level, description, status, sort) 
VALUES 
('洗护用品', NULL, 1, '宠物洗护相关产品', 1, 1),
('食品零食', NULL, 1, '宠物食品和零食', 1, 2),
('玩具用品', NULL, 1, '宠物玩具和用品', 1, 3),
('医疗保健', NULL, 1, '宠物医疗和保健产品', 1, 4);

-- 数据库创建完成提示
SELECT '宠物美容店管理系统数据库创建成功！' AS message;