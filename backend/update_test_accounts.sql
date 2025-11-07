USE penss;

-- 更新管理员账号，使用与UserServiceImpl匹配的密码格式
UPDATE users SET password = 'encoded:YWRtaW4xMjM=' WHERE username = 'admin';

-- 添加员工测试账号
INSERT IGNORE INTO users (username, password, name, role, phone, email, status) 
VALUES ('staff', 'encoded:c3RhZmY=', '测试员工', 'staff', '13800138001', 'staff@example.com', 1);

-- 添加客户测试账号
INSERT IGNORE INTO users (username, password, name, role, phone, email, status) 
VALUES ('customer', 'encoded:Y3VzdG9tZXI=', '测试客户', 'customer', '13800138002', 'customer@example.com', 1);

SELECT '测试账号更新成功！' AS message;