@echo off
chcp 65001 >nul
title Instalar ferramentas Rota Neon
echo.
echo  ==== Instalador das ferramentas Rota Neon ====
echo  Baixa o Conversor de Mapas e o Gerenciador de Mods (ultima versao) do GitHub
echo  para ESTA pasta: %~dp0
echo  Os .exe velhos com o mesmo nome sao substituidos.
echo.
taskkill /f /im "Gerenciador de Mods Rota Neon.exe" >nul 2>&1
taskkill /f /im "Conversor de Mapas Rota Neon.exe" >nul 2>&1
set "RN_DIR=%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop';[Net.ServicePointManager]::SecurityProtocol='Tls12';$dir=$env:RN_DIR;$m=$null;foreach($x in @('https://raw.githubusercontent.com/sobt-games/neon-route/main/ferramentas/','https://raw.githubusercontent.com/CRAUDEEEE/neon-route/main/ferramentas/')){try{$m=Invoke-RestMethod -UseBasicParsing -Headers @{'Cache-Control'='no-cache'} ($x+'ferramentas.json?t='+[guid]::NewGuid());$u=$x;break}catch{}};if(!$m){Write-Host ' Sem internet / GitHub fora.' -Fore Red;exit 1};Write-Host (' Versao '+$m.v) -Fore Cyan;foreach($p in $m.files.PSObject.Properties){$n=$p.Name;$d=Join-Path $dir $n;$tmp=$d+'.novo';Write-Host (' Baixando '+$n+'...');Invoke-WebRequest -UseBasicParsing ($u+$p.Value.path.Replace(' ','%%20')+'?t='+[guid]::NewGuid()) -OutFile $tmp;if((Get-FileHash $tmp -Algorithm SHA256).Hash -ne $p.Value.sha256.ToUpper()){Remove-Item $tmp;Write-Host ('  ERRO: arquivo corrompido, tenta de novo') -Fore Red;continue};if(Test-Path $d){Remove-Item -Force $d};Move-Item $tmp $d;Unblock-File $d;Remove-Item -ErrorAction SilentlyContinue ($d+'.velho');Write-Host ('  OK') -Fore Green}"
echo.
echo  Pronto! Pode abrir os .exe. (Se o Windows reclamar: "Mais informacoes" ^> "Executar assim mesmo")
pause
