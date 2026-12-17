package main

import (
	"net"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"syscall"
	"unsafe"

	webview2 "github.com/jchv/go-webview2"
)

func newWindow(title string, w, h uint) webview2.WebView {
	data := filepath.Join(os.Getenv("LOCALAPPDATA"), "RotaNeonFerramentas")
	v := webview2.NewWithOptions(webview2.WebViewOptions{
		AutoFocus: true, DataPath: data,
		WindowOptions: webview2.WindowOptions{Title: title, Width: w, Height: h, IconId: 1, Center: true},
	})
	if v == nil {
		u := syscall.NewLazyDLL("user32.dll")
		t, _ := syscall.UTF16PtrFromString("Rota Neon")
		m, _ := syscall.UTF16PtrFromString("Falta o Microsoft Edge WebView2 (vem no Windows 11 e no Edge atualizado).\nVou abrir a página pra baixar, instala e abre de novo.")
		u.NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(m)), uintptr(unsafe.Pointer(t)), 0x40)
		exec.Command("rundll32", "url.dll,FileProtocolHandler", "https://go.microsoft.com/fwlink/p/?LinkId=2124703").Start()
		return nil
	}
	return v
}

func openDir(d string) { exec.Command("explorer", d).Start() }

func pickFolder() string {
	ps := `Add-Type -AssemblyName System.Windows.Forms;$f=New-Object System.Windows.Forms.FolderBrowserDialog;$f.Description='Escolhe a pasta do jogo Rota Neon (a que tem exdata, maps, mods 2...)';$f.ShowNewFolderButton=$false;$t=New-Object System.Windows.Forms.Form -Property @{TopMost=$true};if($f.ShowDialog($t) -eq 'OK'){[Console]::OutputEncoding=[Text.Encoding]::UTF8;Write-Output $f.SelectedPath}`
	c := exec.Command("powershell", "-NoProfile", "-STA", "-Command", ps)
	c.SysProcAttr = &syscall.SysProcAttr{HideWindow: true, CreationFlags: 0x08000000}
	out, err := c.Output()
	if err != nil {
		return ""
	}
	return strings.TrimSpace(string(out))
}

// le o CPU (modelo, nucleos, threads) pro jogo: exdata/cpu.json
func writeCPU() {
	ex := filepath.Join(gameRoot(), "exdata")
	if _, err := os.Stat(ex); err != nil {
		return
	}
	ps := "$p=@(Get-CimInstance Win32_Processor);@{m=$p[0].Name.Trim();c=($p|Measure-Object NumberOfCores -Sum).Sum;t=($p|Measure-Object NumberOfLogicalProcessors -Sum).Sum}|ConvertTo-Json -Compress"
	c := exec.Command("powershell", "-NoProfile", "-NonInteractive", "-Command", ps)
	c.SysProcAttr = &syscall.SysProcAttr{HideWindow: true, CreationFlags: 0x08000000}
	out, err := c.Output()
	if err != nil || !strings.Contains(string(out), "\"t\"") {
		return
	}
	js := strings.TrimSpace(string(out))
	// IP da rede local (multiplayer LAN por IP). Dial UDP nao manda nada, so escolhe a interface
	if cn, err := net.Dial("udp", "8.8.8.8:80"); err == nil {
		if a, ok := cn.LocalAddr().(*net.UDPAddr); ok && strings.HasSuffix(js, "}") {
			js = strings.TrimSuffix(js, "}") + `,"ip":"` + a.IP.String() + `"}`
		}
		cn.Close()
	}
	os.WriteFile(filepath.Join(ex, "cpu.json"), []byte(js), 0644)
}
