package com.petgrooming.service;

import com.petgrooming.entity.Pet;
import java.util.List;

/**
 * 宠物Service接口
 */
public interface PetService {
    // 根据ID查询宠物
    Pet findById(Long id);
    
    // 根据客户ID查询宠物列表
    List<Pet> findByCustomerId(Long customerId);
    
    // 保存宠物
    boolean save(Pet pet);
    
    // 更新宠物
    boolean update(Pet pet);
    
    // 删除宠物
    boolean delete(Long id);
    
    // 根据客户ID和宠物名称模糊查询
    List<Pet> searchPets(Long customerId, String name);
}