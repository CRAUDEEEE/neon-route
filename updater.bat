@echo off
setlocal
title Atualizar Rota Neon
set "L=%~dp0"
set "L=%L:~0,-1%"
for %%I in ("%L%\..") do set "R=%%~fI"
set "U=https://sobt-games.github.io/neon-route/"
set "U2=https://craudeeee.github.io/neon-route/"
set "T=%TEMP%\rn_upd"
echo.
echo  ===== ATUALIZAR ROTA NEON =====
echo  Baixando do GitHub (a parte critica so e trocada se o download der certo)...
if exist "%T%" rmdir /s /q "%T%"
mkdir "%T%"
call :baixa carregador.html "Rota Neon Full.html" || goto falhou
call :baixa desinstalar.bat "Desinstalar Rota Neon.bat"
call :baixa updater.bat "updater.bat"
for %%A in ("%T%\Rota Neon Full.html") do if %%~zA LSS 1000 goto falhou
for /d %%G in ("%R%\exdata\g*s") do rmdir /s /q "%%G"
move /y "%T%\Rota Neon Full.html" "%L%\Rota Neon Full.html" >nul
if exist "%T%\Desinstalar Rota Neon.bat" move /y "%T%\Desinstalar Rota Neon.bat" "%L%\Desinstalar Rota Neon.bat" >nul
echo.
echo  Pronto! Launcher novo instalado por cima. Save, mods, maps, GAMEPLAY, fotos,
echo  videos, pets e jogos de IA ficaram. Temporarios (gas) apagados.
echo  O jogo em si se atualiza quando tu abre o launcher com internet.
echo.
pause
if not exist "%T%\updater.bat" goto fim
(goto) 2>nul & move /y "%T%\updater.bat" "%L%\updater.bat" >nul & rmdir /s /q "%T%"
:fim
rmdir /s /q "%T%"
exit /b

:baixa
curl.exe -fsSL "%U%%~1" -o "%T%\%~2" 2>nul && exit /b 0
curl.exe -fsSL "%U2%%~1" -o "%T%\%~2" 2>nul && exit /b 0
powershell -NoProfile -Command "foreach($b in @('%U%','%U2%')){try{Invoke-WebRequest ($b+'%~1') -OutFile '%T%\%~2' -UseBasicParsing;exit 0}catch{}};exit 1" && exit /b 0
exit /b 1

:falhou
echo.
echo  Nao deu pra baixar (sem internet?). NADA foi apagado.
rmdir /s /q "%T%" 2>nul
pause
exit /b
