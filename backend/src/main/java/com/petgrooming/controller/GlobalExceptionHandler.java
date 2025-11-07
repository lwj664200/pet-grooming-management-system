package com.petgrooming.controller;

import java.util.HashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
// 暂时注释掉Spring Security相关导入
// import org.springframework.security.authentication.BadCredentialsException;
// import org.springframework.security.authentication.DisabledException;
// import org.springframework.security.authentication.LockedException;
// import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.NoHandlerFoundException;
import java.util.NoSuchElementException;

/**
 * 全局异常处理器
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    // 处理通用异常
    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> handleGlobalException(Exception ex, WebRequest request) {
        ex.printStackTrace(); // 记录异常堆栈信息
        Map<String, Object> body = new HashMap<>();
        body.put("code", 500);
        body.put("message", "服务器内部错误：" + ex.getMessage());
        return new ResponseEntity<>(body, HttpStatus.INTERNAL_SERVER_ERROR);
    }

    // 处理请求参数验证异常
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<?> handleValidationExceptions(MethodArgumentNotValidException ex, WebRequest request) {
        StringBuilder errorMessage = new StringBuilder();
        ex.getBindingResult().getAllErrors().forEach(error -> {
            errorMessage.append(error.getDefaultMessage()).append("; ");
        });
        Map<String, Object> body = new HashMap<>();
        body.put("code", 400);
        body.put("message", "请求参数验证失败：" + errorMessage.toString());
        return new ResponseEntity<>(body, HttpStatus.BAD_REQUEST);
    }

    // 暂时注释掉Spring Security相关的异常处理方法
    /*
    // 处理认证失败异常
    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<?> handleBadCredentialsException(BadCredentialsException ex, WebRequest request) {
        Map<String, Object> body = new HashMap<>();
        body.put("code", 401);
        body.put("message", "用户名或密码错误");
        return new ResponseEntity<>(body, HttpStatus.UNAUTHORIZED);
    }

    // 处理用户不存在异常
    @ExceptionHandler(UsernameNotFoundException.class)
    public ResponseEntity<?> handleUsernameNotFoundException(UsernameNotFoundException ex, WebRequest request) {
        Map<String, Object> body = new HashMap<>();
        body.put("code", 401);
        body.put("message", "用户不存在");
        return new ResponseEntity<>(body, HttpStatus.UNAUTHORIZED);
    }

    // 处理用户禁用异常
    @ExceptionHandler(DisabledException.class)
    public ResponseEntity<?> handleDisabledException(DisabledException ex, WebRequest request) {
        Map<String, Object> body = new HashMap<>();
        body.put("code", 403);
        body.put("message", "用户已被禁用");
        return new ResponseEntity<>(body, HttpStatus.FORBIDDEN);
    }

    // 处理用户锁定异常
    @ExceptionHandler(LockedException.class)
    public ResponseEntity<?> handleLockedException(LockedException ex, WebRequest request) {
        Map<String, Object> body = new HashMap<>();
        body.put("code", 403);
        body.put("message", "用户已被锁定");
        return new ResponseEntity<>(body, HttpStatus.FORBIDDEN);
    }
    */
    
    // 处理资源不存在异常
    @ExceptionHandler(NoSuchElementException.class)
    public ResponseEntity<?> handleNoSuchElementException(NoSuchElementException ex, WebRequest request) {
        Map<String, Object> body = new HashMap<>();
        body.put("code", 404);
        body.put("message", "请求的资源不存在");
        return new ResponseEntity<>(body, HttpStatus.NOT_FOUND);
    }
    
    // 处理404异常
    @ExceptionHandler(NoHandlerFoundException.class)
    public ResponseEntity<?> handleNoHandlerFoundException(NoHandlerFoundException ex, WebRequest request) {
        Map<String, Object> body = new HashMap<>();
        body.put("code", 404);
        body.put("message", "请求的接口不存在");
        return new ResponseEntity<>(body, HttpStatus.NOT_FOUND);
    }
    
    // 处理空指针异常
    @ExceptionHandler(NullPointerException.class)
    public ResponseEntity<?> handleNullPointerException(NullPointerException ex, WebRequest request) {
        ex.printStackTrace();
        Map<String, Object> body = new HashMap<>();
        body.put("code", 500);
        body.put("message", "程序内部错误：空指针异常");
        return new ResponseEntity<>(body, HttpStatus.INTERNAL_SERVER_ERROR);
    }
    
    // 处理类型转换异常
    @ExceptionHandler(ClassCastException.class)
    public ResponseEntity<?> handleClassCastException(ClassCastException ex, WebRequest request) {
        ex.printStackTrace();
        Map<String, Object> body = new HashMap<>();
        body.put("code", 500);
        body.put("message", "程序内部错误：类型转换异常");
        return new ResponseEntity<>(body, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}