// jogo.html script principal (8.5) - parte 5/6, linhas 1045-1305
  if (Math.random() < dt * 6 && cubos.length < 80) {
    const p = rn.pos();
    const c = rn.cubo(p.x + (Math.random() - .5) * 30, 25, p.z + (Math.random() - .5) * 30, cores[Math.random() * 4 | 0], .5 + Math.random());
    c.userData.v = 0;
    cubos.push(c);
  }
  for (const c of cubos) {
    if (c.position.y > c.scale.y * .5) { c.userData.v -= 20 * dt; c.position.y = Math.max(.5, c.position.y + c.userData.v * dt); }
    c.rotation.y += dt;
  }
});
rn.tecla('k', () => { cubos.forEach(rn.tirar); cubos = []; rn.msg('🧹 cubos limpos'); });
`};
let m2Keys=new Map(),m2Busy=0;const M2OFF=()=>{try{return sessionStorage.getItem('rnModsOff')==='1'}catch(e){return false}};
// F12: mods_off() desliga TODOS os mods na hora (até fechar o jogo) · mods_on() volta
window.mods_off=()=>{try{sessionStorage.setItem('rnModsOff','1')}catch(e){}const F=window.__rnFM;let n=0;if(F&&F.modList)for(const k of F.modList()){F.modRun(k,null);n++}m2Keys.clear();return '🛑 '+n+' mod(s) desligado(s) até fechar o jogo · mods_on() volta'};
window.mods_on=()=>{try{sessionStorage.removeItem('rnModsOff')}catch(e){}m2Keys.clear();return '🧩 mods voltam em 2 s'};
// desligados.txt (Gerenciador de Mods): o jogo pula esses mods mesmo se o Windows não deixou renomear pra .off
let m2Off=new Set();async function m2OffRead(md){try{const t=await(await(await md.getFileHandle('desligados.txt')).getFile()).text();m2Off=new Set(t.split(/\r?\n/).map(l=>l.trim().toLowerCase()).filter(l=>l&&l[0]!=='#'))}catch(e){m2Off=new Set()}}
async function m2Load(root){const F=window.__rnFM;if(!F||!F.modRun)return;if(M2OFF()){for(const n of[...m2Keys.keys()]){m2Keys.delete(n);F.modRun(n,null)}return}try{const md=await root.getDirectoryHandle('mods 2',{create:true});
 let on=!M2OFF();/* mods sempre ligados: so o atalho Vanilla Game desliga */
 {let wr=[];try{wr=JSON.parse(localStorage.getItem('rotaNeon.m2ex')||'[]')}catch(e){}let ch=0;try{await md.getFileHandle('LEIA.txt')}catch(e){await rnTxt(md,'LEIA.txt',M2_TXT.replace(/\r?\n/g,'\r\n'))}
  for(const k in M2_EX)if(wr.indexOf(k)<0){let ex=false;try{await md.getFileHandle(k);ex=true}catch(e){}if(!ex)await rnTxt(md,k,M2_EX[k].replace(/\r?\n/g,'\r\n'));wr.push(k);ch=1}if(ch)try{localStorage.setItem('rotaNeon.m2ex',JSON.stringify(wr))}catch(e){}}
 await m2OffRead(md);const seen=new Set();let hm=0;if(on)for await(const[n,h]of md.entries()){if(h.kind!=='file'||!/\.js$/i.test(n)||m2Off.has(n.toLowerCase()))continue;seen.add(n);const f=await h.getFile(),k=f.size+':'+f.lastModified;if(m2Keys.get(n)===k)continue;m2Keys.set(n,k);const cd=await f.text();if(/\b(casa|house|cama|bed|geladeira|fridge)\b/i.test(cd))hm=1;F.modRun(n,cd)}
 try{localStorage.setItem('rnHouseMods',hm?'1':'0')}catch(e){}
 if(on)try{const mm=await root.getDirectoryHandle('mods');for await(const[n,h]of mm.entries()){if(h.kind!=='file'||!/\.js$/i.test(n)||m2Off.has(n.toLowerCase()))continue;const nk='mods/'+n;seen.add(nk);const f=await h.getFile(),k=f.size+':'+f.lastModified;if(m2Keys.get(nk)===k)continue;m2Keys.set(nk,k);F.modRun(nk,await f.text())}}catch(e){}
 // engrenagem > "Procurar mods em todas as subpastas" (ferramentas .exe): .js em qualquer pasta do jogo, relido a cada 10 s
 if(on&&Date.now()-(m2Load.pt||0)>1e4){m2Load.pt=Date.now();await m2PackRead(root)}
 if(on&&m2Pack&&m2Pack.sub){if(Date.now()-(m2Load.st||0)>1e4){m2Load.st=Date.now();m2Load.sub=[];const walk=async(d,pre,dep)=>{if(dep>6)return;for await(const[n,h]of d.entries()){const ln=n.toLowerCase();if(h.kind==='directory'){if(!pre&&(ln==='exdata'||ln==='launcher'||ln==='mods 2'))continue;await walk(h,pre+n+'/',dep+1)}else if(pre&&/mod/i.test(pre)&&/\.js$/i.test(n)&&!m2Off.has(n.toLowerCase()))m2Load.sub.push([pre+n,h])}};await walk(root,'',0)}
  for(const[n,h]of m2Load.sub||[]){seen.add(n);try{const f=await h.getFile(),k=f.size+':'+f.lastModified;if(m2Keys.get(n)===k)continue;m2Keys.set(n,k);F.modRun(n,await f.text())}catch(e){}}}
 for(const n of[...m2Keys.keys()])if(!seen.has(n)){m2Keys.delete(n);F.modRun(n,null);if(F.toast)F.toast('🧩 mod desligado: '+n)}}catch(e){}}
// MODS DEFINITIVOS: .txt em inglês -> o algoritmo (regras, sem internet) escreve um .js em "mods 2"
const MD_TXT=`MODS DEFINITIVOS
Escreve um .txt aqui em INGLÊS, uma ordem por linha. O jogo lê sozinho (a cada 2 s), cria um .js igual de nome
na pasta "mods 2" (ex.: turbo.txt -> "turbo (definitivo).js") e roda na hora (se os mods tiverem ligados pelo "Jogar com mods.bat").
Apagou o .txt = o .js some também. A linha que ele não entender vira comentário no .js e aparece um aviso.

