/* As brincadeiras do Caramelo Quiz 9: 10 inéditas na série, em 3 níveis. Cada uma recebe a pergunta (p) e as ferramentas do motor (m). */
const rnd = n => Math.floor(Math.random() * n), entre = (a, b) => a + rnd(b - a + 1);
const embaralha = l => { for (let i = l.length - 1; i > 0; i--) { const j = rnd(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
/* Repete f(ms) enquanto a pergunta estiver valendo */
const roda9 = (m, f) => { let a = performance.now(); m.cada(() => { const n = performance.now(), d = Math.min(50, n - a); a = n; if (!m.preso()) f(d); }, 16); };
const VETOR = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // cima, direita, baixo, esquerda
const SETA = g => `<svg viewBox="0 0 100 100" class="seta" style="transform:rotate(${g * 90}deg)"><path d="M50 6L92 50H68V94H32V50H8Z" stroke="#000" stroke-width="7" stroke-linejoin="round"/></svg>`;
/* Controle de direção: botões, dedo deslizando na tela (c) e teclado */
function direcoes(m, c, f) {
  const d = document.createElement('div'); d.className = 'dpad';
  const nomes = [m.T`Cima`, m.T`Direita`, m.T`Baixo`, m.T`Esquerda`];
  [0, 1, 2, 3].forEach(g => { const b = document.createElement('button'); b.className = 'd' + g; b.setAttribute('aria-label', nomes[g]); b.innerHTML = SETA(g); b.onpointerdown = e => { e.preventDefault(); if (!m.preso()) f(g); }; d.append(b); });
  let x, y, ativo = false; c.style.touchAction = 'none';
  c.onpointerdown = e => { x = e.clientX; y = e.clientY; ativo = true; };
  c.onpointermove = e => { if (!ativo || m.preso()) return; const a = e.clientX - x, b = e.clientY - y; if (Math.max(Math.abs(a), Math.abs(b)) < 26) return; x = e.clientX; y = e.clientY; f(Math.abs(a) > Math.abs(b) ? (a > 0 ? 1 : 3) : (b > 0 ? 2 : 0)); };
  c.onpointerup = c.onpointercancel = () => ativo = false;
  m.tecla(e => { const g = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.key); if (g >= 0) { e.preventDefault(); if (!m.preso()) f(g); } });
  m.poe(d);
}
const nivel = (p, ...v) => v[p.nivel - 1];

const JOGOS = {
  /* Seta verde: obedeça. Seta roxa: faça o contrário. */
  setas(p, m) {
    const n = nivel(p, 10, 15, 20), ms = nivel(p, 2100, 1500, 1200), c = m.palco('<div class="arena setas9"><span></span><u></u></div>').firstChild; let k = 0, certa = -1, t = 0, g = -1;
    const nova = () => { let x; do x = rnd(4); while (x === g); g = x; const inv = Math.random() < .5; certa = inv ? (g + 2) % 4 : g; c.dataset.r = certa; c.firstChild.innerHTML = SETA(g); c.firstChild.className = inv ? 'roxa' : 'verde'; t = k ? ms : ms + 1200; m.diz(m.T`Setas: ${k} de ${n}`); };
    direcoes(m, c, d => { if (d !== certa) return m.errado(null, m.T`Verde obedece, roxa é ao contrário!`); k++; m.toca([[400 + k * 25, 500 + k * 25, .06]]); if (k === n) return m.certo(); nova(); });
    nova(); roda9(m, d => { t -= d; c.lastChild.style.width = Math.max(0, Math.min(1, t / ms)) * 100 + '%'; if (t <= 0) m.errado(null, m.T`Lento demais!`); });
  },

  /* Fechadura: tocar quando o ponteiro passar pela marca */
  cadeado(p, m) {
    const n = nivel(p, 5, 7, 9), v = nivel(p, .13, .17, .205), z = nivel(p, 21, 18, 16), c = m.palco('<div class="cad9"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="84" fill="#b9a7e6" stroke="#fff" stroke-width="10"/><circle cx="100" cy="100" r="84" fill="none" stroke="#000" stroke-width="4"/><circle cx="100" cy="100" r="52" fill="#5b2f9e" stroke="#000" stroke-width="5"/><path class="alvo" fill="#ffd21f" stroke="#000" stroke-width="4"/><g class="pont"><path d="M100 46V20" stroke="#d3222f" stroke-width="11" stroke-linecap="round"/></g><text x="100" y="120" text-anchor="middle" font-size="56" fill="#fff"></text></svg></div>').firstChild;
    const pt = a => [100 + 66 * Math.sin(a * Math.PI / 180), 100 - 66 * Math.cos(a * Math.PI / 180)]; let a = 0, s = 1, alvo = 0, k = 0;
    const novo = () => { alvo = a + s * entre(80, 250); const q = [], g = (r, x) => [100 + r * Math.sin(x * Math.PI / 180), 100 - r * Math.cos(x * Math.PI / 180)].join(' '); for (let x = -z; x <= z; x += 4) q.push(g(80, alvo + x)); for (let x = z; x >= -z; x -= 4) q.push(g(55, alvo + x)); c.querySelector('.alvo').setAttribute('d', 'M' + q.join('L') + 'Z'); c.querySelector('text').textContent = n - k; };
    const bate = () => { if (m.preso()) return; if (Math.abs(a - alvo) > z + 2) return m.errado(null, m.T`Fora da marca!`); k++; m.toca([[500 + k * 60, 700 + k * 60, .08]]); if (k === n) return m.certo(); s = -s; novo(); };
    c.jogo = { get bom() { return Math.abs(a - alvo) < z * .55; } };
    m.poe(m.botao(m.T`AGORA!`, () => {}, 'placa gigante')); const b = c.nextSibling; b.onclick = null; b.onpointerdown = e => { e.preventDefault(); bate(); }; c.onpointerdown = bate; m.tecla(e => { if (e.key === ' ') { e.preventDefault(); if (!e.repeat) bate(); } });
    novo(); m.diz(m.T`Toque quando o ponteiro estiver na marca amarela.`);
    roda9(m, d => { a += s * v * d; c.querySelector('.pont').setAttribute('transform', `rotate(${a} 100 100)`); if (s * (a - alvo) > z + 5) m.errado(null, m.T`Passou da marca!`); });
  },

  /* Estátua: andar só de olhos fechados */
  estatua(p, m) {
    const c = m.palco(`<div class="arena est9"><b class="olhao"><span class="ab">${desenho('olho')}</span><span class="fe"><svg viewBox="-4 -4 108 108" class="des"><path d="M4 46Q50 84 96 46M20 64L12 76M50 70V84M80 64L88 76" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/></svg></span></b><i class="k">${caramelo(['gravata'])}</i><em>${desenho('saida')}</em></div>`).firstChild, W = c.clientWidth, k = c.querySelector('.k');
    const total = nivel(p, 6500, 8000, 9500), aviso = nivel(p, 520, 430, 360); let x = 0, seg = false, fase = 'f', t = 1600; c.dataset.f = 'f';
    const b = document.createElement('button'); b.className = 'placa gigante anda'; b.textContent = m.T`SEGURE PARA ANDAR`; b.onpointerdown = e => { e.preventDefault(); seg = true; try { b.setPointerCapture(e.pointerId); } catch {} }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => seg = false; b.oncontextmenu = e => e.preventDefault(); m.poe(b);
    m.tecla(e => { if (e.key === ' ') { e.preventDefault(); seg = true; } }); m.solta(e => { if (e.key === ' ') seg = false; }); c.jogo = { vai: v => seg = v };
    m.diz(m.T`Solte ANTES de o olho abrir!`);
    roda9(m, d => {
      t -= d; if (t <= 0) { fase = { f: 'q', q: 'a', a: 'f' }[fase]; c.dataset.f = fase; t = fase === 'q' ? aviso : fase === 'a' ? entre(700, 1500) : entre(700, 2300); if (fase === 'q') m.toca([[300, 260, .1]]); }
      if (seg && fase === 'a') return m.errado(null, m.T`O olho viu você se mexer!`);
      if (seg) x += d; k.style.transform = `translate(${Math.min(1, x / total) * W * .68}px,${seg ? -Math.abs(Math.sin(x / 90)) * 6 : 0}px)`; if (x >= total) m.certo();
    });
  },

  /* Vaga-lume: levar por um corredor apertado sem encostar */
  fio(p, m) {
    const L = nivel(p, 3, 4, 5), larg = nivel(p, 50, 38, 29), c = m.palco(`<div class="arena fio9"><svg viewBox="0 0 360 360"></svg></div>`).firstChild, s = c.firstChild, pts = [], alt = 330 / L, f1 = Math.random() * 6, amp = (alt - larg) * .28;
    for (let r = 0; r < L; r++) { const y0 = 15 + alt * (r + .5); for (let i = 0; i <= 60; i++) { const u = r % 2 ? 1 - i / 60 : i / 60, x = 34 + u * 292; pts.push([x, y0 + amp * Math.sin(u * 11 + f1 + r * 2) * Math.sin(Math.PI * u)]); } if (r < L - 1) for (let i = 1; i < 10; i++) pts.push([r % 2 ? 34 : 326, y0 + alt * i / 10]); }
    const linha = q => 'M' + q.map(a => a.map(v => v.toFixed(1)).join(' ')).join('L');
    s.innerHTML = `<path d="${linha(pts)}" fill="none" stroke="#000" stroke-width="${larg + 8}" stroke-linejoin="round" stroke-linecap="round"/><path d="${linha(pts)}" fill="none" stroke="#e9e0ff" stroke-width="${larg}" stroke-linejoin="round" stroke-linecap="round"/><g transform="translate(${pts.at(-1)[0] - 13} ${pts.at(-1)[1] - 13}) scale(.26)" stroke="#000" stroke-linejoin="round" stroke-width="5">${DESENHOS.saida}</g><g class="vg" stroke="#000" stroke-linejoin="round" stroke-width="5">${DESENHOS.vagalume}</g>`;
    let x = pts[0][0], y = pts[0][1], k = 0, ux, uy, ativo = false; const vg = s.querySelector('.vg'), poe = () => vg.setAttribute('transform', `translate(${x - 10} ${y - 10}) scale(.2)`);
    const passo = (nx, ny) => { // confere o caminho inteiro do dedo, em passos curtos
      const q = Math.max(1, Math.ceil(Math.hypot(nx - x, ny - y) / 4)), ax = x, ay = y;
      for (let i = 1; i <= q && !m.preso(); i++) {
        x = ax + (nx - ax) * i / q; y = ay + (ny - ay) * i / q; let md = 1e9, mk = k;
        for (let j = Math.max(0, k - 12); j < Math.min(pts.length, k + 13); j++) { const D = Math.hypot(pts[j][0] - x, pts[j][1] - y); if (D < md) { md = D; mk = j; } }
        k = mk; if (md > larg / 2 - 3) { poe(); return m.errado(null, m.T`Encostou na teia!`); }
        if (k >= pts.length - 3) { poe(); return m.certo(); }
      } poe();
    };
    c.onpointerdown = e => { ativo = true; ux = e.clientX; uy = e.clientY; try { c.setPointerCapture(e.pointerId); } catch {} };
    c.onpointermove = e => { if (!ativo || m.preso()) return; const r = 360 / c.clientWidth, a = (e.clientX - ux) * r, b = (e.clientY - uy) * r; ux = e.clientX; uy = e.clientY; passo(x + a, y + b); };
    c.onpointerup = c.onpointercancel = () => ativo = false; c.jogo = { pts, passo, get k() { return k; } }; poe();
    m.diz(m.T`Arraste em qualquer lugar: o vaga-lume anda junto com o dedo.`);
  },

  /* Verdade ou mentira, bem rápido */
  verdade(p, m) {
    const n = nivel(p, 10, 14, 18), c = m.palco('<div class="ver9"></div>').firstChild; let k = 0, v;
    const nova = () => {
      v = Math.random() < .5; const erra = x => v ? x : x + embaralha([-10, -2, -1, 1, 2, 10])[0]; let a, b, t;
      switch (rnd(p.nivel > 1 ? 6 : 4)) {
        case 0: a = entre(3, 9); b = entre(4, 9 + p.nivel); t = `${a} x ${b} = ${erra(a * b)}`; break;
        case 1: a = entre(13, 59); b = entre(12, 39); t = `${a} + ${b} = ${erra(a + b)}`; break;
        case 2: a = entre(41, 99); b = entre(12, 38); t = `${a} - ${b} = ${erra(a - b)}`; break;
        case 3: b = entre(3, 9); a = entre(4, 9); { const r = a * b; let o = r + (v ? -1 : 1) * entre(1, 4); t = `${a} x ${b} > ${o}`; } break;
        case 4: a = entre(3, 9); b = entre(3, 9); t = `${a * b} : ${b} = ${v ? a : a + (Math.random() < .5 ? 1 : -1)}`; break;
        default: a = entre(6, 24) * 2 + 1; t = v ? m.T`${a} é ímpar` : m.T`${a} é par`;
      }
      c.innerHTML = t; c.dataset.v = v ? 1 : ''; m.diz(m.T`Certas: ${k} de ${n}`);
    };
    const o = document.createElement('div'); o.className = 'ops ops9'; m.poe(o);
    [[true, m.T`VERDADE`, 'sim9'], [false, m.T`MENTIRA`, 'nao9']].forEach(([r, x, cl]) => { const b = document.createElement('button'); b.className = 'placa ' + cl; b.textContent = x; b.onpointerdown = e => { e.preventDefault(); if (m.preso()) return; if (r !== v) return m.errado(null, m.T`Caiu na mentira!`); k++; m.toca([[500, 600 + k * 20, .05]]); if (k === n) return m.certo(); nova(); }; o.append(b); });
    nova();
  },

  /* Labirinto no escuro: só dá para ver perto do caramelo */
  labirinto(p, m) {
    const N = nivel(p, 7, 9, 11), ab = [...Array(N * N)].map(() => [0, 0, 0, 0]), visto = new Set([0]), pilha = [0];
    while (pilha.length) { const a = pilha.at(-1), x = a % N, y = (a / N) | 0, op = [0, 1, 2, 3].filter(g => { const X = x + VETOR[g][0], Y = y + VETOR[g][1]; return X >= 0 && Y >= 0 && X < N && Y < N && !visto.has(Y * N + X); }); if (!op.length) { pilha.pop(); continue; } const g = op[rnd(op.length)], b = a + VETOR[g][0] + VETOR[g][1] * N; ab[a][g] = ab[b][(g + 2) % 4] = 1; visto.add(b); pilha.push(b); }
    const par = ab.map((q, a) => { const x = a % N * 10, y = ((a / N) | 0) * 10; return (q[1] ? '' : `M${x + 10} ${y}v10`) + (q[2] ? '' : `M${x} ${y + 10}h10`); }).join('');
    const c = m.palco(`<div class="arena lab9"><svg viewBox="-.5 -.5 ${N * 10 + 1} ${N * 10 + 1}"><path d="M0 0H${N * 10}M0 0V${N * 10}${par}" stroke="#000" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg><em style="width:${88 / N}%">${desenho('saida')}</em><i style="width:${76 / N}%">${desenho('cachorro')}</i><u></u></div>`).firstChild, L = c.clientWidth, q = L / N, dog = c.querySelector('i'), luz = c.querySelector('u'); let a = 0;
    const poe = () => { const x = (a % N + .5) * q, y = (((a / N) | 0) + .5) * q; dog.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; luz.style.background = `radial-gradient(circle at ${x}px ${y}px,transparent ${q * 1.15}px,#0b0712 ${q * 2.1}px)`; };
    direcoes(m, c, g => { if (!ab[a][g]) return m.toca([[180, 130, .07]]); do a += VETOR[g][0] + VETOR[g][1] * N; while (ab[a][g] && a !== N * N - 1 && ab[a].filter(z => z).length === 2); poe(); m.toca([[420, 480, .04]]); if (a === N * N - 1) m.certo(); });
    c.jogo = { N, ab, get a() { return a; } }; poe(); m.diz(m.T`A saída é no canto de baixo, à direita.`);
  },

  /* Morcego: toque para bater as asas */
  voa(p, m) {
    const n = nivel(p, 5, 9, 14), vao = nivel(p, .42, .37, .335), vx = nivel(p, .00034, .0004, .00046), c = m.palco(`<div class="arena voa9"><i class="mor">${desenho('morcego')}</i></div>`).firstChild, W = c.clientWidth, H = c.clientHeight, S = W * .13, bat = c.firstChild; let y = H * .42, v = 0, vai = false, k = 0, prox = 0, l = []; bat.style.width = S + 'px';
    const bate = () => { if (m.preso()) return; vai = true; v = -H * .00088; m.toca([[300, 420, .05]]); }, bx = W * .22; c.onpointerdown = e => { e.preventDefault(); bate(); }; m.tecla(e => { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); bate(); } });
    c.jogo = { get y() { return y; }, get v() { return v; }, H, W, bx, vao, get l() { return l; }, get vai() { return vai; }, bate }; m.diz(m.T`Toque na tela para voar!`); const poe = () => bat.style.transform = `translate(${bx - S / 2}px,${y - S / 2}px) rotate(${Math.max(-25, Math.min(40, v / H * 26000))}deg)`; poe();
    roda9(m, d => {
      if (!vai) return; v += H * .0000026 * d; y += v * d; prox -= vx * d;
      if (prox <= 0) { const g = .12 + Math.random() * (.76 - vao), e = document.createElement('s'); e.style.cssText = `width:${W * .13}px`; e.innerHTML = `<b style="top:0;height:${g * 100}%"></b><b style="bottom:0;height:${(1 - g - vao) * 100}%"></b>`; c.append(e); l.push({ x: W, g, e }); prox = nivel(p, .62, .58, .54); }
      for (const o of l) { o.x -= W * vx * d; o.e.style.transform = `translateX(${o.x}px)`; if (o.x < bx + S * .36 && o.x + W * .13 > bx - S * .36 && (y - S * .24 < o.g * H || y + S * .24 > (o.g + vao) * H)) return m.errado(null, m.T`Bateu na torre!`); if (!o.ok && o.x + W * .13 < bx - S * .36) { o.ok = 1; k++; m.toca([[600, 800, .06]]); m.diz(m.T`Torres: ${k} de ${n}`); if (k === n) return m.certo(); } }
      l = l.filter(o => o.x > -W * .2 || o.e.remove()); poe(); if (y > H - S * .2 || y < -S) m.errado(null, m.T`Caiu do céu!`);
    });
  },

  /* Órgão assombrado: notas caindo em 3 fileiras */
  ritmo(p, m) {
    const n = nivel(p, 16, 26, 38), pausa = nivel(p, 640, 500, 410), cai = nivel(p, 1700, 1400, 1200), jan = nivel(p, 190, 160, 140), c = m.palco('<div class="arena rit9"><u></u><u></u><u></u><b></b></div>').firstChild, H = c.clientHeight, W = c.clientWidth; let t = 0, k = 0, boas = 0, erros = 0, l = [], ult = -1; const linha = .84;
    const placar = () => m.diz(m.T`Notas: ${boas} de ${n}. Pode errar ${3 - erros}.`), falha = x => { erros++; m.toca([[190, 120, .1]]); if (erros > 3) return m.errado(null, x); placar(); }, cores = ['#d3222f', '#ffd21f', '#58b947'];
    const o = document.createElement('div'); o.className = 'ops ops9 tres'; m.poe(o); const fim = () => { if (!m.preso() && k === n && !l.length) m.certo(); };
    const bate = f => { if (m.preso()) return; const a = l.filter(q => q.f === f && Math.abs(t - q.t) < jan).sort((x, y) => x.t - y.t)[0]; if (!a) { falha(m.T`Desafinou!`); return; } l.splice(l.indexOf(a), 1); a.e.remove(); boas++; m.toca([[[262, 262, .16]], [[330, 330, .16]], [[392, 392, .16]]][f]); placar(); fim(); };
    [0, 1, 2].forEach(f => { const b = document.createElement('button'); b.className = 'placa'; b.style.background = cores[f]; b.setAttribute('aria-label', m.T`Nota ${f + 1}`); b.innerHTML = desenho(['caveira', 'morcego', 'abobora'][f]); b.onpointerdown = e => { e.preventDefault(); bate(f); }; o.append(b); }); m.tecla(e => { const f = '123'.indexOf(e.key); if (f >= 0 && !e.repeat) bate(f); });
    c.jogo = { get l() { return l; }, get t() { return t; }, bate }; placar();
    roda9(m, d => {
      t += d; while (k < n && t > 700 + k * pausa) { let f = rnd(3); if (f === ult && Math.random() < .6) f = (f + 1) % 3; ult = f; const e = document.createElement('i'); e.style.cssText = `left:${f * 33.33 + 9}%;background:${cores[f]}`; c.append(e); l.push({ f, t: 700 + k * pausa + cai, e }); k++; }
      for (const q of [...l]) { q.e.style.transform = `translateY(${(1 - (q.t - t) / cai) * linha * H - W * .07}px)`; if (t - q.t > jan) { l.splice(l.indexOf(q), 1); q.e.remove(); falha(m.T`Perdeu notas demais!`); if (m.preso()) return; } } fim();
    });
  },

  /* Raios: saia das casas marcadas antes do trovão. Com p.ossos, pegue os ossos para vencer o chefão. */
  raios(p, m) {
    const n = nivel(p, 8, 11, 0), alvo = nivel(p, 5, 6, 6), av = nivel(p, 1350, 1050, 980), c = m.palco('<div class="rai9">' + '<button><span></span></button>'.repeat(9) + '</div>').firstChild, bs = [...c.children]; let onde = 4, k = 0, ossos = 0, mar = [], osso = -1;
    const pinta = () => bs.forEach((b, i) => { b.className = mar.includes(i) ? 'perigo' : ''; const h = i === onde ? desenho('cachorro') : i === osso ? desenho('osso') : ''; if (b.dataset.h !== h) { b.dataset.h = h; b.firstChild.innerHTML = h; } }), placar = () => m.diz(p.ossos ? m.T`Ossos: ${ossos} de ${p.ossos}` : m.T`Trovões: ${k} de ${n}`);
    bs.forEach((b, i) => { b.setAttribute('aria-label', m.T`Casa ${i + 1}`); b.onpointerdown = e => { e.preventDefault(); if (m.preso()) return; onde = i; pinta(); }; });
    const rodada = () => { mar = embaralha([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, alvo); if (!mar.includes(onde)) mar[0] = onde; const livre = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i => !mar.includes(i)); if (p.ossos) osso = livre[rnd(livre.length)]; pinta(); m.toca([[240, 300, .08]]); m.depois(raio, Math.max(av * .72, av - k * 18)); };
    const raio = () => { if (m.preso()) return; if (mar.includes(onde)) { bs[onde].firstChild.innerHTML = desenho('raio'); return m.errado(null, m.T`O raio pegou você!`); } bs.forEach((b, i) => { if (mar.includes(i)) { b.className = 'raio'; b.firstChild.innerHTML = desenho('raio'); b.dataset.h = 'r'; } }); m.toca([[160, 60, .16]]); k++; if (p.ossos && onde === osso) { ossos++; m.toca([[600, 900, .1]]); } osso = -1; placar(); if (p.ossos ? ossos >= p.ossos : k >= n) return m.certo(); m.depois(() => { mar = []; pinta(); m.depois(rodada, 160); }, 330); };
    c.jogo = { get mar() { return mar; }, get osso() { return osso; }, bs }; pinta(); placar(); m.depois(rodada, 900);
  },

  /* O trem fantasma cresce a cada osso */
  cobra(p, m) {
    const N = 11, n = nivel(p, 6, 10, 14), ms = nivel(p, 250, 205, 175), c = m.palco('<div class="arena cob9"></div>').firstChild; let corpo = [[4, 5], [3, 5], [2, 5]], dir = 1, fila = [], k = 0, osso, t = 700; const nos = [];
    const livre = () => { let o; do o = [rnd(N), rnd(N)]; while (corpo.some(q => q[0] === o[0] && q[1] === o[1])); return o; }, no = d => { const e = document.createElement('i'); e.style.width = 100 / N + '%'; e.innerHTML = desenho(d); c.append(e); return e; }, em = (e, q) => { e.style.left = q[0] * 100 / N + '%'; e.style.top = q[1] * 100 / N + '%'; }, eo = no('osso');
    const pinta = () => { while (nos.length < corpo.length) nos.push(no(nos.length ? 'fantasma' : 'cachorro')); nos.forEach((e, i) => em(e, corpo[i])); em(eo, osso); }, placar = () => m.diz(m.T`Ossos: ${k} de ${n}`); osso = livre(); pinta(); placar();
    direcoes(m, c, g => { const u = fila.length ? fila.at(-1) : dir; if (g !== u && g !== (u + 2) % 4 && fila.length < 2) fila.push(g); });
    c.jogo = { N, get corpo() { return corpo; }, get osso() { return osso; }, vai: g => fila = [g], get dir() { return dir; } };
    roda9(m, d => { t -= d; if (t > 0) return; t += ms; if (fila.length) dir = fila.shift(); const h = [corpo[0][0] + VETOR[dir][0], corpo[0][1] + VETOR[dir][1]], come = h[0] === osso[0] && h[1] === osso[1]; if (h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= N) return m.errado(null, m.T`Bateu na parede!`); if (corpo.slice(0, come ? undefined : -1).some(q => q[0] === h[0] && q[1] === h[1])) return m.errado(null, m.T`Bateu no próprio trem!`); corpo.unshift(h); if (come) { k++; m.toca([[500, 850, .08]]); if (k === n) { pinta(); return m.certo(); } osso = livre(); placar(); } else corpo.pop(); pinta(); });
  },
};
