// Neon Route Launcher (Windows): tiny starter. The engine lives in the hidden "useless" folder,
// so the launcher folder only shows this .exe plus the game folders (exdata, mods, maps...).
package main

import (
	"os"
	"os/exec"
	"path/filepath"
	"syscall"
	"unsafe"
)

func main() {
	exe, _ := os.Executable()
	d := filepath.Dir(exe)
	u := filepath.Join(d, "useless")
	if p, err := syscall.UTF16PtrFromString(u); err == nil {
		syscall.SetFileAttributes(p, syscall.FILE_ATTRIBUTE_HIDDEN|syscall.FILE_ATTRIBUTE_DIRECTORY)
	}
	c := exec.Command(filepath.Join(u, "Neon Route.exe"), os.Args[1:]...)
	c.Dir = u
	if err := c.Start(); err != nil {
		msg("Neon Route", "Could not start the launcher.\nThe \"useless\" folder is missing or damaged: unzip the launcher again.\n\n"+err.Error())
	}
}

func msg(title, text string) {
	t, _ := syscall.UTF16PtrFromString(title)
	m, _ := syscall.UTF16PtrFromString(text)
	syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(m)), uintptr(unsafe.Pointer(t)), 0x10)
}
