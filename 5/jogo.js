/* Motor do Caramelo Quiz. As perguntas ficam em perguntas.js. */
{
const $ = id => document.getElementById(id);
const TOTAL = PERGUNTAS.length;

/* ---------- Idioma ----------
   T`texto` devolve a versão em inglês (ingles.js) quando o jogo está em inglês. */
const ingles = () => mem.idioma === 'en';
const T = (s, ...v) => { const k = s.join('{}'); let n = 0; return (ingles() && EN.textos[k] || k).replace(/\{\}/g, () => v[n++]); };
const TELAS = ['menu', 'modos', 'como', 'creditos', 'jogo', 'fimjogo'];
// texto comum ou, se começar com #, um desenho
const poe = (e, t) => { if (t[0] === '#') { e.innerHTML = desenho(t.slice(1)); e.classList.add('comdes'); } else e.textContent = t; };
const mistura = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };
const ganhos = n => PERGUNTAS.slice(0, n).map(p => p.acess).filter(Boolean); // acessórios já conquistados
const artes = t => t.split(' ').map(desenho).join('');
const NOMES = { get classico() { return T`Clássico`; }, get tranquilo() { return T`Tranquilo`; } };

/* ---------- Progresso salvo ---------- */
let mem = { rec: { classico: 0, tranquilo: 0 }, tent: { classico: 0, tranquilo: 0 }, som: true, run: null };
try { Object.assign(mem, JSON.parse(localStorage.getItem(EDICAO.id)) || {}); } catch {}
if (mem.v !== 1) { mem.v = 1; mem.run = null; } // aumente quando trocar as perguntas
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
let relogios = [];
const limpa = () => { relogios.forEach(r => { clearTimeout(r); clearInterval(r); }); relogios = []; };
const depois = (f, ms) => relogios.push(setTimeout(f, ms));
const cada = (f, ms) => relogios.push(setInterval(f, ms));

function tela(id) {
  limpa();
  TELAS.forEach(t => $(t).hidden = t !== id);
  scrollTo(0, 0);
  if (id === 'menu') {
    $('continuar').hidden = !mem.run;
    if (mem.run) $('continuar').textContent = T`Continuar na pergunta ${mem.run.i} (${NOMES[mem.run.modo]})`;
  }
  if (id === 'modos') for (const [m, el] of [['classico', 'rc'], ['tranquilo', 'rt']])
    $(el).textContent = mem.tent[m] ? T`Recorde: ${mem.rec[m]} de ${TOTAL}. Tentativas: ${mem.tent[m]}.` : T`Ainda sem recorde.`;
}

/* ---------- Partida ---------- */
let preso = true, passo = 0; // preso: ignora toques entre uma pergunta e outra
let regra = null;             // regra especial da pergunta: devolve true se já cuidou do toque
const palco = html => { $('palco').innerHTML = html; return $('palco'); };

function comeca(modo) {
  mem.tent[modo]++;
  mem.run = { modo, i: 0, vidas: 3 };
  salva(); mostra();
}

const OSSO = c => `<svg viewBox="0 0 32 32" aria-hidden="true"><g transform="rotate(-40 16 16)" fill="${c ? '#d98c3b' : '#fff'}" stroke="#1d1714" stroke-width="2.4" stroke-linejoin="round"><path d="M9 13h14a4 4 0 1 1 5 3 4 4 0 1 1-5 3H9a4 4 0 1 1-5-3 4 4 0 1 1 5-3z"/></g></svg>`;

function mostraVidas() {
  const r = mem.run;
  $('vidas').innerHTML = r.modo === 'classico' ? T`Clássico` : [1, 2, 3].map(n => OSSO(n <= r.vidas)).join('');
  $('vidas').setAttribute('aria-label', r.modo === 'classico' ? T`Modo clássico` : T`${r.vidas} vidas`);
}

function mostra() {
  tela('jogo');
  const r = mem.run, p = PERGUNTAS[r.i];
  passo = 0; preso = false; regra = null;
  palco(''); $('palco').dataset.verde = '';
  $('rs').hidden = false;
  $('num').textContent = r.i;
  $('jogo').dataset.tipo = p.tipo || (p.painel && p.painel.length > 3 ? 'painel' : '');
  $('rua').textContent = (ingles() ? EN.partes : PARTES)[Math.max(0, Math.floor((r.i - 1) / 10))];
  $('mini').innerHTML = p.tipo === 'ordem' ? '' : caramelo(ganhos(r.i));
  $('prog').style.width = r.i / TOTAL * 100 + '%';
  $('fala').textContent = '';
  mostraVidas();

  $('q').textContent = p.q;
  $('q').classList.toggle('longa', p.q.length > 95 || ['gelo', 'caixas', 'cores', 'ponte', 'minas'].includes(p.tipo));
  $('rs').replaceChildren(...p.a.map((txt, k) => {
    const b = document.createElement('button');
    poe(b, txt);
    b.onclick = () => responde(k, b);
    return b;
  }));
  if (p.arte) { palco('<div class="arte"></div>').firstChild.innerHTML = artes(p.arte); }
  if (p.painel) {
    const c = palco('<div class="painel"></div>').firstChild;
    c.dataset.linhas = p.painel.length;
    c.innerHTML = p.painel.map(l => `<div>${l.map(x => x[0] === '#' ? desenho(x.slice(1)) : `<span>${x}</span>`).join('')}</div>`).join('');
  }
  $('cron').hidden = true;
  if (p.seg) prazo(p.seg);
  brinca(p);
}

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

