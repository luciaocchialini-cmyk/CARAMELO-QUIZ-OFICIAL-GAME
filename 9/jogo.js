/* Motor do Caramelo Quiz 9. Perguntas em perguntas.js e gerador.js, brincadeiras em brincadeiras.js. */
{
const $ = id => document.getElementById(id);
const TOTAL = PERGUNTAS.length;

/* ---------- Idioma ----------
   T`texto` devolve a versão em inglês (ingles.js) quando o jogo está em inglês. */
const ingles = () => mem.idioma === 'en';
const T = (s, ...v) => { const k = s.join('{}'); let n = 0; return (ingles() && EN.textos[k] || k).replace(/\{\}/g, () => v[n++]); };
const TELAS = ['menu', 'como', 'creditos', 'jogo', 'fimjogo'];
const sorteia = l => l[Math.floor(Math.random() * l.length)];
const artes = t => t.split(' ').map(desenho).join('');
const ROUPAS = [['bruxa', 'presas'], ['capa', 'chifres'], ['faixas'], ['asas', 'presas'], ['cartola', 'capa', 'presas'], ['bruxa', 'oculos', 'cachecol'], ['chifres', 'asas', 'gravata'], ['coroa', 'capa', 'oculos'], ['bone', 'faixas']];

/* ---------- Progresso salvo ---------- */
// run: { i = pergunta de 1 a 100, quedas }; rec.trevas = mais longe que já chegou
let mem = { rec: { trevas: 0 }, som: true, run: null, r1: 0, r2: 1 };
try { Object.assign(mem, JSON.parse(localStorage.getItem(EDICAO.id)) || {}); } catch {}
if (mem.v !== 1) { mem.v = 1; mem.run = null; } // aumente quando trocar as perguntas
if (mem.run && !(mem.run.i >= 1 && mem.run.i <= TOTAL)) mem.run = null;
if (!mem.idioma) mem.idioma = /^pt/i.test(navigator.language || 'pt') ? 'pt' : 'en'; // primeira visita: idioma do aparelho
const salva = () => { try { localStorage.setItem(EDICAO.id, JSON.stringify(mem)); } catch {} };

/* ---------- Som ---------- */
let ac;
function toca(notas, tipo = 'triangle') {
  if (!mem.som) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    ac.resume();
    let t = ac.currentTime;
    for (const [de, ate, d] of notas) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = tipo; o.frequency.setValueAtTime(de, t); o.frequency.exponentialRampToValueAtTime(ate, t + d);
      g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); t += d;
    }
  } catch {}
}
const somCerto = () => toca([[523, 523, .08], [784, 784, .16]]);
const somErro = () => toca([[420, 130, .13], [380, 110, .2]], 'sawtooth'); // latido
const somTec = () => toca([[660, 760, .06]]);


/* ---------- Telas ---------- */
let relogios = [], teclado = null, soltou = null;
const limpa = () => { relogios.forEach(r => { clearTimeout(r); clearInterval(r); }); relogios = []; teclado = soltou = null; };
const depois = (f, ms) => relogios.push(setTimeout(f, ms));
const cada = (f, ms) => relogios.push(setInterval(f, ms));
addEventListener('keydown', e => teclado && teclado(e));
addEventListener('keyup', e => soltou && soltou(e));
function tela(id) {
  limpa();
  TELAS.forEach(t => $(t).hidden = t !== id);
  scrollTo(0, 0);
  if (id === 'menu') {
    $('continuar').hidden = !mem.run;
    if (mem.run) $('continuar').textContent = T`Continuar na pergunta ${mem.run.i}`;
    trollou = false; $('jogar').textContent = T`Começar`;
    $('conta').textContent = mem.run && mem.run.quedas ? T`Quedas nesta partida: ${mem.run.quedas}` : T`Entre, se tiver coragem!`;
    vesteMenu();
  }
}

