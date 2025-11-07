package com.petgrooming.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

/**
 * 跨域配置类
 * 用于配置前端与后端之间的跨域请求
 */
@Configuration
public class CorsConfig {

    @Bean("corsFilter")
    public CorsFilter corsFilter() {
        // 创建CORS配置对象
        CorsConfiguration config = new CorsConfiguration();
        
        // 设置允许的来源，指定具体的前端地址
        config.addAllowedOrigin("http://localhost:5174");
        
        // 设置允许的请求方法
        config.addAllowedMethod("GET");
        config.addAllowedMethod("POST");
        config.addAllowedMethod("PUT");
        config.addAllowedMethod("DELETE");
        config.addAllowedMethod("OPTIONS");
        
        // 设置允许的请求头
        config.addAllowedHeader("*");
        
        // 允许携带认证信息（如cookie、token等）
        config.setAllowCredentials(true);
        
        // 设置预检请求的有效期（秒）
        config.setMaxAge(3600L);
        
        // 创建CORS源配置对象
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        
        // 为所有URL注册CORS配置
        source.registerCorsConfiguration("/**", config);
        
        // 创建并返回CORS过滤器
        return new CorsFilter(source);
    }
}