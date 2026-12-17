package main

import (
	"encoding/json"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"sort"
	"strings"
	"time"
)

type Item struct {
	Code string `json:"code"`
	Key  string `json:"key"`
}
type Pack struct {
	Sub bool            `json:"sub"`
	V   int             `json:"v"`
	On  bool            `json:"on"`
	T   int64           `json:"t"`
	Js  map[string]Item `json:"js"`
	Txt map[string]Item `json:"txt"`
}

func exeDir() string {
	exe, err := os.Executable()
	if err != nil {
		exe, _ = filepath.Abs(os.Args[0])
	}
	return filepath.Dir(exe)
}

// pasta do jogo: a escolhida em Configurações, senão a melhor entre a pasta do exe, a de cima e a de cima dessa
var rootCache string

func cfgFile() string { return filepath.Join(os.Getenv("LOCALAPPDATA"), "RotaNeonFerramentas", "pasta-do-jogo.txt") }

func score(d string) int {
	n := 0
	for _, s := range []string{"exdata", "maps", "mods", "GAMEPLAY", "launcher", "permanent mods"} {
		if st, err := os.Stat(filepath.Join(d, s)); err == nil && st.IsDir() {
			n += 2
		}
	}
	// arquivos conhecidos do jogo pelo nome e tamanho (aceita até 15 MB a mais ou a menos)
	const tol = 15 << 20
	for _, f := range []struct {
		p    string
		size int64
	}{{"exdata/save.json", 200 << 10}, {"exdata/save-anterior.json", 200 << 10}, {"launcher/Rota Neon Full.html", 20 << 10}, {"Rota Neon Full.html", 20 << 10}, {"maps/LEIA.txt", 2 << 10}, {"mods/ids.txt", 1 << 10}, {"GAMEPLAY/personagem.txt", 1 << 10}} {
		if st, err := os.Stat(filepath.Join(d, filepath.FromSlash(f.p))); err == nil && !st.IsDir() && st.Size() >= f.size-tol && st.Size() <= f.size+tol {
			n += 2
		}
	}
	if es, err := os.ReadDir(filepath.Join(d, "mods 2")); err == nil {
		n++
		for _, e := range es {
			if !e.IsDir() && !isReadme(e.Name()) {
				n += 3
				break
			}
		}
	}
	return n
}

func gameRoot() string {
	if rootCache != "" {
		return rootCache
	}
	if b, err := os.ReadFile(cfgFile()); err == nil {
		p := strings.TrimSpace(string(b))
		if st, err := os.Stat(p); err == nil && st.IsDir() {
			rootCache = p
			return p
		}
	}
	d := exeDir()
	best, bs := "", 0
	try := func(c string) {
		if sc := score(c); sc > bs {
			best, bs = c, sc
		}
	}
	// vasculha a pasta do exe e TODAS as subpastas (até 6 níveis), mais as 2 pastas de cima
	starts := []string{d}
	if up := filepath.Dir(d); up != d {
		try(up)
		if up2 := filepath.Dir(up); up2 != up {
			try(up2)
		}
	}
	n := 0
	var walk func(c string, depth int)
	walk = func(c string, depth int) {
		if n > 20000 || depth > 6 {
			return
		}
		n++
		try(c)
		es, err := os.ReadDir(c)
		if err != nil {
			return
		}
		for _, e := range es {
			if !e.IsDir() {
				continue
			}
			nm := strings.ToLower(e.Name())
			if nm == "node_modules" || nm == "windows" || nm == "appdata" || nm == "$recycle.bin" || strings.HasPrefix(nm, ".") {
				continue
			}
			walk(filepath.Join(c, e.Name()), depth+1)
		}
	}
	for _, st := range starts {
		walk(st, 0)
	}
	if best == "" {
		if strings.EqualFold(filepath.Base(d), "launcher") {
			best = filepath.Dir(d)
		} else {
			best = d
		}
	}
	migrateEN(best)
	rootCache = best
	return best
}

