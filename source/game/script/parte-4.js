// jogo.html script principal (8.5) - parte 4/6, linhas 784-1044
Coloca arquivos .js aqui. Eles só rodam se existir o arquivo "ligado.txt" nesta pasta.
"Jogar com mods.bat" (na pasta launcher) cria o ligado.txt e abre o jogo. "Jogar sem mods.bat" apaga e abre sem mods.
O jogo relê os .js a cada 2 s: salvou o arquivo = mod recarregado na hora. Apagou = mod desligado.
CUIDADO: mod .js é código de verdade. Só coloca mod que tu fez ou que tu confia.

O que o mod pode usar (objeto rn):
  rn.msg('oi')                 mostra texto na tela
  rn.pos()                     {x, z, y, carro, yaw} onde tu tá
  rn.tp(x, z)                  teleporta
  rn.casa()                    vai pra casa
  rn.grana(1000)               dá dinheiro (rn.grana() só lê)
  rn.estrelas(3)               muda a polícia (0 a 5)
  rn.velocidade(500)           correr a 500 km/h (Shift)
  rn.poder('🔥⚡🚀')            liga poderes (mesmos emojis do personagem.txt)
  rn.carroVel(400)             carro atual vai até 400 km/h
  rn.cmd('gigante', 5)         qualquer código do F12 (gigante, formiga, turbo, chuva, caos, tempo, disco, espelho, bebado, preso, normal...)
  rn.tick(dt => { ... })       roda todo frame (dt = segundos)
  rn.tecla('j', () => { ... }) roda quando aperta a tecla
  rn.cubo(x, y, z, 0xff00ff, 2)  cria um cubo neon (rn.bola igual, com raio)
  rn.tirar(obj)                tira um objeto
  rn.aoParar(() => { ... })    roda quando o mod é desligado
  rn.THREE, rn.scene           acesso total ao three.js (avançado)
Tudo que o mod cria some quando ele é desligado ou recarregado. Nada fica salvo.
Erros aparecem na tela e no F12.
`;
const M2_EX={'luz do poste realista.js':`// MOD: LUZ DO POSTE REALISTA 💡
// O cone de luz do poste continua do tamanho original, e quando um carro (ou tu) passa embaixo,
// a luz bate DE VERDADE em cima dele: o teto/capô acende com o brilho do poste, e o carro faz sombra
// no chão embaixo da luz (o chão some debaixo dele, como na vida real). Vale pro teu carro, parados, trânsito e polícia perto de ti.
// Pesa um pouco: cada luz é uma luz real com sombra.
const LUZES = 4;          // quantas luzes reais ao mesmo tempo (mais = mais pesado)
const FORCA = 75;         // força da luz em cima do carro
const SOMBRA = true;      // carro faz sombra embaixo do poste
const RAIO_BUSCA = 90;    // só carros até essa distância de ti