/* As brincadeiras. Cada uma usa os campos da pergunta (perguntas.js) */
function brinca(p) {
  const botao = (txt, f, classe = '') => { const b = document.createElement('button'); b.className = classe; b.innerHTML = txt; b.onclick = () => { if (!preso) f(b); }; return b; };
  const diz = t => $('fala').textContent = t;
  const recomeca = (f, onde = $('palco')) => onde.append(botao(T`Recomeçar`, () => { somTec(); f(); }, 'placa'));
  const sorteia = n => Math.floor(Math.random() * n);
  if (p.c === -1 && !p.a[0]) $('rs').hidden = true;

  if (p.tipo === 'hanoi') {
    const cor = ['#e3342f', '#ffd21f', '#58b947', '#5bb8f0', '#8d5bd1'], pinos = [[], [], []]; let de = -1;
    for (let n = p.discos; n; n--) pinos[0].push(n);
    const c = palco('<div class="hanoi"></div>').firstChild;
    const pinta = () => [...c.children].forEach((b, k) => { b.classList.toggle('meta', k === 2); b.innerHTML = '<i></i>' + pinos[k].map((n, h) => `<b style="width:${34 + n * 62 / p.discos}%;background:${cor[n - 1]}" class="${de === k && h === pinos[k].length - 1 ? 'pega' : ''}"></b>`).join(''); });
    [0, 1, 2].forEach(k => { const b = botao('', () => {
      if (de < 0) { if (pinos[k].length) { de = k; somTec(); pinta(); } return; }
      const a = de; de = -1;
      if (a !== k) {
        if (pinos[k].length && pinos[k].at(-1) < pinos[a].at(-1)) { diz(T`Peça grande não pode ficar em cima!`); return pinta(); }
        pinos[k].push(pinos[a].pop()); passo++; toca([[300 + k * 80, 340 + k * 80, .07]]); diz(T`Movimentos: ${passo} de ${p.max}`);
      }
      pinta();
      if (pinos[2].length === p.discos) certo(); else if (passo >= p.max) errado(null, p.z[0]);
    }); b.setAttribute('aria-label', `${k + 1}`); c.append(b); });
    diz(T`Movimentos: ${0} de ${p.max}`); pinta();
  }

  if (p.tipo === 'cores') {
    const cor = ['#e3342f', '#2563c9', '#ffd21f', '#2f9e4f', '#ff8ac2', '#fff'], seg = mistura([...Array(p.cores).keys()]).slice(0, p.n); let vez = [];
    const c = palco('<div class="cores"><div class="hist"></div><div class="tinta"></div><small></small></div>').firstChild, [hist, tinta, nota] = c.children;
    c.dataset.segredo = seg; nota.textContent = T`Preto: lugar certo. Branco: lugar errado.`;
    const bola = k => `<i style="background:${k === undefined ? '#e5e5e5' : cor[k]};color:${[0, 1, 3].includes(k) ? '#fff' : '#000'}">${k === undefined ? '' : k + 1}</i>`;
    for (let l = 0; l < p.max; l++) hist.insertAdjacentHTML('beforeend', '<div></div>');
    const linha = notas => { hist.children[passo].innerHTML = [...Array(p.n)].map((_, k) => bola(vez[k])).join('') + `<span>${notas || ''}</span>`; };
    const nova = () => { hist.children[passo].classList.add('agora'); linha(); diz(T`Tentativa ${passo + 1} de ${p.max}`); };
    for (let k = 0; k < p.cores; k++) { const b = botao(`${k + 1}`, () => {
      if (vez.includes(k)) return diz(T`Sem repetir cor!`);
      if (vez.length < p.n) { vez.push(k); somTec(); linha(); }
    }); b.style.background = cor[k]; b.style.color = [0, 1, 3].includes(k) ? '#fff' : '#000'; tinta.append(b); }
    tinta.append(botao(T`Apagar`, () => { vez.pop(); linha(); }, 'placa'), botao(T`Testar`, () => {
      if (vez.length < p.n) return diz(T`Escolha ${p.n} cores!`);
      const lugar = vez.filter((x, k) => seg[k] === x).length, tem = vez.filter(x => seg.includes(x)).length - lugar;
      linha('<u class="pt"></u>'.repeat(lugar) + '<u></u>'.repeat(tem) || '0'); hist.children[passo].classList.remove('agora');
      if (lugar === p.n) return certo();
      vez = []; somTec(); if (++passo === p.max) errado(null, p.z[0]); else nova();
    }, 'placa vai'));
    nova();
  }

  if (p.tipo === 'gelo') { // desliza até bater; B = buraco, P = porta
    const n = p.mapa.length; let x = 0, y = 0;
    const c = palco(`<div class="chao gelo" style="--n:${n}">${p.mapa.map(l => [...l].map(q => `<span class="${q === 'B' ? 'buraco' : ''}">${q === '#' ? desenho('pedra') : q === 'P' ? desenho('saida') : ''}</span>`).join('')).join('')}<b class="eu">${desenho('cachorro')}</b></div>`), eu = c.querySelector('.eu');
    diz(T`Escorregões: ${0} de ${p.max}`);
    regra = k => {
      const [a, b] = [[0, -1], [0, 1], [-1, 0], [1, 0]][k]; let andou = 0, q;
      while ((q = p.mapa[y + b]?.[x + a]) && q !== '#') { x += a; y += b; andou++; if (q === 'P' || q === 'B') break; }
      if (!andou) return true;
      eu.style.transform = `translate(${x * 100}%,${y * 100}%)`; toca([[500, 900, .12]]);
      diz(T`Escorregões: ${++passo} de ${p.max}`);
      const aqui = p.mapa[y][x];
      if (aqui === 'P') certo(); else if (aqui === 'B') errado(null, p.z[1]); else if (passo >= p.max) errado(null, p.z[0]);
      return true;
    };
  }

  if (p.tipo === 'caixas') { // empurrar caixas até as marcas
    const n = p.mapa[0].length, tudo = p.mapa.join(''), marcas = [...tudo].map((q, k) => q === 'x' ? k : -1).filter(k => k >= 0); let eu, cx;
    const c = palco(`<div class="chao" style="--n:${n - 2}"></div>`).firstChild;
    const pinta = () => { c.innerHTML = [...tudo].map((q, k) => { const l = Math.floor(k / n), m = k % n; return !l || !m || l === p.mapa.length - 1 || m === n - 1 ? '' : `<span class="${q === '#' ? 'parede' : marcas.includes(k) ? 'marca' : ''}">${k === eu ? desenho('cachorro') : cx.includes(k) ? desenho('caixa') : ''}</span>`; }).join(''); };
    const zera = () => { eu = tudo.indexOf('@'); cx = [...tudo].map((q, k) => q === '$' ? k : -1).filter(k => k >= 0); diz(''); pinta(); };
    regra = k => {
      const d = [-n, n, -1, 1][k], z = eu + d; if (tudo[z] === '#') return true;
      if (cx.includes(z)) { if (tudo[z + d] === '#' || cx.includes(z + d)) { diz(T`Não dá para empurrar!`); return true; } cx[cx.indexOf(z)] = z + d; toca([[180, 140, .08]], 'square'); }
      eu = z; diz(''); pinta(); if (cx.every(q => marcas.includes(q))) certo();
      return true;
    };
    zera(); recomeca(zera);
  }

  if (p.tipo === 'sudoku') {
    const c = palco('<div class="sudoku"></div>').firstChild, g = [...p.grade].map(Number);
    const ok = () => { const t = f => [0, 1, 2, 3].every(a => new Set([0, 1, 2, 3].map(b => g[f(a, b)])).size === 4); return !g.includes(0) && t((a, b) => a * 4 + b) && t((a, b) => b * 4 + a) && t((a, b) => (a >> 1) * 8 + (a % 2) * 2 + (b >> 1) * 4 + b % 2); };
    g.forEach((v, k) => { const b = botao(v || '', () => { if (p.grade[k] !== '0') return; g[k] = (g[k] + 1) % 5; b.textContent = g[k] || ''; somTec(); if (ok()) certo(); }, v ? 'fixo' : ''); b.setAttribute('aria-label', `${(k >> 2) + 1}, ${k % 4 + 1}`); c.append(b); });
  }

  if (p.tipo === 'ossos') { // duelo contra o Dom Bigode; contra = quem pega o último perde
    let n = p.n, minha = true;
    const c = palco('<div class="duelo"><div class="monte"></div><div class="ops"></div></div>').firstChild, [monte, ops] = c.children;
    const pinta = () => { monte.innerHTML = desenho('osso').repeat(n); c.dataset.n = n; c.dataset.vez = minha ? '1' : ''; [...ops.children].forEach((b, k) => b.disabled = !minha || k + 1 > n); };
    [1, 2, 3].forEach(q => ops.append(botao(T`Pegar ${q}`, () => {
      if (!minha || q > n) return;
      n -= q; minha = false; somTec(); pinta();
      if (!n) return p.contra ? errado(null, p.z[0]) : certo();
      diz(T`Dom Bigode está pensando…`);
      depois(() => {
        const sobra = (p.contra ? n - 1 : n) % 4, t = sobra || 1 + sorteia(Math.min(3, n));
        n -= t; minha = true; toca([[700, 500, .12]], 'square'); pinta();
        if (!n) return p.contra ? certo() : errado(null, p.z[0]);
        diz(T`Dom Bigode pegou ${t}. Sua vez!`);
      }, 850);
    }, 'placa')));
    pinta(); diz(T`Sua vez! São ${n} ossos.`);
  }

  if (p.tipo === 'reverso') {
    let num = '', s = ''; while (num.length < p.n) { const d = String(1 + sorteia(9)); if (d !== num.at(-1)) num += d; }
    const c = palco('<div class="cofre"><div class="visor"></div><div class="numeros"></div></div>').firstChild, [v, t] = c.children;
    c.dataset.num = num; v.textContent = num; diz(T`Decore!`); t.style.visibility = 'hidden';
    const pinta = () => v.textContent = s.padEnd(p.n, '_').split('').join(' ');
    for (const n of '1234567890') t.append(botao(n, () => { s += n; pinta(); somTec(); if (s.length === p.n) s === [...num].reverse().join('') ? certo() : errado(null, p.z[0]); }));
    depois(() => { t.style.visibility = ''; c.dataset.pronto = '1'; pinta(); diz(T`De trás para a frente!`); }, p.ver * 1000);
  }

  if (p.tipo === 'traco') { // desenhar sem tirar o dedo
    const c = palco('<div class="traco"><svg viewBox="0 0 100 104" fill="none" stroke-linecap="round"></svg></div>').firstChild; let onde, feitas;
    const pinta = () => {
      c.firstChild.innerHTML = p.linhas.map(([a, b], k) => `<path d="M${p.pontos[a]}L${p.pontos[b]}" stroke="${feitas.includes(k) ? '#e3342f' : '#bbb'}" stroke-width="${feitas.includes(k) ? 3.4 : 2}"/>`).join('');
      [...c.querySelectorAll('button')].forEach((b, k) => b.classList.toggle('aqui', k === onde));
      diz(T`Faltam ${p.linhas.length - feitas.length} linhas.`);
    };
    p.pontos.forEach(([x, y], k) => { const b = botao('', () => {
      if (onde < 0) { onde = k; somTec(); return pinta(); }
      const l = p.linhas.findIndex(([a, z], i) => !feitas.includes(i) && (a === onde && z === k || z === onde && a === k));
      if (l < 0) return;
      feitas.push(l); onde = k; toca([[350 + feitas.length * 30, 380 + feitas.length * 30, .06]]); pinta();
      if (feitas.length === p.linhas.length) return certo();
      if (!p.linhas.some((q, i) => !feitas.includes(i) && q.includes(onde))) diz(T`Travou! Toque em Recomeçar.`);
    }); b.style.left = x + '%'; b.style.top = y / 1.04 + '%'; b.setAttribute('aria-label', `${k + 1}`); c.append(b); });
    const zera = () => { onde = -1; feitas = []; pinta(); };
    zera(); recomeca(zera);
  }

  if (p.tipo === 'pesagem') { // o jogo sempre escolhe o pior caso: só a estratégia certa funciona
    const lado = Array(p.n).fill(0); let pode = [...lado.keys()], falta = p.vezes;
    const c = palco('<div class="pesa"><div class="balanca"><div></div><svg viewBox="0 0 60 50" fill="#d98c3b" stroke="#000" stroke-width="5" stroke-linejoin="round"><path d="M30 6L52 46H8Z"/></svg><div></div></div><div class="moedas"></div></div>').firstChild, bal = c.firstChild, [e, , d] = bal.children, mesa = c.lastChild;
    const pinta = () => [e, d].forEach((x, k) => x.innerHTML = lado.map((l, i) => l === k + 1 ? `<i>${i + 1}</i>` : '').join(''));
    const fim = () => c.dataset.fim = '1';
    lado.forEach((_, k) => { const b = botao(`${k + 1}`, () => {
      if (!falta) return pode.length === 1 && pode[0] === k ? certo() : errado(null, p.z[0]);
      lado[k] = (lado[k] + 1) % 3; b.dataset.lado = lado[k]; bal.dataset.pende = ''; somTec(); pinta();
    }); b.setAttribute('aria-label', T`Moeda ${k + 1}`); mesa.append(b); });
    const pesar = botao(T`Pesar`, () => {
      const n = l => pode.filter(k => lado[k] === l), q = l => lado.filter(x => x === l).length;
      if (!q(1) || q(1) !== q(2)) return diz(T`Ponha a mesma quantidade dos dois lados!`);
      const r = [0, 1, 2].sort((a, b) => n(b).length - n(a).length)[0];
      pode = n(r); falta--; bal.dataset.pende = ['', 'e', 'd'][r]; c.dataset.r = r; toca([[200, 160, .2]], 'square');
      if (falta) { diz([T`Ficou IGUAL. Falta ${falta} pesagem.`, T`Pesou mais do lado ESQUERDO. Falta ${falta} pesagem.`, T`Pesou mais do lado DIREITO. Falta ${falta} pesagem.`][r]); return; }
      diz([T`Ficou IGUAL. Agora toque na moeda pesada!`, T`Pesou mais do lado ESQUERDO. Agora toque na moeda pesada!`, T`Pesou mais do lado DIREITO. Agora toque na moeda pesada!`][r]); pesar.hidden = true; fim();
    }, 'placa vai');
    $('palco').append(pesar); diz(T`Toque nas moedas: 1 toque, esquerda. 2 toques, direita.`);
  }

  if (p.tipo === 'sapos') { // cada um só anda para o seu lado
    const ini = [...Array(p.n).fill('cachorro'), '', ...Array(p.n).fill('gato')]; let f;
    const c = palco(`<div class="sapos" style="--n:${ini.length}"></div>`).firstChild;
    const vai = k => { const d = f[k] === 'cachorro' ? 1 : f[k] ? -1 : 0; return !d ? -1 : f[k + d] === '' ? k + d : f[k + d] && f[k + 2 * d] === '' ? k + 2 * d : -1; };
    const pinta = () => { [...c.children].forEach((b, k) => b.innerHTML = f[k] ? desenho(f[k]) : ''); };
    ini.forEach((_, k) => c.append(botao('', () => {
      const z = vai(k); if (z < 0) return;
      f[z] = f[k]; f[k] = ''; diz(''); toca([[400, 600, .08]]); pinta();
      if (f.every((x, i) => x === ini[ini.length - 1 - i])) return certo();
      if (f.every((_, i) => vai(i) < 0)) diz(T`Travou! Toque em Recomeçar.`);
    })));
    const zera = () => { f = [...ini]; diz(''); pinta(); };
    zera(); recomeca(zera);
  }

  if (p.tipo === 'minas') {
    const n = p.n, aberta = new Set(), marca = new Set(); let bandeira = false;
    const viz = k => { const r = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const x = k % n + a, y = Math.floor(k / n) + b; if ((a || b) && x >= 0 && y >= 0 && x < n && y < n) r.push(y * n + x); } return r; };
    const conta = k => viz(k).filter(z => p.minas.includes(z)).length;
    const abre = k => { if (aberta.has(k)) return; aberta.add(k); marca.delete(k); if (!conta(k)) viz(k).forEach(abre); };
    const c = palco(`<div class="minas" style="--n:${n}"></div>`).firstChild;
    const pinta = () => { [...c.children].forEach((b, k) => { b.className = aberta.has(k) ? 'aberta n' + conta(k) : ''; b.innerHTML = aberta.has(k) ? conta(k) || '' : marca.has(k) ? desenho('bandeira') : ''; }); diz(T`Faltam ${n * n - p.minas.length - aberta.size} casas.`); };
    for (let k = 0; k < n * n; k++) { const b = botao('', () => {
      if (aberta.has(k)) return;
      if (bandeira) { marca.has(k) ? marca.delete(k) : marca.add(k); somTec(); return pinta(); }
      if (marca.has(k)) return;
      if (p.minas.includes(k)) { p.minas.forEach(m => c.children[m].innerHTML = desenho('mina')); return errado(null, p.z[0]); }
      abre(k); somTec(); pinta(); if (aberta.size === n * n - p.minas.length) certo();
    }); b.setAttribute('aria-label', `${k % n + 1}, ${Math.floor(k / n) + 1}`); c.append(b); }
    const o = document.createElement('div'); o.className = 'ops'; $('palco').append(o);
    const troca = b => { bandeira = b; a1.classList.toggle('vai', !b); a2.classList.toggle('vai', b); }, a1 = botao(T`Abrir`, () => troca(false), 'placa vai'), a2 = botao(T`Bandeira`, () => troca(true), 'placa');
    o.append(a1, a2); abre(p.ini); pinta();
  }

  if (p.tipo === 'ponte') {
    const quem = ['cachorro', 'gato', 'padeiro', 'vovo'], la = [0, 0, 0, 0]; let luz = 0, vao = [];
    const c = palco('<div class="ponte"><div></div><div class="tabua"></div><div></div></div>').firstChild;
    const pinta = () => { const [e, t, d] = c.children; e.replaceChildren(); d.replaceChildren(); t.innerHTML = `<b class="${luz ? 'la' : ''}"></b>`;
      quem.forEach((q, k) => { const b = botao(desenho(q) + `<span>${p.tempos[k]}</span>`, () => {
        if (la[k] !== luz) return;
        if (vao.includes(k)) vao = vao.filter(x => x !== k); else if (vao.length === 2) return diz(T`No máximo 2!`); else vao.push(k);
        somTec(); pinta();
      }, vao.includes(k) ? 'pega' : ''); b.dataset.q = k; b.disabled = la[k] !== luz; (la[k] ? d : e).append(b); }); };
    const cruza = botao(T`Atravessar`, () => {
      if (!vao.length) return diz(T`Escolha quem atravessa.`);
      passo += Math.max(...vao.map(k => p.tempos[k])); vao.forEach(k => la[k] = 1 - la[k]); vao = []; luz = 1 - luz; toca([[240, 300, .15]]); pinta();
      diz(T`${passo} de ${p.max} minutos`);
      if (passo > p.max) errado(null, p.z[0]); else if (la.every(Boolean)) certo();
    }, 'placa vai');
    $('palco').append(cruza); diz(T`Escolha quem atravessa.`); pinta();
  }

  if (p.tipo === 'magico') {
    const c = palco('<div class="magico"></div>').firstChild; let um = null;
    const somas = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    const confere = () => { const g = [...c.querySelectorAll('button')].map(b => +b.textContent), s = somas.map(l => l.reduce((t, k) => t + g[k], 0)); [...c.querySelectorAll('i')].forEach((i, k) => { i.textContent = s[k]; i.classList.toggle('ok', s[k] === 15); }); return s.every(x => x === 15); };
    p.inicio.forEach((n, k) => {
      c.append(botao(`${n}`, b => {
        somTec(); if (!um) { um = b; b.classList.add('pega'); return; }
        um.classList.remove('pega'); [um.textContent, b.textContent] = [b.textContent, um.textContent]; um = null;
        if (confere()) certo();
      }));
      if (k % 3 === 2) c.append(document.createElement('i'));
    });
    for (let k = 0; k < 4; k++) c.append(document.createElement('i'));
    confere();
  }

  if (p.tipo === 'vinte4') {
    let nums, a, op; const c = palco('<div class="vinte4"><div class="ns"></div><div class="ops"></div></div>').firstChild, [ns, ops] = c.children;
    const fmt = v => String(Math.round(v * 100) / 100).replace('.', T`,`);
    const pinta = () => { ns.replaceChildren(...nums.map((v, k) => { const b = botao(fmt(v), () => {
      somTec(); if (a < 0 || !op || a === k) { a = a === k ? -1 : k; if (a < 0) op = ''; return pinta(); }
      const x = nums[a], r = { '+': x + v, '-': x - v, x: x * v, ':': x / v }[op];
      if (!Number.isFinite(r)) return;
      nums = nums.filter((_, i) => i !== a && i !== k).concat(r); a = -1; op = ''; pinta();
      if (nums.length === 1) { if (Math.abs(r - 24) < 1e-9) certo(); else diz(T`A soma é ${fmt(r)}. Tem que dar 24!`); }
    }, k === a ? 'pega' : ''); return b; })); [...ops.children].forEach(b => b.classList.toggle('vai', b.textContent === op)); };
    for (const o of ['+', '-', 'x', ':']) ops.append(botao(o, () => { if (a < 0) return; op = o; somTec(); pinta(); }, 'placa'));
    const zera = () => { nums = [...p.nums]; a = -1; op = ''; diz(T`Toque: número, sinal, número.`); pinta(); };
    zera(); recomeca(zera);
  }

  if (p.tipo === 'canos') { // árvore sorteada: sempre tem solução. Lados: 1 cima, 2 direita, 4 baixo, 8 esquerda
    const n = p.n, D = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]], certoM = Array(n * n).fill(0), centro = Math.floor(n / 2) * n + Math.floor(n / 2);
    const pilha = [centro], visto = new Set(pilha);
    while (pilha.length) { const i = Math.random() < .6 ? pilha.length - 1 : sorteia(pilha.length), k = pilha[i], v = D.map(([a, b, s, t]) => { const x = k % n + a, y = Math.floor(k / n) + b; return x < 0 || y < 0 || x >= n || y >= n || visto.has(y * n + x) ? null : [y * n + x, s, t]; }).filter(Boolean);
      if (!v.length) { pilha.splice(i, 1); continue; }
      const [z, s, t] = v[sorteia(v.length)]; certoM[k] |= s; certoM[z] |= t; visto.add(z); pilha.push(z); }
    const roda = m => (m << 1 | m >> 3) & 15, giro = certoM.map(() => sorteia(4)), m = certoM.map((x, k) => { for (let i = 0; i < giro[k]; i++) x = roda(x); return x; });
    if (m.every((x, k) => x === certoM[k])) { m[0] = roda(m[0]); giro[0] = 1; }
    const c = palco(`<div class="canos" style="--n:${n}"></div>`).firstChild;
    const molha = () => { const q = [centro], v = new Set(q); let vaza = false; while (q.length) { const k = q.pop(); for (const [a, b, s, t] of D) if (m[k] & s) { const x = k % n + a, y = Math.floor(k / n) + b, z = y * n + x; if (x < 0 || y < 0 || x >= n || y >= n || !(m[z] & t)) { vaza = true; continue; } if (!v.has(z)) { v.add(z); q.push(z); } } } [...c.children].forEach((b, k) => b.classList.toggle('agua', v.has(k))); return v.size === n * n && !vaza; };
    m.forEach((x, k) => { let g = 0; const des = [[1, 'M20 20V-1'], [2, 'M20 20H41'], [4, 'M20 20V41'], [8, 'M20 20H-1']].filter(([s]) => x & s).map(z => z[1]).join('');
      const pontas = [1, 2, 4, 8].filter(s => x & s).length === 1;
      const b = botao(`<svg viewBox="0 0 40 40" fill="none" stroke-linecap="butt"><path d="${des}" stroke="#000" stroke-width="17"/><path class="tubo" d="${des}" stroke-width="9"/>${pontas ? '<circle class="tubo cheio" cx="20" cy="20" r="9" stroke="#000" stroke-width="4"/>' : ''}${k === centro ? '<circle cx="20" cy="20" r="10" fill="#e3342f" stroke="#000" stroke-width="4"/>' : ''}</svg>`, () => { m[k] = roda(m[k]); b.firstChild.style.transform = `rotate(${++g * 90}deg)`; toca([[260, 300, .05]]); if (molha()) certo(); });
      b.dataset.falta = (4 - giro[k]) % 4; c.append(b); });
    molha();
  }

  if (p.tipo === 'empilha') {
    const c = palco('<div class="obra"></div>').firstChild, H = 100 / (p.n + 1.5), cor = ['#e3342f', '#ffd21f', '#58b947', '#5bb8f0', '#ff8ac2']; let larg = 44, x0 = 28, t0 = 0, vivo, pos = 0;
    const bloco = () => { const i = document.createElement('i'); i.style.cssText = `width:${larg}%;height:${H}%;bottom:${passo * H + H / 2}%;background:${cor[passo % 5]}`; c.append(i); return i; };
    const chao = document.createElement('i'); chao.style.cssText = `left:28%;width:44%;height:${H / 2}%;bottom:0;background:#8b949e`; c.append(chao);
    const x = () => { const v = (performance.now() - t0) / (1900 / p.vel / (1 + passo * .05)) % 2, r = 100 - larg; return (v < 1 ? v : 2 - v) * r; };
    const novo = () => { vivo = bloco(); t0 = performance.now(); pos = 0; vivo.style.left = '0'; c.dataset.dif = -x0; diz(T`Andar ${passo + 1} de ${p.n}`); };
    novo(); cada(() => { if (preso) return; pos = x(); vivo.style.left = pos + '%'; c.dataset.dif = pos - x0; }, 16);
    c.onpointerdown = e => {
      e.preventDefault(); if (preso) return;
      let v = pos; const dif = v - x0;
      if (Math.abs(dif) < 1.6) v = x0; // encaixe perfeito
      const a = Math.max(v, x0), b = Math.min(v, x0) + larg;
      if (b - a < 2) { vivo.style.transition = 'transform .5s'; vivo.style.transform = 'translateY(400px) rotate(40deg)'; return errado(null, p.z[0]); }
      larg = b - a; x0 = a; vivo.style.left = a + '%'; vivo.style.width = larg + '%'; toca([[300 + passo * 40, 300 + passo * 40, .08]]);
      if (++passo === p.n) certo(); else novo();
    };
  }

  if (p.tipo === 'gatos') {
    const n = p.n, c = palco(`<div class="tabuleiro" style="--n:${n}"></div>`).firstChild, g = new Set();
    for (let k = 0; k < n * n; k++) { const b = botao('', () => {
      if (g.has(k)) g.delete(k); else if (g.size < n) g.add(k); else return;
      somTec(); b.innerHTML = g.has(k) ? desenho('gato') : ''; diz(T`Gatos: ${g.size} de ${n}`);
      if (g.size < n) return;
      const l = [...g].map(z => [z % n, Math.floor(z / n)]);
      l.some(([a, d], i) => l.some(([e, f], j) => i < j && (a === e || d === f || Math.abs(a - e) === Math.abs(d - f)))) ? diz(T`Tem gato vendo gato!`) : certo();
    }, (k + Math.floor(k / n) * (n % 2 ? 0 : 1)) % 2 ? 'esc' : ''); b.setAttribute('aria-label', `${k % n + 1}, ${Math.floor(k / n) + 1}`); c.append(b); }
  }

  if (p.tipo === 'cavalo') {
    const n = p.n, c = palco(`<div class="tabuleiro" style="--n:${n}"></div>`).firstChild; let [x, y] = p.ini;
    const pinta = () => [...c.children].forEach((b, k) => { const a = k % n, d = Math.floor(k / n); b.innerHTML = a === x && d === y ? desenho('cachorro') : a === p.fim[0] && d === p.fim[1] ? desenho('osso') : ''; });
    for (let k = 0; k < n * n; k++) { const b = botao('', () => {
      const a = k % n, d = Math.floor(k / n), u = Math.abs(a - x), v = Math.abs(d - y);
      if (u * v !== 2) { if (u || v) diz(T`Só vale pulo em L!`); return; }
      x = a; y = d; b.classList.add('pisou'); toca([[400, 700, .09]]); pinta(); diz(T`Pulos: ${++passo} de ${p.max}`);
      if (x === p.fim[0] && y === p.fim[1]) certo(); else if (passo >= p.max) errado(null, p.z[0]);
    }, k % 2 ? 'esc' : ''); b.setAttribute('aria-label', `${k % n + 1}, ${Math.floor(k / n) + 1}`); c.append(b); }
    diz(T`Pulos: ${0} de ${p.max}`); pinta();
  }

  if (p.tipo === 'piso') {
    const n = p.n; let cam = [];
    while (cam.length < p.tam) { // caminho sorteado, sem repetir pedra
      if (!cam.length) cam = [sorteia(n * n)];
      const u = cam.at(-1), v = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [u % n + a, Math.floor(u / n) + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n && !cam.includes(b * n + a));
      if (v.length) { const [a, b] = v[sorteia(v.length)]; cam.push(b * n + a); } else cam = [];
    }
    let livre = false; const c = palco(`<div class="tabuleiro piso" style="--n:${n}"></div>`).firstChild; c.dataset.cam = cam;
    for (let k = 0; k < n * n; k++) { const b = botao('', () => {
      if (!livre || b.classList.contains('pisou')) return;
      if (cam[passo] !== k) { cam.forEach(z => c.children[z].classList.add('luz')); return errado(null, p.z[0]); }
      b.classList.add('pisou'); toca([[300 + passo * 40, 320 + passo * 40, .06]]); if (++passo === cam.length) certo();
    }); b.setAttribute('aria-label', `${k % n + 1}, ${Math.floor(k / n) + 1}`); c.append(b); }
    diz(T`Olhe com atenção…`);
    cam.forEach((z, k) => depois(() => { [...c.children].forEach(b => b.classList.remove('luz')); c.children[z].classList.add('luz'); toca([[300 + k * 40, 320 + k * 40, .06]]); }, 600 + k * p.ms));
    depois(() => { [...c.children].forEach(b => b.classList.remove('luz')); livre = true; c.dataset.pronto = '1'; diz(T`Sua vez!`); }, 700 + cam.length * p.ms);
  }

  if (p.tipo === 'desliza') {
    const g = [...p.inicio], c = palco('<div class="desliza"></div>').firstChild;
    const pinta = () => [...c.children].forEach((b, k) => { b.textContent = g[k] === '0' ? '' : g[k]; b.classList.toggle('vazio', g[k] === '0'); });
    g.forEach((_, k) => c.append(botao('', () => {
      const z = g.indexOf('0'); if (Math.abs(k % 3 - z % 3) + Math.abs(Math.floor(k / 3) - Math.floor(z / 3)) !== 1) return;
      [g[k], g[z]] = [g[z], g[k]]; toca([[250, 280, .05]]); pinta(); if (g.join('') === '123456780') certo();
    })));
    pinta();
  }
}

