package com.petgrooming.config;

import com.petgrooming.filter.JwtAuthenticationFilter;
import com.petgrooming.filter.RequestAttributeFilter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * 过滤器配置类
 */
@Configuration
public class FilterConfig {
    
    @Autowired
    private JwtAuthenticationFilter jwtAuthenticationFilter;
    
    @Autowired
    private RequestAttributeFilter requestAttributeFilter;
    
    // 注册JWT认证过滤器
    @Bean
    public FilterRegistrationBean<JwtAuthenticationFilter> jwtFilterRegistration() {
        FilterRegistrationBean<JwtAuthenticationFilter> registrationBean = new FilterRegistrationBean<>();
        registrationBean.setFilter(jwtAuthenticationFilter);
        registrationBean.addUrlPatterns("/*");
        registrationBean.setOrder(1); // 设置过滤器执行顺序
        return registrationBean;
    }
    
    // 注册请求属性过滤器
    @Bean
    public FilterRegistrationBean<RequestAttributeFilter> requestAttributeFilterRegistration() {
        FilterRegistrationBean<RequestAttributeFilter> registrationBean = new FilterRegistrationBean<>();
        registrationBean.setFilter(requestAttributeFilter);
        registrationBean.addUrlPatterns("/*");
        registrationBean.setOrder(2); // 在JWT过滤器之后执行
        return registrationBean;
    }
}