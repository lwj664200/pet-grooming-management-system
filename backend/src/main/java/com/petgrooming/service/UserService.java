package com.petgrooming.service;

import com.petgrooming.entity.User;
import java.util.List;
import java.util.Map;

/**
 * 用户Service接口
 */
public interface UserService {
    // 根据用户名查询用户
    User findByUsername(String username);
    
    // 根据ID查询用户
    User findById(Long id);
    
    // 保存用户
    boolean save(User user);
    
    // 更新用户
    boolean update(User user);
    
    // 删除用户
    boolean delete(Long id);
    
    // 根据角色查询用户列表
    List<User> findByRole(String role);
    
    // 用户登录
    User login(String username, String password);
    
    // 更新用户密码
    boolean updatePassword(Long id, String oldPassword, String newPassword);
    
    // 更新用户最后登录时间
    void updateLastLoginTime(Long id);
    
    // 分页查询用户列表
    Map<String, Object> getUserList(Integer page, Integer pageSize, String keyword);
    
    // 更新用户状态
    boolean updateStatus(Long id, Integer status);
    
    // 获取所有用户（用于测试）
    List<User> findAllUsers();
}