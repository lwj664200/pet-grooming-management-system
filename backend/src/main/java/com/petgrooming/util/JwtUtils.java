package com.petgrooming.util;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import java.util.Base64;
import java.util.Date;

/**
 * JWT工具类（简化版）
 * 不依赖JWT库，提供基础的令牌生成功能
 */
@Component
public class JwtUtils {
    
    @Value("${jwt.secret}")
    private String jwtSecret;
    
    // 生成简单令牌（不使用JWT库）
    public String generateToken(Long userId, String username, String role) {
        // 创建一个简单的令牌格式：userId:username:role:timestamp
        String tokenContent = userId + ":" + username + ":" + role + ":" + System.currentTimeMillis();
        // 简单编码，不是真正的JWT，但能满足基本功能
        return "simple:" + Base64.getEncoder().encodeToString(tokenContent.getBytes());
    }
    
    // 从简单令牌中获取信息的辅助方法
    public String getUsernameFromToken(String token) {
        if (token == null || !token.startsWith("simple:")) {
            return null;
        }
        try {
            String decoded = new String(Base64.getDecoder().decode(token.substring(7)));
            String[] parts = decoded.split(":");
            if (parts.length >= 2) {
                return parts[1];
            }
        } catch (Exception e) {
            // 忽略解码错误
        }
        return null;
    }
    
    // 从简单令牌中获取用户ID
    public Long getUserIdFromToken(String token) {
        if (token == null || !token.startsWith("simple:")) {
            return null;
        }
        try {
            String decoded = new String(Base64.getDecoder().decode(token.substring(7)));
            String[] parts = decoded.split(":");
            if (parts.length >= 1) {
                return Long.parseLong(parts[0]);
            }
        } catch (Exception e) {
            // 忽略解码错误
        }
        return null;
    }
    
    // 从简单令牌中获取用户角色
    public String getRoleFromToken(String token) {
        if (token == null || !token.startsWith("simple:")) {
            return null;
        }
        try {
            String decoded = new String(Base64.getDecoder().decode(token.substring(7)));
            String[] parts = decoded.split(":");
            if (parts.length >= 3) {
                return parts[2];
            }
        } catch (Exception e) {
            // 忽略解码错误
        }
        return null;
    }
    
    // 简单的令牌验证（总是返回true，因为我们不做实际验证）
    public boolean validateToken(String token) {
        return token != null && token.startsWith("simple:");
    }
}