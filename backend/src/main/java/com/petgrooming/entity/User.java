package com.petgrooming.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.util.Date;

/**
 * 用户实体类
 */
@Data
@TableName("users")
public class User {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String username;
    private String password;
    private String name;
    private String role; // admin, staff, customer
    private String avatar;
    private String phone;
    private String email;
    private Date lastLogin;
    private Date createdAt;
    private Date updatedAt;
    private Integer status; // 0: 禁用, 1: 启用
}