func setRoot(p string) {
	os.MkdirAll(filepath.Dir(cfgFile()), 0755)
	os.WriteFile(cfgFile(), []byte(p), 0644)
	migrateEN(p)
	rootCache = p
}

func dirM2() string  { return filepath.Join(gameRoot(), "mods 2") }
func dirMD() string  { return filepath.Join(gameRoot(), "permanent mods") }
func packF() string  { return filepath.Join(gameRoot(), "exdata", "mods-pack.json") }
func ligado() string { return filepath.Join(dirM2(), "ligado.txt") }

func bootOn() bool {
	_, err := os.Stat(ligado())
	return err == nil
}

func isReadme(n string) bool { l := strings.ToLower(n); return l == "leia.txt" || l == "readme.txt" || l == "ligado.txt" || l == "desligados.txt" }

func readDir(dir, ext string) map[string]Item {
	out := map[string]Item{}
	es, _ := os.ReadDir(dir)
	for _, e := range es {
		n := e.Name()
		if e.IsDir() || !strings.EqualFold(filepath.Ext(n), ext) || isReadme(n) || offHas(n) {
			continue
		}
		b, err := os.ReadFile(filepath.Join(dir, n))
		if err != nil {
			continue
		}
		st, _ := e.Info()
		out[n] = Item{string(b), fmt.Sprintf("%d:%d", st.Size(), st.ModTime().UnixMilli())}
	}
	return out
}

// empacota os mods ligados em exdata/mods-pack.json (o jogo pre-carrega no boot)
func subFile() string { return filepath.Join(os.Getenv("LOCALAPPDATA"), "RotaNeonFerramentas", "subpastas.txt") }
func subOn() bool       { _, err := os.Stat(subFile()); return err == nil }

// procura mods extras em TODAS as subpastas do jogo (.js em qualquer lugar, .txt em pastas com "definitiv" no nome)
func subMods(p *Pack) {
	root := gameRoot()
	filepath.WalkDir(root, func(path string, d os.DirEntry, err error) error {
		if err != nil {
			return nil
		}
		rel, _ := filepath.Rel(root, path)
		top := strings.ToLower(strings.SplitN(filepath.ToSlash(rel), "/", 2)[0])
		if d.IsDir() {
			if top == "exdata" || top == "launcher" || top == "mods 2" || top == "node_modules" || strings.Count(filepath.ToSlash(rel), "/") > 6 {
				if path != root {
					return filepath.SkipDir
				}
			}
			return nil
		}
		if top == "permanent mods" && strings.Count(filepath.ToSlash(rel), "/") == 1 {
			return nil
		}
		n := d.Name()
		ext := strings.ToLower(filepath.Ext(n))
		if (ext != ".js" && ext != ".txt") || isReadme(n) {
			return nil
		}
		if ext == ".txt" && !strings.Contains(strings.ToLower(filepath.Dir(rel)), "definitiv") {
			return nil
		}
		// só pastas com "mod" no caminho (senão pega .js que não é mod, tipo código de outros programas)
		if !strings.Contains(strings.ToLower(filepath.ToSlash(filepath.Dir(rel))), "mod") {
			return nil
		}
		b, err := os.ReadFile(path)
		if err != nil || len(b) > 2<<20 {
			return nil
		}
		st, _ := d.Info()
		it := Item{string(b), fmt.Sprintf("%d:%d", st.Size(), st.ModTime().UnixMilli())}
		k := filepath.ToSlash(rel)
		if ext == ".js" {
			p.Js[k] = it
		} else {
			p.Txt[k] = it
		}
		return nil
	})
}

func glogOff() bool { _, err := os.Stat(filepath.Join(os.Getenv("LOCALAPPDATA"), "RotaNeonFerramentas", "gamelogs-off.txt")); return err == nil }

// a cada 5 s: se o jogo tá aberto (exdata/jogo-vivo.json recente), avisa que o gerenciador tá aberto -> o jogo grava "game logs"
var gameOpen bool

