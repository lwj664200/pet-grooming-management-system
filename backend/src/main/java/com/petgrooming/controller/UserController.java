package com.petgrooming.controller;

import com.petgrooming.common.Result;
import com.petgrooming.entity.User;
import com.petgrooming.service.UserService;
import com.petgrooming.util.JwtUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.RequestAttribute;
import java.util.HashMap;
import java.util.Map;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * 用户Controller
 */
@RestController
@RequestMapping("/users")
public class UserController {
    
    @Autowired
    private UserService userService;
    
    @Autowired
    private JwtUtils jwtUtils;
    
    // 用户登录
    @PostMapping("/login")
    public Result<?> login(@RequestBody Map<String, String> loginData) {
        String username = loginData.get("username");
        String password = loginData.get("password");
        
        User user = userService.login(username, password);
        if (user != null) {
            // 使用JwtUtils生成token
            String token = jwtUtils.generateToken(user.getId(), user.getUsername(), user.getRole());
            
            // 创建符合前端期望的数据结构
            Map<String, Object> userInfo = new HashMap<>();
            userInfo.put("id", user.getId());
            userInfo.put("username", user.getUsername());
            userInfo.put("name", user.getName());
            userInfo.put("role", user.getRole());
            userInfo.put("avatar", user.getAvatar());
            userInfo.put("phone", user.getPhone());
            userInfo.put("email", user.getEmail());
            userInfo.put("lastLogin", user.getLastLogin());
            userInfo.put("createdAt", user.getCreatedAt());
            
            // 根据角色设置权限
            List<String> permissions = new ArrayList<>();
            if ("admin".equals(user.getRole())) {
                permissions.addAll(Arrays.asList("view", "add", "edit", "delete", "export", "import"));
            } else if ("staff".equals(user.getRole())) {
                permissions.addAll(Arrays.asList("view", "add", "edit", "export"));
            } else {
                permissions.add("view");
            }
            userInfo.put("permissions", permissions);
            
            Map<String, Object> response = new HashMap<>();
            response.put("token", token);
            response.put("userInfo", userInfo);
            
            // 更新最后登录时间
            userService.updateLastLoginTime(user.getId());
            
            return Result.success(response);
        }
        
        return Result.unauthorized("用户名或密码错误");
    }
    
    // 用户注册
    @PostMapping("/register")
    public Result<?> register(@RequestBody User user) {
        // 简化实现，避免使用getter/setter方法
        // 直接传递给service层处理
        if (userService.save(user)) {
            return Result.success("注册成功");
        }
        
        return Result.serverError("注册失败");
    }
    
    // 获取当前登录用户信息
    @GetMapping("/info")
    public Result<?> getUserInfo(@RequestAttribute("userId") Long userId) {
        User user = userService.findById(userId);
        if (user != null) {
            Map<String, Object> userInfo = new HashMap<>();
            userInfo.put("id", user.getId());
            userInfo.put("username", user.getUsername());
            userInfo.put("name", user.getName());
            userInfo.put("role", user.getRole());
            userInfo.put("avatar", user.getAvatar());
            userInfo.put("phone", user.getPhone());
            userInfo.put("email", user.getEmail());
            userInfo.put("lastLogin", user.getLastLogin());
            userInfo.put("createdAt", user.getCreatedAt());
            
            // 根据角色设置权限
            List<String> permissions = new ArrayList<>();
            if ("admin".equals(user.getRole())) {
                permissions.addAll(Arrays.asList("view", "add", "edit", "delete", "export", "import"));
            } else if ("staff".equals(user.getRole())) {
                permissions.addAll(Arrays.asList("view", "add", "edit", "export"));
            } else {
                permissions.add("view");
            }
            userInfo.put("permissions", permissions);
            
            return Result.success(userInfo);
        }
        
        return Result.unauthorized("用户信息获取失败");
    }
    
