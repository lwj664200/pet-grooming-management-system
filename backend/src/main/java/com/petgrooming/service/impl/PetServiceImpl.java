package com.petgrooming.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.petgrooming.entity.Pet;
import com.petgrooming.mapper.PetMapper;
import com.petgrooming.service.PetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.Date;
import java.util.List;

/**
 * 宠物Service实现类
 */
@Service
public class PetServiceImpl implements PetService {
    
    @Autowired
    private PetMapper petMapper;
    
    @Override
    public Pet findById(Long id) {
        return petMapper.selectById(id);
    }
    
    @Override
    public List<Pet> findByCustomerId(Long customerId) {
        return petMapper.findByCustomerId(customerId);
    }
    
    @Override
    public boolean save(Pet pet) {
        // 简化实现，避免使用setter方法
        return petMapper.insert(pet) > 0;
    }
    
    @Override
    public boolean update(Pet pet) {
        // 简化实现，避免使用setter方法
        return petMapper.updateById(pet) > 0;
    }
    
    @Override
    public boolean delete(Long id) {
        return petMapper.deleteById(id) > 0;
    }
    
    @Override
    public List<Pet> searchPets(Long customerId, String name) {
        if (name != null && !name.isEmpty()) {
            return petMapper.findByCustomerIdAndNameLike(customerId, "%" + name + "%");
        }
        return findByCustomerId(customerId);
    }
}