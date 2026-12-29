/* Tela de carregamento: 15 segundos. Aparece uma vez cada vez que o app é aberto (ou com #abertura no endereço).
   Tudo é desenhado a partir do tempo t, em segundos. */
function abertura(en, fim) {
  const T = (pt, i) => en ? i : pt, f = document.getElementById('abertura'), DURA = 15;
  /* [começa em, número, roupa, frase, desenhos que passam, cor do chão] */
  const CENAS = [
    [0, '', ['gravata'], T('Acordando o caramelo…', 'Waking up the dog…'), ['osso', 'flor'], '#cfeac0'],
    [1.6, '1', ['fone'], T('Procurando pegadinhas…', 'Looking for tricks…'), ['peixe', 'interrogacao'], '#ffe27a'],
    [3.1, '2', ['oculos', 'laco'], T('Misturando as respostas…', 'Shuffling the answers…'), ['pizza', 'queijo'], '#ffc4dd'],
    [4.6, '3', ['bone', 'cachecol'], T('Enchendo a bola…', 'Pumping up the ball…'), ['bola', 'bandeira'], '#9be09b'],
    [6.1, T('Copa', 'Cup'), ['cachecol'], T('Chamando o Rodrigo…', 'Calling Rodrigo…'), ['rodrigofeliz', 'medalha'], '#8fd3f5'],
    [7.6, '4', ['bone'], T('Passeando pelo bairro…', 'Walking around the block…'), ['casa', 'pipa'], '#e6d3b0'],
    [9.1, '5', ['capa', 'oculos', 'gravata'], T('Subindo a torre…', 'Climbing the tower…'), ['predio', 'trono'], '#d5bdf0'],
    [10.6, '6', ['capacete'], T('Voando para a Lua…', 'Flying to the Moon…'), ['foguete', 'planeta'], '#dcdce4'],
  ];
  f.innerHTML = `<div class="ab-titulo">Caramelo<span>Quiz</span></div><div class="ab-num"></div><div class="ab-palco"><i class="ab-chao"></i>${CENAS.map((c, i) => c[4].map((d, k) => `<span class="ab-obj" data-t="${c[0] + .05 + k * .75}" data-alto="${['pipa', 'planeta', 'interrogacao', 'medalha'].includes(d) ? 1 : 0}">${desenho(d)}</span>`).join('')).join('')}
    <div class="ab-cao">${CENAS.map(c => caramelo(c[2])).join('')}${caramelo(['capa', 'coroa', 'gravata'])}</div><div class="ab-gato">${desenho('gato')}${desenho('gatotriste')}</div><b class="ab-balao"></b></div>
    <div class="ab-baixo"><p></p><div class="ab-barra"><i></i><b></b></div></div><div class="ab-papel">${[...Array(36)].map((_, i) => `<i style="left:${i * 37 % 100}%;background:${['#ffd21f', '#0b9a48', '#2563c9', '#e3342f', '#d98c3b'][i % 5]}"></i>`).join('')}</div><button id="ab-pular">${T('Pular', 'Skip')}</button>`;
  f.hidden = false; f.style.opacity = 1;
  const q = s => f.querySelector(s), palco = q('.ab-palco'), cao = q('.ab-cao'), gato = q('.ab-gato'), objs = [...f.querySelectorAll('.ab-obj')], caes = [...cao.children], papeis = [...q('.ab-papel').children];
  const entre = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), suave = x => x * x * (3 - 2 * x), pula = x => x < .7 ? 1.25 * suave(x / .7) : 1.25 - .25 * suave((x - .7) / .3);
  const texto = (e, s) => { if (e.textContent !== s) e.textContent = s; };
  let acabou = false, quadro;
  const acaba = () => { if (acabou) return; acabou = true; cancelAnimationFrame(quadro); f.hidden = true; f.innerHTML = ''; fim(); };
  const pinta = t => {
    const W = palco.clientWidth, H = palco.clientHeight, k = CENAS.findLastIndex(c => t >= c[0]), c = CENAS[Math.max(0, k)], final = t >= 13.4, parado = t >= 12.1;
    // cenário correndo para trás
    const corre = Math.min(t, 12.1); q('.ab-chao').style.backgroundPositionX = -corre * W * .62 + 'px'; q('.ab-chao').style.backgroundColor = final ? '#ffe27a' : c[5];
    objs.forEach(o => { const x = 1.05 - (corre - o.dataset.t) * .62, v = x < 1.04 && x > -.4; o.style.visibility = v && !final ? 'visible' : 'hidden'; if (v) o.style.transform = `translate(${x * W}px,${+o.dataset.alto ? -H * .42 + Math.sin(t * 5) * 6 : 0}px)`; });
    // o caramelo: entra pulando, troca de roupa em cada jogo e comemora no fim
    const n = final ? caes.length - 1 : Math.max(0, k); caes.forEach((e, i) => e.style.display = i === n ? 'block' : 'none');
    const troca = entre(t, c[0], c[0] + .3), passo = Math.abs(Math.sin(t * 8.5)), salto = final ? Math.abs(Math.sin((t - 13.4) * 6)) * .1 : parado ? 0 : passo * .09, entrada = suave(entre(t, 0, .9));
    const base = -.55 + entrada * .7, x = final ? base + ((1 - cao.clientWidth / W) / 2 - base) * suave(entre(t, 13.4, 13.8)) : base, tam = final ? 1 + .2 * pula(entre(t, 13.4, 13.9)) : 1 + Math.sin(troca * Math.PI) * .14;
    const late = t > 12.85 && t < 13.35 ? Math.sin((t - 12.85) * 24) * .02 : 0;
    cao.style.transform = `translate(${(x + late) * W}px,${-salto * H}px) rotate(${parado ? 0 : Math.sin(t * 8.5) * 5}deg) scale(${tam})`;
    // número do jogo
    const num = q('.ab-num'); texto(num, final || parado ? '' : c[1]); num.style.transform = `scale(${pula(entre(t, c[0], c[0] + .35))}) rotate(-5deg)`; num.style.opacity = c[1] ? 1 : 0;
    // Dom Bigode aparece nos 99%, rouba a barra e foge do latido
    const vem = suave(entre(t, 11.9, 12.3)), vai = entre(t, 13.05, 13.4); gato.style.transform = `translate(${(1.05 - vem * .4 + vai * .7) * W}px,${-Math.abs(Math.sin(vai * 9)) * H * .12}px)`; gato.children[0].style.display = t < 12.85 ? 'block' : 'none'; gato.children[1].style.display = t < 12.85 ? 'none' : 'block';
    const b = q('.ab-balao'), fala = t > 12.3 && t < 12.85 ? T('Miau! Comi a barra!', 'Meow! I ate the bar!') : t >= 12.85 && t < 13.4 ? T('AU! AU!', 'WOOF!') : ''; texto(b, fala); b.style.opacity = fala ? 1 : 0; b.className = 'ab-balao ' + (t >= 12.85 ? 'esq' : 'dir');
    // barra de carregamento
    const p = t < 11.8 ? 99 * (t / 11.8) ** .9 : t < 12.35 ? 99 : t < 12.6 ? 99 - 92 * entre(t, 12.35, 12.6) : t < 13 ? 7 : 7 + 93 * suave(entre(t, 13, 13.4));
    q('.ab-barra i').style.width = p + '%'; texto(q('.ab-barra b'), Math.floor(p) + '%');
    texto(q('.ab-baixo p'), final ? T('Tudo pronto!', 'All set!') : t >= 12.35 ? T('Ei! Devolve!', 'Hey! Give it back!') : t >= 11.8 ? T('Quase lá…', 'Almost there…') : c[3]);
    // título e papel picado
    const tt = q('.ab-titulo'), g = pula(entre(t, 13.4, 13.85)); tt.style.opacity = final ? 1 : 0; tt.style.transform = `scale(${final ? g : 0}) rotate(${final ? Math.sin(t * 6) * 1.5 : 0}deg)`;
    papeis.forEach((e, i) => { const y = (t - 13.4 - i % 7 * .06) * (.55 + i % 5 * .1); e.style.opacity = final && y > 0 ? 1 : 0; e.style.transform = `translateY(${y * innerHeight}px) rotate(${y * 700 + i * 40}deg)`; });
    f.style.opacity = 1 - entre(t, 14.75, 15);
  };
  let t = 0, antes = null;
  const anda = ag => { if (acabou) return; if (antes !== null) t += Math.min(.1, (ag - antes) / 1000); antes = ag; pinta(Math.min(t, DURA)); if (t >= DURA) return acaba(); quadro = requestAnimationFrame(anda); };
  document.getElementById('ab-pular').onclick = acaba;
  pinta(0); quadro = requestAnimationFrame(anda);
}
