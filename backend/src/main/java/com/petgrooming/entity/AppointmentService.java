package com.petgrooming.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

/**
 * 预约服务项目实体类
 */
@Data
@TableName("appointment_services")
public class AppointmentService {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String name;
    private Double price;
    private Integer duration; // 服务时长（分钟）
    private String description;
    private Integer status; // 0: 禁用, 1: 启用
    private Integer sort; // 排序字段
}