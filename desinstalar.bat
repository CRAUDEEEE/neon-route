@echo off
setlocal
title Desinstalar Rota Neon
set "L=%~dp0"
set "L=%L:~0,-1%"
for %%I in ("%L%\..") do set "R=%%~fI"
echo.
echo  ===== DESINSTALAR ROTA NEON (APAGA TUDO) =====
echo  Pasta do jogo: %R%
echo.
echo  Vai APAGAR para sempre, dentro dessa pasta:
echo    exdata (SAVE + gas), mods, "mods 2", maps, GAMEPLAY e launcher (com o updater).
echo  Outras coisas que estiverem na pasta NAO sao tocadas.
echo  Obs: o que fica guardado no navegador (fotos, videos, pets, jogos de IA)
echo  so sai limpando os dados do site no navegador.
echo.
set "C="
set /p C= Pra confirmar digita APAGAR e Enter (qualquer outra coisa cancela): 
if /I not "%C%"=="APAGAR" (
  echo  Cancelado. Nada foi apagado.
  pause
  exit /b
)
cd /d "%R%"
for %%F in (exdata mods maps GAMEPLAY) do if exist "%R%\%%F\" rmdir /s /q "%R%\%%F"
if exist "%R%\mods 2\" rmdir /s /q "%R%\mods 2"
echo.
echo  Rota Neon desinstalado.
pause
(goto) 2>nul & rmdir /s /q "%L%"
