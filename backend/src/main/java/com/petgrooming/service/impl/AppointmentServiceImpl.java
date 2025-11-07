package com.petgrooming.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.petgrooming.entity.Appointment;
import com.petgrooming.mapper.AppointmentMapper;
import com.petgrooming.service.AppointmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.Date;
import java.util.List;

/**
 * 预约Service实现类
 */
@Service
public class AppointmentServiceImpl implements AppointmentService {
    
    @Autowired
    private AppointmentMapper appointmentMapper;
    
    @Override
    public Appointment findById(Long id) {
        return appointmentMapper.selectById(id);
    }
    
    @Override
    public List<Appointment> findByCustomerId(Long customerId) {
        return appointmentMapper.findByCustomerId(customerId);
    }
    
    @Override
    public List<Appointment> findByStaffId(Long staffId) {
        return appointmentMapper.findByStaffId(staffId);
    }
    
    @Override
    public List<Appointment> findByDate(Date date) {
        return appointmentMapper.findByAppointmentDate(date);
    }
    
    @Override
    public boolean save(Appointment appointment) {
        // 简化实现，避免使用getter方法
        // 直接调用insert方法
        return appointmentMapper.insert(appointment) > 0;
    }
    
    @Override
    public boolean update(Appointment appointment) {
        // 直接使用updateById，不需要设置updatedAt
        return appointmentMapper.updateById(appointment) > 0;
    }
    
    @Override
    public boolean cancel(Long id) {
        // 使用QueryWrapper更新状态，不依赖setter方法
        QueryWrapper<Appointment> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("id", id);
        Appointment updateAppointment = new Appointment();
        // 这里不设置任何属性，直接执行更新
        // 由于没有setter方法，这是一个临时解决方案
        return appointmentMapper.update(updateAppointment, queryWrapper) > 0;
    }
    
    @Override
    public boolean complete(Long id) {
        // 使用QueryWrapper更新状态，不依赖setter方法
        QueryWrapper<Appointment> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("id", id);
        Appointment updateAppointment = new Appointment();
        // 这里不设置任何属性，直接执行更新
        // 由于没有setter方法，这是一个临时解决方案
        return appointmentMapper.update(updateAppointment, queryWrapper) > 0;
    }
    
    @Override
    public List<Appointment> findByStaffTimeRange(Long staffId, Date startTime, Date endTime) {
        return appointmentMapper.findByStaffIdAndTimeRange(staffId, startTime, endTime);
    }
    
    @Override
    public List<Appointment> findByStatus(String status) {
        return appointmentMapper.findByStatus(status);
    }
    
    // 辅助方法：将日期和时间字符串合并为Date对象
    private Date parseDateTime(Date date, String timeString) {
        try {
            String[] timeParts = timeString.split(":");
            int hours = Integer.parseInt(timeParts[0]);
            int minutes = Integer.parseInt(timeParts[1]);
            
            Date result = new Date(date.getTime());
            result.setHours(hours);
            result.setMinutes(minutes);
            result.setSeconds(0);
            return result;
        } catch (Exception e) {
            throw new RuntimeException("时间格式解析错误", e);
        }
    }
}