/* ---------- Partida ---------- */
let preso = true; // ignora toques entre uma pergunta e outra
const palco = html => { $('palco').innerHTML = html; return $('palco'); };
function comeca() { mem.run = { i: 1, quedas: 0 }; salva(); mostra(); }
const mundo = i => Math.floor((i - 1) / 10);
let atual = null; // a pergunta que está na tela
/* Monta a pergunta i: as geradas mudam toda vez, e as respostas sempre trocam de lugar */
function monta(i) {
  const p = { ...PERGUNTAS[i - 1] };
  if (p.gera) { Object.assign(p, GERA[p.gera](T, p.nivel, ingles())); p.a = [p.certa, ...p.erradas].map(String); }
  if (p.a) { const certa = p.a[0]; p.a = embaralha([...p.a]); p.c = p.a.indexOf(certa); }
  return p;
}

function mostra() {
  const r = mem.run, p = atual = monta(r.i);
  tela('jogo');
  preso = false;
  palco(''); $('num').textContent = r.i;
  $('jogo').dataset.tipo = p.tipo || '';
  $('rua').textContent = (ingles() ? EN.partes : PARTES)[mundo(r.i)];
  $('mini').innerHTML = caramelo(ROUPAS[mem.r1]);
  $('prog').style.width = (r.i - 1) / TOTAL * 100 + '%';
  $('vidas').textContent = T`Quedas: ${r.quedas}`; $('fala').textContent = '';
  $('q').textContent = p.q;
  $('q').className = p.tipo ? 'jogada' : p.q.length > 95 ? 'longa' : '';
  if (p.chefe) $('q').insertAdjacentHTML('afterbegin', `<span class="cf">${desenho(p.chefe)}</span>`);
  const respostas = () => { $('rs').className = p.html ? 'figuras' : ''; $('rs').replaceChildren(...p.a.map((x, k) => { const b = document.createElement('button'); if (p.html) { b.innerHTML = x; b.setAttribute('aria-label', k + 1); } else b.textContent = x; b.onclick = () => responde(k, b); return b; })); };
  $('rs').replaceChildren(); $('cron').hidden = true;
  if (p.arte) palco('<div class="arte"></div>').firstChild.innerHTML = artes(p.arte);
  if (p.desenho) palco(p.desenho);
  if (p.multidao) palco(`<div class="multidao">${p.multidao.map((x, i) => `<span style="rotate:${(i * 47 % 50) - 25}deg">${desenho(x)}</span>`).join('')}</div>`);
  if (p.painel) palco(`<div class="painel">${p.painel.map(l => `<div>${l.map(x => `<span>${x}</span>`).join('')}</div>`).join('')}</div>`);
  if (p.tipo) { JOGOS[p.tipo](p, ferramentas); if (p.seg) prazo(p.seg); }
  else if (p.some) depois(() => { palco(''); $('q').textContent = p.q2; respostas(); prazo(p.seg); }, p.some);
  else { respostas(); if (p.seg) prazo(p.seg); }
}

const botao = (txt, f, classe = '') => { const b = document.createElement('button'); b.className = classe; b.innerHTML = txt; b.onclick = () => { if (!preso) f(b); }; return b; };
const ferramentas = { palco, botao, T, toca, depois, cada, certo: () => certo(), errado, preso: () => preso, diz: t => $('fala').textContent = t, tecla: f => teclado = f,
  solta: f => soltou = f, poe: e => $('palco').append(e)
};

/* Faixa vermelha que encolhe: acabou, errou */
function prazo(s) {
  const c = $('cron'), f = c.firstElementChild, t0 = performance.now();
  c.hidden = false; f.style.width = '100%';
  cada(() => {
    if (preso) return;
    const r = 1 - (performance.now() - t0) / 1000 / s;
    f.style.width = Math.max(0, r) * 100 + '%';
    if (r <= 0) errado(null, T`Acabou o tempo!`);
  }, 100);
}

function responde(k, b) {
  if (preso) return;
  if (k === atual.c) certo(b); else errado(b, atual.d || sorteia(ZOEIRAS));
}

/* Uma vela acende em cada acerto */
function estoura(b) {
  const r = (b || $('palco')).getBoundingClientRect(), e = document.createElement('i'); e.className = 'estouro'; e.innerHTML = desenho('vela');
  e.style.left = r.left + r.width / 2 + 'px'; e.style.top = Math.max(120, r.top + r.height / 2) + 'px'; document.body.append(e); setTimeout(() => e.remove(), 800);
}

