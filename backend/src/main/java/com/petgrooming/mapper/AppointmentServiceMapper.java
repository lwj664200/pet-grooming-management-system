package com.petgrooming.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petgrooming.entity.AppointmentService;
import org.apache.ibatis.annotations.Mapper;
import java.util.List;

/**
 * 预约服务Mapper接口
 */
@Mapper
public interface AppointmentServiceMapper extends BaseMapper<AppointmentService> {
    // 查询启用状态的服务列表
    List<AppointmentService> findByStatus(Integer status);
    
    // 根据排序字段升序查询
    List<AppointmentService> findOrderBySortAsc();
}