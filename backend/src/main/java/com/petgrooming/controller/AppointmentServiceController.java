package com.petgrooming.controller;

import com.petgrooming.common.Result;
import com.petgrooming.entity.AppointmentService;
import com.petgrooming.service.AppointmentServiceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * 预约服务Controller
 */
@RestController
@RequestMapping("/api/appointment-services")
public class AppointmentServiceController {

    @Autowired
    private AppointmentServiceService appointmentServiceService;

    /**
     * 获取所有启用的服务列表
     * @return 服务列表
     */
    @GetMapping
    public Result<?> getServices() {
        List<AppointmentService> services = appointmentServiceService.findByStatus(1);
        return Result.success(services);
    }

    /**
     * 获取所有服务（包括禁用状态），仅管理员可访问
     * @return 所有服务列表
     */
    @GetMapping("/all")
    public Result<?> getAllServices() {
        List<AppointmentService> services = appointmentServiceService.findAll();
        return Result.success(services);
    }
}