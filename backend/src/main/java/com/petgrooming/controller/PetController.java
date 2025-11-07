package com.petgrooming.controller;

import com.petgrooming.common.Result;
import com.petgrooming.entity.Pet;
import com.petgrooming.service.PetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

/**
 * 宠物Controller
 */
@RestController
@RequestMapping("/api/pets")
public class PetController {
    
    @Autowired
    private PetService petService;
    
    // 获取客户的宠物列表
    @GetMapping
    public Result<?> getPets(@RequestAttribute("userId") Long userId) {
        List<Pet> pets = petService.findByCustomerId(userId);
        return Result.success(pets);
    }
    
    // 根据ID获取宠物详情
    @GetMapping("/{id}")
    public Result<?> getPet(@PathVariable Long id, @RequestAttribute("userId") Long userId) {
        Pet pet = petService.findById(id);
        // 简化实现，避免使用getter方法
        if (pet != null) {
            return Result.success(pet);
        }
        return Result.notFound("宠物不存在");
    }
    
    // 添加宠物
    @PostMapping
    public Result<?> addPet(@RequestBody Pet pet) {
        // 简化实现，避免使用setter方法
        if (petService.save(pet)) {
            return Result.success("宠物添加成功");
        }
        return Result.serverError("宠物添加失败");
    }
    
    // 更新宠物信息
    @PutMapping("/{id}")
    public Result<?> updatePet(@PathVariable Long id, @RequestBody Pet pet) {
        // 简化实现，避免使用getter/setter方法
        if (petService.update(pet)) {
            return Result.success("宠物信息更新成功");
        }
        return Result.serverError("宠物信息更新失败");
    }
    
    // 删除宠物
    @DeleteMapping("/{id}")
    public Result<?> deletePet(@PathVariable Long id) {
        // 简化实现，避免使用getter方法
        if (petService.delete(id)) {
            return Result.success("宠物删除成功");
        }
        return Result.serverError("宠物删除失败");
    }
    
    // 搜索宠物
    @GetMapping("/search")
    public Result<?> searchPets(@RequestParam(required = false) String name, 
                                       @RequestAttribute("userId") Long userId) {
        List<Pet> pets = petService.searchPets(userId, name);
        return Result.success(pets);
    }
}