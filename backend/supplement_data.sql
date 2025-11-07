-- 宠物美容店管理系统补充数据脚本
-- 适用于已经创建好数据库结构的情况

USE penss;

-- 创建更多管理员账户
INSERT INTO users (username, password, name, role, phone, email, status)
VALUES 
('admin2', 'encoded:YWRtaW4yCg==', '副管理员', 'admin', '13800138001', 'admin2@example.com', 1),
('manager', 'encoded:bWFuYWdlcg==', '店长', 'admin', '13800138002', 'manager@example.com', 1);

-- 创建员工账号
INSERT INTO users (username, password, name, role, phone, email, status)
VALUES 
('staff1', 'encoded:c3RhZmYxCg==', '张三', 'staff', '13800138003', 'staff1@example.com', 1),
('staff2', 'encoded:c3RhZmYyCg==', '李四', 'staff', '13800138004', 'staff2@example.com', 1),
('staff3', 'encoded:c3RhZmYzCg==', '王五', 'staff', '13800138005', 'staff3@example.com', 1),
('staff4', 'encoded:c3RhZmY0Cg==', '赵六', 'staff', '13800138006', 'staff4@example.com', 1);

-- 创建客户账号
INSERT INTO users (username, password, name, role, phone, email, status)
VALUES 
('customer1', 'encoded:Y3VzdG9tZXIx', '陈先生', 'customer', '13800138007', 'customer1@example.com', 1),
('customer2', 'encoded:Y3VzdG9tZXIy', '林女士', 'customer', '13800138008', 'customer2@example.com', 1),
('customer3', 'encoded:Y3VzdG9tZXIz', '黄先生', 'customer', '13800138009', 'customer3@example.com', 1),
('customer4', 'encoded:Y3VzdG9tZXI0', '张先生', 'customer', '13800138010', 'customer4@example.com', 1),
('customer5', 'encoded:Y3VzdG9tZXI1', '王女士', 'customer', '13800138011', 'customer5@example.com', 1),
('customer6', 'encoded:Y3VzdG9tZXI2', '刘先生', 'customer', '13800138012', 'customer6@example.com', 1),
('customer7', 'encoded:Y3VzdG9tZXI3', '杨女士', 'customer', '13800138013', 'customer7@example.com', 1),
('customer8', 'encoded:Y3VzdG9tZXI4', '周先生', 'customer', '13800138014', 'customer8@example.com', 1);

-- 创建员工详细信息（使用动态查询确保与users表正确关联）
INSERT INTO employees (name, phone, email, position, skill_level, pet_types, status, hire_date)
SELECT u.name, u.phone, u.email, '美容师', 'senior', '["dog", "cat"]', 'active', '2022-01-15'
FROM users u WHERE u.username = 'staff1'
UNION ALL
SELECT u.name, u.phone, u.email, '洗护师', 'junior', '["dog"]', 'active', '2022-03-20'
FROM users u WHERE u.username = 'staff2'
UNION ALL
SELECT u.name, u.phone, u.email, '美容师', 'expert', '["dog", "cat", "other"]', 'active', '2021-08-10'
FROM users u WHERE u.username = 'staff3'
UNION ALL
SELECT u.name, u.phone, u.email, '洗护师', 'senior', '["dog", "cat"]', 'active', '2022-05-01'
FROM users u WHERE u.username = 'staff4';

-- 创建宠物信息（确保与users表中的客户账号正确关联）
INSERT INTO pets (name, customer_id, customer_name, type, breed, age, gender, weight, fur_color, personality)
SELECT '小黑', u.id, u.name, 'dog', '拉布拉多', 3, 'male', 25.5, '黑色', '温顺友好'
FROM users u WHERE u.username = 'customer1'
UNION ALL
SELECT '小白', u.id, u.name, 'cat', '英短', 2, 'female', 4.2, '白色', '活泼好动'
FROM users u WHERE u.username = 'customer1'
UNION ALL
SELECT '旺财', u.id, u.name, 'dog', '金毛', 5, 'male', 30.0, '金黄色', '忠诚护主'
FROM users u WHERE u.username = 'customer2'
UNION ALL
SELECT '咪咪', u.id, u.name, 'cat', '美短', 1, 'female', 3.8, '虎斑纹', '安静粘人'
FROM users u WHERE u.username = 'customer3'
UNION ALL
SELECT '贝贝', u.id, u.name, 'dog', '泰迪', 2, 'female', 8.0, '棕色', '聪明活泼'
FROM users u WHERE u.username = 'customer4'
UNION ALL
SELECT '可乐', u.id, u.name, 'dog', '柯基', 4, 'male', 12.5, '三色', '调皮可爱'
FROM users u WHERE u.username = 'customer4'
UNION ALL
SELECT '花花', u.id, u.name, 'cat', '布偶', 3, 'female', 6.5, '双色', '优雅温顺'
FROM users u WHERE u.username = 'customer5'
UNION ALL
SELECT '多多', u.id, u.name, 'dog', '边牧', 2, 'male', 18.0, '黑白', '聪明敏捷'
FROM users u WHERE u.username = 'customer6'
UNION ALL
SELECT '球球', u.id, u.name, 'cat', '加菲', 4, 'male', 7.2, '橙色', '慵懒贪吃'
FROM users u WHERE u.username = 'customer7'
UNION ALL
SELECT '牛牛', u.id, u.name, 'dog', '哈士奇', 3, 'male', 28.0, '黑白', '精力充沛'
FROM users u WHERE u.username = 'customer8';

