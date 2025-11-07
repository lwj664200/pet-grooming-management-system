package com.petgrooming.mapper;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petgrooming.entity.User;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

/**
 * 用户Mapper接口
 */
@Mapper
public interface UserMapper extends BaseMapper<User> {
    // 根据用户名查询用户
    User findByUsername(String username);
    
    // 根据用户角色查询用户列表
    List<User> findByRole(String role);
    
    // 分页查询用户列表
    List<User> selectPage(@Param("ew") QueryWrapper<User> queryWrapper, 
                         @Param("offset") int offset, 
                         @Param("limit") int limit);
    
    // 查询用户总数
    long count(@Param("ew") QueryWrapper<User> queryWrapper);
}