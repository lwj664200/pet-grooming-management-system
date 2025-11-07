package com.petgrooming.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petgrooming.entity.Product;
import org.apache.ibatis.annotations.Mapper;
import java.util.List;

/**
 * 商品Mapper接口
 */
@Mapper
public interface ProductMapper extends BaseMapper<Product> {
    // 根据分类ID查询商品列表
    List<Product> findByCategoryId(Long categoryId);
    
    // 查询启用状态的商品列表
    List<Product> findByStatus(Integer status);
    
    // 根据商品名称模糊查询
    List<Product> findByNameLike(String name);
    
    // 查询库存预警商品
    List<Product> findLowStockProducts();
}