package com.petgrooming.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petgrooming.entity.Pet;
import org.apache.ibatis.annotations.Mapper;
import java.util.List;

/**
 * 宠物Mapper接口
 */
@Mapper
public interface PetMapper extends BaseMapper<Pet> {
    // 根据客户ID查询宠物列表
    List<Pet> findByCustomerId(Long customerId);
    
    // 根据宠物类型查询宠物列表
    List<Pet> findByType(String type);
    
    // 根据客户ID和宠物名称模糊查询
    List<Pet> findByCustomerIdAndNameLike(Long customerId, String name);
}