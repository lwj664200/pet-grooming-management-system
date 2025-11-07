package com.petgrooming.service.impl;

import com.petgrooming.entity.User;
import com.petgrooming.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
// 暂时注释掉Spring Security相关导入
// import org.springframework.security.core.authority.SimpleGrantedAuthority;
// import org.springframework.security.core.userdetails.UserDetails;
// import org.springframework.security.core.userdetails.UserDetailsService;
// import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import java.util.Collections;

/**
 * UserDetailsService实现类
 * 暂时注释掉Spring Security相关功能
 */
// 暂时注释掉@Service，以避免依赖Spring Security
// @Service
public class UserDetailsServiceImpl {/* implements UserDetailsService {*/
    
    @Autowired
    private UserService userService;
    
    // 暂时注释掉Spring Security相关方法
    /*@Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userService.findByUsername(username);
        if (user == null) {
            throw new UsernameNotFoundException("用户不存在");
        }
        
        // 设置用户权限
        SimpleGrantedAuthority authority = new SimpleGrantedAuthority("ROLE_" + user.getRole().toUpperCase());
        
        return new org.springframework.security.core.userdetails.User(
                user.getUsername(),
                user.getPassword(),
                user.getStatus() == 1,
                true,
                true,
                true,
                Collections.singletonList(authority)
        );
    }*/
}