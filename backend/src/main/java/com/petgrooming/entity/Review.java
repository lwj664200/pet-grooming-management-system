package com.petgrooming.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.util.Date;

/**
 * 用户评价实体类
 */
@Data
@TableName("reviews")
public class Review {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long appointmentId;
    private Long customerId;
    private String customerName;
    private Long staffId;
    private String staffName;
    private Long petId;
    private String petName;
    private Integer rating; // 1-5星
    private String content;
    private String images; // 存储为JSON数组字符串
    private Integer status; // 0: 待审核, 1: 已发布, 2: 已拒绝
    private Date createdAt;
    private Date updatedAt;
}