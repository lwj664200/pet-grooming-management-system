package com.petgrooming.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.util.Date;

/**
 * 商品实体类
 */
@Data
@TableName("products")
public class Product {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String name;
    private Long categoryId;
    private String categoryName;
    private String unit;
    private Double price;
    private Double cost;
    private Integer currentStock;
    private Integer minStock;
    private String description;
    private String image;
    private Integer status; // 0: 禁用, 1: 启用
    private String barCode;
    private String supplier;
    private Date createdAt;
    private Date updatedAt;
}