function responde(k, b) {
  if (preso) return;
  const p = PERGUNTAS[mem.run.i];
  if (regra && regra(k, b)) return;
  if (p.tipo === 'ordem' && k === p.ordem[passo]) {
    b.classList.add('feito'); somTec();
    if (++passo === p.ordem.length) certo(b); else b.disabled = true;
    return;
  }
  if (k === p.c) certo(b); else errado(b, p.z[k]);
}

function certo(b) {
  if (preso) return;
  preso = true; limpa(); somCerto();
  if (b && b.closest('#rs')) b.classList.add('ok');
  const r = mem.run, novo = PERGUNTAS[r.i].acess;
  $('fala').textContent = novo ? T`Você ganhou um acessório!` : ELOGIOS[Math.floor(Math.random() * ELOGIOS.length)];
  r.i++;
  if (novo) palco(`<div class="ganhou">${caramelo(ganhos(r.i))}</div>`);
  mem.rec[r.modo] = Math.max(mem.rec[r.modo], r.i);
  const acabou = r.i === TOTAL;
  if (acabou) mem.run = null;
  salva();
  depois(() => acabou ? final(r.modo, TOTAL) : mostra(), novo ? 2200 : 750);
}

function errado(b, zoeira) {
  if (preso) return;
  preso = true; limpa(); somErro();
  const r = mem.run;
  const morreu = r.modo === 'classico' || --r.vidas === 0;
  if (b) { b.classList.add('nao'); b.textContent = [T`Errou!`, T`Eu não!`, T`Ha, ha!`, T`Caiu!`][r.i % 4]; }
  $('fala').textContent = zoeira;
  if (morreu) mem.run = null;
  salva();
  if (morreu) return depois(() => final(r.modo, r.i, zoeira), 900);
  mostraVidas();
  depois(mostra, 2200); // tempo de ler a piada e tentar de novo
}

