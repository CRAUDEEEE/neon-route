// gerado do jogo (publish.sh)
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