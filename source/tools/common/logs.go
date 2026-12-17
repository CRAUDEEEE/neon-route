package main

import (
	"bufio"
	"regexp"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
)

var logMu sync.Mutex
var logBusy bool
var logDone, logTotal int

func logTmpDir() string { return filepath.Join(gameRoot(), "game logs", "_tmp") }

// junta os .tmp do jogo nos .txt do dia, sem travar o app
func collectLogs() { collectLogsF(false) }

func collectLogsF(force bool) {
	logMu.Lock()
	if logBusy {
		logMu.Unlock()
		return
	}
	logBusy = true
	logMu.Unlock()
	defer func() { logMu.Lock(); logBusy = false; logMu.Unlock() }()
	d := logTmpDir()
	es, err := os.ReadDir(d)
	if err != nil {
		return
	}
	var fs []string
	for _, e := range es {
		if !e.IsDir() && strings.HasSuffix(strings.ToLower(e.Name()), ".tmp") {
			fs = append(fs, e.Name())
		}
	}
	if len(fs) == 0 {
		return
	}
	sort.Strings(fs)
	logMu.Lock()
	logDone, logTotal = 0, len(fs)
	logMu.Unlock()
	for _, n := range fs {
		p := filepath.Join(d, n)
		// arquivo novo demais: o jogo pode ainda estar escrevendo
		if st, err := os.Stat(p); !force && err == nil && time.Since(st.ModTime()) < 1500*time.Millisecond {
			continue
		}
		b, err := os.ReadFile(p)
		if err == nil {
			day := time.Now().Format("2006-01-02")
			base := strings.TrimSuffix(n, filepath.Ext(n))
			out := filepath.Join(gameRoot(), "game logs")
			if strings.HasSuffix(strings.ToLower(base), ".mod") {
				base = base[:len(base)-4]
				out = filepath.Join(out, "mods") // coisas que um mod causou
				os.MkdirAll(out, 0755)
			}
			if ms, e2 := strconv.ParseInt(base, 10, 64); e2 == nil {
				day = time.UnixMilli(ms).Format("2006-01-02")
			}
			f, e3 := os.OpenFile(filepath.Join(out, day+".txt"), os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0644)
			if e3 == nil {
				_, e4 := f.Write(b)
				f.Close()
				if e4 == nil {
					os.Remove(p)
				}
			}
		}
		logMu.Lock()
		logDone++
		logMu.Unlock()
		if !force {
			time.Sleep(15 * time.Millisecond)
		}
	}
}

func logLoop() {
	collectLogs() // sobras de um fechamento inesperado
	for {
		time.Sleep(4 * time.Second)
		collectLogs()
	}
}

// ao fechar: copia o que der e apaga os .tmp que sobraram
func logsOnExit() {
	for i := 0; i < 20; i++ {
		logMu.Lock()
		b := logBusy
		logMu.Unlock()
		if !b {
			break
		}
		time.Sleep(100 * time.Millisecond)
	}
	collectLogsF(true)
	es, _ := os.ReadDir(logTmpDir())
	for _, e := range es {
		if strings.HasSuffix(strings.ToLower(e.Name()), ".tmp") {
			os.Remove(filepath.Join(logTmpDir(), e.Name()))
		}
	}
}

func logProg() map[string]interface{} {
	logMu.Lock()
	defer logMu.Unlock()
	return map[string]interface{}{"busy": logBusy && logTotal > 0, "done": logDone, "total": logTotal}
}

// apaga tudo dentro de "game logs" e "mod saves", mas mantém as pastas
func clearLogs() map[string]interface{} {
	logMu.Lock()
	logBusy = true
	logMu.Unlock()
	defer func() { logMu.Lock(); logBusy = false; logTotal = 0; logMu.Unlock() }()
	n, bad := 0, 0
	for _, dn := range []string{"game logs", "mod saves"} {
		d := filepath.Join(gameRoot(), dn)
		os.MkdirAll(d, 0755)
		es, _ := os.ReadDir(d)
		for _, e := range es {
			if os.RemoveAll(filepath.Join(d, e.Name())) == nil {
				n++
			} else {
				bad++
			}
		}
	}
	return map[string]interface{}{"n": n, "bad": bad}
}

var tsRe = regexp.MustCompile(`^\d\d:\d\d:\d\d\s+`)

// eventos de verdade (polícia, grana...) podem repetir: só some se for a MESMA hora + texto
var evRe = regexp.MustCompile(`^(police:|money:|speed:|weather:|player |race |\[vanilla|\[mod)`)

func dedupeDir(d string, seen map[string]bool) (int, int) {
	es, err := os.ReadDir(d)
	if err != nil {
		return 0, 0
	}
	var fs []string
	for _, e := range es {
		n := e.Name()
		if !e.IsDir() && strings.HasSuffix(strings.ToLower(n), ".txt") && !strings.HasPrefix(n, "_") {
			fs = append(fs, n)
		}
	}
	sort.Strings(fs)
	rm, files := 0, 0
	for _, n := range fs {
		p := filepath.Join(d, n)
		in, err := os.Open(p)
		if err != nil {
			continue
		}
		var out []string
		sc := bufio.NewScanner(in)
		sc.Buffer(make([]byte, 1<<20), 16<<20)
		cut := 0
		for sc.Scan() {
			l := sc.Text()
			body := strings.TrimSpace(tsRe.ReplaceAllString(l, ""))
			if body == "" {
				out = append(out, l)
				continue
			}
			k := body
			if evRe.MatchString(body) {
				k = strings.TrimSpace(l)
			}
			if seen[k] {
				cut++
				continue
			}
			seen[k] = true
			out = append(out, l)
		}
		in.Close()
		if cut == 0 {
			continue
		}
		tmp := p + ".faxina"
		if os.WriteFile(tmp, []byte(strings.Join(out, "\r\n")+"\r\n"), 0644) == nil && os.Rename(tmp, p) == nil {
			rm += cut
			files++
		} else {
			os.Remove(tmp)
		}
	}
	return rm, files
}

// 🧹 faxina: apaga linhas repetidas (ignora a hora), deixa a primeira. Não reseta nada.
func faxina() map[string]interface{} {
	for i := 0; i < 50; i++ {
		logMu.Lock()
		b := logBusy
		logMu.Unlock()
		if !b {
			break
		}
		time.Sleep(100 * time.Millisecond)
	}
	logMu.Lock()
	logBusy = true
	logDone, logTotal = 0, 3
	logMu.Unlock()
	defer func() { logMu.Lock(); logBusy = false; logTotal = 0; logMu.Unlock() }()
	r, f := 0, 0
	for _, d := range []string{filepath.Join(gameRoot(), "game logs"), filepath.Join(gameRoot(), "game logs", "mods"), filepath.Join(gameRoot(), "mod saves")} {
		a, b := dedupeDir(d, map[string]bool{})
		r += a
		f += b
		logMu.Lock()
		logDone++
		logMu.Unlock()
	}
	return map[string]interface{}{"n": r, "files": f}
}