O QUE ELE ENTENDE (exemplos):
  all cars reach 1 billion km/h and accelerate slowly
  cars go 900 km/h
  infinite fuel
  i run at 500 km/h
  fire trail / fire from my legs / lightning / rainbow trail / snow / smoke / super jump / money magnet / walk through walls
  give me 50000 money
  every 10 seconds give me 1000 money
  no police            (polícia nunca te pega)
  always 5 stars
  make me giant 6      /  make me tiny
  slow motion          /  time 2
  disco / mirror / drunk / chaos / car rain 800
  falling cubes 100    /  falling balls
  say "hello world"
  teleport me home
  kaique turns into a car in whatcraude profile pictures  /  kaique's profile picture is a cat
  kaique is a bear      /  i am a cat   (bear, panda, cat, dog, pig, frog, fox, rabbit, robot)
  keep car gas always on its current   (gasolina congelada pra sempre, salva na mods save)
  dial 777 to give me 5000 money   (cria código de cheat novo no telefone)
  QUALQUER COISA is a pig / is red / is giant / goes 500 km/h
     -> o mod procura isso no jogo ao vivo (carros GAMEPLAY pelo nome, objetos de outros mods,
        nome do mod que criou, police, cars...). Dá pra fazer mod de mod: "chuva de cubos is red"
  when i press j jump forward 80 meters
  when i press k give me 1000 money
  press b to boost the car
  press h to go home
  press n to spawn a cube
