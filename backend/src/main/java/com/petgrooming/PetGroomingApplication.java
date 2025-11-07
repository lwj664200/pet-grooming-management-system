package com.petgrooming;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 宠物美容店管理系统后端应用主类
 */
// 禁用Spring Security的自动配置以避免factoryBeanObjectType错误
@SpringBootApplication(exclude = {
        org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration.class,
        org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration.class,
        org.springframework.boot.autoconfigure.security.servlet.SecurityFilterAutoConfiguration.class
})
@MapperScan("com.petgrooming.mapper")
public class PetGroomingApplication {

    public static void main(String[] args) {
        try {
            // 移除系统属性设置，避免与注解配置冲突
            SpringApplication.run(PetGroomingApplication.class, args);
        } catch (Exception e) {
            System.err.println("=== 应用启动失败，详细错误信息 ===");
            e.printStackTrace();
            
            // 获取完整的异常链
            System.err.println("\n=== 完整异常链 ===");
            Throwable current = e;
            int level = 0;
            while (current != null) {
                System.err.println("\n--- 异常级别 " + level + " ---");
                System.err.println("类型: " + current.getClass().getName());
                System.err.println("消息: " + current.getMessage());
                System.err.println("堆栈:");
                current.printStackTrace();
                current = current.getCause();
                level++;
            }
            
            throw e; // 重新抛出以保持原有行为
        }
    }

}