-- 创建更多的预约服务项目
INSERT INTO appointment_services (name, price, duration, description, status, sort)
VALUES 
('指甲修剪', 38.00, 30, '专业指甲修剪和打磨', 1, 5),
('耳朵清洁', 48.00, 20, '深度耳朵清洁和护理', 1, 6),
('特殊护理', 268.00, 150, '针对特殊需求的全面护理', 1, 7),
('幼犬护理套餐', 98.00, 70, '专为幼犬设计的温和护理', 1, 8);

-- 创建员工排班数据（确保与employees表正确关联）
INSERT INTO schedules (employee_id, employee_name, work_date, shift_type, status, max_appointments)
SELECT e.id, e.name, DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'full_day', 'available', 8
FROM employees e WHERE e.email = 'staff1@example.com'
UNION ALL
SELECT e.id, e.name, DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'morning', 'available', 4
FROM employees e WHERE e.email = 'staff1@example.com'
UNION ALL
SELECT e.id, e.name, DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'morning', 'available', 4
FROM employees e WHERE e.email = 'staff2@example.com'
UNION ALL
SELECT e.id, e.name, DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'afternoon', 'available', 4
FROM employees e WHERE e.email = 'staff2@example.com'
UNION ALL
SELECT e.id, e.name, DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'afternoon', 'available', 4
FROM employees e WHERE e.email = 'staff3@example.com'
UNION ALL
SELECT e.id, e.name, DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'full_day', 'available', 8
FROM employees e WHERE e.email = 'staff3@example.com'
UNION ALL
SELECT e.id, e.name, DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'full_day', 'available', 8
FROM employees e WHERE e.email = 'staff4@example.com'
UNION ALL
SELECT e.id, e.name, DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'morning', 'available', 4
FROM employees e WHERE e.email = 'staff4@example.com';

-- 创建一些商品数据
INSERT INTO products (name, category_id, category_name, unit, price, cost, current_stock, min_stock, description)
VALUES 
('宠物香波', 1, '洗护用品', '瓶', 58.00, 30.00, 100, 20, '温和配方，适合各种宠物'),
('宠物零食', 2, '食品零食', '袋', 35.00, 20.00, 80, 15, '营养丰富，口感好'),
('宠物玩具', 3, '玩具用品', '个', 45.00, 25.00, 60, 10, '耐咬，安全无毒'),
('宠物钙片', 4, '医疗保健', '瓶', 88.00, 50.00, 50, 10, '补充钙质，强健骨骼');

-- 创建一些宠物健康记录
INSERT INTO health_records (pet_id, record_date, description, doctor, notes)
SELECT p.id, '2024-01-15', '年度体检', '王医生', '健康状况良好'
FROM pets p WHERE p.name = '小黑'
UNION ALL
SELECT p.id, '2024-02-20', '疫苗接种', '李医生', '接种了狂犬疫苗'
FROM pets p WHERE p.name = '旺财'
UNION ALL
SELECT p.id, '2024-03-10', '皮肤问题治疗', '张医生', '使用了抗菌药物'
FROM pets p WHERE p.name = '贝贝';

-- 创建一些疫苗记录
INSERT INTO vaccine_records (pet_id, vaccine_name, vaccination_date, next_vaccination_date, doctor, notes)
SELECT p.id, '狂犬疫苗', '2024-02-20', '2025-02-20', '李医生', '无不良反应'
FROM pets p WHERE p.name = '小黑'
UNION ALL
SELECT p.id, '猫三联疫苗', '2024-01-10', '2024-10-10', '王医生', '正常接种'
FROM pets p WHERE p.name = '小白'
UNION ALL
SELECT p.id, '狂犬疫苗', '2024-03-05', '2025-03-05', '张医生', '轻微发热'
FROM pets p WHERE p.name = '旺财';

-- 创建一些库存变动记录
INSERT INTO inventory_records (product_id, product_name, quantity, unit_price, total_amount, type, usage_type, operator_id, operator_name, remark)
SELECT p.id, p.name, 50, p.cost, p.cost * 50, 'in', NULL, 1, '系统管理员', '初始入库'
FROM products p WHERE p.name = '宠物香波'
UNION ALL
SELECT p.id, p.name, 40, p.cost, p.cost * 40, 'in', NULL, 1, '系统管理员', '初始入库'
FROM products p WHERE p.name = '宠物零食'
UNION ALL
SELECT p.id, p.name, 30, p.cost, p.cost * 30, 'in', NULL, 1, '系统管理员', '初始入库'
FROM products p WHERE p.name = '宠物玩具'
UNION ALL
SELECT p.id, p.name, 25, p.cost, p.cost * 25, 'in', NULL, 1, '系统管理员', '初始入库'
FROM products p WHERE p.name = '宠物钙片';

-- 数据插入完成提示
SELECT '宠物美容店管理系统补充数据插入成功！' AS message;