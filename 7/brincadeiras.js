/* As brincadeiras do Caramelo Quiz 7, todas inéditas na série. Cada uma recebe a pergunta (p) e as ferramentas do motor (m):
   m.palco(html), m.botao(html, ação, classe), m.diz(texto), m.certo(), m.errado(botão, texto), m.depois, m.cada, m.toca, m.T, m.preso()
   Se devolver uma função, ela recebe o toque nas respostas e devolve true para ignorar. */
const CORES7 = ['#e3342f', '#2563c9', '#ffd21f', '#58b947', '#8d2bd1', '#f39a2e'];
const LETRAS7 = { S: '01110 10001 10000 01110 00001 10001 01110', O: '01110 10001 10001 10001 10001 10001 01110', R: '11110 10001 10001 11110 10100 10010 10001', T: '11111 00100 00100 00100 00100 00100 00100', E: '11111 10000 10000 11110 10000 10000 11111', L: '10000 10000 10000 10000 10000 10000 11111', I: '01110 00100 00100 00100 00100 00100 01110', G: '01110 10001 10000 10111 10001 10001 01110', H: '10001 10001 10001 11111 10001 10001 10001', A: '01110 10001 10001 11111 10001 10001 10001', M: '10001 11011 10101 10101 10001 10001 10001', P: '11110 10001 10001 11110 10000 10000 10000' };
const CONVIDADOS = ['cachorro', 'gato', 'vovo', 'padeiro', 'carteiro', 'rodrigofeliz'];
/* Repete f(ms desde a última vez) enquanto a pergunta estiver valendo */
const roda7 = (m, f) => { let a = performance.now(); m.cada(() => { const n = performance.now(), d = Math.min(50, n - a); a = n; if (!m.preso()) f(d); }, 16); };
const mexe = (e, q, ms, mais) => e.animate(q, { duration: ms, ...mais });
const embaralha = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

