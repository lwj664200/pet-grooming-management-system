package com.petgrooming.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.util.Date;

/**
 * 员工实体类
 */
@Data
@TableName("employees")
public class Employee {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String name;
    private String phone;
    private String email;
    private String position;
    private String skillLevel; // junior, senior, expert
    private String petTypes; // 存储为JSON数组字符串
    private String status; // active, inactive
    private Date hireDate;
    private String avatar;
    private Date createdAt;
    private Date updatedAt;
}