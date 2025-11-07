package com.petgrooming.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.util.Date;

/**
 * 宠物实体类
 */
@Data
@TableName("pets")
public class Pet {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String name;
    private Long customerId;
    private String customerName;
    private String type; // dog, cat, other
    private String breed;
    private Integer age;
    private String gender; // male, female
    private Double weight;
    private String furColor;
    private String personality;
    private String allergies;
    private String specialNotes;
    private String avatar;
    private String photos; // 存储为JSON字符串
    private Date createdAt;
    private Date updatedAt;
}