const T = rn.THREE;
const ALT = 6.9, BASE = 4.2, H = 6.8;               // tamanho de fábrica do cone (topo, raio no chão, altura)
const ANG = Math.atan(BASE / H) * 1.05;
const pool = [];
for (let i = 0; i < LUZES; i++) {
  const L = new T.SpotLight(0xffb878, 0, 14, ANG, .55, 2);
  L.castShadow = SOMBRA;
  if (SOMBRA) { L.shadow.mapSize.set(512, 512); L.shadow.camera.near = .5; L.shadow.camera.far = 12; L.shadow.bias = -.0008; L.shadow.normalBias = .03; }
  rn.add(L); rn.add(L.target);
  pool.push({ L, key: null, cur: 0 });
}
let perto = [], tBusca = 0;
function postesPerto() {
  const p = rn.pos(), out = [];
  for (const l of rn.postes()) {
    const x = l[0] + l[2] * .8, z = l[1] + l[3] * .8;
    if (Math.abs(x - p.x) < RAIO_BUSCA + 10 && Math.abs(z - p.z) < RAIO_BUSCA + 10) out.push([x, z]);
  }
  return out;
}
function corpos() {
  const p = rn.pos(), cs = rn.carros(), out = [], c0 = rn.carro();
  const perto2 = (x, z) => Math.abs(x - p.x) < RAIO_BUSCA && Math.abs(z - p.z) < RAIO_BUSCA;
  if (c0) out.push({ x: c0.p.x, z: c0.p.y, r: 2.3, id: 'eu' }); else out.push({ x: p.x, z: p.z, r: .5, id: 'pe' });
  for (const o of cs.parados) if (o !== c0 && perto2(o.p.x, o.p.y)) out.push({ x: o.p.x, z: o.p.y, r: 2.3, id: o });
  for (const o of cs.policia) if (o !== c0 && perto2(o.p.x, o.p.y)) out.push({ x: o.p.x, z: o.p.y, r: 2.3, id: o });
  for (const t of cs.transito) if (perto2(t.x, t.z)) out.push({ x: t.x, z: t.z, r: 2.3, id: t });
  return out;
}
rn.msg('💡 Luz do poste realista ligada');
rn.tick(dt => {
  tBusca -= dt; if (tBusca <= 0) { tBusca = .5; perto = postesPerto(); }
  const cam = rn.camera().position, pares = [];
  const rTeto = BASE * (ALT - 1.5) / H;  // raio do cone na altura do teto
  for (const b of corpos()) {
    for (const s of perto) {
      const d = Math.hypot(b.x - s[0], b.z - s[1]);
      if (d < rTeto + b.r) { pares.push({ s, key: s[0] + ',' + s[1], dc: Math.hypot(s[0] - cam.x, s[1] - cam.z) - (b.id === 'eu' ? 1e4 : 0) }); break; }
    }
  }
  pares.sort((a, b) => a.dc - b.dc);
  const usados = new Set(pares.slice(0, LUZES).map(q => q.key));
  // luzes que continuam no mesmo poste ficam; as livres pegam os postes novos
  for (const P of pool) if (P.key && !usados.has(P.key)) P.alvo = 0; else if (P.key) { P.alvo = 1; usados.delete(P.key); }
  for (const q of pares.slice(0, LUZES)) {
    if (!usados.has(q.key)) continue;
    const P = pool.find(P => !P.key || (P.alvo === 0 && P.cur < .02));
    if (!P) break;
    P.key = q.key; P.alvo = 1; P.cur = 0; usados.delete(q.key);
    P.L.position.set(q.s[0], ALT - .15, q.s[1]); P.L.target.position.set(q.s[0], 0, q.s[1]);
    P.L.target.updateMatrixWorld();
  }
  for (const P of pool) {
    P.cur += ((P.alvo || 0) - P.cur) * Math.min(1, dt * 8);
    if (P.alvo === 0 && P.cur < .02) { P.key = null; P.cur = 0; }
    P.L.intensity = FORCA * P.cur;
    P.L.visible = true; // fica sempre na cena (sem travadinha de recompilar)
  }
});
rn.aoParar(() => { for (const P of pool) P.L.intensity = 0; });
`,'raio no carro.js':`// MOD: RAIO NO CARRO ⚡
// Todo raio da tempestade cai em CIMA de ti: o carro vira o "chão" do raio.
// O círculo de impacto, o brilho e a luz ficam no teto do carro (ou na tua cabeça se tiver a pé),
// com luz de verdade iluminando o carro, faíscas e um anel de choque. Pesa um pouco (por isso é mod).
const SEMPRE_TEMPESTADE = true;  // true = força o clima "temporal" enquanto o mod tá ligado
const RAIO_EXTRA = 7;            // a cada ~7 s cai um raio extra em ti na tempestade (0 = só os raios normais do jogo)
const DURA = 0.5;                // quanto tempo (s) o raio fica na tela

const T = rn.THREE;
function texRedonda() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.22, 'rgba(210,235,255,.9)');
  gr.addColorStop(.6, 'rgba(120,170,255,.3)'); gr.addColorStop(1, 'rgba(80,120,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
const tex = texRedonda();
const add = (o) => { o.visible = false; o.frustumCulled = false; return rn.add(o); };
const luz = rn.add(new T.PointLight(0xc8dcff, 0, 90, 2)); luz.castShadow = false;
const circ = add(new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
  new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: new T.Color(3, 3.4, 4.2), fog: false })));
const anel = add(new T.Mesh(new T.RingGeometry(.85, 1, 64).rotateX(-Math.PI / 2),
  new T.MeshBasicMaterial({ color: new T.Color(2.2, 2.8, 4), transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false })));
const brilho = add(new T.Sprite(new T.SpriteMaterial({ map: tex, color: new T.Color(2.5, 3, 4), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })));
const matCore = new T.MeshBasicMaterial({ color: new T.Color(7, 8, 10), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false });
const matGlow = new T.MeshBasicMaterial({ color: new T.Color(.5, .7, 1.6), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false });

// faíscas
const NF = 400, fPos = new Float32Array(NF * 3), fVel = new Float32Array(NF * 3), fLife = new Float32Array(NF), fCol = new Float32Array(NF * 3);
const fGeo = new T.BufferGeometry();
fGeo.setAttribute('position', new T.BufferAttribute(fPos, 3)); fGeo.setAttribute('color', new T.BufferAttribute(fCol, 3));
const fPts = rn.add(new T.Points(fGeo, new T.PointsMaterial({ size: .22, map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })));
fPts.frustumCulled = false; let fI = 0;