function certo(b) {
  if (preso) return;
  preso = true; limpa(); somCerto();
  if (b) b.classList.add('ok');
  estoura(b);
  $('fala').textContent = sorteia(ELOGIOS);
  const r = mem.run, quedas = r.quedas, acabou = r.i === TOTAL;
  mem.rec.trevas = Math.max(mem.rec.trevas, r.i);
  if (acabou) mem.run = null; else r.i++;
  salva();
  depois(() => acabou ? final(quedas) : mostra(), 750);
}

/* Errou: volta UMA pergunta */
function errado(b, zoeira) {
  if (preso) return;
  preso = true; limpa(); somErro();
  const r = mem.run, antes = r.i; r.i = Math.max(1, r.i - 1); r.quedas++;
  if (b) b.classList.add('nao');
  $('jogo').animate([{ transform: 'none' }, { transform: 'translate(-9px,5px)' }, { transform: 'translate(8px,-4px)' }, { transform: 'none' }], 300);
  $('fala').textContent = zoeira; $('vidas').textContent = T`Quedas: ${r.quedas}`;
  salva();
  depois(() => { $('num').textContent = r.i; $('prog').style.width = (r.i - 1) / TOTAL * 100 + '%'; $('fala').textContent = antes > 1 ? T`Você caiu para a pergunta ${r.i}!` : T`Mais baixo que a 1 não dá para cair!`; }, 1500);
  depois(mostra, 2700);
}

