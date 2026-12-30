/* Motor do Caramelo Quiz 7. Perguntas em perguntas.js, brincadeiras em brincadeiras.js. */
{
const $ = id => document.getElementById(id);
const TOTAL = PERGUNTAS.length;

/* ---------- Idioma ----------
   T`texto` devolve a versão em inglês (ingles.js) quando o jogo está em inglês. */
const ingles = () => mem.idioma === 'en';
const T = (s, ...v) => { const k = s.join('{}'); let n = 0; return (ingles() && EN.textos[k] || k).replace(/\{\}/g, () => v[n++]); };
const TELAS = ['menu', 'modos', 'como', 'creditos', 'jogo', 'fimjogo'];
const sorteia = l => l[Math.floor(Math.random() * l.length)];
const artes = t => t.split(' ').map(desenho).join('');
const NOMES = { get classico() { return T`Clássico`; }, get tranquilo() { return T`Tranquilo`; } };
const ROUPAS = [['festa', 'oculos', 'gravata'], ['cartola', 'estrela', 'laco'], ['colar', 'oculos'], ['pisca', 'festa'], ['lingua', 'bone', 'cachecol'], ['fone', 'estrela', 'colar'], ['capa', 'mascara', 'pisca'], ['asas', 'colar', 'laco'], ['pirata', 'lingua'], ['capacete'], ['capa', 'coroa', 'estrela']];

/* ---------- Progresso salvo ---------- */
let mem = { rec: { classico: 0, tranquilo: 0 }, tent: { classico: 0, tranquilo: 0 }, som: true, run: null, r1: 0, r2: 1 };
try { Object.assign(mem, JSON.parse(localStorage.getItem(EDICAO.id)) || {}); } catch {}
if (mem.v !== 1) { mem.v = 1; mem.run = null; } // aumente quando trocar as perguntas
if (mem.run && (!NOMES[mem.run.modo] || mem.run.i >= TOTAL)) mem.run = null; // partida de um modo que não existe mais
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
let relogios = [], teclado = null;
const limpa = () => { relogios.forEach(r => { clearTimeout(r); clearInterval(r); }); relogios = []; teclado = null; };
const depois = (f, ms) => relogios.push(setTimeout(f, ms));
const cada = (f, ms) => relogios.push(setInterval(f, ms));
addEventListener('keydown', e => teclado && teclado(e));
function tela(id) {
  limpa();
  TELAS.forEach(t => $(t).hidden = t !== id);
  scrollTo(0, 0);
  if (id === 'menu') {
    $('continuar').hidden = !mem.run;
    if (mem.run) $('continuar').textContent = T`Continuar na pergunta ${mem.run.i} (${NOMES[mem.run.modo]})`;
    vesteMenu();
  }
  if (id === 'modos') for (const [m, el] of [['classico', 'rc'], ['tranquilo', 'rt']])
    $(el).textContent = mem.tent[m] ? T`Recorde: ${mem.rec[m]} de ${TOTAL}. Tentativas: ${mem.tent[m]}.` : T`Ainda sem recorde.`;
}

/* ---------- Partida ---------- */
let preso = true, regra = null; // preso: ignora toques entre uma pergunta e outra; regra: toque especial da brincadeira
const palco = html => { $('palco').innerHTML = html; return $('palco'); };
const OSSO = c => `<svg viewBox="0 0 32 32" aria-hidden="true"><g transform="rotate(-40 16 16)" fill="${c ? '#d98c3b' : '#fff'}" stroke="#1d1714" stroke-width="2.4" stroke-linejoin="round"><path d="M9 13h14a4 4 0 1 1 5 3 4 4 0 1 1-5 3H9a4 4 0 1 1-5-3 4 4 0 1 1 5-3z"/></g></svg>`;
function comeca(modo) {
  mem.tent[modo]++;
  mem.run = { modo, i: 0, vidas: 3 };
  salva(); mostra();
}
/* O relógio do jogo: 23h09 na pergunta 0 e meia-noite depois da 50 */
const hora = i => { const h = i > 50 ? 0 : 23, t = String((9 + i) % 60).padStart(2, '0'); return ingles() ? `${h ? 11 : 12}:${t} ${h ? 'pm' : 'am'}` : `${h || '0'}h${t}`; };
const mundo = i => Math.max(0, Math.floor((i - 1) / 10));

function mostraVidas() {
  const r = mem.run;
  $('vidas').innerHTML = r.modo === 'classico' ? NOMES.classico : [1, 2, 3].map(n => OSSO(n <= r.vidas)).join('');
  $('vidas').setAttribute('aria-label', r.modo === 'classico' ? NOMES.classico : T`${r.vidas} vidas`);
}

function mostra() {
  const r = mem.run, p = PERGUNTAS[r.i];
  tela('jogo');
  preso = false; regra = null;
  palco(''); $('num').textContent = r.i;
  $('jogo').dataset.tipo = p.tipo || '';
  $('rua').textContent = (ingles() ? EN.partes : PARTES)[mundo(r.i)];
  $('hora').textContent = hora(r.i); $('mini').innerHTML = caramelo(ROUPAS[mem.r1]);
  $('prog').style.width = r.i / TOTAL * 100 + '%';
  $('fala').textContent = ''; mostraVidas();
  $('q').textContent = p.q;
  $('q').className = p.tipo ? 'jogada' : p.q.length > 95 ? 'longa' : '';
  if (p.chefe) $('q').insertAdjacentHTML('afterbegin', `<span class="cf">${desenho(p.chefe)}</span>`);
  $('rs').replaceChildren(...p.a.filter(x => x).map((txt, k) => {
    const b = document.createElement('button'); b.textContent = txt; b.onclick = () => responde(k, b); return b;
  }));
  if (p.arte) palco('<div class="arte"></div>').firstChild.innerHTML = artes(p.arte);
  if (p.painel) palco(`<div class="painel">${p.painel.map(l => `<div>${l.map(x => `<span>${x}</span>`).join('')}</div>`).join('')}</div>`);
  $('cron').hidden = true;
  if (p.seg) prazo(p.seg);
  if (p.tipo) regra = JOGOS[p.tipo](p, ferramentas) || null;
}

const botao = (txt, f, classe = '') => { const b = document.createElement('button'); b.className = classe; b.innerHTML = txt; b.onclick = () => { if (!preso) f(b); }; return b; };
const ferramentas = { palco, botao, T, toca, depois, cada, certo: () => certo(), errado, preso: () => preso, diz: t => $('fala').textContent = t, tecla: f => teclado = f,
  recomeca: (f, onde) => (onde || $('palco')).append(botao(T`Recomeçar`, () => { somTec(); f(); }, 'placa'))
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
  if (preso || regra && regra(k, b)) return;
  const p = PERGUNTAS[mem.run.i];
  if (k === p.c) certo(b); else errado(b, p.z[k]);
}

/* Um fogo de artifício de tinta em cada acerto */
function estoura(b) {
  const r = (b || $('palco')).getBoundingClientRect(), e = document.createElement('i'); e.className = 'estouro'; e.innerHTML = desenho(sorteia(['fogoa', 'fogov', 'fogoz']));
  e.style.left = r.left + r.width / 2 + 'px'; e.style.top = Math.max(120, r.top + r.height / 2) + 'px'; document.body.append(e); setTimeout(() => e.remove(), 800);
}

function certo(b) {
  if (preso) return;
  preso = true; limpa(); somCerto();
  if (b) b.classList.add('ok');
  estoura(b);
  $('fala').textContent = sorteia(ELOGIOS);
  const r = mem.run; r.i++; mem.rec[r.modo] = Math.max(mem.rec[r.modo], r.i);
  $('hora').textContent = hora(r.i);
  const acabou = r.i === TOTAL;
  if (acabou) mem.run = null;
  salva();
  depois(() => acabou ? final(r.modo, TOTAL) : mostra(), 850);
}

function errado(b, zoeira) {
  if (preso) return;
  preso = true; limpa(); somErro();
  const r = mem.run, morreu = r.modo === 'classico' || --r.vidas === 0;
  if (b) { b.classList.add('nao'); b.textContent = [T`Errou!`, T`Eu não!`, T`Ha, ha!`, T`Caiu!`][r.i % 4]; }
  $('fala').textContent = zoeira;
  if (morreu) mem.run = null;
  salva();
  if (morreu) return depois(() => final(r.modo, r.i, zoeira), 1100);
  mostraVidas();
  depois(mostra, 2400); // tempo de ler a piada e tentar de novo
}

/* ---------- A meia-noite: um final para cada modo ---------- */
const papel = () => [...Array(46)].map((_, i) => `<i class="papel" style="left:${(i * 37) % 100}%;background:${['#ffd21f', '#0b9a48', '#2563c9', '#e3342f', '#d98c3b'][i % 5]};animation-delay:${(i * 7 % 26) / 10}s;animation-duration:${2.2 + (i % 5) * .35}s"></i>`).join('');
function festa(fim, modo) {
  const f = $('festa'), rel = [], quando = (g, s) => rel.push(setTimeout(g, s * 1000)), par = modo === 'tranquilo';
  const acaba = () => { rel.forEach(clearTimeout); f.hidden = true; f.innerHTML = ''; fim(); };
  const cor = ['fogoa', 'fogov', 'fogoz'];
  f.innerHTML = `<div class="cena"><b class="legenda"></b><i class="mar"></i><i class="areia"></i>
    <svg class="relogio" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#fff" stroke="#000" stroke-width="5"/>${[...Array(12)].map((_, i) => `<path d="M50 9V${i % 3 ? 13 : 18}" stroke="#000" stroke-width="3" transform="rotate(${i * 30} 50 50)"/>`).join('')}<g class="ph"><path d="M50 50V28" stroke="#000" stroke-width="6" stroke-linecap="round"/></g><g class="pm"><path d="M50 50V14" stroke="#e3342f" stroke-width="4.5" stroke-linecap="round"/></g><circle cx="50" cy="50" r="4"/></svg>
    <div class="mau"><div class="normal">${desenho('gato')}</div><div class="ko">${desenho('gatotriste')}</div><span class="uvinha">${desenho('uva')}</span></div>
    <div class="cao"><div class="x1">${caramelo(['festa', 'gravata'])}</div><div class="x3">${caramelo(par ? ['festa', 'colar', 'estrela'] : ['capa', 'coroa', 'estrela'])}</div></div>
    <b class="balao"></b><b class="numero"></b><b class="gool"></b></div><button class="b" id="pular">${T`Pular`}</button>`;
  f.hidden = false; $('pular').onclick = acaba;
  const e = c => f.querySelector('.' + c), L = e('cena').clientWidth, H = f.clientHeight;
  const anima = (c, quadros, ini, dur, mais = {}) => e(c).animate(quadros.map(q => Array.isArray(q) ? { transform: `translate(${q[0] * L}px,${q[1] * L}px) ${q[2] || ''}`, ...q[3] } : q), { delay: ini * 1000, duration: dur * 1000, fill: 'forwards', easing: 'linear', ...mais });
  const diz = (s, t) => quando(() => { e('legenda').textContent = t; }, s);
  const fala = (s, t, ate, lado) => { quando(() => { const b = e('balao'); b.className = 'balao ' + lado; b.textContent = t; b.style.opacity = 1; }, s); quando(() => e('balao').style.opacity = 0, ate); };
  const troca = (a, b, s) => quando(() => { e(a).style.opacity = 0; e(b).style.opacity = 1; }, s);
  const ponteiro = (de, ate, ini, dur) => e('pm').animate([{ transform: `rotate(${de}deg)` }, { transform: `rotate(${ate}deg)` }], { delay: ini * 1000, duration: dur * 1000, fill: 'forwards' });
  const fogo = (x, y, s, i, tam = 34) => quando(() => { const z = document.createElement('i'); z.className = 'fogao'; z.style.cssText = `left:${x}%;top:${y}%;width:${tam}vmin`; z.innerHTML = desenho(cor[i % 3]); f.prepend(z); toca([[700, 70, .3]], 'sawtooth'); z.animate([{ transform: 'translate(-50%,-50%) scale(.05)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1.1) rotate(12deg)', opacity: 1, offset: .35 }, { transform: 'translate(-50%,-42%) scale(1.15) rotate(16deg)', opacity: 0 }], { duration: 1700, fill: 'forwards' }).onfinish = () => z.remove(); }, s);
  // 1. Falta 1 minuto e o gato segura o ponteiro
  const seis = { iterations: 7 };
  diz(0, T`23h59… mas o relógio parou!`); ponteiro(354, 356.5, .3, .16); [0, 1, 2, 3, 4, 5].forEach(k => { ponteiro(k % 2 ? 354 : 357, k % 2 ? 357 : 354, .6 + k * .35, .3); quando(somTec, .6 + k * .35); });
  anima('mau', [[0, 0], [.012, -.01, 'rotate(3deg)'], [0, 0]], .4, .5, seis);
  diz(2.4, T`Dom Bigode segurou o ponteiro!`); fala(2.6, T`Ninguém muda de ano!`, 5, 'gat');
  // 2. O caramelo chega correndo
  anima('cao', [[-.9, 0, '', { opacity: 1 }], [-.65, -.1, 'rotate(-6deg)', { opacity: 1 }], [-.42, 0, '', { opacity: 1 }], [-.2, -.1, 'rotate(6deg)', { opacity: 1 }], [0, 0, '', { opacity: 1 }]], 4, 1.4);
  if (par) { fala(5.7, T`Toma, tem uva para você!`, 8, 'esq'); quando(() => { e('uvinha').style.opacity = 1; toca([[500, 900, .2]]); }, 7.2); anima('uvinha', [[-.45, 0], [-.2, -.25, 'rotate(180deg)'], [0, 0, 'rotate(360deg)']], 7.2, .7); fala(8.1, T`Miau… obrigado!`, 9.8, 'gat'); }
  else { fala(5.7, T`AU! AU! AU!`, 7.4, 'esq'); [5.7, 6.2, 6.7].forEach(x => quando(somErro, x)); anima('cao', [[0, 0], [.03, -.02], [0, 0]], 5.7, .5, { iterations: 3 }); troca('normal', 'ko', 6.4); fala(7.6, T`Tá bom… eu só queria uma uva.`, 9.8, 'gat'); }
  // 3. O relógio volta a andar
  const rg = e('mau').getBoundingClientRect(), chao = (H * .88 - rg.bottom) / L; // onde fica a areia
  anima('mau', [[0, 0], [.02, -.08], [.05, chao, 'rotate(360deg)']], 9.8, .8, { easing: 'ease-in' }); quando(() => e('legenda').textContent = '', 9.6);
  [3, 2, 1].forEach((n, k) => { quando(() => { e('numero').textContent = n; toca([[440, 440, .15]]); }, 10.6 + k); anima('numero', [{ opacity: 1, transform: 'scale(2)' }, { opacity: 1, transform: 'scale(1)', offset: .25 }, { opacity: 0, transform: 'scale(.8)' }], 10.6 + k, .95); ponteiro(354 + k * 2, 356 + k * 2, 10.6 + k, .2); });
  // 4. Meia-noite!
  const z = 13.6; troca('x1', 'x3', z); if (!par) troca('ko', 'normal', z);
  quando(() => { e('gool').textContent = T`FELIZ ANO NOVO!`; f.insertAdjacentHTML('beforeend', papel()); toca([[523, 523, .12], [659, 659, .12], [784, 784, .12], [1046, 1046, .5]]); }, z);
  anima('gool', [{ opacity: 1, transform: 'scale(.1) rotate(-20deg)' }, { opacity: 1, transform: 'scale(1.12) rotate(4deg)' }, { opacity: 1, transform: 'rotate(-3deg)' }], z, .5);
  [[18, 30], [82, 26], [50, 40], [12, 58], [88, 55], [35, 18], [68, 48], [22, 42], [78, 38], [50, 22], [10, 28], [90, 46]].forEach(([x, y], i) => fogo(x, y, z + i * .38, i, 30 + i % 3 * 10));
  anima('cao', [[0, 0], [0, -.1], [0, 0]], z + .2, .6, { iterations: 8 }); if (par) anima('mau', [[.05, chao], [.05, chao - .1], [.05, chao]], z + .4, .6, { iterations: 8 });
  quando(acaba, z + 5.6);
}

function final(modo, acertos, zoeira) {
  tela('fimjogo');
  const venceu = acertos === TOTAL;
  $('ft').textContent = venceu ? T`Você zerou!` : T`Errou!`;
  $('zoa').textContent = venceu ? (modo === 'tranquilo' ? T`Você chegou à meia-noite! O caramelo e o gato viraram o ano juntos.` : T`Meia-noite sem errar NENHUMA! O ano novo é todo seu.`) : zoeira;
  $('placar').textContent = T`${NOMES[modo]}: ${acertos} de ${TOTAL} certas. Recorde: ${mem.rec[modo]}.`;
  $('titulo').textContent = TITULOS.filter(t => acertos >= t[0]).pop()[1];
  $('denovo').textContent = venceu ? T`Jogar de novo` : T`Voltar às 23h09`;
  $('denovo').onclick = () => comeca(modo);
  $('defesta').hidden = !venceu;
  $('defesta').onclick = () => festa(() => {}, modo);
  $('fimjogo').classList.toggle('venceu', venceu);
  $('foto').innerHTML = venceu ? caramelo(modo === 'tranquilo' ? ['festa', 'colar', 'estrela'] : ['capa', 'coroa', 'estrela']) + (modo === 'tranquilo' ? `<span class="par">${desenho('gato')}</span>` : '') : caramelo(ROUPAS[mem.r1]);
  if (venceu) festa(() => toca([[523, 523, .14], [784, 784, .28], [1046, 1046, .5]]), modo);
}

/* ---------- Troca de idioma ---------- */
const PT = { perguntas: [...PERGUNTAS], titulos: TITULOS.map(t => [...t]), elogios: [...ELOGIOS] };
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
let trollou = false; // a primeira trollagem é no próprio menu
$('jogar').onclick = () => { if (trollou) { $('jogar').textContent = T`Começar`; return tela('modos'); } trollou = true; $('jogar').textContent = T`Que comece a VIRADA!`; somTec(); };
$('bcomo').onclick = () => tela('como');
$('bcred').onclick = () => tela('creditos');
$('classico').onclick = () => comeca('classico');
$('tranquilo').onclick = () => comeca('tranquilo');
$('continuar').onclick = mostra;
$('pmenu').onclick = $('sair').onclick = () => tela('menu');
document.querySelectorAll('.volta').forEach(b => b.onclick = () => tela('menu'));
const mostraSom = () => $('som').textContent = mem.som ? T`Som: sim` : T`Som: não`;
$('som').onclick = () => { mem.som = !mem.som; salva(); mostraSom(); };
$('idioma').onclick = () => { mem.idioma = ingles() ? 'pt' : 'en'; salva(); traduz(); mostraSom(); tela('menu'); falta(); };

/* Quanto falta, de verdade, para o próximo ano novo */
function falta() {
  const a = new Date(), ano = a.getFullYear(), s = Math.floor((new Date(ano + 1, 0, 1) - a) / 1000), d = Math.floor(s / 86400), z = n => String(n).padStart(2, '0');
  const dias = d > 1 ? T`${d} dias` + ' ' : d ? T`1 dia` + ' ' : '', tempo = [s / 3600 % 24, s / 60 % 60, s % 60].map(x => z(Math.floor(x))).join(':');
  $('conta').textContent = !a.getMonth() && a.getDate() === 1 ? T`Feliz ${ano}!` : T`Faltam ${dias + tempo} para ${ano + 1}`;
}
setInterval(falta, 1000);
$('ceu7').innerHTML = [[9, 9], [88, 24], [22, 33], [74, 7], [50, 46]].map(([x, y], i) => `<i style="left:${x}%;top:${y}%;animation-delay:${i * .9}s">${desenho(['fogoa', 'fogov', 'fogoz'][i % 3])}</i>`).join('');
traduz(); mostraSom(); tela('menu'); falta();

// Endereço terminado em #festa mostra só a animação, sem contar como vitória
if (/^#festa/.test(location.hash)) festa(() => {}, location.hash === '#festa-tranquilo' ? 'tranquilo' : 'classico');

/* Funciona sem internet quando instalado pelo GitHub Pages */
if (location.hostname.endsWith('github.io') && 'serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => {});
}
