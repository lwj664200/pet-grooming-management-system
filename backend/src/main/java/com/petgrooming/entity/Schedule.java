package com.petgrooming.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.util.Date;

/**
 * 员工排班实体类
 */
@Data
@TableName("schedules")
public class Schedule {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long employeeId;
    private String employeeName;
    private Date workDate;
    private String shiftType; // morning, afternoon, full_day
    private String status; // available, busy, off
    private Integer maxAppointments;
    private Date createdAt;
    private Date updatedAt;
}