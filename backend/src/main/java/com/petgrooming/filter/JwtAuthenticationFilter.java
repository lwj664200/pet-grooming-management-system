package com.petgrooming.filter;

import com.petgrooming.util.JwtUtils;
import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * JWT认证过滤器
 * 从请求头中提取JWT令牌并验证，设置用户信息到请求属性中
 */
@Component
public class JwtAuthenticationFilter implements Filter {
    
    @Autowired
    private JwtUtils jwtUtils;
    
    @Override
    public void init(FilterConfig filterConfig) throws ServletException {
        // 初始化方法，不需要特殊配置
    }

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        HttpServletRequest httpRequest = (HttpServletRequest) request;
        HttpServletResponse httpResponse = (HttpServletResponse) response;
        
        // 获取原始令牌
        String authorizationHeader = httpRequest.getHeader("Authorization");
        String token = null;
        
        // 处理不同格式的令牌
        if (authorizationHeader != null) {
            // 格式1: Bearer xxx (前端使用的格式)
            if (authorizationHeader.startsWith("Bearer ")) {
                token = authorizationHeader.substring(7);
            }
            // 格式2: simple:xxx (后端生成的格式)
            else if (authorizationHeader.startsWith("simple:")) {
                token = authorizationHeader;
            }
            // 格式3: 直接是令牌内容
            else {
                token = authorizationHeader;
            }
        }
        
        // 验证令牌并提取用户信息
        if (token != null && jwtUtils.validateToken(token)) {
            Long userId = jwtUtils.getUserIdFromToken(token);
            String username = jwtUtils.getUsernameFromToken(token);
            String role = jwtUtils.getRoleFromToken(token);
            
            if (userId != null && username != null) {
                // 将用户信息设置到请求属性中
                httpRequest.setAttribute("userId", userId);
                httpRequest.setAttribute("username", username);
                httpRequest.setAttribute("role", role != null ? role : "user");
                httpRequest.setAttribute("authenticated", true);
                httpRequest.setAttribute("hasAuthToken", true);
            }
        } else {
            // 未认证时也设置基本属性
            httpRequest.setAttribute("authenticated", false);
            httpRequest.setAttribute("hasAuthToken", false);
        }
        
        // 继续过滤器链
        chain.doFilter(httpRequest, httpResponse);
    }
    
    @Override
    public void destroy() {
        // 销毁方法，不需要特殊清理
    }
}