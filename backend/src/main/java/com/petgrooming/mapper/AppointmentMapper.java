package com.petgrooming.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petgrooming.entity.Appointment;
import org.apache.ibatis.annotations.Mapper;
import java.util.Date;
import java.util.List;

/**
 * 预约Mapper接口
 */
@Mapper
public interface AppointmentMapper extends BaseMapper<Appointment> {
    // 根据客户ID查询预约列表
    List<Appointment> findByCustomerId(Long customerId);
    
    // 根据员工ID查询预约列表
    List<Appointment> findByStaffId(Long staffId);
    
    // 根据预约日期查询预约列表
    List<Appointment> findByAppointmentDate(Date date);
    
    // 查询员工在指定日期和时间范围内的预约
    List<Appointment> findByStaffIdAndTimeRange(Long staffId, Date startTime, Date endTime);
    
    // 根据状态查询预约列表
    List<Appointment> findByStatus(String status);
}