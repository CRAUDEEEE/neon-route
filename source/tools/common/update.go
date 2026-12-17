//go:build windows

package main

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	webview2 "github.com/jchv/go-webview2"
)

const toolV = "3.0"
const updURL = "https://sobt-games.github.io/neon-route/ferramentas/"
const updURL2 = "https://craudeeee.github.io/neon-route/ferramentas/"

type updFile struct {
	Path   string `json:"path"`
	Sha256 string `json:"sha256"`
	Size   int64  `json:"size"`
}
type updInfo struct {
	V     string             `json:"v"`
	Files map[string]updFile `json:"files"`
}

func newer(a, b string) bool { // a > b
	pa, pb := strings.Split(a, "."), strings.Split(b, ".")
	for i := 0; i < len(pa) || i < len(pb); i++ {
		var x, y int
		if i < len(pa) {
			x, _ = strconv.Atoi(pa[i])
		}
		if i < len(pb) {
			y, _ = strconv.Atoi(pb[i])
		}
		if x != y {
			return x > y
		}
	}
	return false
}

const rawURL = "https://raw.githubusercontent.com/sobt-games/neon-route/main/ferramentas/"
const rawURL2 = "https://raw.githubusercontent.com/CRAUDEEEE/neon-route/main/ferramentas/"

// tenta o GitHub Pages 2x e depois o raw do GitHub (o cache do Pages as vezes entrega o arquivo velho)
func fetch(c *http.Client, name string, f updFile) ([]byte, error) {
	var e0 error
	esc := func(x string) string { return strings.ReplaceAll(x, " ", "%20") }
	urls := []string{}
	if f.Path != "" {
		urls = append(urls, rawURL+esc(f.Path), updURL+esc(f.Path), rawURL2+esc(f.Path), updURL2+esc(f.Path))
	}
	urls = append(urls, rawURL+esc(name), updURL+esc(name), rawURL2+esc(name), updURL2+esc(name))
	for _, u := range urls {
		d, err := fetch1(c, u+"?t="+strconv.FormatInt(time.Now().UnixNano(), 10), f)
		if err == nil {
			return d, nil
		}
		e0 = err
		time.Sleep(1500 * time.Millisecond)
	}
	return nil, e0
}

func fetch1(c *http.Client, url string, f updFile) ([]byte, error) {
	r, err := c.Get(url)
	if err != nil {
		return nil, err
	}
	defer r.Body.Close()
	if r.StatusCode != 200 {
		return nil, fmt.Errorf("http %d", r.StatusCode)
	}
	b, err := io.ReadAll(io.LimitReader(r.Body, 60<<20))
	if err != nil {
		return nil, err
	}
	h := sha256.Sum256(b)
	if hex.EncodeToString(h[:]) != strings.ToLower(f.Sha256) || (f.Size > 0 && int64(len(b)) != f.Size) {
		return nil, fmt.Errorf("download corrompido")
	}
	return b, nil
}

// update automático: baixa do GitHub Pages, confere sha256, troca os 2 .exe e reabre
func autoUpdate(w webview2.WebView) { doUpdate(w, false) }

func doUpdate(w webview2.WebView, manual bool) {
	say := func(t string) { w.Dispatch(func() { w.Eval(`window.toast&&toast(` + strconv.Quote(t) + `)`) }) }
	me, _ := os.Executable()
	dir := filepath.Dir(me)
	os.Remove(me + ".velho")
	c := &http.Client{Timeout: 20 * time.Second}
	c0 := &http.Client{Timeout: 8 * time.Second}
	var err error
	var r *http.Response
	for _, b := range []string{rawURL, updURL, rawURL2, updURL2} {
		req, _ := http.NewRequest("GET", b+"ferramentas.json?t="+strconv.FormatInt(time.Now().UnixNano(), 10), nil)
		req.Header.Set("Cache-Control", "no-cache")
		r, err = c0.Do(req)
		if err == nil && r.StatusCode == 200 {
			break
		}
		if err == nil {
			r.Body.Close()
			err = fmt.Errorf("http %d", r.StatusCode)
		}
	}
	if err != nil {
		if manual {
			say("❌ Sem conexão com o GitHub")
		}
		return
	}
	var u updInfo
	err = json.NewDecoder(r.Body).Decode(&u)
	r.Body.Close()
	if err != nil || !newer(u.V, toolV) {
		if manual {
			say("✅ Já tá na versão mais nova (v" + toolV + ")")
		}
		return
	}
	w.Dispatch(func() { w.Eval(`window.toast&&toast("🔄 Baixando ferramentas v` + u.V + `…")`) })
	meName := filepath.Base(me)
	restart := false
	for name, f := range u.Files {
		b, err := fetch(c, name, f)
		if err != nil {
			say("❌ Update falhou (" + err.Error() + "), fica na v" + toolV)
			return
		}
		dst := filepath.Join(dir, name)
		if strings.EqualFold(name, meName) {
			dst = me
			os.Remove(me + ".velho")
			if os.Rename(me, me+".velho") != nil {
				continue
			}
			if os.WriteFile(dst, b, 0755) != nil {
				os.Rename(me+".velho", me)
				continue
			}
			restart = true
		} else if _, err := os.Stat(dst); err == nil {
			tmp := dst + ".novo"
			if os.WriteFile(tmp, b, 0755) == nil {
				os.Remove(dst + ".velho")
				if os.Rename(dst, dst+".velho") == nil {
					if os.Rename(tmp, dst) != nil {
						os.Rename(dst+".velho", dst)
					}
					os.Remove(dst + ".velho")
				} else {
					os.Remove(tmp)
				}
			}
		}
	}
	if restart {
		w.Dispatch(func() { w.Eval(`window.toast&&toast("✅ Atualizado pra v` + u.V + `! Reabrindo…")`) })
		time.Sleep(1500 * time.Millisecond)
		exec.Command(me).Start()
		w.Dispatch(func() { w.Terminate() })
	}
}

func startUpdate(w webview2.WebView) {
	w.Bind("toolVersion", func() string { return toolV })
	w.Bind("checkUpd", func() { go doUpdate(w, true) })
	go autoUpdate(w)
}
