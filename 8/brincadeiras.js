/* As brincadeiras do Caramelo Quiz 8: rápidas e inéditas na série. Cada uma recebe a pergunta (p) e as ferramentas do motor (m):
   m.palco(html), m.botao(html, ação, classe), m.diz(texto), m.certo(), m.errado(botão, texto), m.depois, m.cada, m.toca, m.T, m.preso() */
const OVOS = ['ovoa', 'ovob', 'ovoc', 'ovod'], TINTAS = ['#ff9ec4', '#5bb8f0', '#ffd21f', '#58b947'];
/* Repete f(ms desde a última vez) enquanto a pergunta estiver valendo */
const roda8 = (m, f) => { let a = performance.now(); m.cada(() => { const n = performance.now(), d = Math.min(50, n - a); a = n; if (!m.preso()) f(d); }, 16); };
const embaralha = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

const JOGOS = {
  /* Pegar os ovos que caem. Com p.pedras, desviar delas. */
  cesta(p, m) {
    const c = m.palco(`<div class="arena"><b>${desenho('cesta')}</b></div>`).firstChild, W = c.clientWidth, H = c.clientHeight, S = W * .27, O = W * .13, cx = c.firstChild; let x = W / 2, pegos = 0, caiu = 0, prox = 500, n = 0, itens = [];
    cx.style.width = S + 'px'; const poe = () => cx.style.transform = `translateX(${x - S / 2}px)`, placar = () => m.diz(m.T`Ovos: ${pegos} de ${p.n}. Pode perder ${3 - caiu}.`);
    c.onpointerdown = c.onpointermove = e => { x = Math.max(S / 2, Math.min(W - S / 2, e.clientX - c.getBoundingClientRect().left)); poe(); };
    c.jogo = { get itens() { return itens; }, S, vai: v => { x = Math.max(S / 2, Math.min(W - S / 2, v)); poe(); } }; poe(); placar();
    roda8(m, d => {
      prox -= d; if (prox <= 0) { const pedra = p.pedras && n % 3 === 2, e = document.createElement('i'); e.innerHTML = desenho(pedra ? 'pedra' : OVOS[n % 4]); e.style.width = O + 'px'; c.append(e); itens.push({ x: O / 2 + Math.random() * (W - O), y: -O, pedra, e }); n++; prox = p.pausa; }
      for (const o of itens) {
        o.y += H * p.v * d; o.e.style.transform = `translate(${o.x - O / 2}px,${o.y}px)`;
        if (o.y > H - S * .85 && o.y < H - S * .3 && Math.abs(o.x - x) < S * .56) { o.fim = true; if (o.pedra) return m.errado(null, m.T`Isso era uma pedra!`); pegos++; m.toca([[500, 800, .07]]); placar(); if (pegos === p.n) return m.certo(); }
        else if (o.y > H) { o.fim = true; if (!o.pedra) { caiu++; m.toca([[200, 120, .12]]); if (caiu > 3) return m.errado(null, m.T`Quebrou ovo demais!`); placar(); } }
      }
      itens = itens.filter(o => !o.fim || o.e.remove());
    });
  },

  /* Puxar as cenouras da terra. O rabo do gato, não! */
  cenouras(p, m) {
    const rabo = Math.floor(Math.random() * 6), c = m.palco(`<div class="horta">${[...Array(6)].map((_, i) => `<button data-r="${i === rabo ? 1 : ''}">${i === rabo ? '<svg viewBox="0 0 100 100" class="des"><path d="M50 92Q36 76 52 60Q70 42 52 24Q42 14 54 8" fill="none" stroke="#000" stroke-width="22"/><path d="M50 92Q36 76 52 60Q70 42 52 24Q42 14 54 8" fill="none" stroke="#8d939c" stroke-width="12"/></svg>' : desenho('cenoura')}</button>`).join('')}<i></i></div>`).firstChild; let n = 0;
    [...c.querySelectorAll('button')].forEach(b => {
      let y0 = null; const e = b.firstChild;
      b.onpointerdown = q => { if (m.preso() || b.dataset.f) return; y0 = q.clientY; b.setPointerCapture(q.pointerId); };
      b.onpointermove = q => {
        if (y0 === null) return; const s = Math.max(0, y0 - q.clientY), L = b.clientHeight; e.style.transform = `translateY(${-Math.min(s, L * .55)}px)`;
        if (s > L * .42) { y0 = null; if (b.dataset.r) return m.errado(null, m.T`MIAU! Esse era o rabo do gato!`); b.dataset.f = 1; e.style.transition = 'transform .25s'; e.style.transform = `translateY(${-L * .62}px) rotate(12deg)`; m.toca([[300, 700, .12]]); if (++n === 5) m.certo(); else m.diz(m.T`Cenouras: ${n} de 5`); }
      };
      b.onpointerup = b.onpointercancel = () => { if (y0 !== null) { y0 = null; e.style.transform = ''; } };
    });
    m.diz(m.T`Segure na folha e puxe para cima!`);
  },

  /* Tocar do menor para o maior */
  tamanho(p, m) {
    const l = embaralha([0, 1, 2, 3, 4]), c = m.palco('<div class="fila8"></div>').firstChild; let k = 0;
    l.forEach(t => { const b = m.botao(desenho(OVOS[(t * 3 + 1) % 4]), () => { if (b.dataset.f) return; if (t !== k) return m.errado(null, m.T`Tinha um menor!`); b.dataset.f = 1; k++; m.toca([[400 + k * 90, 450 + k * 90, .08]]); if (k === 5) m.certo(); }); b.dataset.t = t; b.firstChild.style.width = 34 + t * 15 + '%'; c.append(b); });
  },

  /* Pintar o ovo igual ao modelo. Com p.some, o modelo é de memória. */
  pinta(p, m) {
    const alvo = p.some ? embaralha([0, 1, 2, 3]).slice(0, 3) : embaralha([1, 2, 3, 1]).slice(0, 3), v = [0, 0, 0].map((_, i) => p.some ? alvo[(i + 1) % 3] : 0), id = 'ov' + Math.random().toString(36).slice(2), forma = 'M50 4Q88 40 84 66Q78 97 50 97Q22 97 16 66Q12 40 50 4Z';
    const ovo = (cs, k) => `<svg viewBox="8 0 84 101"><clipPath id="${id + k}"><path d="${forma}"/></clipPath><g clip-path="url(#${id + k})">${cs.map((x, i) => `<rect class="fx${i}" x="0" y="${[0, 38, 68][i]}" width="100" height="${[38, 30, 34][i]}" fill="${TINTAS[x]}" stroke="#000" stroke-width="3"/>`).join('')}</g><path d="${forma}" fill="none" stroke="#000" stroke-width="5"/></svg>`;
    const c = m.palco(`<div class="pinta8"><div><span>${ovo(alvo, 'a')}</span><small>${m.T`Modelo`}</small></div><div class="meu"><span>${ovo(v, 'b')}</span><small>${m.T`O seu`}</small></div></div>`).firstChild; c.alvo = alvo; c.v = v;
    let pode = !p.some;
    [0, 1, 2].forEach(i => c.querySelector('.meu .fx' + i).onpointerdown = () => { if (m.preso() || !pode) return; v[i] = (v[i] + 1) % 4; c.querySelector('.meu .fx' + i).setAttribute('fill', TINTAS[v[i]]); m.toca([[400 + v[i] * 100, 450 + v[i] * 100, .06]]); if (!p.some && v.every((x, j) => x === alvo[j])) m.certo(); });
    if (!p.some) return m.diz(m.T`Toque nas faixas do seu ovo para trocar a cor.`);
    m.diz(m.T`Decore as cores!`); m.depois(() => { pode = true; c.dataset.pronto = 1; c.querySelector('span').innerHTML = desenho('ovo'); m.diz(m.T`Agora pinte igual!`); c.after(m.botao(m.T`Pronto!`, () => v.every((x, j) => x === alvo[j]) ? m.certo() : m.errado(null, m.T`Não era assim!`), 'placa vai')); }, 3500);
  },

  /* Tirar os ovos rachados da esteira */
  esteira(p, m) {
    const rach = new Set(embaralha([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, p.n)), c = m.palco('<div class="arena esteira8"><u></u></div>').firstChild, W = c.clientWidth, O = W * .2; let k = 0, prox = 400, tirou = 0, l = []; const T = 12;
    m.diz(m.T`Rachados: ${0} de ${p.n}`);
    roda8(m, d => {
      prox -= d; if (prox <= 0 && k < T) { const r = rach.has(k), b = document.createElement('button'); b.innerHTML = desenho(r ? 'ovoq' : OVOS[k % 4]); b.style.width = O + 'px'; b.dataset.q = r ? 1 : ''; const o = { x: W, b, r }; b.onpointerdown = () => { if (m.preso() || o.fim) return; if (!r) return m.errado(null, m.T`Esse ovo estava bom!`); o.fim = true; b.style.visibility = 'hidden'; tirou++; m.toca([[700, 300, .1]]); m.diz(m.T`Rachados: ${tirou} de ${p.n}`); if (tirou === p.n) m.certo(); }; c.append(b); l.push(o); k++; prox = p.pausa; }
      for (const o of l) { o.x -= W * p.v * d; o.b.style.transform = `translateX(${o.x}px)`; if (o.x < -O && !o.fim) { o.fim = true; if (o.r) return m.errado(null, m.T`Passou um ovo rachado!`); } }
    });
  },

  /* Pôr na tigela só o que a receita pede. Com p.some, a receita é de memória. */
  receita(p, m) {
    const N = ['cenoura', 'ovo', 'chocolate', 'flor'], tem = [0, 0, 0, 0], lista = p.pede.map((n, i) => n ? `<span>${n} x ${desenho(N[i])}</span>` : '').join(''), c = m.palco(`<div class="rec8"><div class="papel8">${lista}</div><div class="ops"></div></div>`).firstChild; let pode = !p.some;
    const bs = N.map((x, i) => { const b = m.botao(desenho(x) + '<b>0</b>', () => { if (!pode) return; tem[i]++; b.lastChild.textContent = tem[i]; m.toca([[400 + i * 100, 300, .07]]); if (tem[i] > p.pede[i]) return m.errado(null, m.T`Estragou a receita!`); if (tem.every((v, j) => v === p.pede[j])) m.certo(); }, 'ing'); c.lastChild.append(b); return b; });
    if (p.some) { m.diz(m.T`Decore a receita!`); m.depois(() => { pode = true; c.dataset.pronto = 1; c.firstChild.innerHTML = '<span>? ? ?</span>'; m.diz(m.T`Agora faça de cabeça!`); }, 4500); } else m.diz(m.T`Toque nos ingredientes.`);
  },

  /* Tirar o bolo quando estiver dourado */
  forno(p, m) {
    const c = m.palco('<div class="forno8"><svg viewBox="0 0 100 80"><rect x="3" y="3" width="94" height="74" rx="6" fill="#3a3a42" stroke="#000" stroke-width="4"/><rect x="12" y="12" width="76" height="50" rx="4" fill="#ffb347" stroke="#000" stroke-width="3"/><path class="bl" d="M24 56V38Q28 26 38 30Q50 20 62 30Q72 26 76 38V56Z" stroke="#000" stroke-width="3"/><path d="M20 57H80" stroke="#000" stroke-width="4"/><g class="fum" fill="none" stroke="#000" stroke-width="3"><path d="M36 26Q30 20 36 15M50 22Q44 17 50 12M64 26Q58 20 64 15"/></g></svg></div>').firstChild, bl = c.querySelector('.bl'); let t = 0; const cor = [[255, 246, 214], [255, 246, 214], [217, 140, 40], [217, 140, 40], [40, 26, 20]], em = [0, 900, 2700, 4600, 5600];
    m.palco('').append(c, m.botao(m.T`TIRAR DO FORNO!`, () => t < 2500 ? m.errado(null, m.T`Ainda está cru!`) : t > 4900 ? m.errado(null, m.T`Queimou tudo!`) : m.certo(), 'placa gigante'));
    roda8(m, d => { t += d; c.dataset.t = t; const k = Math.max(0, em.findLastIndex(x => t >= x)), a = cor[k], b = cor[Math.min(4, k + 1)], r = k === 4 ? 0 : (t - em[k]) / (em[k + 1] - em[k]); bl.setAttribute('fill', `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * r))})`); c.querySelector('.fum').style.opacity = t > 4900 ? 1 : 0; if (t > 7500) m.errado(null, m.T`Queimou tudo!`); });
  },

  /* Girar os pedaços até o desenho ficar certo */
  giros(p, m) {
    const g = [1, 2, 3, 1], c = m.palco('<div class="giros8"></div>').firstChild; c.g = g;
    g.forEach((_, i) => { const b = m.botao(`<svg viewBox="${i % 2 * 50} ${(i >> 1) * 50} 50 50" stroke="#000" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none">${DESENHOS[p.arte8]}</svg>`, () => { g[i]++; b.style.transform = `rotate(${g[i] * 90}deg)`; m.toca([[500, 650, .06]]); if (g.every(x => x % 4 === 0)) { c.classList.add('fim'); m.certo(); } }); b.style.transform = `rotate(${g[i] * 90}deg)`; c.append(b); });
  },

  /* Juntar as metades dos ovos */
  metades(p, m) {
    const zig = 'L84 52L70 44L58 54L46 44L34 54L22 44L10 52', parte = (n, b) => `<svg viewBox="8 ${b ? 40 : 0} 84 ${b ? 62 : 58}" stroke="#000" stroke-width="5" fill="none" stroke-linejoin="round"><clipPath id="mt${n}${b}"><path d="${b ? 'M-4 110V52L10 52L22 44L34 54L46 44L58 54L70 44L84 52L104 52V110Z' : 'M-4 -4H104V52' + zig + 'L-4 52Z'}"/></clipPath><g clip-path="url(#mt${n}${b})">${DESENHOS[OVOS[n]]}<path d="M10 52L22 44L34 54L46 44L58 54L70 44L84 52"/></g></svg>`;
    const c = m.palco('<div class="metades8"><div></div><div></div></div>').firstChild; let sel = null, n = 0;
    [0, 1].forEach(l => embaralha([0, 1, 2, 3]).forEach(k => { const b = m.botao(parte(k, l), () => { if (b.dataset.f) return; if (!sel || sel.l === l) { sel?.b.classList.remove('pega'); sel = { b, l, k }; b.classList.add('pega'); return; } sel.b.classList.remove('pega'); if (sel.k === k) { sel.b.dataset.f = b.dataset.f = 1; m.toca([[500, 900, .12]]); if (++n === 4) m.certo(); } else { m.toca([[250, 180, .12]]); m.diz(m.T`Essas não combinam!`); } sel = null; }); b.dataset.k = k; c.children[l].append(b); }));
    m.diz(m.T`Toque em cima e depois embaixo.`);
  },

  /* Achar os ovos escondidos no jardim */
  esconde(p, m) {
    const lug = embaralha([[7, 53], [32, 28], [57, 61], [80, 28], [33, 77], [84, 74], [58, 13]]), moitas = [[4, 58], [28, 34], [53, 66], [76, 34], [28, 83], [79, 80], [54, 18]], c = m.palco(`<div class="arena jardim8">${moitas.map((q, i) => `<i style="left:${q[0] - 2}%;top:${q[1] - 1}%">${desenho(i % 3 === 2 ? 'flor' : 'arbusto')}</i>`).join('')}</div>`).firstChild; let n = 0;
    lug.slice(0, p.n).forEach((q, i) => { const b = document.createElement('button'); b.innerHTML = desenho(OVOS[i % 4]); b.style.left = q[0] + '%'; b.style.top = q[1] - 6 + '%'; b.onpointerdown = () => { if (m.preso() || b.dataset.f) return; b.dataset.f = 1; m.toca([[600, 900, .1]]); m.diz(m.T`Ovos: ${++n} de ${p.n}`); if (n === p.n) m.certo(); }; c.prepend(b); });
    m.diz(m.T`Ovos: ${0} de ${p.n}`);
  },

  /* Corrida do ovo na colher: a colher acompanha o ovo */
  colher(p, m) {
    const c = m.palco(`<div class="arena"><i>${desenho('ovoa')}</i><b class="colher8"><svg viewBox="0 0 100 60"><path d="M4 8Q8 34 50 34Q92 34 96 8Z" fill="#c9ced5" stroke="#000" stroke-width="5"/><path d="M50 34V60" stroke="#000" stroke-width="9"/></svg></b></div>`).firstChild, W = c.clientWidth, H = c.clientHeight, S = W * .4, O = W * .17, ovo = c.firstChild, col = c.lastChild, f = Math.random() * 6; let t = 0, x = W / 2; ovo.style.width = O + 'px'; col.style.width = S + 'px';
    const lug = t => W / 2 + W * .3 * Math.sin(t / 1100) * Math.min(1, t / 3500) + W * .07 * Math.sin(t / 430 + f) * Math.min(1, t / 3500);
    c.onpointerdown = c.onpointermove = e => { x = Math.max(S / 2, Math.min(W - S / 2, e.clientX - c.getBoundingClientRect().left)); }; c.jogo = { vai: v => x = v, get ovo() { return lug(t); } }; let fora = 0;
    roda8(m, d => { t += d; const o = lug(t); fora = Math.abs(o - x) > S * .6 ? fora + d : 0; ovo.style.transform = `translate(${o - O / 2}px,${H * .5 - O + Math.min(fora, 300) * .1}px)`; col.style.transform = `translate(${x - S / 2}px,${H * .5 - 6}px)`; m.diz(m.T`Faltam ${Math.max(0, Math.ceil((p.dura - t) / 1000))} segundos`); if (fora > 600) return m.errado(null, m.T`O ovo caiu! Ploft!`); if (t >= p.dura) m.certo(); });
  },

  /* Chefão final: corrida de saco, uma pata de cada vez */
  corrida(p, m) {
    const c = m.palco(`<div class="corre8"><div class="arena"><u></u><i class="g">${desenho('gatocoelho')}</i><i class="k">${caramelo(['orelhas', 'gravata'])}</i></div><div class="ops"></div></div>`).firstChild, a = c.firstChild, W = a.clientWidth, g = a.querySelector('.g'), k = a.querySelector('.k'); let passo = 0, ult = -1, t = 0, vai = false;
    const pos = (e, r) => e.style.transform = `translate(${r * W * .74}px,${-Math.abs(Math.sin(r * 40)) * 9}px)`; pos(g, 0); pos(k, 0);
    [m.T`PATA ESQUERDA`, m.T`PATA DIREITA`].forEach((x, i) => { const b = document.createElement('button'); b.className = 'placa pata'; b.innerHTML = x; b.onpointerdown = e => { e.preventDefault(); if (m.preso() || !vai) return; if (i === ult) { m.toca([[200, 150, .08]]); return m.diz(m.T`Troque de pata!`); } ult = i; passo++; pos(k, passo / p.passos); m.toca([[400 + i * 150, 450 + i * 150, .05]]); m.diz(''); if (passo >= p.passos) m.certo(); }; c.lastChild.append(b); });
    [3, 2, 1].forEach((n, i) => m.depois(() => { m.diz(n + '…'); m.toca([[440, 440, .1]]); }, 500 + i * 600)); m.depois(() => { vai = true; c.dataset.vai = 1; m.diz(m.T`JÁ!`); m.toca([[880, 880, .2]]); }, 2300);
    roda8(m, d => { if (!vai) return; t += d; const r = Math.min(1, t / p.dura); pos(g, r); if (r >= 1) m.errado(null, m.T`O gato chegou primeiro!`); });
  },
};