/* ---------- O final: a luz volta ---------- */
const papel = () => [...Array(26)].map((_, i) => `<i class="papel ovinho" style="left:${(i * 37) % 100}%;animation-delay:${(i * 7 % 26) / 10}s;animation-duration:${2.4 + (i % 5) * .35}s">${desenho(['estrela', 'osso', 'vela'][i % 3])}</i>`).join('');
function festa(fim) {
  const f = $('festa'), rel = [], quando = (g, s) => rel.push(setTimeout(g, s * 1000));
  const acaba = () => { rel.forEach(clearTimeout); f.hidden = true; f.innerHTML = ''; fim(); };
  f.innerHTML = `<div class="noite"></div><div class="luz"></div><div class="cena"><b class="legenda"></b><span class="sol9">${desenho('sol')}</span><i class="chao"></i>
    <span class="trono">${desenho('trono')}</span><div class="mau"><div class="normal">${desenho('gatovamp')}</div><div class="ko">${desenho('gatotriste')}</div><div class="bom">${desenho('gato')}</div></div>
    <span class="mb1">${desenho('morcego')}</span><span class="mb2">${desenho('morcego')}</span><span class="fan">${desenho('fantasma')}</span>
    <div class="cao"><div class="x1">${caramelo(['gravata'])}</div><div class="x3">${caramelo(['coroa', 'capa', 'gravata'])}</div><span class="velinha">${desenho('vela')}</span></div>
    <b class="balao"></b><b class="gool"></b></div><button class="b" id="pular">${T`Pular`}</button>`;
  f.hidden = false; $('pular').onclick = acaba;
  const e = c => f.querySelector('.' + c), L = e('cena').clientWidth;
  const anima = (c, quadros, ini, dur, mais = {}) => e(c).animate(quadros.map(q => Array.isArray(q) ? { transform: `translate(${q[0] * L}px,${q[1] * L}px) ${q[2] || ''}`, ...q[3] } : q), { delay: ini * 1000, duration: dur * 1000, fill: 'forwards', easing: 'linear', ...mais });
  const diz = (s, t) => quando(() => { e('legenda').textContent = t; }, s);
  const fala = (s, t, ate, lado) => { quando(() => { const b = e('balao'); b.className = 'balao ' + lado; b.textContent = t; b.style.opacity = 1; }, s); quando(() => e('balao').style.opacity = 0, ate); };
  const troca = (a, b, s) => quando(() => { e(a).style.opacity = 0; e(b).style.opacity = 1; }, s);
  // 1. O conde no trono, com os morcegos em volta
  diz(0, T`Conde Bigode apagou a luz do mundo inteiro…`);
  anima('mb1', [[0, 0], [.2, -.1], [.45, .04], [.2, .1], [0, 0]], 0, 4, { iterations: 3 }); anima('mb2', [[0, 0], [-.25, .08], [-.45, -.06], [-.2, -.1], [0, 0]], 0, 4.6, { iterations: 3 }); anima('fan', [[0, 0], [.04, -.05], [0, 0]], 0, 2, { iterations: 5 });
  fala(1.6, T`A escuridão é toda minha! Mua-ha-ha!`, 4.2, 'gat'); quando(() => toca([[200, 150, .2], [180, 130, .2], [160, 100, .4]], 'sawtooth'), 1.6);
  // 2. O caramelo chega com a vela
  diz(4.4, T`Mas uma vela vem chegando…`);
  anima('cao', [[-.7, 0], [-.52, -.05], [-.35, 0], [-.17, -.05], [0, 0]], 4.6, 1.8);
  anima('luz', [{ clipPath: 'circle(0% at 26% 74%)', opacity: 1 }, { clipPath: 'circle(17% at 26% 74%)', opacity: 1 }], 6, .8);
  fala(6.8, T`Não! Luz, não!`, 8.6, 'gat'); troca('normal', 'ko', 8.4); [7.2, 7.7].forEach(x => quando(somErro, x));
  // 3. A luz cresce até tomar tudo
  anima('mb1', [[0, 0], [-1, -1]], 8.6, .9); anima('mb2', [[0, 0], [1, -1]], 8.6, .9); anima('fan', [[0, 0, '', { opacity: 1 }], [0, -.6, 'scale(.6)', { opacity: 0 }]], 8.6, .9);
  anima('luz', [{ clipPath: 'circle(17% at 26% 74%)', opacity: 1 }, { clipPath: 'circle(150% at 26% 74%)', opacity: 1 }], 8.8, 1.2); quando(() => { e('legenda').textContent = ''; f.classList.add('dia'); }, 9.4);
  anima('sol9', [[0, .5, '', { opacity: 1 }], [0, 0, '', { opacity: 1 }]], 9.6, 1.2);
  fala(10.6, T`Espera… eu só tinha medo de dormir sozinho.`, 13.4, 'gat'); fala(13.6, T`Então vem com a gente!`, 15.2, 'esq'); troca('ko', 'bom', 14.6);
  const z = 15.5; troca('x1', 'x3', z);
  quando(() => { e('gool').textContent = T`A LUZ VOLTOU!`; f.insertAdjacentHTML('beforeend', papel()); toca([[523, 523, .12], [659, 659, .12], [784, 784, .12], [1046, 1046, .5]]); }, z);
  anima('gool', [{ opacity: 1, transform: 'scale(.1) rotate(-20deg)' }, { opacity: 1, transform: 'scale(1.12) rotate(4deg)' }, { opacity: 1, transform: 'rotate(-3deg)' }], z, .5);
  anima('cao', [[0, 0], [0, -.09], [0, 0]], z + .2, .6, { iterations: 8 }); anima('mau', [[0, 0], [0, -.09], [0, 0]], z + .4, .6, { iterations: 8 });
  quando(() => { f.classList.remove('dia'); acaba(); }, z + 5.2);
}

function final(quedas) {
  tela('fimjogo');
  $('ft').textContent = T`Você zerou!`;
  $('zoa').textContent = T`O caramelo acendeu a luz do mundo inteiro. Até o gato perdeu o medo do escuro!`;
  $('placar').textContent = T`Você zerou as 100 perguntas, com ${quedas} quedas!`;
  $('titulo').textContent = TITULOS.at(-1)[1];
  $('defesta').onclick = () => festa(() => {});
  $('foto').innerHTML = caramelo(['coroa', 'capa', 'gravata']) + `<span class="par">${desenho('gato')}</span>`;
  festa(() => toca([[523, 523, .14], [784, 784, .28], [1046, 1046, .5]]));
}