const JOGOS = {
  /* Fazer n cortes retos e conseguir p.meta pedaços */
  cortes(p, m) {
    const c = m.palco(`<svg class="cortes" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#c98a4b" stroke="#000" stroke-width="3"/><circle cx="50" cy="50" r="37" fill="#f3d9a4" stroke="#000" stroke-width="1.5"/>${[[35, 30], [62, 28], [44, 52], [70, 56], [30, 64], [55, 74], [52, 38]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${['#e3342f', '#58b947', '#ffd21f'][i % 3]}" stroke="#000" stroke-width="1.2"/>`).join('')}<g></g></svg>`).firstChild, g = c.querySelector('g');
    let linhas = [], de = null;
    const onde = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; };
    const estica = (a, b) => { // a reta por a e b, de borda a borda do panetone
      const dx = b[0] - a[0], dy = b[1] - a[1], fx = a[0] - 50, fy = a[1] - 50, A = dx * dx + dy * dy, B = 2 * (fx * dx + fy * dy), D = B * B - 4 * A * (fx * fx + fy * fy - 2025);
      return D <= 0 || A < 60 ? null : [-1, 1].map(s => { const t = (-B + s * Math.sqrt(D)) / 2 / A; return [a[0] + dx * t, a[1] + dy * t]; });
    };
    const cruza = ([a, b], [q, r]) => { const d = (b[0] - a[0]) * (r[1] - q[1]) - (b[1] - a[1]) * (r[0] - q[0]); if (Math.abs(d) < 1e-6) return null; const t = ((q[0] - a[0]) * (r[1] - q[1]) - (q[1] - a[1]) * (r[0] - q[0])) / d, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; return Math.hypot(x - 50, y - 50) < 44.5 ? [x, y] : null; };
    const pedacos = () => linhas.reduce((s, l, i) => { const pt = []; for (const o of linhas.slice(0, i)) { const x = cruza(l, o); if (x && !pt.some(q => Math.hypot(q[0] - x[0], q[1] - x[1]) < 1.5)) pt.push(x); } return s + 1 + pt.length; }, 1);
    const pinta = extra => g.innerHTML = [...linhas, ...extra ? [extra] : []].map(l => `<path d="M${l[0]}L${l[1]}" stroke="#000" stroke-width="2.6" stroke-linecap="round"/>`).join('');
    const placar = () => m.diz(m.T`Cortes: ${linhas.length} de ${p.n}. Pedaços: ${pedacos()}.`);
    c.onpointerdown = e => { if (m.preso() || linhas.length >= p.n) return; de = onde(e); c.setPointerCapture(e.pointerId); };
    c.onpointermove = e => { if (de) pinta(estica(de, onde(e))); };
    c.onpointerup = e => {
      if (!de) return; const l = estica(de, onde(e)); de = null; if (!l) return pinta();
      linhas.push(l); pinta(); m.toca([[900, 300, .08]]); placar();
      if (linhas.length === p.n) { if (pedacos() === p.meta) return m.certo(); m.diz(m.T`Só ${pedacos()} pedaços! Tente cortar de outro jeito.`); m.depois(() => { linhas = []; pinta(); }, 1500); }
    };
    c.onpointercancel = () => { de = null; pinta(); };
    placar();
  },

  /* Perceber o número que sumiu (pula) ou que repetiu (repete) */
  pulo(p, m) {
    const c = m.palco('<div class="numerao"><b></b></div>').firstChild.firstChild, rep = p.modo === 'repete';
    let l, alvo;
    if (rep) { l = embaralha([...Array(30)].map((_, i) => i + 1)).slice(0, 12); alvo = 8 + Math.floor(Math.random() * 4); l.splice(alvo, 0, l[Math.floor(Math.random() * 4) + 1]); }
    else { const s = 6 + Math.floor(Math.random() * 9); l = [...Array(21)].map((_, i) => 20 - i).filter(x => x !== 20 - s); alvo = s; }
    let k = -1; c.lista = l; c.alvo = alvo;
    const passa = () => { k++; if (k > alvo + 1) return m.errado(null, rep ? m.T`Passou! O ${l[alvo]} repetiu.` : m.T`Passou! O ${l[alvo] + 1} tinha sumido.`); c.dataset.k = k; c.textContent = l[k]; mexe(c, [{ transform: 'scale(1.5)' }, { transform: 'none' }], 150); m.toca([[520, 520, .05]]); m.depois(passa, p.ms); };
    m.palco('').append(c.parentNode, m.botao(rep ? m.T`REPETIU!` : m.T`SUMIU UM!`, () => k >= alvo ? m.certo() : m.errado(null, rep ? m.T`Esse ainda não tinha aparecido!` : m.T`Ainda não faltava nenhum!`), 'placa gigante'));
    c.textContent = '…'; m.depois(passa, 1100);
  },

  /* Comer uma uva a cada badalada, e só na badalada */
  uvas(p, m) {
    const c = m.palco(`<div class="uvas"><div class="fila">${desenho('uva').repeat(p.n)}</div><div class="torre"><span>${desenho('sino')}</span></div></div>`).firstChild, s = c.querySelector('.torre span');
    let feitas = 0, vale = '', comeu = false; const falsas = new Set(p.falsas || []); let n = 0;
    const toque = () => {
      const gato = falsas.has(n++); vale = gato ? 'gato' : 'sino'; comeu = false; c.dataset.vale = vale; c.dataset.n = n;
      s.innerHTML = desenho(gato ? 'gato' : 'sino') + `<em>${gato ? m.T`MIAU!` : m.T`BLÉM!`}</em>`; s.className = gato ? 'mia' : 'bate';
      m.toca(gato ? [[700, 500, .15]] : [[880, 870, .35]], gato ? 'sawtooth' : 'triangle');
      m.depois(() => { if (!gato && !comeu) return m.errado(null, m.T`Você perdeu uma badalada!`); vale = ''; c.dataset.vale = ''; s.className = ''; s.innerHTML = desenho('sino'); m.depois(toque, p.pausa + Math.random() * p.pausa); }, p.ms);
    };
    m.palco('').append(c, m.botao(m.T`COMER A UVA`, () => {
      if (vale !== 'sino' || comeu) return m.errado(null, vale === 'gato' ? m.T`Isso foi um miado!` : m.T`Sem badalada, sem uva!`);
      comeu = true; c.dataset.vale = ''; c.querySelector('.fila').children[feitas++].style.opacity = .15; m.toca([[300, 200, .08]]);
      if (feitas === p.n) m.certo();
    }, 'placa gigante'));
    m.depois(toque, 1500);
  },

  /* Encaixar toda a comida na geladeira */
  geladeira(p, m) {
    const pecas = p.pecas.map(s => s.match(/../g).map(x => [+x[0], +x[1]])), c = m.palco(`<div class="gela"><div class="grade" style="--w:${p.w}">${'<button></button>'.repeat(p.w * p.h)}</div><div class="bandeja7"></div></div>`).firstChild, casas = [...c.firstChild.children], ban = c.lastChild;
    let sel = 0; const pos = pecas.map(() => null);
    const arruma = q => { const a = Math.min(...q.map(x => x[0])), b = Math.min(...q.map(x => x[1])); return q.map(([x, y]) => [x - a, y - b]).sort((i, j) => i[1] - j[1] || i[0] - j[0]); };
    const cobre = (i, [x, y]) => pecas[i].map(([a, b]) => [x + a - pecas[i][0][0], y + b]);
    const pinta = () => {
      const dono = {}; pos.forEach((q, i) => q && cobre(i, q).forEach(([x, y]) => dono[y * p.w + x] = i));
      casas.forEach((b, k) => { b.style.background = k in dono ? CORES7[dono[k]] : '#fff'; b.dataset.d = k in dono ? dono[k] : ''; });
      ban.replaceChildren(...pecas.map((q, i) => { const b = m.botao(`<svg viewBox="-.1 -.1 ${Math.max(...q.map(x => x[0])) + 1.2} ${Math.max(...q.map(x => x[1])) + 1.2}">${q.map(([x, y], j) => `<rect x="${x}" y="${y}" width="1" height="1" fill="${CORES7[i]}" stroke="#000" stroke-width=".12"/>${j ? '' : `<circle cx="${x + .5}" cy="${y + .5}" r=".2" fill="#000"/>`}`).join('')}</svg>`, () => { if (sel === i && !pos[i]) pecas[i] = arruma(q.map(([x, y]) => [-y, x])); sel = i; m.toca([[500, 600, .05]]); pinta(); }, sel === i ? 'pega' : ''); b.style.opacity = pos[i] ? .2 : 1; return b; }));
      if (Object.keys(dono).length === p.w * p.h) m.certo();
    };
    casas.forEach((b, k) => b.onclick = () => {
      if (m.preso()) return;
      if (b.dataset.d) { sel = +b.dataset.d; pos[sel] = null; return pinta(); }
      if (sel < 0 || pos[sel]) return m.diz(m.T`Escolha uma comida embaixo.`);
      const q = cobre(sel, [k % p.w, Math.floor(k / p.w)]);
      if (q.some(([x, y]) => x < 0 || x >= p.w || y >= p.h || casas[y * p.w + x].dataset.d)) { m.toca([[200, 150, .1]]); return m.diz(m.T`Não cabe aí! A bolinha marca onde ela começa.`); }
      pos[sel] = [k % p.w, Math.floor(k / p.w)]; m.diz(''); m.toca([[400, 700, .07]]);
      const falta = pos.findIndex(x => !x); sel = falta; pinta();
    });
    c.pecas = pecas; pinta();
  },

  /* Contar quem entra e quem sai. eventos: [de, para, quantos]; -1 é a rua */
  porta(p, m) {
    const duas = p.casas === 2, c = m.palco(`<div class="arena festa7"><span class="casa7 az">${desenho('casa')}</span>${duas ? `<span class="casa7 am">${desenho('casa')}</span>` : ''}</div>`).firstChild; let pronto = false;
    const W = c.clientWidth, H = c.clientHeight, S = W * .15, lugar = x => x < 0 ? [duas ? W / 2 : 0, H * .88] : x ? [W * .82, H * .5] : [duas ? W * .18 : W * .72, H * .5];
    if (!duas) c.classList.add('uma');
    const bichos = ['cachorro', 'gato', 'galinha', 'vovo', 'padeiro', 'carteiro'];
    p.eventos.forEach(([de, para, n], i) => m.depois(() => {
      for (let j = 0; j < n; j++) m.depois(() => {
        const e = document.createElement('i'); e.innerHTML = desenho(bichos[(i * 2 + j) % 6]); e.style.width = S + 'px'; c.append(e);
        const [a, b] = lugar(de), [x, y] = lugar(para); mexe(e, [{ transform: `translate(${a - S / 2}px,${b - S / 2}px) scale(.6)`, opacity: .3 }, { transform: `translate(${(a + x) / 2 - S / 2}px,${(b + y) / 2 - S / 2 - (de >= 0 && para >= 0 ? -H * .2 : H * .04)}px)`, opacity: 1, offset: .5 }, { transform: `translate(${x - S / 2}px,${y - S / 2}px) scale(.6)`, opacity: .3 }], p.ms * .72, { fill: 'forwards' }).onfinish = () => e.remove(); m.toca([[para < 0 ? 500 : 350, para < 0 ? 350 : 500, .06]]);
      }, j * p.ms * .24);
    }, 900 + i * p.ms * 1.25));
    m.diz(m.T`Olho na porta!`);
    m.depois(() => { pronto = true; c.dataset.pronto = 1; m.diz(m.T`Pronto! Quantos ficaram?`); }, 900 + p.eventos.length * p.ms * 1.25);
    return () => !pronto;
  },

  /* Arrumar 6 convidados na mesa redonda seguindo as pistas */
  mesa(p, m) {
    const c = m.palco(`<div class="mesa7"><ol class="pistas">${p.pistas.map(x => `<li>${x}</li>`).join('')}</ol><div class="roda7"><i>${desenho('panetone')}</i></div></div>`).firstChild, r = c.lastChild, li = [...c.firstChild.children];
    let l = [0, 1, 2, 3, 4, 5], sel = -1;
    const vale = ([t, a, b]) => { const d = (l.indexOf(b) - l.indexOf(a) + 6) % 6; return t === 'frente' ? d === 3 : t === 'lado' ? d === 1 || d === 5 : t === 'longe' ? d !== 1 && d !== 5 : d === 1; };
    const bs = l.map((_, k) => { const b = m.botao('', () => { if (sel < 0) sel = k; else { [l[k], l[sel]] = [l[sel], l[k]]; sel = -1; li.forEach(x => x.className = ''); m.toca([[400, 600, .06]]); } pinta(); }); const t = k * Math.PI / 3; b.style.left = 50 + 38 * Math.sin(t) + '%'; b.style.top = 50 - 38 * Math.cos(t) + '%'; r.append(b); return b; });
    const pinta = () => bs.forEach((b, k) => { b.innerHTML = desenho(CONVIDADOS[l[k]]); b.className = sel === k ? 'pega' : ''; b.dataset.q = l[k]; });
    m.palco('').append(c, m.botao(m.T`Servir a ceia`, () => { const v = p.regras.map(vale); if (v.every(Boolean)) return m.certo(); li.forEach((x, i) => x.className = v[i] ? 'ok' : 'ruim'); m.toca([[300, 200, .15]]); m.diz(m.T`Tem convidado reclamando!`); }, 'placa vai'));
    pinta();
  },

  /* Achar a lâmpada queimada com poucos testes. O jogo só decide qual é quando não dá mais para fugir. */
  pisca(p, m) {
    const c = m.palco(`<div class="pisca7">${[...Array(p.n)].map((_, i) => `<button>${i + 1}</button>`).join('')}</div>`).firstChild, bs = [...c.children]; let de = 1, ate = p.n, testes = p.testes, trocar = false;
    const modo = m.botao('', () => { trocar = !trocar; pinta(); }, 'placa');
    const pinta = () => { modo.innerHTML = trocar ? m.T`Toque na QUEIMADA!` : m.T`Já sei qual é!`; modo.classList.toggle('vai', trocar); c.classList.toggle('troca', trocar); };
    const placar = () => m.diz(m.T`Testes que sobraram: ${testes}`);
    bs.forEach((b, k) => b.onclick = () => {
      if (m.preso()) return; const n = k + 1;
      if (trocar) { if (de === ate && n === de) { bs.forEach(x => x.className = 'luz'); return m.certo(); } const q = de === n ? de + 1 > ate ? de : ate : de; bs[q - 1].className = 'queimada'; return m.errado(null, m.T`Não! Era a lâmpada ${q}.`); }
      if (!testes) return m.diz(m.T`Acabaram os testes! Diga qual é.`);
      testes--; let acende;
      if (n < de) acende = true; else if (n >= ate) acende = false; else { acende = ate - n >= n - de + 1; if (acende) de = n + 1; else ate = n; }
      bs.forEach((x, i) => x.className = i > k ? '' : acende ? 'luz' : 'apagada'); c.dataset.r = de + ',' + ate; m.toca(acende ? [[600, 900, .12]] : [[250, 180, .15]]); placar();
    });
    m.palco('').append(c, modo); pinta(); placar();
  },

  /* Fotografar quando todos estão de olho aberto */
  foto(p, m) {
    const r = [['gravata', 'festa'], ['laco', 'colar'], ['cachecol', 'bone'], ['cartola', 'pisca']], palp = '<g class="palp"><ellipse cx="38.5" cy="29" rx="6.5" ry="6.5" fill="#e8a04a" stroke-width="0"/><ellipse cx="61.5" cy="29" rx="6.5" ry="6.5" fill="#e8a04a" stroke-width="0"/><path d="M32 30Q38 36 45 30M55 30Q61 36 68 30" stroke-width="3"/></g>';
    const c = m.palco(`<div class="foto7">${r.map(x => caramelo(x).replace('</svg>', palp + '</svg>')).join('')}</div>`).firstChild, cs = [...c.children]; let abertos = [1, 1, 1, 0], falta = 4;
    const poe = l => { abertos = l; cs.forEach((e, i) => e.classList.toggle('fecha', !l[i])); c.dataset.ok = l.every(Boolean) ? 1 : ''; };
    const muda = () => { if (falta-- > 0) { const l = [1, 1, 1, 1], a = Math.floor(Math.random() * 4); l[a] = 0; if (Math.random() < .55) l[(a + 1 + Math.floor(Math.random() * 3)) % 4] = 0; poe(l); m.depois(muda, 330 + Math.random() * 420); } else { falta = 4 + Math.floor(Math.random() * 6); poe([1, 1, 1, 1]); m.depois(muda, p.ms); } };
    m.palco('').append(c, m.botao(desenho('camera') + ' ' + m.T`FOTO!`, () => { m.toca([[1500, 900, .06]]); if (abertos.every(Boolean)) { c.classList.add('flash'); return m.certo(); } m.errado(null, m.T`Alguém piscou! Foto estragada.`); }, 'placa gigante'));
    poe(abertos); m.depois(muda, 900);
  },

  /* Ligar só os números certos, em ordem. O desenho aparece no fim. */
  ligue(p, m) {
    const c = m.palco(`<div class="ligue7"><svg viewBox="0 0 100 100"><path fill="none" stroke="#000" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg></div>`).firstChild, tr = c.querySelector('path'); let k = 0;
    const certos = p.pontos.slice(0, p.n), traco = f => tr.setAttribute('d', certos.slice(0, k).map((q, i) => (i ? 'L' : 'M') + q[0] + ' ' + q[1]).join('') + (f ? 'Z' : ''));
    embaralha([...p.pontos]).forEach(q => { const b = m.botao(q[2], () => { if (b.className) return; if (q !== certos[k]) return m.errado(null, certos.includes(q) ? m.T`Fora de ordem!` : m.T`O ${q[2]} não entra na lista!`); b.className = 'foi'; k++; traco(); m.toca([[400 + k * 50, 450 + k * 50, .07]]); if (k === p.n) { traco(1); tr.setAttribute('fill', '#ffd21f'); c.classList.add('fim'); m.certo(); } }); b.style.left = q[0] + '%'; b.style.top = q[1] + '%'; c.append(b); });
  },

  /* Sintonizar: a onda vermelha precisa ficar em cima da preta */
  radio(p, m) {
    const alvo = [6 + Math.floor(Math.random() * 13), 4 + Math.floor(Math.random() * 14), Math.floor(Math.random() * 20)], v = [2, 10, 10]; if (Math.abs(alvo[2] - 10) < 4) alvo[2] = 1; let bom = 0;
    const onda = ([a, f, d]) => 'M' + [...Array(101)].map((_, x) => x + ' ' + (25 + a * 1.1 * Math.sin(x * (.06 + f * .012) + d * .314)).toFixed(1)).join('L');
    const c = m.palco(`<div class="radio7"><svg viewBox="0 0 100 50" preserveAspectRatio="none"><path class="a" d="${onda(alvo)}"/><path class="b"/></svg>${[m.T`Altura`, m.T`Aperto`, m.T`Posição`].map((t, i) => `<label>${t}<input type="range" min="0" max="20" value="${v[i]}"></label>`).join('')}</div>`).firstChild, pinta = () => c.querySelector('.b').setAttribute('d', onda(v));
    c.alvo = alvo; c.querySelectorAll('input').forEach((e, i) => e.oninput = () => { v[i] = +e.value; pinta(); m.toca([[200 + v[i] * 40, 200 + v[i] * 40, .04]]); }); pinta();
    roda7(m, d => { const x = Math.abs(v[2] - alvo[2]); bom = Math.abs(v[0] - alvo[0]) <= 1 && v[1] === alvo[1] && Math.min(x, 20 - x) <= 1 ? bom + d : 0; if (bom > 450) m.certo(); });
  },

  /* Tocar nos dois ao mesmo tempo */
  abraco(p, m) {
    const c = m.palco(`<div class="arena abraco7"><button>${caramelo(['gravata'])}</button><button>${desenho('gato')}</button></div>`).firstChild, bs = [...c.children]; let n = 0, t = [-1e9, -1e9]; const lugares = [[6, 55, 62, 8], [62, 50, 5, 4], [6, 6, 63, 60], [34, 4, 34, 60]];
    const poe = () => { const l = lugares[n % 4]; [0, 1].forEach(i => { bs[i].style.left = l[i * 2] + '%'; bs[i].style.top = l[i * 2 + 1] + '%'; }); m.diz(m.T`Abraços: ${n} de ${p.n}`); };
    bs.forEach((b, i) => b.onpointerdown = e => {
      if (m.preso()) return; const a = performance.now(); t[i] = a; b.classList.add('pega'); m.depois(() => b.classList.remove('pega'), 250);
      if (a - t[1 - i] < (e.pointerType === 'mouse' ? 900 : 380)) { t = [-1e9, -1e9]; n++; m.toca([[500, 900, .2]]); if (n === p.n) { bs[0].style.left = '18%'; bs[1].style.left = '46%'; bs[0].style.top = bs[1].style.top = '30%'; m.diz(''); return m.certo(); } poe(); }
      else { m.toca([[350, 350, .05]]); m.depois(() => { if (t[i] === a) m.diz(m.T`Um só não faz abraço! Use dois dedos.`); }, 420); }
    });
    poe();
  },

  /* Adivinhar o caramelo escolhido com 4 perguntas de sim ou não */
  quemsou(p, m) {
    const A = ['festa', 'oculos', 'gravata', 'capa'], ordem = p.ordem, c = m.palco(`<div class="quem7"><div class="caes7"></div><div class="perg7"></div></div>`).firstChild; let vivos = ordem.map((_, i) => i), n = 4;
    const tem = (i, j) => ordem[i] >> j & 1, Q = [[m.T`Usa chapéu?`, i => tem(i, 0)], [m.T`Usa óculos?`, i => tem(i, 1)], [m.T`Usa gravata?`, i => tem(i, 2)], [m.T`Usa capa?`, i => tem(i, 3)], [m.T`Está na 1ª fila?`, i => i < 4], [m.T`Óculos E capa?`, i => tem(i, 1) && tem(i, 3)]];
    ordem.forEach((_, i) => { const b = m.botao(caramelo(A.filter((_, j) => tem(i, j))), () => { if (n) { b.classList.toggle('baixo'); return; } if (vivos.length === 1 && vivos[0] === i) return m.certo(); const q = vivos.find(x => x !== i); c.firstChild.children[q].classList.add('pega'); m.errado(null, m.T`Não! Era o que está de amarelo.`); }); c.firstChild.append(b); });
    Q.forEach(([t, f]) => { const b = m.botao(t, () => { if (b.className || !n) return; const s = vivos.filter(f), z = vivos.filter(x => !f(x)), sim = s.length > z.length || s.length === z.length && Math.random() < .5; vivos = sim ? s : z; n--; b.className = sim ? 'sim' : 'nao'; b.innerHTML = t + ' <b>' + (sim ? m.T`SIM` : m.T`NÃO`) + '</b>'; m.toca([[sim ? 700 : 300, sim ? 900 : 250, .12]]); c.vivos = vivos; m.diz(n ? m.T`Perguntas que sobraram: ${n}. Toque num caramelo para abaixar.` : m.T`Agora toque no escolhido!`); }); c.lastChild.append(b); });
    m.diz(m.T`Você só pode fazer 4 perguntas!`);
  },

  /* Estilingue de rolha */
  rolha(p, m) {
    const c = m.palco(`<div class="arena rolha7"><svg viewBox="0 0 100 100" preserveAspectRatio="none"></svg><span class="gar">${desenho('guarana')}</span><u>${desenho('rolha')}</u></div>`).firstChild, W = c.clientWidth, H = c.clientHeight, U = W / 100, alt = H / U, rol = c.querySelector('u'), sv = c.querySelector('svg'); sv.setAttribute('viewBox', `0 0 100 ${alt}`);
    const O = { x: 13, y: alt - 27 }, G = .00016, K = .0062; let tiros = p.tiros, bola = null, puxa = null, tempo = 0;
    const al = p.alvos.map(([x, y, amp, v], i) => { const e = document.createElement('i'); e.innerHTML = desenho('balao'); c.append(e); return { x, y0: y / 100 * alt, amp, v, e, vivo: true }; });
    const ondeY = (a, t) => a.y0 + a.amp * Math.sin(t * a.v), placar = () => m.diz(m.T`Rolhas: ${tiros}. Balões: ${al.filter(a => a.vivo).length}.`);
    const vel = q => { let x = q[0], y = q[1]; const r = Math.hypot(x, y), k = r > 26 ? 26 / r : 1; return [-x * k * K, -y * k * K]; };
    const poe = (x, y) => rol.style.transform = `translate(${(x - 4) * U}px,${(y - 4) * U}px) rotate(45deg)`;
    const onde = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / U, (e.clientY - r.top) / U]; };
    c.onpointerdown = e => { if (m.preso() || bola || !tiros) return; puxa = { de: onde(e), v: [0, 0] }; c.setPointerCapture(e.pointerId); };
    c.onpointermove = e => { if (!puxa) return; const q = onde(e); puxa.v = [q[0] - puxa.de[0], q[1] - puxa.de[1]]; const v = vel(puxa.v); poe(O.x - v[0] / K * .3, O.y - v[1] / K * .3); sv.innerHTML = [...Array(9)].map((_, i) => { const t = (i + 1) * 45; return `<circle cx="${O.x + v[0] * t}" cy="${O.y + v[1] * t + G * t * t / 2}" r="${1.4 - i * .1}" fill="#000"/>`; }).join(''); };
    c.onpointerup = () => { if (!puxa) return; const v = vel(puxa.v); puxa = null; sv.innerHTML = ''; if (Math.hypot(...v) < .02) return poe(O.x, O.y); bola = { x: O.x, y: O.y, vx: v[0], vy: v[1] }; tiros--; m.toca([[200, 900, .12]]); placar(); };
    c.jogo = { O, G, K, al, ondeY, alt, get t() { return tempo; }, get bola() { return bola; } };
    poe(O.x, O.y); placar();
    roda7(m, d => {
      tempo += d; al.forEach(a => { if (a.vivo) a.e.style.transform = `translate(${(a.x - 6.5) * U}px,${(ondeY(a, tempo) - 6) * U}px)`; });
      if (!bola) return;
      for (let z = 0; z < 4; z++) { const q = d / 4; bola.x += bola.vx * q; bola.y += bola.vy * q + G * q * q / 2; bola.vy += G * q; for (const a of al) if (a.vivo && Math.hypot(a.x - bola.x, ondeY(a, tempo) - bola.y) < 8.5) { a.vivo = false; a.e.innerHTML = desenho('fogov'); mexe(a.e, [{ opacity: 1 }, { opacity: 0 }], 500, { fill: 'forwards' }); m.toca([[900, 100, .12]], 'sawtooth'); placar(); } }
      poe(bola.x, bola.y);
      if (al.every(a => !a.vivo)) return m.certo();
      if (bola.x > 106 || bola.y > alt + 4 || bola.x < -6) { bola = null; poe(O.x, O.y); if (!tiros) m.errado(null, m.T`Acabaram as rolhas!`); }
    });
  },

  /* Pular as ondas */
  ondas(p, m) {
    const c = m.palco(`<div class="arena mar7"><b>${caramelo(['colar', 'oculos'])}</b></div>`).firstChild, W = c.clientWidth, H = c.clientHeight, S = W * .2, X = W * .16, cao = c.firstChild, O = W * .15; let ar = -1, feitas = 0, prox = 900, ondas = [], criadas = 0; cao.style.width = S + 'px';
    const pula = () => { if (ar < 0 && !m.preso()) { ar = 0; m.toca([[300, 700, .15]]); } };
    c.onpointerdown = pula; m.tecla(e => { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); pula(); } });
    const DUR = 640, placar = () => m.diz(m.T`Ondas: ${feitas} de ${p.n}`); placar();
    c.jogo = { X, S, O, W, DUR, get ar() { return ar; }, get ondas() { return ondas; } };
    roda7(m, d => {
      if (ar >= 0) { ar += d; if (ar >= DUR) ar = -1; }
      const y = ar < 0 ? 0 : Math.sin(ar / DUR * Math.PI) * H * .4; cao.style.transform = `translate(${X}px,${-y}px)`;
      prox -= d; if (prox <= 0 && criadas < p.n) { const e = document.createElement('i'); e.style.width = O + 'px'; e.innerHTML = desenho('onda'); c.append(e); ondas.push({ x: W, e, v: W * p.v * (1 + criadas * p.mais) * (.9 + Math.random() * .3) }); criadas++; prox = 850 + Math.random() * 1100; }
      for (const o of ondas) { o.x -= o.v * d; o.e.style.transform = `translateX(${o.x}px)`; if (!o.ok && o.x + O * .75 > X + S * .3 && o.x + O * .25 < X + S * .7 && y < O * .62) return m.errado(null, m.T`A onda pegou o caramelo! Splash!`); if (!o.ok && o.x + O < X + S * .2) { o.ok = true; feitas++; m.toca([[600, 800, .06]]); placar(); if (feitas === p.n) return m.certo(); } }
      ondas = ondas.filter(o => o.x > -O || o.e.remove());
    });
  },

  /* Girar os ponteiros até a hora pedida */
  ponteiros(p, m) {
    let t = p.ini, de = null; const nums = p.espelho ? '' : [...Array(12)].map((_, i) => `<text x="${50 + 33 * Math.sin((i + 1) * Math.PI / 6)}" y="${50 - 33 * Math.cos((i + 1) * Math.PI / 6) + 3.6}" text-anchor="middle" font-size="10">${i + 1}</text>`).join('');
    const c = m.palco(`<svg class="relo7 ${p.espelho ? 'espelho' : ''}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#000" stroke-width="4"/>${[...Array(12)].map((_, i) => `<path d="M50 ${i ? 7 : 6}V${i % 3 ? 10 : 14}" stroke="#000" stroke-width="${i ? 2.2 : 5}" transform="rotate(${i * 30} 50 50)"/>`).join('')}${nums}<path class="h" d="M50 50V29" stroke="#000" stroke-width="6" stroke-linecap="round"/><path class="min" d="M50 50V15" stroke="#e3342f" stroke-width="3.6" stroke-linecap="round"/><circle cx="50" cy="50" r="3.5"/></svg>`).firstChild;
    const pinta = () => { c.querySelector('.h').setAttribute('transform', `rotate(${t / 2} 50 50)`); c.querySelector('.min').setAttribute('transform', `rotate(${t * 6} 50 50)`); c.dataset.t = Math.round(t); };
    const ang = e => { const r = c.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
    c.onpointerdown = e => { if (m.preso()) return; de = ang(e); c.setPointerCapture(e.pointerId); };
    c.onpointermove = e => { if (de === null) return; const a = ang(e); let d = a - de; d -= 360 * Math.round(d / 360); de = a; t += (p.espelho ? -d : d) / 6; pinta(); };
    c.onpointerup = c.onpointercancel = () => { if (de === null) return; de = null; t = Math.round(t / 5) * 5; pinta(); m.toca([[700, 700, .03]]); };
    const o = document.createElement('div'); o.className = 'ops'; for (const [s, d] of [['−1h', -60], ['−5', -5], ['+5', 5], ['+1h', 60]]) o.append(m.botao(s, () => { t += d; pinta(); m.toca([[700, 700, .03]]); }, 'placa'));
    o.append(m.botao(m.T`Pronto!`, () => { const h = ((Math.round(t) % 720) + 720) % 720; if (h === p.alvo % 720) m.certo(); else m.errado(null, m.T`Relógio errado! Você marcou ${Math.floor(h / 60) || 12}:${String(h % 60).padStart(2, '0')}.`); }, 'placa vai'));
    m.palco('').append(c, o); pinta();
  },

  /* A tela inteira vira de cabeça para baixo (o CSS faz a virada) */
  virada() {},

  /* Acender os pavios para tudo estourar junto */
  pavios(p, m) {
    const c = m.palco(`<div class="pavios7">${p.t.map(s => `<button><span>${desenho('rojao')}</span><i><u></u></i><b>${String(s).replace('.', ',')} s</b></button>`).join('')}</div>`).firstChild, bs = [...c.children], ini = p.t.map(() => null), fim = p.t.map(() => null); let ag = 0;
    bs.forEach((b, i) => b.onclick = () => { if (m.preso() || ini[i] !== null) return; ini[i] = ag; b.classList.add('aceso'); m.toca([[1200, 1500, .1]]); });
    m.diz(m.T`O mais demorado primeiro… e o resto na hora certa!`);
    roda7(m, d => {
      ag += d; c.dataset.ag = ag;
      p.t.forEach((s, i) => { if (ini[i] === null || fim[i] !== null) return; const r = (ag - ini[i]) / 1000 / s; bs[i].querySelector('u').style.height = Math.max(0, 1 - r) * 100 + '%'; if (r >= 1) { fim[i] = ag; bs[i].firstChild.innerHTML = desenho(['fogoa', 'fogov', 'fogoz'][i % 3]); mexe(bs[i].firstChild, [{ transform: 'scale(.2)' }, { transform: 'scale(1.35)' }, { transform: 'none' }], 300); m.toca([[600, 80, .2]], 'sawtooth'); } });
      const f = fim.filter(x => x !== null); if (!f.length) return;
      if (f.length === p.t.length) { if (Math.max(...f) - Math.min(...f) <= p.folga) return m.certo(); }
      if (ag - Math.min(...f) > p.folga) m.errado(null, m.T`Um estourou sozinho! Era para ser tudo junto.`);
    });
  },

  /* Ler a palavra escrita pelos fogos */
  letras(p, m) {
    const c = m.palco('<div class="arena letras7"></div>').firstChild, W = c.clientWidth, H = c.clientHeight, n = p.palavra.length, u = p.centro ? W * .062 : W / n / 6.6; let pronto = false, passo = 0;
    const solta = k => {
      const l = p.palavra[k], x0 = p.centro ? W / 2 - 2 * u : W * (k + .5) / n - 2 * u, y0 = p.centro ? H * .2 : H * (.2 + k % 2 * .14), cor = CORES7[k % 6], cx = x0 + 2 * u, cy = y0 + 3 * u;
      const s = document.createElement('i'); s.className = 'sobe'; c.append(s); mexe(s, [{ transform: `translate(${cx}px,${H}px)` }, { transform: `translate(${cx}px,${cy}px)` }], 420, { easing: 'ease-out' }).onfinish = () => { s.remove(); m.toca([[500, 90, .18]], 'sawtooth'); LETRAS7[l].split(' ').forEach((r, y) => [...r].forEach((v, x) => { if (v === '0') return; const e = document.createElement('i'); e.style.cssText = `width:${u * .95}px;height:${u * .95}px;background:${cor}`; c.append(e); const q = `translate(${x0 + x * u - u / 2}px,${y0 + y * u - u / 2}px)`; mexe(e, [{ transform: `translate(${cx}px,${cy}px)`, opacity: 1 }, { transform: q, opacity: 1, offset: .25 }, { transform: q, opacity: 1, offset: .7 }, { transform: q + ` translateY(${H * .12}px)`, opacity: 0 }], p.ms).onfinish = () => e.remove(); })); };
    };
    const total = p.ordem.length * (p.vezes || 1), gap = p.ms * (p.centro ? 1 : .62) + 350;
    for (; passo < total; passo++) { const k = p.ordem[passo % p.ordem.length]; m.depois(() => solta(k), 700 + passo * gap + Math.floor(passo / p.ordem.length) * 900); }
    m.diz(m.T`Olhe para o céu!`); m.depois(() => { pronto = true; c.dataset.pronto = 1; m.diz(m.T`Que palavra era?`); }, 700 + total * gap + ((p.vezes || 1) - 1) * 900 + 300);
    return () => !pronto;
  },

  /* Alinhar os anéis: cada botão gira mais de um */
  aneis(p, m) {
    const e = [...p.ini], k = e.length, R = i => 14 + i * (32 / (k - 1)), c = m.palco(`<div class="aneis7"><svg viewBox="0 0 100 100">${e.map((_, i) => `<circle cx="50" cy="50" r="${R(i)}" fill="none" stroke="#000" stroke-width="7"/><circle cx="50" cy="50" r="${R(i)}" fill="none" stroke="${CORES7[i]}" stroke-width="4"/><g><circle cx="50" cy="${50 - R(i)}" r="4.6" fill="#fff" stroke="#000" stroke-width="2"/></g>`).join('')}<path d="M50 -1L46 -7H54Z" fill="#000"/><circle cx="50" cy="50" r="5"/></svg><div class="ops"></div></div>`).firstChild, gs = [...c.querySelectorAll('g')], volta = [...e];
    const pinta = () => gs.forEach((g, i) => g.style.transform = `rotate(${volta[i] * 360 / p.n}deg)`);
    e.forEach((_, i) => { const b = m.botao(desenho('estrela'), () => { p.liga[i].forEach((q, j) => volta[j] += q); m.toca([[300 + i * 120, 380 + i * 120, .08]]); pinta(); if (volta.every(x => x % p.n === 0)) m.certo(); }, 'placa'); b.style.background = CORES7[i]; c.lastChild.append(b); });
    c.volta = volta; pinta(); m.recomeca(() => { volta.splice(0, k, ...p.ini); pinta(); });
  },

  /* Chefão final: dez desafios relâmpago na contagem regressiva */
  contagem(p, m) {
    const c = m.palco(`<div class="conta7"><div class="cab"><b></b><p></p></div><div class="arena"></div><i class="fx"><u></u></i></div>`).firstChild, num = c.querySelector('b'), ordem = c.querySelector('p'), a = c.querySelector('.arena'), fx = c.querySelector('u'); let n = 10, vivo = false, resta = 0, dur = 1, fimDoTempo = null;
    const passa = () => { if (!vivo) return; vivo = false; m.toca([[600, 900, .1]]); a.innerHTML = `<span class="oba">${desenho(['fogoa', 'fogov', 'fogoz'][n % 3])}</span>`; if (--n === 0) { num.textContent = 0; return m.certo(); } m.depois(comeca, 420); };
    const falha = t => { if (vivo) { vivo = false; m.errado(null, t); } };
    const bt = (h, x, y, w, f, cl = '') => { const b = document.createElement('button'); b.innerHTML = h; b.className = cl; b.style.cssText = `left:${x}%;top:${y}%;width:${w}%`; b.onpointerdown = e => { e.preventDefault(); if (vivo && !m.preso()) f(b, e); }; a.append(b); return b; };
    const quatro = embaralha([[4, 6], [54, 6], [4, 54], [54, 54]]), lento = m.T`Lento demais! O ${0} passou.`;
    const J = {
      10: [m.T`TOQUE NO 10!`, 3.2, () => embaralha([...quatro]).forEach((q, i) => bt(['10', '01', '110', '100'][i], ...q, 42, () => i ? falha(m.T`Isso não é 10!`) : passa(), 'num'))],
      9: [m.T`NÃO TOQUE EM NADA!`, 2.6, () => { bt(m.T`TOQUE AQUI!`, 15, 25, 70, () => falha(m.T`Eu disse para NÃO tocar!`), 'num verm'); a.onpointerdown = () => falha(m.T`Eu disse para NÃO tocar!`); fimDoTempo = passa; }],
      8: [m.T`ACENDA OS 5 FOGOS!`, 3.6, () => { let f = 0; [[4, 5], [38, 38], [70, 4], [5, 62], [70, 60]].forEach(q => bt(desenho('rojao'), ...q, 26, b => { if (b.dataset.f) return; b.dataset.f = 1; b.innerHTML = desenho('fogoa'); if (++f === 5) passa(); })); }],
      7: [m.T`PEGUE O DOM BIGODE!`, 4.2, () => { const b = bt(desenho('gato'), 35, 35, 28, () => passa()); let k = 0; const vai = () => { if (!vivo || !b.isConnected) return; const q = [[4, 6], [66, 50], [35, 4], [6, 60], [68, 6], [36, 58]][k++ % 6]; b.style.left = q[0] + '%'; b.style.top = q[1] + '%'; m.depois(vai, 800); }; vai(); }],
      6: [m.T`TOQUE NO MENOR NÚMERO!`, 4, () => embaralha([...quatro]).forEach((q, i) => bt(['0,9', '1', '0,10', '0,5'][i], ...q, 42, () => i === 2 ? passa() : falha(m.T`O menor era 0,10!`), 'num'))],
      5: [m.T`EXATAMENTE 5 TOQUES!`, 3.8, () => { let f = 0; bt('0', 20, 18, 60, b => { b.textContent = ++f; m.toca([[400 + f * 60, 400 + f * 60, .04]]); if (f > 5) falha(m.T`Passou de 5!`); }, 'num'); fimDoTempo = () => f === 5 ? passa() : falha(m.T`Eram 5 toques. Você deu ${f}.`); }],
      4: [m.T`ACHE O DIFERENTE!`, 4.6, () => { const d = Math.floor(Math.random() * 12); for (let i = 0; i < 12; i++) bt(caramelo(['festa', i === d ? 'laco' : 'gravata']), 2 + i % 4 * 24.5, 1 + Math.floor(i / 4) * 33, 23, () => i === d ? passa() : falha(m.T`Esse é igual aos outros!`), i === d ? 'dif' : ''); }],
      3: [m.T`TOQUE NA PALAVRA PINTADA DE AZUL!`, 4, () => embaralha([...quatro]).forEach((q, i) => bt([m.T`VERMELHO`, m.T`AZUL`, m.T`VERDE`, m.T`ROXO`][i], ...q, 42, () => i ? falha(m.T`Olhe a TINTA, não a palavra!`) : passa(), 'pal c' + i))],
      2: [m.T`DO MAIOR PARA O MENOR!`, 5, () => { let f = 0; const l = [31, 23, 13, 12]; embaralha([...quatro]).forEach((q, i) => bt(l[i], ...q, 42, b => { if (b.dataset.f) return; if (i !== f) return falha(m.T`Fora de ordem!`); b.dataset.f = 1; if (++f === 4) passa(); }, 'num')); }],
      1: [m.T`SEGURE O PONTEIRO ATÉ ENCHER!`, 5, () => { let s = 0, seg = false; const b = bt(`<u></u>${desenho('relogio')}`, 25, 8, 50, () => { seg = true; }, 'seg'); const solta = () => { seg = false; }; b.onpointerup = b.onpointerleave = b.onpointercancel = solta; b.oncontextmenu = e => e.preventDefault(); a.passo = d => { s = seg ? s + d : 0; b.firstChild.style.height = Math.min(100, s / 18) + '%'; if (s >= 1800) passa(); }; }],
    };
    const comeca = () => { a.innerHTML = ''; a.onpointerdown = a.passo = null; fimDoTempo = null; const [t, s, f] = J[n]; num.textContent = n; ordem.textContent = t; c.dataset.n = n; dur = resta = s * 1000; vivo = true; m.toca([[440, 440, .08]]); mexe(num, [{ transform: 'scale(1.6)' }, { transform: 'none' }], 250); f(); };
    roda7(m, d => { if (!vivo) return; if (a.passo) a.passo(d); if (!vivo) return; resta -= d; fx.style.width = Math.max(0, resta / dur) * 100 + '%'; if (resta <= 0) fimDoTempo ? fimDoTempo() : falha(lento.replace('0', n)); });
    ordem.textContent = m.T`Prepare-se: 10 desafios relâmpago!`; num.textContent = '…'; m.depois(comeca, 2200);
  },
};
