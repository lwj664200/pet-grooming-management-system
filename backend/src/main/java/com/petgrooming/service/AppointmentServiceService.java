package com.petgrooming.service;

import com.petgrooming.entity.AppointmentService;
import java.util.List;

/**
 * 预约服务Service接口
 */
public interface AppointmentServiceService {
    // 根据ID查询服务
    AppointmentService findById(Long id);
    
    // 根据状态查询服务列表
    List<AppointmentService> findByStatus(Integer status);
    
    // 查询所有服务
    List<AppointmentService> findAll();
    
    // 保存服务
    boolean save(AppointmentService service);
    
    // 更新服务
    boolean update(AppointmentService service);
    
    // 删除服务
    boolean delete(Long id);
    
    // 根据排序字段升序查询启用的服务
    List<AppointmentService> findOrderBySortAsc();
}