/* ---------- Troca de idioma ---------- */
const PT = { perguntas: [...PERGUNTAS], titulos: TITULOS.map(t => [...t]), elogios: [...ELOGIOS], zoeiras: [...ZOEIRAS] };
const fixos = []; // textos do index.html: [onde, original, como trocar]
{
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const x = w.currentNode, s = x.data.trim(); if (s && x.parentNode.tagName !== 'SCRIPT') fixos.push([s, v => x.data = x.data.replace(x.data.trim(), () => v)]); }
  for (const a of ['aria-label', 'alt']) document.querySelectorAll(`[${a}]`).forEach(e => e.getAttribute(a) && fixos.push([e.getAttribute(a), v => e.setAttribute(a, v)]));
}
function traduz() {
  const en = ingles();
  PERGUNTAS.splice(0, PERGUNTAS.length, ...PT.perguntas.map((p, i) => en ? { ...p, ...EN.perguntas[i] } : p));
  TITULOS.forEach((t, i) => t[1] = en ? EN.titulos[i] : PT.titulos[i][1]);
  ELOGIOS.splice(0, ELOGIOS.length, ...(en ? EN.elogios : PT.elogios));
  ZOEIRAS.splice(0, ZOEIRAS.length, ...(en ? EN.zoeiras : PT.zoeiras));
  fixos.forEach(([s, poe]) => poe(en && EN.textos[s] || s));
  document.documentElement.lang = en ? 'en' : 'pt-BR';
  $('idioma').textContent = en ? 'Português' : 'English';
  $('idioma').lang = en ? 'pt-BR' : 'en';
}

/* ---------- Botões fixos ---------- */
$('ed').textContent = EDICAO.numero;

/* Os caramelos do menu trocam de roupa quando a gente toca */
const vesteMenu = () => { $('cao1').innerHTML = caramelo(ROUPAS[mem.r1]); $('cao2').innerHTML = caramelo(ROUPAS[mem.r2]); };
for (const [id, r] of [['cao1', 'r1'], ['cao2', 'r2']]) $(id).onclick = () => { mem[r] = (mem[r] + 1) % ROUPAS.length; salva(); vesteMenu(); toca([[420, 620, .08]]); $(id).firstChild.animate([{ transform: 'none' }, { transform: 'translateY(-7%)' }, { transform: 'none' }], 220); };
document.documentElement.style.setProperty('--cor', EDICAO.cor);
let trollou = false; // o primeiro toque só pergunta: com partida salva, evita apagar tudo sem querer
$('jogar').onclick = () => { if (trollou) return comeca(); trollou = true; $('jogar').textContent = mem.run && mem.run.i > 1 ? T`Apagar a pergunta ${mem.run.i}?` : T`Tem coragem?`; somTec(); };
$('bcomo').onclick = () => tela('como');
$('bcred').onclick = () => tela('creditos');
$('denovo').onclick = comeca;
$('continuar').onclick = mostra;
$('pmenu').onclick = $('sair').onclick = () => tela('menu');
document.querySelectorAll('.volta').forEach(b => b.onclick = () => tela('menu'));
const mostraSom = () => $('som').textContent = mem.som ? T`Som: sim` : T`Som: não`;
$('som').onclick = () => { mem.som = !mem.som; salva(); mostraSom(); };
$('idioma').onclick = () => { mem.idioma = ingles() ? 'pt' : 'en'; salva(); traduz(); mostraSom(); tela('menu'); };

$('ceu7').innerHTML = [[8, 9], [91, 24], [20, 30], [78, 7]].map(([x, y], i) => `<i style="left:${x}%;top:${y}%;animation-delay:${i * .5}s">${desenho(['morcego', 'olho', 'fantasma', 'aranha'][i])}</i>`).join('');
traduz(); mostraSom(); tela('menu');

// Endereço terminado em #festa mostra só a animação, sem contar como vitória
if (location.hash === '#festa') festa(() => {});

/* Funciona sem internet quando instalado pelo GitHub Pages */
if (location.hostname.endsWith('github.io') && 'serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => {});
}