Números podem ser: 500, 1,000,000, 2.5, ten, a million, 3 billion...
`;
// corretor do algoritmo: tira acento e acha o nome mais parecido no que ele já aprendeu (knowledge), tolerando 1-2 letras erradas
function enLev(a,b){if(Math.abs(a.length-b.length)>2)return 9;const d=[];for(let i=0;i<=a.length;i++){d[i]=[i];for(let j=1;j<=b.length;j++)d[i][j]=i?Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1)):j}return d[a.length][b.length]}
function enFix(t){const n=String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim(),KB=(typeof window!=='undefined'&&window.__rnKB)||{};if(KB[n]||/^(i|me|myself|player)$/.test(n))return n;let best=n,bd=9;
 for(const k of Object.keys(KB).concat(['kaique','police','cars'])){const lim=k.length>6?2:1,d=enLev(n,k);if(d<=lim&&d<bd){bd=d;best=k}const w=n.split(' ');if(w.length>1){const j=w.map(x=>{let b2=x,bd2=9;for(const kw of k.split(' ')){const e=enLev(x,kw);if(e<=(kw.length>5?1:0)&&e<bd2){bd2=e;b2=kw}}return b2}).join(' ');if(j===k&&bd>1){bd=1;best=k}}}return best}
const EN_W={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,twenty:20,fifty:50,hundred:100},EN_M={thousand:1e3,k:1e3,million:1e6,billion:1e9,trillion:1e12};
function enNums(s){const out=[];const re=/(\d[\d,]*(?:\.\d+)?|\b(?:a|an|zero|one|two|three|four|five|six|seven|eight|nine|ten|twenty|fifty|hundred)\b)\s*(thousand|million|billion|trillion|k\b)?/gi;let m;
 while((m=re.exec(s))){const w=m[1].toLowerCase();let n;if(/^\d/.test(w))n=parseFloat(w.replace(/,/g,''));else if(w==='a'||w==='an'){if(!m[2])continue;n=1}else n=EN_W[w];if(m[2])n*=EN_M[m[2].toLowerCase()];if(isFinite(n))out.push(n)}return out}
const EN_PW=[[/fire|flame|burn/,'🔥'],[/lightning|electric|thunder|spark/,'⚡'],[/rainbow/,'🌈'],[/snow|ice|frost|freez/,'❄'],[/smoke|dust/,'💨'],[/jump/,'🚀'],[/magnet/,'🧲'],[/ghost|through walls|through buildings|no ?clip/,'👻']];
function enAct(l){const n=enNums(l)[0];
 if(/home|house/.test(l))return'rn.casa();';
 if(/money|cash|dollar|reais|coins?/.test(l))return'rn.grana('+(n||1000)+');';
 if(/jump forward|dash|forward|teleport ahead|blink/.test(l))return'{const p=rn.pos(),d='+(n||50)+';rn.tp(p.x+Math.sin(p.yaw)*d,p.z+Math.cos(p.yaw)*d);}';
 if(/boost|nitro|turbo|faster/.test(l))return'{const c=rn.carro();if(c){c.v.multiplyScalar('+(n&&n<50?n:2)+');rn.cam();}}';
 if(/stop the car|brake|stop car/.test(l))return'{const c=rn.carro();if(c)c.v.set(0,0);}';
 if(/no police|lose (the )?police|clear stars|0 stars/.test(l))return'rn.estrelas(0);';
 if(/stars?|wanted/.test(l))return'rn.estrelas('+Math.min(5,n||5)+');';
 if(/giant|huge|big/.test(l))return"rn.cmd('gigante',"+(n||4)+');';
 if(/tiny|small|ant\b/.test(l))return"rn.cmd('formiga',"+(n||.3)+');';
 if(/normal|reset|undo/.test(l))return"rn.cmd('normal');";
 if(/cube|box/.test(l))return'{const p=rn.pos();rn.cubo(p.x+Math.sin(p.yaw)*4,6,p.z+Math.cos(p.yaw)*4,Math.random()*0xffffff|0,1+Math.random()*2);}';
 if(/ball|sphere/.test(l))return'{const p=rn.pos();rn.bola(p.x+Math.sin(p.yaw)*4,6,p.z+Math.cos(p.yaw)*4,Math.random()*0xffffff|0,1);}';
 if(/car rain|rain of cars|cars? fall/.test(l))return"rn.cmd('chuva',"+(n||300)+');';
 const q=l.match(/["“'](.+?)["”']/);if(q||/say|message|show/.test(l))return'rn.msg('+JSON.stringify(q?q[1]:l.replace(/^(say|show( a)? message|message)\s*/,''))+');';
 return null}
// ALGORITMO 2 (reforçado): só roda nas linhas que o algoritmo 1 não entendeu. Limpa enrolação, traduz PT->EN, e monta frases que o 1 entende
// a partir de palavras-chave soltas (quem + o quê + quando). Mais solto: pode errar, mas tenta.
function enRe(raw){const l=enPT(raw);return enRe2(raw,l)}
function enPT(raw){let l=' '+String(raw).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[!?¡¿]+/g,' ').replace(/\s+/g,' ')+' ';
 const PT=[[/ quando (eu )?(aperto|apertar|clicar|clico|pressionar) (a |na |o )?(tecla |botao )?/g,' when i press '],[/ (o|a|os|as) (kaique|kaik|kaic)\b/g,' kaique'],[/ (se )?(transforma(r|m)?|transforme(m)?|transformo|vir(a|ar|am|e|em|o)|virando|fic(a|ar|am|o|ou)|fiqu(e|em)) (em |num |numa |um |uma )?/g,' turns into '],[/ (deixa|faz|faca|fazer)( o| a)? /g,' make '],[/ eu /g,' i '],[/ (meu|minha|me) /g,' my '],[/ (todos os |os )?carros /g,' cars '],[/ carro /g,' car '],[/ (moto|motinha) /g,' motorcycle '],[/ gatos? /g,' cat '],[/ (cachorro|cao|cachorrinho) /g,' dog '],[/ ursos? /g,' bear '],[/ porcos? /g,' pig '],[/ sapos? /g,' frog '],[/ raposa /g,' fox '],[/ coelhos? /g,' rabbit '],[/ robos? /g,' robot '],[/ fantasmas? /g,' ghost '],[/ (gigante|grandao|enorme) /g,' giant '],[/ (pequeno|pequenininho|minusculo|formiga) /g,' tiny '],[/ vermelhos? /g,' red '],[/ azul /g,' blue '],[/ verdes? /g,' green '],[/ amarelos? /g,' yellow '],[/ rosas? /g,' pink '],[/ roxos? /g,' purple '],[/ laranjas? /g,' orange '],[/ pretos? /g,' black '],[/ brancos? /g,' white '],[/ dourados? /g,' gold '],[/ (foto|fotos|imagem) de perfil /g,' profile picture '],[/ (de )?(dinheiro|grana|reais|real) /g,' money '],[/ quando (eu )?(aperto|apertar|clicar|clico) (a |na )?(tecla )?/g,' when i press '],[/ a cada /g,' every '],[/ segundos? /g,' seconds '],[/ minutos? /g,' minutes '],[/ (policia|policial|pm) /g,' police '],[/ estrelas? /g,' stars '],[/ (gasolina|combustivel) infinit[ao] /g,' infinite fuel '],[/ chuva de carros /g,' car rain '],[/ (pra |para )?casa /g,' home '],[/ me da /g,' give me '],[/ ganha(r)? /g,' give me '],[/ por hora /g,' '],[/ kmh /g,' km/h '],[/ cavalos? /g,' horse '],[/ dragaos? /g,' dragon '],[/ tubaraos? /g,' shark '],[/ macacos? /g,' monkey '],[/ leaos? /g,' lion '],[/ tigres? /g,' tiger '],[/ vacas? /g,' cow '],[/ unicornios? /g,' unicorn '],[/ palhacos? /g,' clown '],[/ caveiras? /g,' skull '],[/ diabos? /g,' devil '],[/ diabinhos? /g,' devil '],[/ anjos? /g,' angel '],[/ reis? /g,' king '],[/ rainhas? /g,' queen '],[/ hamburguers? /g,' burger '],[/ fogos? /g,' fire '],[/ estrelas? /g,' star '],[/ coracaos? /g,' heart '],[/ coroas? /g,' crown '],[/ luas? /g,' moon '],[/ sols? /g,' sun '],[/ arco-iriss? /g,' rainbow '],[/ flors? /g,' flower '],[/ arvores? /g,' tree '],[/ bolas? /g,' ball '],[/ patos? /g,' duck '],[/ galinhas? /g,' chicken '],[/ frangos? /g,' chicken '],[/ pinguims? /g,' penguin '],[/ cobras? /g,' snake '],[/ foguetes? /g,' rocket '],[/ aviaos? /g,' plane '],[/ caminhaos? /g,' truck '],[/ onibuss? /g,' bus '],[/ alienigenas? /g,' alien '],[/ ets? /g,' alien '],[/ ninjas? /g,' ninja '],[/ policias? /g,' police '],[/ viaturas? /g,' police '],[/ urso pandas? /g,' panda '],[/ robozinhos? /g,' robot '],[/ (pular|pulo|pula) (muito |bem )?(alto|alt[aã]o)|super ?pulo /g,' super jump '],[/ (foto|fotos|imagem|avatar)( de perfil| do perfil)? /g,' profile picture ']];
 for(const[a,b]of PT)l=l.replace(a,b);
 l=l.replace(/ (please|pls|plz|por favor|pfv|pf) /g,' ').replace(/^ ?(i want( it)?( to| that)?|i wish|i'd like( to)?|can you|could you|make it so( that)?|so that|lets|let's|eu quero( que)?|quero( que)?|it would be cool if|a mod (that|where)|mod (that|where)|when the game starts,?|faz (com )?que|coloca( que)?) /,' ').replace(/ (pls|please|por favor|ok|tbm|tambem) $/,' ').replace(/\s+/g,' ').trim();
 return l}
function enRe2(raw,l){
 const out=[];const add=x=>{x=x&&x.replace(/\s+/g,' ').trim();if(x&&x!==String(raw).toLowerCase().trim()&&!out.includes(x))out.push(x)};
 // palavras-chave soltas
 const KB=(typeof window!=='undefined'&&window.__rnKB)||{};let S=null;
 if(/\bkaique\b/.test(l))S='kaique';else if(/\b(i|me|my|myself|player|character|personagem)\b/.test(l))S='i';else if(/\b(cars|vehicles|all cars|every car|traffic)\b/.test(l))S='cars';else{for(const k of Object.keys(KB))if(k.length>2&&l.includes(k)){S=k;break}}
 const AN=l.match(/\b(bear|panda|cat|dog|pig|frog|fox|rabbit|robot)s?\b/),CO=l.match(/\b(red|blue|green|yellow|pink|purple|orange|black|white|gold|cyan|gray|grey|brown)\b/),SZ=l.match(/\b(giant|huge|big|tiny|small|mini)\b/),SP=l.match(/(\d[\d.,]*) ?(km|mph)/),PF=/\b(profile|pfp|avatar|pic|pics|picture|pictures|photo|photos|icon)\b/.test(l);
 const EMW=l.match(/\b(car|motorcycle|bike|truck|bus|police|taxi|rocket|plane|cat|dog|bear|panda|pig|frog|fox|rabbit|bunny|monkey|lion|tiger|cow|horse|unicorn|dragon|shark|robot|ghost|alien|clown|skull|poop|devil|angel|cowboy|king|queen|ninja|pizza|burger|banana|fire|star|heart|money|crown|sun|moon|rainbow|flower|tree|ball|duck|chicken|penguin|snake)\b/g);
 let act=null;
 if(PF&&S&&EMW){const w=EMW.filter(x=>x!==S).pop();if(w)act=(S==='i'?'my':S+"'s")+' profile picture is a '+w}
 else if(S&&S!=='cars'&&AN)act=(S==='i'?'i am':S+' is')+' a '+AN[1];
 else if(S&&CO&&S!=='i')act=(S==='cars'?'cars are':S+' is')+' '+CO[1];
 else if(S&&SZ)act='make '+(S==='i'?'me':S)+' '+SZ[1];
 else if(SP)act=(S&&S!=='i'&&S!=='cars'?S+' goes ':'cars go ')+SP[1]+' '+SP[2]+'/h';
 const K=l.match(/\b(?:press|key|tecla|button|botao) ([a-z0-9])\b/),E=l.match(/\bevery (\d[\d.,]*|[a-z]+) ?(seconds|secs|s|minutes|mins)\b/);
 const body=act||l.replace(/\b(when i press|press|key|tecla|button|botao) [a-z0-9]\b/,'').replace(/\bevery (\d[\d.,]*|[a-z]+) ?(seconds|secs|s|minutes|mins)\b/,'').replace(/\s+/g,' ').trim();
 if(K)add('when i press '+K[1]+' '+body);else if(E)add('every '+E[1]+' '+E[2]+' '+body);else if(act)add(act);
 if(/police|stars|wanted/.test(l)&&/\b(no|never|without|sem|nunca|zero|lose|clear)\b/.test(l))add('every 1 seconds no police');
 add(l);
 if(/money|cash|rich/.test(l)&&!K&&!E){const n=(l.match(/\d[\d.,]*/)||[])[0];add('every 10 seconds give me '+(n||1000)+' money')}
 return out.slice(0,4)}
function enMod(txt,name,OPT){OPT=OPT||{};const setup=[],tick=[],keys=[],stops=[],bad=[],fx=new Set();let car=null,fuel=false,ghostCar=false;
 const lines=txt.split(/\r?\n|;|\.(?!\d)/).map(s=>s.trim()).filter(s=>s&&!/^(#|\/\/)/.test(s)),L0=lines.slice(),RW=new Map(),a2=[],RF=new Set();
 for(const raw of lines){const l=raw.toLowerCase().replace(/\s+/g,' ');let ok=false;const ns=enNums(l),n=ns[0];
  // foto de perfil: "kaique turns into a car in whatcraude profile pictures", "kaique's profile picture is a car", "change kaique's pfp to a cat"
  {const EM={car:'🚗',cars:'🚗',motorcycle:'🏍️',bike:'🏍️',moto:'🏍️',truck:'🚚',bus:'🚌',police:'🚓',taxi:'🚕',rocket:'🚀',plane:'✈️',cat:'🐱',dog:'🐶',bear:'🐻',panda:'🐼',pig:'🐷',frog:'🐸',fox:'🦊',rabbit:'🐰',bunny:'🐰',monkey:'🐵',lion:'🦁',tiger:'🐯',cow:'🐮',horse:'🐴',unicorn:'🦄',dragon:'🐉',shark:'🦈',robot:'🤖',ghost:'👻',alien:'👽',clown:'🤡',skull:'💀',poop:'💩',devil:'😈',angel:'😇',cowboy:'🤠',king:'🤴',queen:'👸',ninja:'🥷',pizza:'🍕',burger:'🍔',banana:'🍌',fire:'🔥',star:'⭐',heart:'❤️',money:'💰',crown:'👑',sun:'☀️',moon:'🌙',rainbow:'🌈',flower:'🌸',tree:'🌳',ball:'⚽',duck:'🦆',chicken:'🐔',penguin:'🐧',snake:'🐍'};
   const PF='(?:profile )?(?:pictures?|pics?|photos?|avatars?|icons?|pfps?)';let q,who=null,w=null;
   if((q=l.match(new RegExp('^(.+?) (?:turns? into|becomes?|is|are|changes? (?:in)?to|as) (?:an? |the )?([a-z]+)(?: emoji)? (?:in|on|at) (?:the |his |her |their |my )?(?:[a-z]+ )?'+PF+'(?: on [a-z]+)?$')))){who=q[1];w=q[2]}
   else if((q=l.match(new RegExp("^(?:make |set |change |turn )?(.+?)(?:'s|s'|’s)? (?:whatcraude |whatscraude |insta(?:craude)? |instagram |whatsapp )?"+PF+'(?: on [a-z]+)? (?:is|are|becomes?|turns? into|to|into|=|as|with) (?:an? |the )?([a-z]+)(?: emoji)?$')))){who=q[1];w=q[2]}
   if(who&&w&&EM[w]){who=enFix(who.replace(/^(the|a|an|my) /,'').trim());const k=/^(i|me|my|myself)$/.test(who)?'você':who;setup.push("rn.foto("+JSON.stringify(k)+",'"+EM[w]+"');");setup.push("rn.msg('🖼️ "+k.replace(/'/g,'')+" agora é "+EM[w]+" nas fotos de perfil');");continue}}
  // "X is a bear", "turn X into a cat", "make X giant", "X is red", "X goes 500 km/h": X = kaique, eu, ou qualquer coisa do jogo (procura ao vivo)
  {const AN={bear:'bear',bears:'bear',panda:'panda',pandas:'panda',cat:'cat',cats:'cat',kitten:'cat',dog:'dog',dogs:'dog',puppy:'dog',pig:'pig',pigs:'pig',frog:'frog',frogs:'frog',fox:'fox',foxes:'fox',rabbit:'rabbit',bunny:'rabbit',rabbits:'rabbit',robot:'robot',robots:'robot',human:'',normal:'',person:''};
   const CL={red:0xff2a2a,blue:0x2a6bff,green:0x2aff5a,yellow:0xffe02a,pink:0xff3ec8,purple:0x9a3cff,orange:0xff8a2a,black:0x111111,white:0xf4f4f4,gold:0xffc83c,cyan:0x3cf0ff,gray:0x888888,grey:0x888888,brown:0x6b4423};
   let tgt=null,act=null;let q;
   if((q=l.match(/^(?:turn|transform|change) (.+?) (?:into|to) (?:an? )?([a-z]+)$/))||(q=l.match(/^make (.+?) (?:an? )([a-z]+)$/))||(q=l.match(/^(.+?) (?:is|are|becomes?|turns? into) (?:an? )?([a-z]+)$/))||(q=l.match(/^(i) am (?:an? )?([a-z]+)$/))){
    const w=q[2];if(w in AN)act={an:AN[w]};else if(w in CL)act={cor:CL[w]};else if(/^(giant|huge|big|gigantic)$/.test(w))act={tam:n||4};else if(/^(tiny|small|mini|little)$/.test(w))act={tam:n||.3};if(act)tgt=q[1]}
   if(!act&&(q=l.match(/^make (.+?) (giant|huge|big|tiny|small)(?: \S+)?$/))){tgt=q[1];act={tam:/tiny|small/.test(q[2])?(n||.3):(n||4)}}
   if(!act&&(q=l.match(/^(.+?) (?:goes|go|runs?|drives?) (?:at )?\S+ ?(km|mph)/))&&!/^(all |the |every )?(cars?|vehicles?|bikes?|i|me)$/.test(q[1])&&n){tgt=q[1];act={vel:/mph/.test(l)?n*1.609:n}}
   if(act&&tgt){tgt=enFix(tgt.replace(/^(the|a|an|my) /,'').trim());const isMe=/^(i|me|myself|my character|player|the player)$/.test(tgt),isKq=/kaique/.test(tgt);
    if((isMe||isKq)&&'an' in act){const who=isKq?'kaique':'eu';setup.push("rn.bicho('"+who+"',"+JSON.stringify(act.an||null)+");");stops.push("rn.bicho('"+who+"',null);");continue}
    if(isMe&&act.tam){setup.push("rn.cmd('"+(act.tam>=1?'gigante':'formiga')+"',"+act.tam+");");stops.push("rn.cmd('normal');");continue}
    const v='f'+tick.length,fn='a'+tick.length,ap='an' in act?"rn.virar(a,"+JSON.stringify(act.an||null)+")":act.cor!=null?"rn.pintar(a,"+act.cor+")":act.tam?"rn.tamanho(a,"+act.tam+")":"rn.velocidadeDe(a,"+act.vel+")";
    setup.push('let '+v+'=0,'+v+'w=0;');
    // procura no jogo ao vivo a cada 1 s (acha também o que outros mods criarem depois)
    tick.push(v+'+=dt;if('+v+'>=1){'+v+'=0;const a=rn.achar('+JSON.stringify(tgt)+');if(a.length){'+ap+';if('+v+'w!==1){'+v+'w=1;rn.msg("🔎 achei "+a.length+" × '+tgt.replace(/"/g,'')+'")}}else if(!'+v+'w){'+v+'w=2;const kb=(window.__rnKB||{})['+JSON.stringify(tgt)+'];rn.msg(kb?"🧠 sei que '+tgt.replace(/"/g,'')+' é "+Object.keys(kb.kinds).join(" + ")+", procurando no jogo…":"🔎 procurando \\"'+tgt.replace(/"/g,'')+'\\" no jogo…")}}');
    if('an' in act)stops.push('rn.virar(rn.achar('+JSON.stringify(tgt)+'),null);');
    continue}}
  // novo código de cheat no telefone: "dial 777 to give me 5000 money", "cheat code 4040 makes me giant", "when i dial 911 go home"
  {const q=l.match(/^(?:when i (?:dial|call|type)|dial|call|(?:new )?(?:cheat )?code|cheat|number) ([0-9#*]{2,12})\b[ ,:]*(?:to|=|gives?|makes?|and|then|for|will)?\s*(.*)$/);
   if(q){let a=enAct(q[2]);if(!a&&/giant|huge|big/.test(q[2]))a="rn.cmd('gigante',"+(enNums(q[2])[0]||4)+");";if(!a&&/tiny|small/.test(q[2]))a="rn.cmd('formiga',.3);";if(!a&&/normal|reset/.test(q[2]))a="rn.cmd('normal');";if(!a&&/chaos/.test(q[2]))a="rn.cmd('caos');";if(!a&&/disco/.test(q[2]))a="rn.cmd('disco');";
    const an=q[2].match(/(?:into|an?) (bear|panda|cat|dog|pig|frog|fox|rabbit|robot)s?\b/);if(!a&&an)a="rn.bicho('eu','"+an[1]+"');";
    if(a){keys.push("rn.codigo('"+q[1]+"',()=>{"+a+"},"+JSON.stringify('🧩 '+raw)+");");continue}}}
  let m=l.match(/^(?:when|if|whenever) i (?:press|hit|push) (?:the )?(?:key )?([a-z0-9])\b[ ,]*(?:then )?(?:,)?(.*)$/)||l.match(/^press (?:the )?(?:key )?([a-z0-9])\b (?:to|and|for|=)? ?(.*)$/);
  if(m){const a=enAct(m[2]);if(a){keys.push("rn.tecla('"+m[1]+"',()=>{"+a+"});");continue}}
  m=l.match(/^every (\d[\d.,]*|[a-z]+) ?(seconds?|secs?|s|minutes?|mins?)\b[ ,]*(.*)$/);
  if(m){const k=enNums(m[1])[0]||1,sec=/^m/.test(m[2])?k*60:k,a=enAct(m[3]);if(a){const v='t'+tick.length;setup.push('let '+v+'=0;');tick.push(v+'+=dt;if('+v+'>='+sec+'){'+v+'=0;'+a+'}');continue}}
  if(/\b(cars?|vehicles?|bikes?|motorcycles?)\b/.test(l)&&(/km|mph|speed|fast|reach|go|top/.test(l))&&n){let k=/mph/.test(l)?n*1.609:n;
   car={max:k,rate:/slow|long|a lot|lots|gradual/.test(l)?.2:/instant|quick|fast(er)? accel|rapid/.test(l)?1.2:k>2000?.35:0};if(k>2000)ghostCar=true;fuel=fuel||k>2000;ok=true}
  if(/infinite (fuel|gas|gasoline|battery)|unlimited (fuel|gas)|never run out/.test(l)){fuel=true;ok=true}
  if(/\b(i|me|player|character|guy|man|run|walk)\b/.test(l)&&/(km|speed|fast|run)/.test(l)&&!/\bcars?\b/.test(l)&&(n||/very fast|super fast|super speed/.test(l))){setup.push('rn.velocidade('+(n||300)+');');stops.push('rn.velocidade(0);');ok=true}
  if(/fire|flame|burn|rocket/.test(l)&&/\b(legs?|feet|foot|shoes?)\b/.test(l)&&!/press|every/.test(l)){fx.add('🦵');ok=true}
  else for(const[r,e]of EN_PW)if(r.test(l)&&!/press|every/.test(l)){fx.add(e);ok=true}
  if(/(keep|freeze|lock|hold|never change)\b.*\b(gas|fuel|gasoline|battery|tank)/.test(l)||/(gas|fuel|battery)\b.*\b(frozen|always|forever|never (?:go(?:es)? down|drops?|changes?))/.test(l)){tick.length;setup.push('rn.gasCongelado(true);');ok=true}
  if(/(give|add|get|spawn)\b.*(money|cash|dollars?|reais|coins)/.test(l)&&n&&!ok){setup.push('rn.grana('+n+');');ok=true}
  if(/no police|police (is )?(off|never|disabled|blind)|never wanted|ignore (the )?police|police can'?t/.test(l)){tick.push('if(rn.estrelas())rn.estrelas(0);');ok=true}
  else if(/always (\d|five|max)/.test(l)&&/star|wanted/.test(l)){tick.push('if(rn.estrelas()<'+Math.min(5,n||5)+')rn.estrelas('+Math.min(5,n||5)+');');ok=true}
  else if(/stars?|wanted level/.test(l)&&n!=null&&!ok){setup.push('rn.estrelas('+Math.min(5,n)+');');ok=true}
  if(!ok&&/giant|huge|big/.test(l)){setup.push("rn.cmd('gigante',"+(n||4)+');');stops.push("rn.cmd('normal');");ok=true}
  if(!ok&&/tiny|small|\bant\b/.test(l)){setup.push("rn.cmd('formiga',"+(n||.3)+');');stops.push("rn.cmd('normal');");ok=true}
  if(!ok&&/slow motion|slow ?mo/.test(l)){setup.push("rn.cmd('tempo',.3);");stops.push("rn.cmd('tempo',1);");ok=true}
  if(!ok&&/^time\b|fast forward|speed up time/.test(l)){setup.push("rn.cmd('tempo',"+(n||2)+');');stops.push("rn.cmd('tempo',1);");ok=true}
  if(!ok)for(const w of['disco','mirror','drunk','chaos'])if(l.indexOf(w)>=0){setup.push("rn.cmd('"+{disco:'disco',mirror:'espelho',drunk:'bebado',chaos:'caos'}[w]+"');");stops.push("rn.cmd('normal');");ok=true}
  if(!ok&&/car rain|rain of cars|raining cars|cars? fall/.test(l)){setup.push("rn.cmd('chuva',"+(n||500)+');');ok=true}
  if(!ok&&/(falling )?(cubes?|box(es)?|balls?|spheres?)/.test(l)){const ball=/ball|sphere/.test(l),v='cb'+setup.length;setup.push('let '+v+'=[];rn.tecla("k",()=>{'+v+'.forEach(rn.tirar);'+v+'=[];});');
   tick.push('if(Math.random()<dt*6&&'+v+'.length<'+Math.min(400,n||80)+'){const p=rn.pos(),o=rn.'+(ball?'bola':'cubo')+'(p.x+(Math.random()-.5)*30,25,p.z+(Math.random()-.5)*30,[0xff3ec8,0x3cf0ff,0x7dff5c,0xffd23f][Math.random()*4|0],'+(ball?'.4+Math.random()*.8':'.5+Math.random()')+');o.userData.v=0;'+v+'.push(o)}for(const o of '+v+'){if(o.position.y>.6){o.userData.v-=20*dt;o.position.y=Math.max(.6,o.position.y+o.userData.v*dt)}o.rotation.y+=dt}');ok=true}
  if(!ok&&/teleport (me )?home|go home|send me home/.test(l)){setup.push('rn.casa();');ok=true}
  if(!ok){const q=l.match(/(?:say|show|message|text|write)[^"“']*["“'](.+?)["”']/i);if(q){setup.push('rn.msg('+JSON.stringify(raw.match(/["“'](.+?)["”']/)[1])+');');ok=true}}
  if(!ok){const o=RW.get(raw);if(o)RF.add(raw);const src=o?o.src:raw,c=o?o.left:(OPT.no2?[]:enRe(raw));if(c.length){const nx=c[0];RW.set(nx,{src,left:c.slice(1)});lines.splice(lines.indexOf(raw,0)+1,0,nx);continue}bad.push(src)}}
 for(const[k,o]of RW)if(!RF.has(k))a2.push(o.src+'  →  '+k);
 if(fx.size){setup.push("rn.poder('"+[...fx].join('')+"');");stops.push("rn.poder('');")}
 let js='// MOD DEFINITIVO gerado de "'+name+'.txt" (permanent mods). Edita o .txt, não este arquivo: ele é refeito sozinho.\n'+L0.map(l=>'//   '+l).join('\n')+'\n'+(a2.length?'// ALGORITMO 2 entendeu assim:\n'+a2.map(l=>'//   '+l).join('\n')+'\n':'');
 if(car){js+='const MAX='+(car.max/3.6)+',RATE='+car.rate+',GH='+ghostCar+';let cur=null,o=null;\nfunction volta(){if(!cur)return;cur.max=o.max;cur.acc=o.acc;cur.tankKm=o.tank;cur.ghost=false;if(cur.v.length()>o.max)cur.v.setLength(o.max);cur=null}\n';
  tick.push('{const c=rn.carro();if(c!==cur){volta();if(c){cur=c;o={max:c.max,acc:c.acc,tank:c.tankKm}}}if(c){const v=Math.abs(c.fwd());c.max=MAX;c.acc=RATE?Math.max(o.acc,v*RATE):Math.max(o.acc,MAX/5);'+(fuel?'c.tankKm=1e15;c.fu=1;':'')+'if(GH){c.ghost=v>170;if(c.ghost){const m=rn.mapa(),w=m.x1-m.x0,h=m.z1-m.z0;let j=false;if(c.p.x<m.x0||c.p.x>m.x1){c.p.x=m.x0+((c.p.x-m.x0)%w+w)%w;j=true}if(c.p.y<m.z0||c.p.y>m.z1){c.p.y=m.z0+((c.p.y-m.z0)%h+h)%h;j=true}if(j||v>400)rn.cam()}}}}');stops.push('volta();')}
 else if(fuel)tick.push('{const c=rn.carro();if(c)c.fu=1;}');
 js+=setup.join('\n')+'\n';if(tick.length)js+='rn.tick(dt=>{\n'+tick.join('\n')+'\n});\n';js+=keys.join('\n')+'\n';if(stops.length)js+='rn.aoParar(()=>{'+stops.join('')+'});\n';
 if(bad.length)js+='// NÃO ENTENDI:\n'+bad.map(b=>'//   '+b).join('\n')+'\nrn.msg('+JSON.stringify('⚠️ '+name+': não entendi '+bad.length+' linha(s), olha o .js')+');\n';
 js+='rn.msg('+JSON.stringify('🧩 '+name+' ligado')+');\n';return{js,bad:bad.length,ok:L0.length-bad.length,a2:a2.length,badL:bad}}
window.__enMod=enMod;
// ===== IA LOCAL (aba "Local AIs" do launcher). Ordem pedida pelo dono:
// alg 1 + 2 sozinhos -> se falhar: ALGORITMO 3 (acha no log o que é compatível com a ordem) -> E5 (tradutor/corretor: escolhe a frase do log)
// -> alg 1 -> (teste do Qwen, se ligado nas settings do launcher) -> alg 2 -> Qwen escreve o código -> (teste do Qwen)
const RNV=(()=>{const AN=['bear','panda','cat','dog','pig','frog','fox','rabbit','robot'],CO=['red','blue','green','yellow','pink','purple','orange','black','white','gold','cyan','gray','brown'],
 EM=['car','motorcycle','truck','bus','police','taxi','rocket','plane','cat','dog','bear','panda','pig','frog','fox','rabbit','monkey','lion','tiger','cow','horse','unicorn','dragon','shark','robot','ghost','alien','clown','skull','poop','devil','angel','cowboy','king','queen','ninja','pizza','burger','banana','fire','star','heart','money','crown','sun','moon','rainbow','flower','tree','ball','duck','chicken','penguin','snake'],
 ACT=['give me N money','teleport home','make me giant','make me tiny','no police','5 stars','boost','stop the car','normal','jump forward N meters','car rain','falling cubes','say "T"'],
 FX=['disco','mirror','drunk','chaos','car rain','falling cubes','falling balls','infinite fuel','fire trail','lightning','super jump','teleport home','every 1 seconds no police','every 10 seconds give me N money','cars go N km/h','i run at N km/h','say "T"'];
 const P=[];const add=(t,c)=>P.push({t,c});
 for(const w of['W','i'])for(const a of AN)add(w==='i'?'i am a '+a:'W is a '+a,'animal');
 for(const e of EM)add("W's profile picture is a "+e,'profile picture');
 for(const c of CO)add('W is '+c,'color');add('cars are COLOR','color');
 add('make W giant','size');add('make W tiny','size');add('W goes N km/h','speed');
 for(const f of FX)add(f,'effect');for(const a of ACT){add('when i press K '+a,'key');add('every N seconds '+a,'timer')}
 const API='rn.msg(t) rn.pos()->{x,z,yaw} rn.tp(x,z) rn.casa() rn.grana(n) rn.estrelas(n) rn.velocidade(kmh) rn.carro() rn.carros() rn.cmd(name,arg) name gigante|formiga|normal|disco|espelho|bebado|caos|chuva rn.tick(dt=>{}) rn.tecla(k,fn) rn.aoParar(fn) rn.cubo(x,y,z,cor,tam) rn.bola(x,y,z,cor,tam) rn.tirar(o) rn.bicho(who,animal) rn.achar(name) rn.virar(list,animal) rn.pintar(list,0xRRGGBB) rn.tamanho(list,n) rn.velocidadeDe(list,kmh) rn.foto(who,emoji) rn.codigo(num,fn,desc)';
 const words=new Set();for(const p of P)for(const w of p.t.toLowerCase().match(/[a-z]+/g)||[])if(w.length>2&&!/^(the|and|make|every|when|press|seconds|give|picture|profile)$/.test(w))words.add(w);
 return{P,AN,CO,EM,API,words:[...words],log:()=>'NEON ROUTE - what the mod algorithms understand (W = kaique, i, or anything in the game; N = number; K = key; T = text)\r\n\r\n'+P.map(p=>'['+p.c+'] '+p.t).join('\r\n')+'\r\n\r\nJS API (mods run as new Function("rn",code)):\r\n'+API.replace(/ rn\./g,'\r\nrn.')+'\r\n'}})();
// ALGORITMO 3: o que do log é compatível com a ordem (só isso vai pras IAs). Nada compatível = 0 pras IAs.
function enAlg3(line,map){let l=enPT(line);if(map)for(const k in map)l=l.replace(new RegExp('\\b'+k+'\\b','g'),map[k]);
 const ST=/^(kaique|turns?|into|becomes?|make|profile|pictures?|photos?|pfps?|avatars?|icons?|every|seconds?|minutes?|press|when|key|give|the|and|for|with|that|this|you|want|are|is|am|my|me|i|all|cars?|goes?|go|at|km|mph|nas|nos|das|dos|que|uma|para|pra|com|muito|bem|quero|mais|todo|todos|sempre|vez|vezes)$/;
 const tk=l.match(/[a-z]+/g)||[],known=[],unk=[];for(const t of tk){if(ST.test(t))continue;let hit=RNV.words.includes(t)?t:null;if(!hit&&t.length>4)hit=RNV.words.find(w=>Math.abs(w.length-t.length)<2&&enLev(w,t)<=1)||null;if(hit)known.push(hit);else if(t.length>2)unk.push(t)}
 const cat=new Set();if(/\b(profile|pictures?|photos?|pfps?|avatars?|icons?)\b/.test(l))cat.add('profile picture');if(/\b(giant|huge|big|tiny|small)\b/.test(l))cat.add('size');if(/\b(km|mph|speed)\b/.test(l))cat.add('speed');if(/\b(press|key)\b/.test(l))cat.add('key');if(/\bevery\b/.test(l))cat.add('timer');
 const who=/\bkaique\b/.test(l)?'kaique':/\b(i|me|my|myself)\b/.test(l)?'me':/\b(cars|vehicles|traffic)\b/.test(l)?'cars':'kaique',N=(l.match(/\d[\d.,]*/)||[])[0]||'1000',K=(l.match(/\b(?:press|key|tecla) ([a-z0-9])\b/)||[])[1]||'k',T=(String(line).match(/["“'](.+?)["”']/)||[])[1]||'hi';
 const fill=t=>t.replace(/\bW\b/g,who==='me'?'i':who).replace(/^i is /,'i am ').replace(/^make i /,'make me ').replace(/^i's /,'my ').replace(/^cars is /,'cars are ').replace(/^cars's /,"kaique's ").replace(/\bN\b/g,N).replace(/\bK\b/,K).replace(/"T"/,JSON.stringify(T)).replace(/COLOR/,'red');
 const hasW=p=>known.some(w=>new RegExp('\\b'+w+'\\b').test(p.t.toLowerCase()));
 const cats=[...cat].filter(c=>c!=='key'&&c!=='timer'),inCat=p=>cats.includes(p.c)||((cat.has('key')&&p.c==='key')||(cat.has('timer')&&p.c==='timer'));
 let P=RNV.P.filter(p=>(p.c!=='profile picture'||cat.has('profile picture'))&&(known.length?hasW(p)&&(!cat.size||inCat(p)||!RNV.P.some(q=>hasW(q)&&inCat(q))):cats.length&&inCat(p)));
 const cand=P.map(p=>({t:fill(p.t),c:p.c}));
 return{l,known,unk,cat:[...cat],cand}}
const AIS={cache:null,q:null,vec:new Map()};
async function aiIO(){const D=window.RNDesk&&window.RNDesk.ai;if(!D)return null;D.loc=D.has('runtime/rnai.js');
 if(D.loc&&!window.RNAI){const u=D.url('runtime/rnai.js');await new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
 if(!AIS.cache)try{AIS.cache=JSON.parse(D.text('cache.json')||'{}')}catch(e){AIS.cache={}}try{D.write('what-the-algorithms-understand.txt',RNV.log())}catch(e){}
 if(D.loc)await window.RNAI.init({read:async p=>D.read(p),url:async p=>D.url(p)});return D}
// 🌐 IA ONLINE (modo leve, opcional nas settings do launcher; as chaves ficam só no launcher, o jogo nunca vê). Manda só a ordem + a parte do log.
async function aiOnline(D,line,A){if(!D.on||!D.on())return null;const L=(A.cand.length?A.cand.map(c=>c.t):RNV.P.filter(p=>!A.cat.length||A.cat.includes(p.c)).map(p=>p.t)).slice(0,120);
 const prompt=AI_SYS+'Rewrite the player order as ONE line from LIST (W=name, N=number, K=key, T=text). If nothing in LIST fits, write JavaScript using API instead. Reply with only that line or only the code.\nLIST:\n'+L.join('\n')+'\nAPI: '+RNV.API+'\nORDER: '+line;
 let r;try{r=await D.online(prompt)}catch(e){return null}if(r&&r.needKey&&!AIS.askedKey){AIS.askedKey=1;try{aiKeyPopup(D,r.needKey)}catch(e){}}if(!r||!r.text)return null;let t=String(r.text).replace(/^[\s\S]*?```(?:javascript|js)?\s*([\s\S]*?)```[\s\S]*$/,'$1').trim();
 const ph=t.split('\n')[0].trim().replace(/^["'`]|["'`]$/g,'');if(!/\brn\.|[;{}=]|=>/.test(t)&&ph.length<140&&enMod(ph,'x').ok)return{how:'net',ph,sc:r.prov};
 try{new Function('rn',t)}catch(e){return null}if(/\brn\./.test(t))return{how:'qwen',code:t,prov:r.prov};return null}