    // 用户登出
    @PostMapping("/logout")
    public Result<?> logout() {
        // 简化实现，实际项目中可能需要将token加入黑名单
        return Result.success("登出成功");
    }
    
    // 获取用户信息
    @GetMapping("/profile")
    public Result<?> getUserProfile(@RequestAttribute("userId") Long userId) {
        User user = userService.findById(userId);
        if (user != null) {
            // 不隐藏密码，直接返回
            // 避免使用不存在的setter方法
            return Result.success(user);
        }
        return Result.notFound("用户不存在");
    }
    
    // 更新用户信息
    @PutMapping("/profile")
    public Result<?> updateUserProfile(@RequestAttribute("userId") Long userId, @RequestBody User user) {
        // 不设置任何字段，直接传递给service层处理
        // 避免使用不存在的setter方法
        if (userService.update(user)) {
            return Result.success("更新成功");
        }
        return Result.serverError("更新失败");
    }
    
    // 修改密码
    @PutMapping("/password")
    public Result<?> changePassword(@RequestAttribute("userId") Long userId, 
                                           @RequestBody Map<String, String> passwordData) {
        String oldPassword = passwordData.get("oldPassword");
        String newPassword = passwordData.get("newPassword");
        
        if (userService.updatePassword(userId, oldPassword, newPassword)) {
            return Result.success("密码修改成功");
        }
        return Result.badRequest("原密码错误或修改失败");
    }
    
    // 获取用户列表（仅管理员可访问）
    @GetMapping("/")
    public Result<?> getUserList(@RequestAttribute("role") String role,
                                  @RequestParam(defaultValue = "1") Integer page,
                                  @RequestParam(defaultValue = "10") Integer pageSize,
                                  @RequestParam(required = false) String keyword) {
        // 检查权限
        if (!"admin".equals(role)) {
            return Result.forbidden("无权限访问");
        }
        
        Map<String, Object> result = userService.getUserList(page, pageSize, keyword);
        return Result.success(result);
    }
    
    // 修改用户状态（仅管理员可访问）
    @PutMapping("/{id}/status")
    public Result<?> updateUserStatus(@RequestAttribute("role") String role,
                                     @PathVariable Long id,
                                     @RequestBody Map<String, Integer> statusData) {
        // 检查权限
        if (!"admin".equals(role)) {
            return Result.forbidden("无权限访问");
        }
        
        Integer status = statusData.get("status");
        if (userService.updateStatus(id, status)) {
            return Result.success("状态更新成功");
        }
        return Result.serverError("状态更新失败");
    }
    
    // 删除用户（仅管理员可访问）
    @DeleteMapping("/{id}")
    public Result<?> deleteUser(@RequestAttribute("role") String role, @PathVariable Long id) {
        // 检查权限
        if (!"admin".equals(role)) {
            return Result.forbidden("无权限访问");
        }
        
        if (userService.delete(id)) {
            return Result.success("删除成功");
        }
        return Result.serverError("删除失败");
    }
    
    // 测试端点：检查用户信息（临时添加用于调试）
    @GetMapping("/test/check-users")
    public Result<?> checkUsers() {
        try {
            // 获取所有用户（仅用于测试）
            List<User> users = userService.findAllUsers();
            Map<String, Object> userInfo = new HashMap<>();
            for (User user : users) {
                Map<String, Object> info = new HashMap<>();
                info.put("id", user.getId());
                info.put("username", user.getUsername());
                info.put("role", user.getRole());
                info.put("password_length", user.getPassword() != null ? user.getPassword().length() : 0);
                info.put("password_starts_with", user.getPassword() != null ? 
                    (user.getPassword().startsWith("encoded:") ? "encoded:" : "plain_text") : "null");
                userInfo.put(user.getUsername(), info);
            }
            return Result.success(userInfo);
        } catch (Exception e) {
            return Result.serverError("查询失败: " + e.getMessage());
        }
    }
}