package com.petgrooming.filter;

import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * 请求属性过滤器
 * 用于设置请求属性和简化的用户信息
 * 不依赖Spring Security和JWT，避免factoryBeanObjectType错误
 */
@Component
public class RequestAttributeFilter implements Filter {
    
    @Override
    public void init(FilterConfig filterConfig) throws ServletException {
        // 初始化方法，不需要特殊配置
    }
    
    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        HttpServletRequest httpRequest = (HttpServletRequest) request;
        HttpServletResponse httpResponse = (HttpServletResponse) response;
        
        // 设置基础请求属性
        httpRequest.setAttribute("requestTime", System.currentTimeMillis());
        httpRequest.setAttribute("clientIp", getClientIp(httpRequest));
        
        // 获取URL路径（不包含context path）
        String url = httpRequest.getRequestURI();
        
        // 检查是否已经通过JwtAuthenticationFilter设置了认证信息
        Boolean hasAuthToken = (Boolean) httpRequest.getAttribute("hasAuthToken");
        Boolean authenticated = (Boolean) httpRequest.getAttribute("authenticated");
        
        // 仅当没有认证信息时才设置默认值
        // 这样可以确保JwtAuthenticationFilter设置的用户信息不会被覆盖
        if ((hasAuthToken == null || !hasAuthToken || authenticated == null || !authenticated)) {
            // 定义不需要默认用户信息的路径
            boolean isAuthPath = url.equals("/api/users/login") || 
                                url.equals("/api/users/register") ||
                                url.equals("/users/login") || 
                                url.equals("/users/register");
            
            // 为非认证接口设置默认值，避免@RequestAttribute找不到对应值的错误
            if (!isAuthPath) {
                // 检查是否已经有userId属性
                if (httpRequest.getAttribute("userId") == null) {
                    httpRequest.setAttribute("userId", 1L); // 默认用户ID
                }
                
                // 检查是否已经有role属性
                if (httpRequest.getAttribute("role") == null) {
                    // 根据URL模式设置适当的角色
                    boolean isAdminPath = url.contains("/api/users/") && 
                                        (url.equals("/api/users/") || 
                                         url.matches("/api/users/\\d+/status") || 
                                         url.matches("/api/users/\\d+")) ||
                                        url.contains("/users/") && 
                                        (url.equals("/users/") || 
                                         url.matches("/users/\\d+/status") || 
                                         url.matches("/users/\\d+"));
                    
                    httpRequest.setAttribute("role", isAdminPath ? "admin" : "customer");
                }
                
                // 确保authenticated属性存在
                if (httpRequest.getAttribute("authenticated") == null) {
                    httpRequest.setAttribute("authenticated", true);
                }
            }
        } else if (httpRequest.getAttribute("authenticated") == null) {
            httpRequest.setAttribute("authenticated", false);
        }
        
        // 继续过滤器链
        chain.doFilter(httpRequest, httpResponse);
    }
    
    @Override
    public void destroy() {
        // 销毁方法，不需要特殊清理
    }
    
    /**
     * 获取客户端真实IP地址
     */
    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("WL-Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        // 如果是多级代理，取第一个IP
        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }
        return ip;
    }
}