/* ---------- Final: a coroação no alto da torre. Só para quem acerta as 51 ---------- */
const papel = () => [...Array(46)].map((_, i) => `<i class="papel" style="left:${(i * 37) % 100}%;background:${['#ffd21f', '#0b9a48', '#2563c9', '#e3342f', '#d98c3b'][i % 5]};animation-delay:${(i * 7 % 26) / 10}s;animation-duration:${2.2 + (i % 5) * .35}s"></i>`).join('');
const TODOS = ['oculos', 'gravata', 'fone', 'capa', 'coroa'];
function festa(fim) {
  const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches; // sem tremores para quem pede menos movimento
  const f = $('festa'), relogio = [], quando = (g, s) => relogio.push(setTimeout(g, s * 1000));
  const acaba = () => { relogio.forEach(clearTimeout); f.hidden = true; f.innerHTML = ''; fim(); };
  const peca = n => `<svg class="cara p-${n}" viewBox="-2 -16 104 116" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round">${DESENHOS['a_' + n]}</svg>`;
  f.innerHTML = `<div class="cena"><b class="legenda"></b><i class="topo5"></i><span class="lu">${desenho('lua')}</span><span class="porta">${desenho('saida')}</span>
    <span class="trono">${desenho('trono')}</span><div class="mau"><div class="normal">${desenho('gato')}</div><div class="ko">${desenho('gatotriste')}</div><span class="cg">${desenho('a_coroa')}</span></div>
    <div class="cao">${peca('capa')}${peca('corpo')}${['oculos', 'gravata', 'fone', 'coroa'].map(peca).join('')}</div>
    <b class="balao"></b><b class="gool">${T`REI DA TORRE!`}</b></div>
    <button class="b" id="pular">${T`Pular`}</button>`;
  f.hidden = false; $('pular').onclick = acaba;
  const e = c => f.querySelector('.' + c), L = e('cena').clientWidth;
  const anima = (c, quadros, ini, dur, mais = {}) => e(c).animate(quadros.map(q => Array.isArray(q) ? { transform: `translate(${q[0] * L}px,${q[1] * L}px) ${q[2] || ''}`, ...q[3] } : q), { delay: ini * 1000, duration: dur * 1000, fill: 'forwards', easing: 'linear', ...mais });
  const diz = (s, txt) => quando(() => { e('legenda').textContent = txt; e('legenda').animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.08)' }, { transform: 'none' }], 250); }, s);
  const fala = (s, txt, ate, lado) => { quando(() => { const b = e('balao'); b.className = 'balao ' + lado; b.textContent = txt; b.style.opacity = 1; }, s); quando(() => { e('balao').style.opacity = 0; }, ate); };
  // 1. O rei gato
  diz(0, T`No alto da torre…`);
  anima('mau', [[0, 0], [0, -.02], [0, 0]], .3, .8, { iterations: 5 });
  fala(1, T`Quem ousa subir aqui?`, 3.2, 'gat');
  // 2. O caramelo sai pela porta
  quando(() => toca([[784, 784, .12], [659, 659, .2]]), 3.2);
  anima('cao', [[-.12, .02, 'scale(.5)', { opacity: 0 }], [-.1, .02, 'scale(.6)', { opacity: 1 }], [.02, -.12, '', { opacity: 1 }], [0, 0, '', { opacity: 1 }]], 3.3, .8);
  diz(3.5, T`O caramelo chegou!`);
  fala(4.7, T`Você passou por TODAS as perguntas?!`, 7.2, 'gat');
  fala(7.3, T`Au!`, 8.4, 'esq'); quando(somErro, 7.3);
  // 3. Veste os acessórios que ganhou
  [['oculos', T`Coloque os óculos!`], ['gravata', T`E a gravata!`], ['fone', T`O fone!`], ['capa', T`E a CAPA!`]].forEach(([n, t], k) => {
    const s = 8.5 + k * 1.15; diz(s, t);
    anima('p-' + n, [[0, -.75, '', { opacity: 1 }], [0, .02, '', { opacity: 1 }], [0, 0, '', { opacity: 1 }]], s, .5, { easing: 'ease-in' });
    quando(() => toca([[523 + k * 110, 700 + k * 110, .14]]), s + .45);
    anima('cao', [[0, 0], [0, .015], [0, 0]], s + .45, .2);
  });
  // 4. O gato entrega a coroa
  anima('normal', [{ opacity: 1 }, { opacity: 0 }], 13.2, .01); anima('ko', [{ opacity: 0 }, { opacity: 1 }], 13.2, .01);
  quando(() => e('legenda').textContent = '', 13.2);
  fala(13.4, T`Tá bom… a coroa é sua.`, 15.6, 'gat');
  quando(() => {
    const a = e('cg').getBoundingClientRect(), b = e('cao').getBoundingClientRect(), dx = (b.left + b.width * .5 - a.left - a.width / 2) / L, dy = (b.top + b.height * .17 - a.top - a.height / 2) / L;
    anima('cg', [[0, 0], [dx * .5, Math.min(0, dy) - .25, 'rotate(-180deg)'], [dx, dy, 'rotate(-360deg)']], 0, .9);
    toca([[400, 900, .8]]);
  }, 15.2);
  quando(() => { e('cg').style.visibility = 'hidden'; e('p-coroa').style.opacity = 1; }, 16.1);
  // 5. Festa
  quando(() => { f.insertAdjacentHTML('beforeend', papel()); toca([[523, 523, .1], [659, 659, .1], [784, 784, .1], [1046, 1046, .4]]); }, 16.2);
  anima('gool', [{ opacity: 1, transform: 'scale(.1) rotate(-20deg)' }, { opacity: 1, transform: 'scale(1.15) rotate(5deg)' }, { opacity: 1, transform: 'rotate(-3deg)' }], 16.2, .5);
  if (!calmo) anima('cena', [[0, 0], [.015, .01], [-.015, -.01], [0, 0]], 16.2, .3);
  anima('cao', [[0, 0], [0, -.08], [0, 0]], 16.4, .45, { iterations: 7 });
  quando(acaba, 19.6);
}

function final(modo, acertos, zoeira) {
  tela('fimjogo');
  const venceu = acertos === TOTAL;
  $('ft').textContent = venceu ? T`Você zerou!` : T`Errou!`;
  $('zoa').textContent = venceu ? T`Você zerou o jogo mais difícil da série. A torre é do caramelo!` : zoeira;
  $('placar').textContent = T`${NOMES[modo]}: ${acertos} de ${TOTAL} certas. Recorde: ${mem.rec[modo]}.`;
  $('titulo').textContent = TITULOS.filter(t => acertos >= t[0]).pop()[1];
  $('denovo').textContent = venceu ? T`Jogar de novo` : T`Voltar à pergunta 0`;
  $('denovo').onclick = () => comeca(modo);
  $('defesta').hidden = !venceu;
  $('defesta').onclick = () => festa(() => {});
  $('fimjogo').classList.toggle('venceu', venceu);
  $('foto').innerHTML = caramelo(ganhos(acertos));
  $('vitoria').innerHTML = venceu ? `${papel()}<div class="podio"><span class="tr">${desenho('trono')}</span>${caramelo(TODOS)}<span class="viz v1">${desenho('vovo')}</span><span class="viz v2">${desenho('gatotriste')}</span></div>` : '';
  if (venceu) festa(() => toca([[523, 523, .14], [523, 523, .14], [784, 784, .28], [659, 659, .14], [784, 784, .14], [1046, 1046, .5]]));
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
  PERGUNTAS.splice(0, TOTAL, ...PT.perguntas.map((p, i) => en ? { ...p, ...EN.perguntas[i] } : p));
  TITULOS.forEach((t, i) => t[1] = en ? EN.titulos[i] : PT.titulos[i][1]);
  ELOGIOS.splice(0, ELOGIOS.length, ...(en ? EN.elogios : PT.elogios));
  fixos.forEach(([s, poe]) => poe(en && EN.textos[s] || s));
  document.documentElement.lang = en ? 'en' : 'pt-BR';
  $('idioma').textContent = en ? 'Português' : 'English';
  $('idioma').lang = en ? 'pt-BR' : 'en';
}
traduz();
$('idioma').onclick = () => { mem.idioma = ingles() ? 'pt' : 'en'; salva(); traduz(); mostraSom(); tela('menu'); };

/* ---------- Botões fixos ---------- */
$('ed').textContent = EDICAO.numero;

/* O caramelo do menu troca de roupa quando a gente toca */
const ROUPAS = [['oculos', 'gravata'], ['laco', 'gravata'], ['fone', 'cachecol'], ['capa', 'oculos', 'bone'], ['cartola', 'gravata', 'oculos'], ['capa', 'coroa'], ['bone', 'fone'], ['laco', 'cachecol']];
[['cao1', 0], ['cao2', 5]].forEach(([id, k]) => { const b = $(id), veste = () => b.innerHTML = caramelo(ROUPAS[k]); veste(); b.onclick = () => { k = (k + 1) % ROUPAS.length; veste(); toca([[420, 620, .08]]); b.firstChild.animate([{ transform: 'none' }, { transform: 'translateY(-7%)' }, { transform: 'none' }], 220); }; });
document.documentElement.style.setProperty('--cor', EDICAO.cor);
let trollou = false; // a primeira trollagem é no próprio menu
$('jogar').onclick = () => { if (trollou) { $('jogar').textContent = T`Começar`; return tela('modos'); } trollou = true; $('jogar').textContent = T`De novo!`; somTec(); };
$('bcomo').onclick = () => tela('como');
$('bcred').onclick = () => tela('creditos');
$('classico').onclick = () => comeca('classico');
$('tranquilo').onclick = () => comeca('tranquilo');
$('continuar').onclick = () => mostra();
$('pmenu').onclick = () => tela('menu');
$('sair').onclick = () => tela('menu');
document.querySelectorAll('.volta').forEach(b => b.onclick = () => tela('menu'));
const mostraSom = () => $('som').textContent = mem.som ? T`Som: sim` : T`Som: não`;
$('som').onclick = () => {
  mem.som = !mem.som; salva(); mostraSom(); };
mostraSom();
tela('menu');

/* Funciona sem internet quando instalado pelo GitHub Pages */
if (location.hostname.endsWith('github.io') && 'serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => {});
}

// Endereço terminado em #festa mostra só a animação, sem contar como vitória
if (location.hash === '#festa') festa(() => {});
