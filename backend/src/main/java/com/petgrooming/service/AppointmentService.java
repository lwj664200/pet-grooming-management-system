package com.petgrooming.service;

import com.petgrooming.entity.Appointment;
import java.util.Date;
import java.util.List;

/**
 * 预约Service接口
 */
public interface AppointmentService {
    // 根据ID查询预约
    Appointment findById(Long id);
    
    // 根据客户ID查询预约列表
    List<Appointment> findByCustomerId(Long customerId);
    
    // 根据员工ID查询预约列表
    List<Appointment> findByStaffId(Long staffId);
    
    // 根据日期查询预约列表
    List<Appointment> findByDate(Date date);
    
    // 保存预约
    boolean save(Appointment appointment);
    
    // 更新预约
    boolean update(Appointment appointment);
    
    // 取消预约
    boolean cancel(Long id);
    
    // 完成预约
    boolean complete(Long id);
    
    // 查询员工在指定时间段内的预约
    List<Appointment> findByStaffTimeRange(Long staffId, Date startTime, Date endTime);
    
    // 根据状态查询预约列表
    List<Appointment> findByStatus(String status);
}