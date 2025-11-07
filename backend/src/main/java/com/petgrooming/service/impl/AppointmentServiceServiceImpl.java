package com.petgrooming.service.impl;

import com.petgrooming.entity.AppointmentService;
import com.petgrooming.mapper.AppointmentServiceMapper;
import com.petgrooming.service.AppointmentServiceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.Date;
import java.util.List;

/**
 * 预约服务Service实现类
 */
@Service
public class AppointmentServiceServiceImpl implements AppointmentServiceService {

    @Autowired
    private AppointmentServiceMapper appointmentServiceMapper;

    @Override
    public AppointmentService findById(Long id) {
        return appointmentServiceMapper.selectById(id);
    }

    @Override
    public List<AppointmentService> findByStatus(Integer status) {
        return appointmentServiceMapper.findByStatus(status);
    }

    @Override
    public List<AppointmentService> findAll() {
        return appointmentServiceMapper.selectList(null);
    }

    @Override
    public boolean save(AppointmentService service) {
        return appointmentServiceMapper.insert(service) > 0;
    }

    @Override
    public boolean update(AppointmentService service) {
        return appointmentServiceMapper.updateById(service) > 0;
    }

    @Override
    public boolean delete(Long id) {
        return appointmentServiceMapper.deleteById(id) > 0;
    }

    @Override
    public List<AppointmentService> findOrderBySortAsc() {
        return appointmentServiceMapper.findOrderBySortAsc();
    }
}