package com.petgrooming.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.util.Date;

/**
 * 库存变动记录实体类
 */
@Data
@TableName("inventory_records")
public class InventoryRecord {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long productId;
    private String productName;
    private Integer quantity;
    private Double unitPrice;
    private Double totalAmount;
    private String type; // in: 入库, out: 出库
    private String usageType; // service: 服务使用, sale: 销售, internal: 内部使用
    private Long relatedId; // 关联的服务单或销售单ID
    private Long operatorId;
    private String operatorName;
    private String remark;
    private Date createdAt;
}