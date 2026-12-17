// Conversor de Mapas Rota Neon (janela WebView2). A conversao roda no HTML (mesmo codigo do jogo); o Go so le/salva arquivos.
package main

import (
	_ "embed"
	"encoding/base64"
	"fmt"
	"mime"
	"os"
	"path/filepath"
	"strings"
)

//go:embed ui.html
var ui string

//go:embed style.css
var css string

//go:embed settings.html
var settings string

func mapsDir() string { return filepath.Join(gameRoot(), "maps") }

func main() {
	w := newWindow("Conversor de Mapas · Rota Neon", 1040, 780)
	if w == nil {
		return
	}
	defer w.Destroy()
	w.Bind("listMaps", func() map[string]interface{} {
		dir := mapsDir()
		ms := []string{}
		for _, s := range []string{"map", "map 1", "map 2", "map 3", "map 4"} {
			if _, err := os.Stat(filepath.Join(dir, s+".json")); err == nil {
				ms = append(ms, s)
			}
		}
		return map[string]interface{}{"dir": dir, "maps": ms}
	})
	w.Bind("saveMap", func(slot, js string) (string, error) {
		ok := false
		for _, s := range []string{"map", "map 1", "map 2", "map 3", "map 4"} {
			if s == slot {
				ok = true
			}
		}
		if !ok {
			return "", fmt.Errorf("lugar inválido")
		}
		dir := mapsDir()
		os.MkdirAll(dir, 0755)
		p := filepath.Join(dir, slot+".json")
		return p, os.WriteFile(p, []byte(js), 0644)
	})
	w.Bind("startFile", func() map[string]string {
		if len(os.Args) < 2 {
			return nil
		}
		b, err := os.ReadFile(os.Args[1])
		if err != nil {
			return nil
		}
		mt := mime.TypeByExtension(strings.ToLower(filepath.Ext(os.Args[1])))
		if mt == "" {
			mt = "image/png"
		}
		return map[string]string{"name": filepath.Base(os.Args[1]), "data": "data:" + mt + ";base64," + base64.StdEncoding.EncodeToString(b)}
	})
	bindCommon(w, "Gerenciador de Mods Rota Neon.exe")
	w.SetHtml(strings.Replace(strings.Replace(ui, "/*CSS*/", css, 1), "<!--SETTINGS-->", settings, 1))
	startUpdate(w)
	w.Run()
	logsOnExit()
}
