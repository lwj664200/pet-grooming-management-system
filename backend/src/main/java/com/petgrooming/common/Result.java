package com.petgrooming.common;

import java.io.Serializable;

/**
 * 通用响应类
 */
public class Result<T> implements Serializable {
    private static final long serialVersionUID = 1L;
    
    public Integer code; // 状态码：200-成功，400-失败，500-服务器错误
    public String message; // 响应消息
    public T data; // 响应数据
    public boolean success; // 是否成功
    
    // 成功响应
    public static <T> Result<T> success(T data) {
        Result<T> result = new Result<>();
        result.code = 200;
        result.message = "success";
        result.data = data;
        result.success = true;
        return result;
    }
    
    // 成功响应（无数据）
    public static <T> Result<T> success() {
        return success(null);
    }
    
    // 失败响应
    public static <T> Result<T> error(Integer code, String message) {
        Result<T> result = new Result<>();
        result.code = code;
        result.message = message;
        result.data = null;
        result.success = false;
        return result;
    }
    
    // 参数错误
    public static <T> Result<T> badRequest(String message) {
        return error(400, message);
    }
    
    // 未授权
    public static <T> Result<T> unauthorized(String message) {
        Result<T> result = new Result<>();
        result.code = 401;
        result.message = message;
        result.data = null;
        result.success = false;
        return result;
    }
    
    // 禁止访问
    public static <T> Result<T> forbidden(String message) {
        return error(403, message);
    }
    
    // 未找到
    public static <T> Result<T> notFound(String message) {
        return error(404, message);
    }
    
    // 服务器错误
    public static <T> Result<T> serverError(String message) {
        return error(500, message);
    }
}