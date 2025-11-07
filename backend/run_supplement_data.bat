@echo off

:: 宠物美容店管理系统 - 补充数据执行脚本
:: 使用说明：
:: 1. 确保MySQL服务已启动
:: 2. 根据实际情况修改下方的数据库连接参数
:: 3. 双击运行此脚本即可执行补充数据

:: 数据库连接参数
set DB_HOST=localhost
set DB_PORT=3306
set DB_USER=root
set DB_PASSWORD=123456
set DB_NAME=penss

:: 补充数据SQL文件路径
set SQL_FILE_PATH=%~dp0supplement_data.sql

:: 显示操作信息
echo 正在执行宠物美容店管理系统补充数据...
echo 数据库: %DB_NAME%
echo 主机: %DB_HOST%:%DB_PORT%
echo 用户: %DB_USER%
echo SQL文件: %SQL_FILE_PATH%
echo.

:: 执行SQL文件
mysql -h %DB_HOST% -P %DB_PORT% -u %DB_USER% -p%DB_PASSWORD% %DB_NAME% < "%SQL_FILE_PATH%"

:: 检查执行结果
if %ERRORLEVEL% equ 0 (
    echo.
    echo =================================================
    echo 补充数据执行成功！
    echo =================================================
    echo 账号信息：
    echo 管理员账号: admin/admin123, admin2/admin2, manager/manager
    echo 员工账号: staff1/staff1, staff2/staff2, staff3/staff3, staff4/staff4
    echo 客户账号: customer1~customer8 对应的密码为各自的用户名
    echo =================================================
) else (
    echo.
    echo =================================================
    echo 补充数据执行失败！请检查数据库连接信息和SQL文件是否正确。
    echo =================================================
)

:: 暂停以查看结果
pause