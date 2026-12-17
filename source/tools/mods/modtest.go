// "debug" mod test: runs the game hidden (launcher engine with --modtest), no video, no traffic/NPCs unless the mod needs them,
// game time as fast as the CPU allows and random input 10000x faster than a human. Each mod is tested alone in a fresh test save.
package main

import (
	"context"
	"strings"
	"encoding/json"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"sync"
	"syscall"
	"time"
)

type mtResult struct {
	Name  string `json:"name"`
	Ok    bool   `json:"ok"`
	Err   string `json:"err,omitempty"`
	Ticks int    `json:"ticks"`
	Needs bool   `json:"needs"`
	Game  string `json:"game,omitempty"`
}

var mtMu sync.Mutex
var mtState = struct {
	Busy    bool       `json:"busy"`
	Cur     string     `json:"cur"`
	Total   int        `json:"total"`
	Err     string     `json:"err"`
	Results []mtResult `json:"results"`
}{Results: []mtResult{}}

// engine = the Neon Route Launcher's engine (1.1+: hidden "useless" folder; 1.0: next to the game folders)
func mtEngine() string {
	r := gameRoot()
	if p := filepath.Join(r, "useless", "Neon Route.exe"); fileOK(p) {
		return p
	}
	if p := filepath.Join(r, "Neon Route Launcher.exe"); fileOK(p) && fileOK(filepath.Join(r, "resources", "app", "boot.js")) {
		return p
	}
	return ""
}

func fileOK(p string) bool { st, err := os.Stat(p); return err == nil && !st.IsDir() }

func mtSnap() map[string]interface{} {
	mtMu.Lock()
	defer mtMu.Unlock()
	b, _ := json.Marshal(mtState)
	m := map[string]interface{}{}
	json.Unmarshal(b, &m)
	return m
}

func mtStart() map[string]interface{} {
	mtMu.Lock()
	if mtState.Busy {
		mtMu.Unlock()
		return mtSnap()
	}
	mtState.Busy, mtState.Cur, mtState.Err, mtState.Results, mtState.Total = true, "", "", []mtResult{}, 0
	mtMu.Unlock()
	go mtRun()
	return mtSnap()
}

func mtFail(e string) {
	mtMu.Lock()
	mtState.Err, mtState.Busy, mtState.Cur = e, false, ""
	mtMu.Unlock()
}

func mtRun() {
	eng := mtEngine()
	if eng == "" {
		mtFail("Jogo não encontrado: precisa do Neon Route Launcher (1.4 ou mais novo) na pasta do jogo")
		return
	}
	// only the mods that are ON
	mods := []ModInfo{}
	mdir := []string{}
	for _, d := range []string{dirM2(), dirM1()} {
		for _, m := range list(d, ".js") {
			if m.On {
				mods = append(mods, ModInfo{Name: m.Name, On: true, Size: m.Size, Mod: m.Mod, Gen: m.Gen})
				mdir = append(mdir, d)
			}
		}
	}
	if len(mods) == 0 {
		mtFail("Nenhum mod ligado na mods 2")
		return
	}
	mtMu.Lock()
	mtState.Total = len(mods)
	mtMu.Unlock()
	tmp := filepath.Join(os.TempDir(), "neon-route-modtest")
	os.MkdirAll(tmp, 0755)
	for i, m := range mods {
		f := filepath.Join(mdir[i], m.Name)
		mtMu.Lock()
		mtState.Cur = m.Name
		mtMu.Unlock()
		// the engine wants a .js path; copy so ".off" mods can be tested too
		src := filepath.Join(tmp, m.Name)
		b, err := os.ReadFile(f)
		res := mtResult{Name: m.Name}
		if err == nil && algoFail(string(b)) {
			res.Err = "Erro de algoritmo: o mod definitivo não entendeu nenhuma linha (código ALG-0)"
		} else if err == nil {
			os.WriteFile(src, b, 0644)
			out := src + ".result.json"
			os.Remove(out)
			ctx, cancel := context.WithTimeout(context.Background(), 150*time.Second)
			c := exec.CommandContext(ctx, eng, "--modtest="+src, "--modtest-out="+out)
			c.Dir = filepath.Dir(eng)
			c.SysProcAttr = &syscall.SysProcAttr{HideWindow: true}
			c.Run()
			timedOut := ctx.Err() != nil
			cancel()
			if rb, err := os.ReadFile(out); err == nil && json.Unmarshal(rb, &res) == nil {
				res.Name = m.Name
			} else if timedOut {
				res.Err = "o jogo não terminou o teste em 150 s (launcher velho? abre o launcher 1 vez com internet pra atualizar)"
			} else {
				res.Err = "o jogo não respondeu (abre o launcher 1 vez com internet pra atualizar)"
			}
			os.Remove(out)
			os.Remove(src)
		} else {
			res.Err = fmt.Sprint(err)
		}
		mtMu.Lock()
		mtState.Results = append(mtState.Results, res)
		mtMu.Unlock()
	}
	mtMu.Lock()
	mtState.Busy, mtState.Cur = false, ""
	mtMu.Unlock()
}

// mod definitivo (.txt -> .js) where the algorithm understood 0 lines: it runs, but does nothing
func algoFail(js string) bool {
	if !strings.Contains(js, "// MOD DEFINITIVO") {
		return false
	}
	ls := strings.Split(js, "\n")
	orders := 0
	for _, l := range ls[1:] {
		if !strings.HasPrefix(l, "//   ") {
			break
		}
		orders++
	}
	bad := 0
	if i := strings.Index(js, "// NÃO ENTENDI:"); i >= 0 {
		for _, l := range strings.Split(js[i:], "\n")[1:] {
			if !strings.HasPrefix(l, "//   ") {
				break
			}
			bad++
		}
	}
	return orders > 0 && bad >= orders
}