// limite: 500 MB por pasta de log ("game logs" e "mod saves"), apaga os mais velhos primeiro (nunca os arquivos de memoria)
func capDir(d string, max int64) {
	keep := map[string]bool{"knowledge.json": true, "knowledge.txt": true, "log.txt": true, "world.txt": true, "gas.json": true, "_catalogo.json": true}
	es, err := os.ReadDir(d)
	if err != nil {
		return
	}
	type f struct {
		p string
		s int64
		t time.Time
	}
	var fs []f
	var tot int64
	for _, e := range es {
		if e.IsDir() {
			continue
		}
		i, err := e.Info()
		if err != nil {
			continue
		}
		tot += i.Size()
		if !keep[strings.ToLower(e.Name())] {
			fs = append(fs, f{filepath.Join(d, e.Name()), i.Size(), i.ModTime()})
		}
	}
	sort.Slice(fs, func(a, b int) bool { return fs[a].t.Before(fs[b].t) })
	for _, x := range fs {
		if tot <= max {
			break
		}
		if os.Remove(x.p) == nil {
			tot -= x.s
		}
	}
}

func heartbeat() {
	n := 0
	for {
		if n%12 == 0 {
			capDir(filepath.Join(gameRoot(), "game logs"), 500<<20)
			capDir(filepath.Join(gameRoot(), "game logs", "mods"), 100<<20)
			capDir(filepath.Join(gameRoot(), "mod saves"), 500<<20)
		}
		n++
		ex := filepath.Join(gameRoot(), "exdata")
		gameOpen = false
		if b, err := os.ReadFile(filepath.Join(ex, "jogo-vivo.json")); err == nil {
			var v struct{ T int64 }
			if json.Unmarshal(b, &v) == nil && time.Now().UnixMilli()-v.T < 15000 {
				gameOpen = true
			}
		}
		if gameOpen {
			b, _ := json.Marshal(map[string]interface{}{"t": time.Now().UnixMilli(), "glog": !glogOff()})
			os.WriteFile(filepath.Join(ex, "gerenciador-vivo.json"), b, 0644)
		}
		time.Sleep(5 * time.Second)
	}
}

func doPack() map[string]interface{} {
	for _, d := range []string{dirM2(), dirMD(), filepath.Dir(packF())} {
		os.MkdirAll(d, 0755)
	}
	p := Pack{V: 1, On: bootOn(), Sub: subOn(), T: time.Now().UnixMilli(), Js: readDir(dirM2(), ".js"), Txt: readDir(dirMD(), ".txt")}
	if p.Sub {
		subMods(&p)
	}
	b, _ := json.Marshal(p)
	err := os.WriteFile(packF(), b, 0644)
	r := map[string]interface{}{"game": gameOpen, "glog": !glogOff(), "sub": p.Sub, "on": p.On, "js": len(p.Js), "txt": len(p.Txt), "t": p.T, "root": gameRoot()}
	if err != nil {
		r["err"] = err.Error()
	}
	return r
}

func setBoot(on bool) map[string]interface{} {
	os.MkdirAll(dirM2(), 0755)
	if on {
		os.WriteFile(ligado(), []byte("ligado\r\n"), 0644)
	} else {
		os.Remove(ligado())
	}
	return doPack()
}

func openOther(name string) error {
	p := filepath.Join(exeDir(), name)
	if _, err := os.Stat(p); err != nil {
		return fmt.Errorf("não achei \"%s\" na mesma pasta", name)
	}
	return exec.Command(p).Start()
}

type Binder interface {
	Bind(name string, f interface{}) error
}

