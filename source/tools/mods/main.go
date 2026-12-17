// Gerenciador de Mods Rota Neon (janela WebView2)
package main

import (
	_ "embed"
	"fmt"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"time"
)

//go:embed ui.html
var ui string

//go:embed style.css
var css string

//go:embed settings.html
var settings string

type ModInfo struct {
	Name string `json:"name"`
	Size int64  `json:"size"`
	Mod  int64  `json:"mod"`
	On   bool   `json:"on"`
	Gen  bool   `json:"gen"`
}

func list(dir, ext string) []ModInfo {
	out := []ModInfo{}
	es, _ := os.ReadDir(dir)
	for _, e := range es {
		n := e.Name()
		if e.IsDir() || isReadme(n) {
			continue
		}
		on := true
		base := n
		if offHas(n) {
			on = false
		}
		if strings.HasSuffix(strings.ToLower(n), ext+".off") {
			on = false
			base = n[:len(n)-4]
		} else if !strings.EqualFold(filepath.Ext(n), ext) {
			continue
		}
		st, _ := e.Info()
		out = append(out, ModInfo{base, st.Size(), st.ModTime().UnixMilli(), on, strings.HasSuffix(base, "(definitivo).js")})
	}
	sort.Slice(out, func(i, j int) bool { return strings.ToLower(out[i].Name) < strings.ToLower(out[j].Name) })
	return out
}

func main() {
	w := newWindow("Gerenciador de Mods · Rota Neon", 1040, 820)
	if w == nil {
		return
	}
	defer w.Destroy()
	bindCommon(w, "Conversor de Mapas Rota Neon.exe")
	w.Bind("state", func() map[string]interface{} {
		os.MkdirAll(dirM2(), 0755)
		os.MkdirAll(dirMD(), 0755)
		os.MkdirAll(dirM1(), 0755)
		return map[string]interface{}{"js": list(dirM2(), ".js"), "txt": list(dirMD(), ".txt"), "js1": list(dirM1(), ".js")}
	})
	w.Bind("setMod", func(k, name string, on bool) error {
		d := dirM2()
		if k == "md" {
			d = dirMD()
		} else if k == "m1" {
			d = dirM1()
		}
		name = filepath.Base(name)
		// lista "desligados.txt" na mods 2: o jogo pula esses mods mesmo se o Windows não deixar renomear
		gen := ""
		if k == "md" {
			gen = strings.TrimSuffix(name, filepath.Ext(name)) + " (definitivo).js"
		}
		offSet(name, !on)
		if gen != "" {
			offSet(gen, !on)
		}
		a, b := filepath.Join(d, name+".off"), filepath.Join(d, name)
		if !on {
			a, b = b, a
		}
		// Windows não renomeia por cima: se ficou uma cópia velha com o outro nome (ex.: o mod foi recriado
		// enquanto tava desligado), a chavinha falhava e o mod continuava ligado. Agora apaga a velha antes.
		if _, err := os.Stat(a); err != nil {
			if _, e2 := os.Stat(b); e2 == nil {
				doPack()
				return nil // já tá no estado pedido
			}
			return err
		}
		os.Remove(b)
		if err := os.Rename(a, b); err != nil {
			doPack()
			return nil // não renomeou (arquivo travado/sem permissão), mas a lista de desligados já resolve
		}
		// mod definitivo (.txt) desligado/ligado = o .js que ele gerou na mods 2 também
		if k == "md" {
			g := filepath.Join(dirM2(), strings.TrimSuffix(name, filepath.Ext(name))+" (definitivo).js")
			if on {
				if _, err := os.Stat(g + ".off"); err == nil {
					os.Remove(g)
					os.Rename(g+".off", g)
				}
			} else if _, err := os.Stat(g); err == nil {
				os.Remove(g + ".off")
				os.Rename(g, g+".off")
			}
		}
		doPack()
		return nil
	})
	w.Bind("openDir", func(k string) {
		d := dirM2()
		if k == "md" {
			d = dirMD()
		} else if k == "m1" {
			d = dirM1()
		}
		os.MkdirAll(d, 0755)
		openDir(d)
	})
	bad := regexp.MustCompile(`[\\/:*?"<>|]`)
	w.Bind("newTxt", func(name, text string) error {
		name = strings.TrimSpace(bad.ReplaceAllString(name, ""))
		if name == "" {
			return fmt.Errorf("nome inválido")
		}
		os.MkdirAll(dirMD(), 0755)
		p := filepath.Join(dirMD(), name+".txt")
		if err := os.WriteFile(p, []byte(strings.ReplaceAll(strings.ReplaceAll(text, "\r\n", "\n"), "\n", "\r\n")+"\r\n"), 0644); err != nil {
			return err
		}
		doPack()
		return nil
	})
	// jogo fechado: o proprio .exe roda o algoritmo (enmod.js do GitHub) e cria os .js na mods 2
	w.Bind("pending", func() []map[string]string {
		out := []map[string]string{}
		es, _ := os.ReadDir(dirMD())
		for _, e := range es {
			n := e.Name()
			if e.IsDir() || !strings.EqualFold(filepath.Ext(n), ".txt") || isReadme(n) {
				continue
			}
			nm := strings.TrimSuffix(n, filepath.Ext(n))
			ti, _ := e.Info()
			js := filepath.Join(dirM2(), nm+" (definitivo).js")
			if _, err := os.Stat(js + ".off"); err == nil {
				continue // desligado no gerenciador: não recria
			}
			if ji, err := os.Stat(js); err == nil && !ji.ModTime().Before(ti.ModTime()) {
				continue
			}
			b, err := os.ReadFile(filepath.Join(dirMD(), n))
			if err != nil {
				continue
			}
			out = append(out, map[string]string{"name": nm, "src": string(b)})
		}
		return out
	})
	w.Bind("writeJs", func(nm, js, src string) error {
		nm = filepath.Base(nm)
		os.MkdirAll(dirM2(), 0755)
		jp := filepath.Join(dirM2(), nm+" (definitivo).js")
		if _, err := os.Stat(jp + ".off"); err == nil {
			// desligado no gerenciador: atualiza a cópia desligada, não cria uma ligada do lado
			jp += ".off"
		}
		if err := os.WriteFile(jp, []byte(js), 0644); err != nil {
			return err
		}
		sv := filepath.Join(gameRoot(), "mod saves")
		os.MkdirAll(sv, 0755)
		os.WriteFile(filepath.Join(sv, nm+" "+time.Now().Format("2006-01-02 15h04")+".txt"), []byte(src), 0644)
		doPack()
		return nil
	})
	w.Bind("aiMod", func(orders string) aiAns { return localAI(orders) })
	// IA do jogo (aba Local AIs do launcher ou Online AI): roda quando o jogo abre pelo launcher e converte os .txt
	w.Bind("gameAI", func() bool { _, err := os.Stat(filepath.Join(gameRoot(), "local ais", "runtime", "rnai.js")); return err == nil })
	w.Bind("modTestStart", func() map[string]interface{} { return mtStart() })
	w.Bind("modTestStatus", func() map[string]interface{} { return mtSnap() })
	w.Bind("knowledge", func() string {
		b, _ := os.ReadFile(filepath.Join(gameRoot(), "mod saves", "knowledge.json"))
		return string(b)
	})
	w.SetHtml(strings.Replace(strings.Replace(ui, "/*CSS*/", css, 1), "<!--SETTINGS-->", settings, 1))
	startUpdate(w)
	w.Run()
	logsOnExit()
}

// "mods" folder: the game also runs the .js mods in it
func dirM1() string { return filepath.Join(gameRoot(), "mods") }

