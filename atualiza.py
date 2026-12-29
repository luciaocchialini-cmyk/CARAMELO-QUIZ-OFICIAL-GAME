"""Copia os jogos das pastas vizinhas para dentro do app da série. Rode de novo quando um jogo mudar."""
import json, os, re, shutil, subprocess
AQUI = os.path.dirname(os.path.abspath(__file__)); PAI = os.path.dirname(AQUI)
JOGOS = [('1', 'genio-quiz-caramelo-1', 'O começo da confusão', 'Where it all began'), ('2', 'genio-quiz-caramelo-2', 'Muito mais trollagem', 'A lot more trolling'),
         ('3', 'caramelo-quiz-3', 'Só futebol', 'All about soccer'), ('copa', 'caramelo-quiz-copa', 'Especial com Rodrigo', 'Special with Rodrigo'),
         ('4', 'caramelo-quiz-4', 'Bairro do Caramelo', "Caramelo's Neighborhood"), ('5', 'caramelo-quiz-5', 'A Torre Impossível', 'The Impossible Tower'), ('6', 'caramelo-quiz-6', 'A Coroa Roubada', 'The Stolen Crown')]
lista = []
for n, pasta, sub, en in JOGOS:
    de, para = f'{PAI}/{pasta}', f'{AQUI}/{n}'
    shutil.rmtree(para, ignore_errors=True)
    for f in subprocess.check_output(['git', '-C', de, 'ls-files'], text=True).split():
        if f in ('.nojekyll', 'README.md', 'sw.js', 'manifest.webmanifest') or re.search(r'icons/(serie/|.*-(192|512|1024)\.png)', f): continue
        os.makedirs(os.path.dirname(f'{para}/{f}'), exist_ok=True); shutil.copy(f'{de}/{f}', f'{para}/{f}')
    h = open(f'{para}/index.html').read()
    h = re.sub(r'<link rel="manifest" href="[^"]*">', '<link rel="manifest" href="../manifest.webmanifest">', h)
    h = re.sub(r'(<link rel="apple-touch-icon"[^>]*href=")[^"]*', r'\1../icons/caramelo-serie-180.png', h)
    h = re.sub(r'(apple-mobile-web-app-title" content=")[^"]*', r'\1Caramelo Quiz', h)
    # botão para voltar à lista de jogos
    h, a = re.subn(r'(<section id="menu"[^>]*>)', r'\1\n  <a class="b" id="serie0" href="../">← Jogos</a>', h, count=1)
    h = h.replace('</style>', '#serie0{position:absolute;z-index:3;top:8px;left:%dpx;min-height:42px;padding:0 12px;border-width:4px;background:#fff;font-size:18px;display:flex;align-items:center;text-decoration:none;color:#000}\n</style>' % (68 if n == '6' else 12), 1)
    h, b = re.subn(r'(<script src="jogo\.js[^"]*"></script>)', r"<script>EN.textos['← Jogos'] = '← Games';</script>\n\1", h)
    j = open(f'{para}/jogo.js').read()
    j, c = re.subn(r"register\('sw\.js'\)", "register('../sw.js')", j)
    if n == '6':
        j = j.replace('caramelo-quiz-6/\'', "CARAMELO-QUIZ-OFICIAL-GAME/6/'").replace('href="https://luciaocchialini-cmyk.github.io/${r}/" target="_blank" rel="noopener"', 'href="../${i}/"').replace('src="icons/serie/${i}.png"', 'src="../${i}/icons/${{ 1: \'caramelo-quiz\', copa: \'caramelo-quiz-copa\' }[i] || \'caramelo-quiz-\' + i}-180.png"')
        assert 'CARAMELO-QUIZ-OFICIAL-GAME/6/' in j and '../${i}/"' in j and '../${i}/icons' in j
    assert a == b == c == 1, (n, a, b, c)
    open(f'{para}/index.html', 'w').write(h); open(f'{para}/jogo.js', 'w').write(j)
    p = open(f'{para}/perguntas.js').read()
    total = 51 if n == '6' else int(subprocess.check_output(['node', '-e', p + ';console.log(PERGUNTAS.length)'], text=True))
    lista.append(dict(n=n, id=re.search(r"id: '([^']*)'", p)[1], total=total, sub=sub, en=en, icone=f'{n}/icons/' + next(x for x in os.listdir(f'{para}/icons') if x.endswith('-180.png'))))
open(f'{AQUI}/jogos.js', 'w').write('/* Feito por atualiza.py */\nconst SERIE = ' + json.dumps(lista, ensure_ascii=False, indent=1) + ';\n')
arq = ['./', 'jogos.js', 'manifest.webmanifest', 'icons/caramelo-serie-180.png', 'icons/caramelo-serie-192.png', 'fontes/caramelo-paint.woff2']
for n, *_ in JOGOS:
    for d, _, fs in os.walk(f'{AQUI}/{n}'):
        for f in sorted(fs): r = os.path.relpath(f'{d}/{f}', AQUI); arq.append(f'{n}/' if f == 'index.html' else r)
sw = open(f'{PAI}/caramelo-quiz-6/sw.js').read()
sw = re.sub(r"const CACHE = '[^']*'", "const CACHE = 'caramelo-quiz-serie-v1'", sw)
sw = re.sub(r'const ARQUIVOS = \[.*?\];', lambda _: 'const ARQUIVOS = ' + json.dumps(arq, ensure_ascii=False) + ';', sw, flags=re.S)
open(f'{AQUI}/sw.js', 'w').write(sw)
print([(x['n'], x['total']) for x in lista], len(arq))
