package main

// IA LOCAL (opcional): só usada quando o algoritmo 1 E o algoritmo 2 não entendem uma linha.
// Não baixa nada e não manda nada pra internet: só conversa com uma IA que JÁ roda no PC do jogador
// (Ollama em 127.0.0.1:11434 ou LM Studio em 127.0.0.1:1234). Se não tiver nenhuma, devolve "" e segue normal.

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"regexp"
	"strings"
	"time"
)

const aiPrompt = `You write mods for the car game Neon Route. Output ONLY JavaScript (no markdown, no explanation).
The code runs as new Function('rn', code). Use ONLY this API:
rn.msg(text) show message | rn.pos() -> {x,z,y,yaw,carro} | rn.tp(x,z) teleport | rn.casa() go home
rn.grana(n) add money (returns cash) | rn.estrelas(n) set police stars 0-5 | rn.velocidade(kmh) player run speed
rn.poder(fx) powers | rn.carroVel(kmh) current car top speed | rn.carro() current car or null (c.v is a THREE.Vector2 velocity, c.max top speed m/s)
rn.carros() all cars | rn.cmd(name,arg) name: 'gigante'|'formiga'|'normal'|'disco'|'espelho'|'bebado'|'caos'|'chuva'
rn.tick(dt=>{...}) every frame (dt seconds) | rn.tecla('k',()=>{...}) on key | rn.aoParar(()=>{...}) when mod is turned off
rn.cubo(x,y,z,color,size) | rn.bola(x,y,z,color,size) spawn objects | rn.tirar(obj) remove
rn.bicho(who,animal) who 'eu'|'kaique', animal 'bear'|'panda'|'cat'|'dog'|'pig'|'frog'|'fox'|'rabbit'|'robot'|null
rn.achar(name) -> list of game things by name | rn.virar(list,animal) | rn.pintar(list,0xRRGGBB) | rn.tamanho(list,scale) | rn.velocidadeDe(list,kmh)
rn.foto(who,emoji) profile picture on WhatCraude/InstaCraude | rn.codigo('777',()=>{...},'desc') phone cheat code
Write code for these orders:
`

type aiAns struct {
	Engine string `json:"engine"`
	Model  string `json:"model"`
	Code   string `json:"code"`
	Err    string `json:"err"`
}

var reFence = regexp.MustCompile("(?s)```(?:javascript|js)?\\s*(.*?)```")

func aiClean(s string) string {
	if m := reFence.FindStringSubmatch(s); m != nil {
		s = m[1]
	}
	return strings.TrimSpace(s)
}

func aiPick(names []string) string {
	for _, pref := range []string{"coder", "qwen", "llama", "mistral", "gemma", "phi", "deepseek"} {
		for _, n := range names {
			if strings.Contains(strings.ToLower(n), pref) && !strings.Contains(strings.ToLower(n), "embed") {
				return n
			}
		}
	}
	for _, n := range names {
		if !strings.Contains(strings.ToLower(n), "embed") {
			return n
		}
	}
	return ""
}

func aiGetJSON(c *http.Client, url string, out interface{}) error {
	r, err := c.Get(url)
	if err != nil {
		return err
	}
	defer r.Body.Close()
	if r.StatusCode != 200 {
		return fmt.Errorf("HTTP %d", r.StatusCode)
	}
	return json.NewDecoder(r.Body).Decode(out)
}

func aiPost(url string, body interface{}) ([]byte, error) {
	b, _ := json.Marshal(body)
	c := &http.Client{Timeout: 180 * time.Second}
	r, err := c.Post(url, "application/json", bytes.NewReader(b))
	if err != nil {
		return nil, err
	}
	defer r.Body.Close()
	d, _ := io.ReadAll(r.Body)
	if r.StatusCode != 200 {
		return nil, fmt.Errorf("HTTP %d", r.StatusCode)
	}
	return d, nil
}

// localAI: orders = linhas que os 2 algoritmos não entenderam
func localAI(orders string) aiAns {
	q := &http.Client{Timeout: 1500 * time.Millisecond}
	prompt := aiPrompt + orders
	// Ollama
	var tags struct {
		Models []struct{ Name string `json:"name"` } `json:"models"`
	}
	if aiGetJSON(q, "http://127.0.0.1:11434/api/tags", &tags) == nil {
		var ns []string
		for _, m := range tags.Models {
			ns = append(ns, m.Name)
		}
		if md := aiPick(ns); md != "" {
			d, err := aiPost("http://127.0.0.1:11434/api/generate", map[string]interface{}{"model": md, "prompt": prompt, "stream": false, "options": map[string]interface{}{"temperature": 0.2}})
			if err != nil {
				return aiAns{Engine: "Ollama", Model: md, Err: err.Error()}
			}
			var g struct{ Response string `json:"response"` }
			json.Unmarshal(d, &g)
			return aiAns{Engine: "Ollama", Model: md, Code: aiClean(g.Response)}
		}
	}
	// LM Studio (API tipo OpenAI)
	var lm struct {
		Data []struct{ ID string `json:"id"` } `json:"data"`
	}
	if aiGetJSON(q, "http://127.0.0.1:1234/v1/models", &lm) == nil {
		var ns []string
		for _, m := range lm.Data {
			ns = append(ns, m.ID)
		}
		if md := aiPick(ns); md != "" {
			d, err := aiPost("http://127.0.0.1:1234/v1/chat/completions", map[string]interface{}{"model": md, "temperature": 0.2, "messages": []map[string]string{{"role": "user", "content": prompt}}})
			if err != nil {
				return aiAns{Engine: "LM Studio", Model: md, Err: err.Error()}
			}
			var g struct {
				Choices []struct {
					Message struct{ Content string `json:"content"` } `json:"message"`
				} `json:"choices"`
			}
			json.Unmarshal(d, &g)
			if len(g.Choices) > 0 {
				return aiAns{Engine: "LM Studio", Model: md, Code: aiClean(g.Choices[0].Message.Content)}
			}
			return aiAns{Engine: "LM Studio", Model: md, Err: "resposta vazia"}
		}
	}
	return aiAns{}
}
