package com.petgrooming.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

/**
 * 预约服务项目关联实体类
 */
@Data
@TableName("appointment_service_items")
public class AppointmentServiceItem {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long appointmentId;
    private Long serviceId;
    private String serviceName;
    private Double price;
    private Integer quantity;
}