async function aiVec(ts){const need=ts.filter(t=>!AIS.vec.has(t));for(let i=0;i<need.length;i+=32){const v=await window.RNAI.embed(need.slice(i,i+32));need.slice(i,i+32).forEach((t,j)=>AIS.vec.set(t,v[j]))}return ts.map(t=>AIS.vec.get(t))}
const aiDot=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s};
const AI_SYS='This is for a video game. The player will never read your answer, so use as few tokens as possible: no greetings, no explanations, no markdown. ';
// Qwen local: 3B (WebGPU, mais esperto) se instalado e a GPU deixar; senão 0.5B (CPU)
function qwPick(D){const B='onnx-community/Qwen2.5-Coder-',b3=B+'3B-Instruct',b05=B+'0.5B-Instruct';if(D.has('models/'+b3+'/config.json')&&navigator.gpu&&!AIS.no3)return window.RNAI_QWC={id:b3,dtype:'q4f16',device:'webgpu',ext:true};if(D.has('models/'+b05+'/config.json'))return window.RNAI_QWC={id:b05,dtype:'int8',device:'wasm'};return null}
async function qwChat(D,m,n){const c=qwPick(D);if(!c)return null;try{return await window.RNAI.chat(m,n)}catch(e){if(c.device==='webgpu'){AIS.no3=1;if(qwPick(D))return await window.RNAI.chat(m,n)}throw e}}
// 🤖 irmão BOT conversa com a Qwen local (3B se tiver; senão 0.5B). Sem IA instalada: o BOT usa respostas prontas.
window.__rnBotTalk=async(t,pt)=>{const D=await aiIO();if(!D||!D.loc||!qwPick(D))return null;const sys='You are BOT, the player\'s younger sibling in the night-city driving game Neon Route. Your mom is sick and you both help her. Reply in '+(pt?'Brazilian Portuguese slang':'casual English')+', ONE short friendly sentence, max 15 words, no quotes.';
 const r=await qwChat(D,[{role:'system',content:sys},{role:'user',content:String(t).slice(0,200)}],40);return r?String(r).replace(/^["'\s]+|["'\s]+$/g,''):null};
async function aiQwenOK(D,order,what){if(!qwPick(D))return null;
 const a=await qwChat(D,[{role:'system',content:AI_SYS+'Answer only y or n.'},{role:'user',content:'Order: '+order+'\n'+what+'\nDoes it do the order? y or n'}],2);return /^\s*y/i.test(a)}
// uma linha que o 1 e o 2 não entenderam
async function aiLine(D,line,test){const ck=line.trim().toLowerCase();if(AIS.cache[ck])return AIS.cache[ck];
 let A=enAlg3(line);
 // E5 tradutor de palavra: palavra que o algoritmo não conhece -> palavra do log mais parecida (só se ganhar com folga)
 if(A.unk.length&&D.loc){const W=RNV.words,vw=await aiVec(W),vu=await aiVec(A.unk),map={};A.unk.forEach((u,i)=>{const sc=vw.map(v=>aiDot(v,vu[i]));const o=sc.map((s,j)=>[s,j]).sort((a,b)=>b[0]-a[0]);if(o[0][0]>=.88&&o[0][0]-o[1][0]>=.01)map[u]=W[o[0][1]]});if(Object.keys(map).length)A=enAlg3(line,map);A.map=map}
 if(!A.known.length&&!A.cat.length)return{how:'none'};/* algoritmo 3: nada do log combina = 0 pras IAs */
 {const n=await aiOnline(D,line,A);if(n)return AIS.cache[ck]=n}
 if(!D.loc)return{how:'none'};
 // E5 corretor: escolhe a frase do log mais parecida com a ordem
 const [vl]=await aiVec([A.l]),vc=A.cand.length?await aiVec(A.cand.map(c=>c.t)):[];const best=A.cand.map((c,i)=>[aiDot(vl,vc[i]),c.t]).sort((a,b)=>b[0]-a[0]).slice(0,3);
 for(const[sc,ph]of best){if(sc<.8)break;const r1=enMod(ph,'x',{no2:true});if(r1.ok){if(test){const q=await aiQwenOK(D,line,'Means: '+ph);if(q===null)return{how:'needqwen',ph};if(!q)continue}return AIS.cache[ck]={how:'e5',ph,sc:+sc.toFixed(3)}}
  const r2=enMod(ph,'x');if(r2.ok)return AIS.cache[ck]={how:'e5+2',ph,sc:+sc.toFixed(3)}}
 // Qwen escreve o código (só com a parte compatível do log)
 if(!qwPick(D))return{how:'none'};
 const ctx=(A.cand.length?A.cand:RNV.P.filter(p=>A.cat.includes(p.c)).map(p=>({t:p.t}))).slice(0,12).map(c=>c.t).join('; ')||'kaique is a bear; make me giant';
 let code=await qwChat(D,[{role:'system',content:AI_SYS+'Output only JavaScript. If you cannot, output ".". The code runs as new Function("rn",code). API: '+RNV.API},{role:'user',content:'Similar orders the game knows: '+ctx+'\nWrite code for: '+A.l}],160);
 console.log('IA qwen:',String(code).slice(0,400));code=String(code).replace(/^[\s\S]*?```(?:javascript|js)?\s*([\s\S]*?)```[\s\S]*$/,'$1').trim();
 try{new Function('rn',code)}catch(e){code=''}if(!code||code==='.'||!/\brn\./.test(code)){/* às vezes o Qwen devolve a ordem em inglês em vez de código: manda pro algoritmo 1 + 2 */const ph=String(code||'').split('\n')[0].trim();if(ph.length>3&&ph.length<120&&enMod(ph,'x').ok)return AIS.cache[ck]={how:'e5+2',ph,sc:0};return{how:'none'}}
 if(test){const q=await aiQwenOK(D,line,'Code: '+code);console.log('IA teste:',q);if(q===false)return{how:'none'}}
 return AIS.cache[ck]={how:'qwen',code}}
// mod inteiro: só mexe nas linhas que o 1 e o 2 não entenderam
async function aiFixMod(src,nm,r0){const D=await aiIO().catch(e=>null);if(!D||!r0.badL||!r0.badL.length)return r0;const test=!!(D.test&&D.test());
 const lines=src.split(/\r?\n/),rep=new Map(),codes=[],notes=[];let need=0;
 for(const b of r0.badL){let a;try{a=await aiLine(D,b,test)}catch(e){console.error('IA',e);continue}
  if(a.how==='e5'||a.how==='e5+2'||a.how==='net'){rep.set(b,a.ph);notes.push(b+'  →  '+a.ph+(a.how==='net'?' (🌐 '+a.sc+')':' (E5 '+a.sc+')'))}else if(a.how==='qwen'){codes.push('// '+(a.prov?'🌐 '+a.prov:'Qwen')+': '+b+'\ntry{\n'+a.code+'\n}catch(e){rn.msg("🤖 "+e.message)}');notes.push(b+'  →  código do '+(a.prov?'🌐 '+a.prov:'Qwen'))}else if(a.how==='needqwen')need++}