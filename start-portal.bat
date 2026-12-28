@echo off
setlocal EnableDelayedExpansion
chcp 65001 >nul

:: ============================================================
::  start-portal.bat - Spec Kit Guide (POC)
::  Subida do servidor HTTP local (Python) com poucos cliques
::  Repositorio rodando no WSL (Ubuntu); navegador abre no Windows
:: ============================================================

set "PORTA=8080"
set "TITULO=Spec Kit Guide - Servidor Local"

echo.
echo ============================================================
echo   %TITULO%
echo ============================================================
echo.

:: --- 1. Verifica se o WSL esta disponivel ---
where wsl.exe >nul 2>&1
if errorlevel 1 goto :erro_wsl
echo [OK] WSL detectado.

:: --- 2. Diretorio do repositorio (Windows) ---
set "DIR_WIN=%~dp0"
if "%DIR_WIN:~-1%"=="\" set "DIR_WIN=%DIR_WIN:~0,-1%"
echo Diretorio do repositorio (Windows): %DIR_WIN%

:: --- 3. Converte o caminho para WSL (Unix) ---
set "DIR_WSL="
set "UNC_TEST=%DIR_WIN:\\wsl.localhost\Ubuntu\=%"
if not "%UNC_TEST%"=="%DIR_WIN%" (
    set "DIR_WSL=/%UNC_TEST:\=/%"
    echo Caminho WSL UNC: !DIR_WSL!
    goto :pos_caminho
)

set "UNC_TEST=%DIR_WIN:\\wsl$\Ubuntu\=%"
if not "%UNC_TEST%"=="%DIR_WIN%" (
    set "DIR_WSL=/%UNC_TEST:\=/%"
    echo Caminho WSL UNC: !DIR_WSL!
    goto :pos_caminho
)

for /f "usebackq delims=" %%i in (`wsl.exe wslpath -u "%DIR_WIN%" 2^>nul`) do set "DIR_WSL=%%i"
if not defined DIR_WSL goto :erro_caminho
echo Caminho WSL: !DIR_WSL!

:pos_caminho

:: --- 4. Verifica se o python3 existe no WSL ---
echo.
echo Verificando python3 no WSL (Ubuntu)...
wsl.exe python3 --version >nul 2>&1
if errorlevel 1 goto :erro_python
echo [OK] python3 disponivel.

:: --- 5. Verifica se a porta ja esta em uso (aviso apenas) ---
echo.
echo Verificando se a porta %PORTA% esta livre...
powershell -NoProfile -Command "if (Test-NetConnection -ComputerName 127.0.0.1 -Port %PORTA% -InformationLevel Quiet -WarningAction SilentlyContinue) { exit 0 } else { exit 1 }" >nul 2>&1
if %errorlevel% equ 0 (
    echo ATENCAO: A porta %PORTA% ja parece estar em uso.
    echo Se outra instancia do servidor estiver rodando, encerre-a primeiro.
) else (
    echo [OK] Porta %PORTA% parece estar livre.
)

:: --- 6. Detecta o IP do WSL ---
echo.
echo Detectando IP do WSL...
set "WSL_IP="
set "PRIMEIRO_IP="
for /f "usebackq delims=" %%i in (`wsl.exe hostname -I 2^>nul`) do set "WSL_IP=%%i"
if defined WSL_IP (
    for %%i in (!WSL_IP!) do set "PRIMEIRO_IP=%%i" & goto :ip_detectado
)
:ip_detectado

if not defined PRIMEIRO_IP (
    echo AVISO: nao foi possivel detectar o IP do WSL automaticamente.
    set "ACESSO_URL=http://localhost:%PORTA%/"
) else (
    echo IP do WSL detectado: !PRIMEIRO_IP!
    set "ACESSO_URL=http://!PRIMEIRO_IP!:%PORTA%/"
)
echo URL de acesso: !ACESSO_URL!

:: --- 7. Abre o navegador do Windows apos o servidor subir ---
echo.
echo O navegador sera aberto automaticamente em 3 segundos.
echo Se nao abrir, acesse manualmente: !ACESSO_URL!
echo.

start "" powershell -NoProfile -Command "Start-Sleep -Seconds 3; Start-Process '!ACESSO_URL!'" >nul 2>&1

:: --- 8. Sobe o servidor Python dentro do WSL (primeiro plano) ---
echo ============================================================
echo   Iniciando servidor Python na porta %PORTA% (bind 0.0.0.0)
echo   Pressione Ctrl + C para encerrar o servidor.
echo ============================================================
echo.

wsl.exe bash -c "cd '%DIR_WSL%' && python3 -m http.server %PORTA% --bind 0.0.0.0"

echo.
echo Servidor encerrado.
pause
exit /b 0

:erro_wsl
echo ERRO: O WSL (Windows Subsystem for Linux) nao foi encontrado.
echo Instale o WSL (ex.: wsl --install) e reinicie o Windows.
echo.
pause
exit /b 1

:erro_caminho
echo ERRO: nao foi possivel converter o caminho para o WSL.
echo Certifique-se de que o script esta dentro do repositorio no WSL.
echo.
pause
exit /b 1

:erro_python
echo ERRO: python3 nao encontrado no WSL.
echo Instale com: sudo apt update ^&^& sudo apt install -y python3
echo.
pause
exit /b 1