function alvo() {
  const c = rn.carro();
  if (c && c.m) {
    const b = new T.Box3().setFromObject(c.m);
    return { x: c.p.x, y: b.max.y, z: c.p.y, r: Math.max(1, Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2) };
  }
  const p = rn.pos(); return { x: p.x, y: (p.y || 0) + 1.85, z: p.z, r: .9 };
}
function caminho(a, b, n, desvio) {
  const pts = [a.clone()];
  for (let i = 1; i < n; i++) {
    const f = i / n, q = a.clone().lerp(b, f), d = desvio * (1 - f * .85);
    q.x += (Math.random() - .5) * d; q.z += (Math.random() - .5) * d; q.y += (Math.random() - .5) * d * .3;
    pts.push(q);
  }
  pts.push(b.clone()); return pts;
}
function tubo(pts, r, mat) {
  const path = new T.CurvePath();
  for (let i = 0; i < pts.length - 1; i++) path.add(new T.LineCurve3(pts[i], pts[i + 1]));
  return new T.Mesh(new T.TubeGeometry(path, pts.length * 3, r, 5, false), mat);
}
let raio = null;
function cai() {
  if (raio) { rn.tirar(raio.g); raio.g.traverse(o => o.geometry && o.geometry.dispose()); }
  const A = alvo(), g = new T.Group();
  const topo = new T.Vector3((Math.random() - .5) * 60, 150, (Math.random() - .5) * 60), fim = new T.Vector3(0, 0, 0);
  const pts = caminho(topo, fim, 22, 14);
  g.add(tubo(pts, .13, matCore), tubo(pts, .9, matGlow));
  for (let k = 0; k < 4; k++) { // galhos
    const i0 = 2 + (Math.random() * (pts.length - 6) | 0), a = pts[i0];
    const b = a.clone().add(new T.Vector3((Math.random() - .5) * 30, -10 - Math.random() * 25, (Math.random() - .5) * 30));
    g.add(tubo(caminho(a, b, 7, 6), .05, matCore));
  }
  g.position.set(A.x, A.y, A.z); rn.add(g);
  raio = { g, t: 0, A };
  for (let k = 0; k < 160; k++) { // faíscas saindo do teto
    const i = fI; fI = (fI + 1) % NF; const a = Math.random() * 6.283, s = 4 + Math.random() * 10;
    fPos[i * 3] = A.x; fPos[i * 3 + 1] = A.y + .05; fPos[i * 3 + 2] = A.z;
    fVel[i * 3] = Math.cos(a) * s; fVel[i * 3 + 1] = 2 + Math.random() * 7; fVel[i * 3 + 2] = Math.sin(a) * s;
    fLife[i] = .5 + Math.random() * .7;
  }
}
let flashAntes = 0, extra = 0, forca = 0;
if (SEMPRE_TEMPESTADE) rn.clima('temporal');
rn.msg('⚡ RAIO NO CARRO ligado! Todo raio cai em ti');
rn.tick(dt => {
  const cl = rn.clima();
  if (SEMPRE_TEMPESTADE && cl.tipo !== 'temporal') rn.clima('temporal');
  if (cl.flash > flashAntes + .1) cai();
  flashAntes = cl.flash;
  if (RAIO_EXTRA > 0 && cl.tipo === 'temporal' && !cl.dentro) { extra += dt; if (extra > RAIO_EXTRA * (.6 + Math.random() * .8)) { extra = 0; rn.raio(); } }
  // o raio acompanha o carro
  if (raio) {
    raio.t += dt; const A = alvo(), t = raio.t / DURA, pisca = Math.random() < .75 ? 1 : .15;
    raio.g.position.set(A.x, A.y, A.z); raio.A = A;
    forca = Math.max(0, 1 - t) * pisca;
    matCore.opacity = forca; matGlow.opacity = forca * .9; raio.g.visible = forca > .05;
    if (t >= 1) { rn.tirar(raio.g); raio.g.traverse(o => o.geometry && o.geometry.dispose()); raio = null; forca = 0; }
  }
  const A = raio ? raio.A : null, on = forca > 0.01 && A;
  luz.intensity = on ? 420 * forca : 0;
  circ.visible = anel.visible = brilho.visible = !!on;
  if (on) {
    const t = raio.t / DURA;
    luz.position.set(A.x, A.y + 1.2, A.z);
    circ.position.set(A.x, A.y + .03, A.z); circ.scale.setScalar(A.r * 2.6 * (1 + t * .6)); circ.material.opacity = forca;
    anel.position.set(A.x, A.y + .05, A.z); anel.scale.setScalar(A.r * (1 + t * 7)); anel.material.opacity = Math.max(0, 1 - t) ;
    brilho.position.set(A.x, A.y + .4, A.z); brilho.scale.setScalar(A.r * 5 * (.7 + forca * .5)); brilho.material.opacity = forca;
  }
  // faíscas
  let vivo = 0;
  for (let i = 0; i < NF; i++) {
    if (fLife[i] <= 0) { fCol[i * 3] = fCol[i * 3 + 1] = fCol[i * 3 + 2] = 0; continue; }
    fLife[i] -= dt; vivo++;
    fVel[i * 3 + 1] -= 18 * dt;
    fPos[i * 3] += fVel[i * 3] * dt; fPos[i * 3 + 1] = Math.max(.05, fPos[i * 3 + 1] + fVel[i * 3 + 1] * dt); fPos[i * 3 + 2] += fVel[i * 3 + 2] * dt;
    const a = Math.max(0, Math.min(1, fLife[i] * 1.5));
    fCol[i * 3] = .8 * a + .6 * a * a; fCol[i * 3 + 1] = .9 * a; fCol[i * 3 + 2] = 1.6 * a;
  }
  fPts.visible = vivo > 0;
  fGeo.attributes.position.needsUpdate = true; fGeo.attributes.color.needsUpdate = true;
});
rn.tecla('l', () => rn.raio()); // L = chama um raio na hora
rn.aoParar(() => { if (raio) { rn.tirar(raio.g); raio.g.traverse(o => o.geometry && o.geometry.dispose()); } if (SEMPRE_TEMPESTADE) rn.clima('sol'); });
`,'1 bilhao kmh.js':`// MOD: 1 BILHÃO KM/H
// Todo carro que tu entrar pode chegar a 1.000.000.000 km/h... mas tem que acelerar MUITO (segura W uns 45 s).
// Acima de ~600 km/h o carro vira fantasma (atravessa prédio) e dá a volta no mapa quando sai pela borda.
// Gasolina infinita enquanto o mod tá ligado. Saiu do carro = ele volta ao normal (não estraga o save).
const MAX = 1e9 / 3.6;   // 1 bilhão km/h em metros por segundo
const RATE = 0.35;       // força da aceleração (maior = chega mais rápido)
let cur = null, orig = null;
function volta() {
  if (!cur) return;
  cur.max = orig.max; cur.acc = orig.acc; cur.tankKm = orig.tank; cur.ghost = false;
  if (cur.v.length() > orig.max) cur.v.setLength(orig.max);
  if (cur.fu != null) cur.fu = Math.min(cur.fu, orig.fu);
  cur = null;
}
rn.msg('🚀 1 BILHÃO KM/H ligado! Entra num carro e segura W');
rn.tick(dt => {
  const c = rn.carro();
  if (c !== cur) { volta(); if (c) { cur = c; orig = { max: c.max, acc: c.acc, tank: c.tankKm, fu: c.fu == null ? 1 : c.fu }; } }
  if (!c) return;
  const v = Math.abs(c.fwd());
  c.max = MAX;
  c.acc = Math.max(orig.acc, v * RATE);
  c.tankKm = 1e15; c.fu = 1;
  c.ghost = v > 170;
  if (c.ghost) {
    const m = rn.mapa(), w = m.x1 - m.x0, h = m.z1 - m.z0;
    let pulou = false;
    if (c.p.x < m.x0 || c.p.x > m.x1) { c.p.x = m.x0 + ((c.p.x - m.x0) % w + w) % w; pulou = true; }
    if (c.p.y < m.z0 || c.p.y > m.z1) { c.p.y = m.z0 + ((c.p.y - m.z0) % h + h) % h; pulou = true; }
    if (pulou || v > 400) rn.cam();
  }
});
rn.aoParar(volta);
`,'exemplo - flash.js':`// MOD EXEMPLO: Flash. Corre a 800 km/h com fogo e raio. Aperta J pra pular pra frente 50 m.
rn.velocidade(800);
rn.poder('🔥⚡🚀');
rn.msg('⚡ FLASH LIGADO! Shift = 800 km/h, J = dash');
rn.tecla('j', () => {
  const p = rn.pos();
  rn.tp(p.x + Math.sin(p.yaw) * 50, p.z + Math.cos(p.yaw) * 50);
});
rn.aoParar(() => { rn.velocidade(0); rn.poder(''); });
`,'exemplo - chuva de cubos.js':`// MOD EXEMPLO: cubos neon caindo do céu em volta de ti. Aperta K pra limpar.
let cubos = [];
const cores = [0xff3ec8, 0x3cf0ff, 0x7dff5c, 0xffd23f];
rn.tick(dt => {