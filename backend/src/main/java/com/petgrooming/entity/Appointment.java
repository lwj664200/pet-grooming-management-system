package com.petgrooming.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.util.Date;

/**
 * 预约实体类
 */
@Data
@TableName("appointments")
public class Appointment {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long customerId;
    private String customerName;
    private Long petId;
    private String petName;
    private String petType;
    private String petBreed;
    private String services; // 存储为JSON数组字符串
    private Date appointmentDate;
    private String appointmentTime;
    private Integer duration;
    private Long staffId;
    private String staffName;
    private String status; // pending, confirmed, in_service, completed, cancelled
    private String notes;
    private Date createdAt;
    private Date updatedAt;
    private String createdBy;
    private String updatedBy;
    private Date serviceStartedAt;
    private Date serviceEndedAt;
    private Integer actualDuration;
    private String cancelReason;
}