func bindCommon(w Binder, other string) {
	w.Bind("bootState", func() map[string]interface{} { return doPack() })
	w.Bind("getLang", func() string {
		b, _ := os.ReadFile(filepath.Join(filepath.Dir(cfgFile()), "idioma.txt"))
		return strings.TrimSpace(string(b))
	})
	w.Bind("setLang", func(l string) {
		os.MkdirAll(filepath.Dir(cfgFile()), 0755)
		os.WriteFile(filepath.Join(filepath.Dir(cfgFile()), "idioma.txt"), []byte(l), 0644)
	})
	w.Bind("setBoot", func(on bool) map[string]interface{} { return setBoot(on) })
	w.Bind("openOther", func() error { return openOther(other) })
	w.Bind("openGame", func() { openDir(gameRoot()) })
	w.Bind("setGlog", func(on bool) map[string]interface{} {
		f := filepath.Join(os.Getenv("LOCALAPPDATA"), "RotaNeonFerramentas", "gamelogs-off.txt")
		os.MkdirAll(filepath.Dir(f), 0755)
		if on {
			os.Remove(f)
		} else {
			os.WriteFile(f, []byte("1"), 0644)
		}
		return doPack()
	})
	go heartbeat()
	go writeCPU()
	go logLoop()
	w.Bind("faxina", func() map[string]interface{} { return faxina() })
	w.Bind("clearLogs", func() map[string]interface{} { return clearLogs() })
	w.Bind("logProg", func() map[string]interface{} { return logProg() })
	w.Bind("setSub", func(on bool) map[string]interface{} {
		os.MkdirAll(filepath.Dir(subFile()), 0755)
		if on {
			os.WriteFile(subFile(), []byte("1"), 0644)
		} else {
			os.Remove(subFile())
		}
		return doPack()
	})
	w.Bind("pickRoot", func() map[string]interface{} {
		if p := pickFolder(); p != "" {
			setRoot(p)
		}
		return doPack()
	})
	w.Bind("autoRoot", func() map[string]interface{} {
		os.Remove(cfgFile())
		rootCache = ""
		return doPack()
	})
}

// update grande: pastas em ingles. Move o conteudo das pastas antigas (portugues) pras novas.
func migrateEN(root string) {
	for _, pr := range [][2]string{{"mods definitivos", "permanent mods"}, {"mods save", "mod saves"}} {
		o, n := filepath.Join(root, pr[0]), filepath.Join(root, pr[1])
		if st, err := os.Stat(o); err != nil || !st.IsDir() {
			continue
		}
		if _, err := os.Stat(n); err != nil {
			os.Rename(o, n)
			continue
		}
		moveInto(o, n)
		os.RemoveAll(o)
	}
}

func moveInto(o, n string) {
	es, _ := os.ReadDir(o)
	for _, e := range es {
		a, b := filepath.Join(o, e.Name()), filepath.Join(n, e.Name())
		if _, err := os.Stat(b); err != nil {
			os.Rename(a, b)
		} else if e.IsDir() {
			moveInto(a, b)
		}
	}
}

func offFile() string { return filepath.Join(dirM2(), "desligados.txt") }

func offRead() []string {
	b, _ := os.ReadFile(offFile())
	out := []string{}
	for _, l := range strings.Split(strings.ReplaceAll(string(b), "\r", ""), "\n") {
		if l = strings.TrimSpace(l); l != "" && !strings.HasPrefix(l, "#") {
			out = append(out, l)
		}
	}
	return out
}

func offHas(n string) bool {
	n = strings.TrimSuffix(n, ".off")
	for _, l := range offRead() {
		if strings.EqualFold(l, n) {
			return true
		}
	}
	return false
}

func offSet(n string, off bool) {
	n = strings.TrimSuffix(n, ".off")
	l := []string{}
	for _, x := range offRead() {
		if !strings.EqualFold(x, n) {
			l = append(l, x)
		}
	}
	if off {
		l = append(l, n)
	}
	os.MkdirAll(dirM2(), 0755)
	os.WriteFile(offFile(), []byte("# mods desligados pelo Gerenciador (o jogo pula esses). Apaga uma linha pra religar.\r\n"+strings.Join(l, "\r\n")+"\r\n"), 0644)
}
