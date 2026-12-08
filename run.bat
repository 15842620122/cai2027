@echo off
chcp 65001 >nul
title 蔡美琪 - 项目启动（24001010120）

echo ============================================
echo   蔡美琪（24001010120）- 启动后端服务
echo   端口：9120
echo ============================================
echo.

cd /d "%~dp0backend"
start "cai-backend" cmd /k "node app.js"

echo 等待后端服务启动...
timeout /t 3 /nobreak >nul

echo.
echo 正在打开浏览器...
start http://localhost:9120

echo.
echo 后端服务已在新窗口运行，请勿关闭该窗口。
echo 关闭此窗口不会影响后端服务。
pause
