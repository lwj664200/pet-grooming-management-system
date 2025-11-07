package com.petgrooming.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.util.Date;

/**
 * 宠物疫苗记录实体类
 */
@Data
@TableName("vaccine_records")
public class VaccineRecord {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long petId;
    private String vaccineName;
    private Date vaccinationDate;
    private Date nextVaccinationDate;
    private String doctor;
    private String notes;
    private Date createdAt;
}