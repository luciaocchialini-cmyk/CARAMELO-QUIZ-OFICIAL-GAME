/* Caramelo Quiz 9: Quiz das Trevas. 100 perguntas, da 1 à 100. Errou, volta uma.
   q = enunciado | a = respostas, a CERTA é sempre a primeira (o jogo embaralha) | d = dica de quem erra | seg = tempo
   gera = pergunta que muda toda vez (ver gerador.js) | tipo = brincadeira (ver brincadeiras.js) | nivel = 1 a 3 | chefe = desenho do chefão */
const EDICAO = { numero: 9, id: 'caramelo-quiz-9', cor: '#d98c3b' };
const PARTES = ['O Portão', 'O Porão', 'A Floresta Torta', 'A Biblioteca Assombrada', 'O Laboratório', 'O Pântano', 'O Castelo', 'O Relógio Parado', 'A Torre dos Morcegos', 'O Trono das Trevas'];
const PERGUNTAS = [
  { q: 'Quando você erra, quantas perguntas você volta?', a: ['Uma', 'Todas', 'Dez', 'Nenhuma'], d: 'Errou? Então agora você já sabe na prática!', seg: 20 }, // 1
  { gera: 'conta', nivel: 1, seg: 18 }, // 2
  { q: 'Seta VERDE: obedeça! Seta ROXA: vá para o lado CONTRÁRIO!', tipo: 'setas', nivel: 1 }, // 3
  { q: 'Quanto mais eu cresço, menos você enxerga. Quem sou eu?', a: ['A escuridão', 'A vela', 'A lua', 'O fogo'], d: 'Olhe em volta. Ou melhor: tente olhar!', seg: 20, arte: 'olho' }, // 4
  { q: 'Eu sigo você o dia todo, mas sumo quando a luz apaga. Quem sou eu?', a: ['Sua sombra', 'Seu nome', 'Seu gato', 'Seu medo'], d: 'Ela gruda no seu pé!', seg: 20 }, // 5
  { q: 'Abra a fechadura! Toque quando o ponteiro passar pela marca.', tipo: 'cadeado', nivel: 1 }, // 6
  { gera: 'olhos', nivel: 1, seg: 12 }, // 7
  { q: 'O que se quebra só de falar o nome dele?', a: ['O silêncio', 'O espelho', 'O feitiço', 'O osso'], d: 'Shhhhh…', seg: 20 }, // 8
  { gera: 'letra', nivel: 1, seg: 18 }, // 9
  { q: 'CHEFONA: a Múmia! Estátua! Ande até a porta, mas pare quando o olho abrir.', tipo: 'estatua', nivel: 1, seg: 36, chefe: 'mumia' }, // 10
  { q: 'O pai do Zé tem 5 filhos: Lalá, Lelé, Lili, Loló e…', a: ['Zé', 'Lulu', 'Lalau', 'Leleco'], d: 'Leia o começo de novo!', seg: 25 }, // 11
  { gera: 'memoria', nivel: 1, seg: 9 }, // 12
  { q: 'Leve o vaga-lume até a saída sem encostar na teia!', tipo: 'fio', nivel: 1, seg: 40 }, // 13
  { q: 'Qual é o único mamífero que voa de verdade?', a: ['O morcego', 'O esquilo-voador', 'A coruja', 'O avestruz'], d: 'Planar não é voar, e ave não é mamífero!', seg: 20, arte: 'lua' }, // 14
  { q: 'Quantos meses do ano TÊM 30 dias?', a: ['11', '4', '7', '12'], d: 'Quem tem 31 dias também tem 30!', seg: 20 }, // 15
  { q: 'Verdade ou mentira? Seja rápido!', tipo: 'verdade', nivel: 1, seg: 32 }, // 16
  { gera: 'relogio', nivel: 1, seg: 22 }, // 17
  { q: 'Uma sala tem 4 cantos. Em cada canto, um gato. Cada gato vê 3 gatos. Quantos gatos tem na sala?', a: ['4', '12', '16', '7'], d: 'São os mesmos gatos!', seg: 20, arte: 'gato' }, // 18
  { gera: 'anagrama', nivel: 1, seg: 14 }, // 19
  { q: 'CHEFÃO: o Fantasma! Labirinto no escuro! Ache a saída antes que a vela apague.', tipo: 'labirinto', nivel: 1, seg: 35, chefe: 'fantasma' }, // 20
  { q: 'Numa corrida no escuro, você ultrapassa o ÚLTIMO colocado. E agora?', a: ['Isso é impossível', 'Você é o último', 'Você é o penúltimo', 'Você ganhou'], d: 'Quem está atrás do último?', seg: 20 }, // 21
  { gera: 'dias', nivel: 1, seg: 25 }, // 22
  { q: 'Voe entre as torres do castelo! Toque para bater as asas.', tipo: 'voa', nivel: 1 }, // 23
  { q: 'Quanto é meia dúzia de meias dúzias?', a: ['36', '12', '72', '18'], d: 'São 6 grupos de 6!', seg: 20 }, // 24
  { q: 'Um buraco tem 2 metros de lado e 2 de fundo. Quanta terra tem DENTRO dele?', a: ['Nenhuma', '8 metros cúbicos', '4 metros cúbicos', '2 metros cúbicos'], d: 'É um buraco!', seg: 20 }, // 25
  { q: 'Órgão assombrado! Toque a cor quando a nota chegar na linha.', tipo: 'ritmo', nivel: 1 }, // 26
  { gera: 'gira', nivel: 1, seg: 16 }, // 27
  { q: 'Divida 30 por MEIO e some 10. Quanto deu?', a: ['70', '25', '40', '15'], d: 'Dividir por meio não é dividir ao meio!', seg: 20 }, // 28
  { gera: 'altura', nivel: 1, seg: 25 }, // 29
  { q: 'CHEFÃO: o Morcego! Vai cair raio! Toque numa casa SEM marca para fugir.', tipo: 'raios', nivel: 1, chefe: 'morcego' }, // 30
  { q: 'Pernas de 3 aranhas mais pernas de 2 galinhas. Quantas são?', a: ['28', '22', '26', '32'], d: 'Aranha tem 8 pernas!', seg: 20, arte: 'aranha' }, // 31
  { gera: 'maior', nivel: 2, seg: 17 }, // 32
  { q: 'Trem fantasma! Pegue os ossos sem bater em nada.', tipo: 'cobra', nivel: 1 }, // 33
  { q: 'Quantas vezes dá para TIRAR 5 de 25?', a: ['Uma vez só', '5 vezes', '4 vezes', 'Nenhuma'], d: 'Depois da primeira, já não é mais 25!', seg: 20 }, // 34
  { q: 'Quantos ossos tem o esqueleto de um adulto?', a: ['206', '106', '306', '412'], d: 'O caramelo contou todos!', seg: 18, arte: 'caveira' }, // 35
  { q: 'Seta VERDE: obedeça! Seta ROXA: vá para o lado CONTRÁRIO!', tipo: 'setas', nivel: 2 }, // 36
  { gera: 'igual', nivel: 2, seg: 12 }, // 37
  { q: 'Quem tem MAIS ossos?', a: ['Um bebê', 'Um adulto', 'Os dois têm igual', 'Uma minhoca'], d: 'Alguns ossos se juntam quando a gente cresce!', seg: 18, arte: 'caveira' }, // 38
  { gera: 'dados', nivel: 2, seg: 18 }, // 39
  { q: 'CHEFONA: a Caveira! Abra a fechadura! Toque quando o ponteiro passar pela marca.', tipo: 'cadeado', nivel: 2, chefe: 'caveira' }, // 40
  { q: 'Quantos olhos tem a maioria das aranhas?', a: ['8', '2', '6', '4'], d: 'Pernas e olhos: o mesmo número!', seg: 18 }, // 41
  { gera: 'sequencia', nivel: 2, seg: 28 }, // 42
  { q: 'Estátua! Ande até a porta, mas pare quando o olho abrir.', tipo: 'estatua', nivel: 2, seg: 42 }, // 43
  { q: 'Um fantasma sobe 3 degraus por minuto, mas escorrega 2 logo depois. Em que minuto ele pisa no 10º degrau?', a: ['8', '10', '7', '9'], d: 'Quando ele chega, não precisa escorregar!', seg: 30, arte: 'fantasma' }, // 44
  { q: 'Uma casa tem 4 paredes, e TODAS dão para o sul. Passa um urso. De que cor ele é?', a: ['Branco', 'Marrom', 'Preto', 'Cinza'], d: 'Isso só acontece no Polo Norte!', seg: 30 }, // 45
  { q: 'Leve o vaga-lume até a saída sem encostar na teia!', tipo: 'fio', nivel: 2, seg: 50 }, // 46
  { gera: 'conta', nivel: 2, seg: 18 }, // 47
  { q: 'O metal com o símbolo “Au” late, mas não morde. Qual é?', a: ['Ouro', 'Prata', 'Alumínio', 'Cobre'], d: 'Au, au! É o mais brilhante!', seg: 18, arte: 'cachorro' }, // 48
  { q: 'Quantos corações tem um polvo?', a: ['3', '1', '8', '2'], d: 'Um para o corpo e os outros para respirar!', seg: 18 }, // 49
  { q: 'CHEFONA: a Abóbora! Verdade ou mentira? Seja rápido!', tipo: 'verdade', nivel: 2, seg: 38, chefe: 'abobora' }, // 50
  { q: 'Qual é o planeta mais QUENTE do Sistema Solar?', a: ['Vênus', 'Mercúrio', 'Marte', 'Júpiter'], d: 'Não é o mais perto do Sol!', seg: 18 }, // 51
  { gera: 'olhos', nivel: 2, seg: 12 }, // 52
  { q: 'Labirinto no escuro! Ache a saída antes que a vela apague.', tipo: 'labirinto', nivel: 2, seg: 45 }, // 53
  { q: 'Quanto tempo a luz do Sol leva para chegar à Terra?', a: ['Uns 8 minutos', 'Uns 8 segundos', 'Umas 8 horas', 'Chega na hora'], d: 'É longe, mas a luz corre!', seg: 18, arte: 'sol' }, // 54
  { q: 'Quem escreveu “Drácula”?', a: ['Bram Stoker', 'Mary Shelley', 'Edgar Allan Poe', 'Stephen King'], d: 'Foi um irlandês!', seg: 18, arte: 'gatovamp' }, // 55
  { q: 'Voe entre as torres do castelo! Toque para bater as asas.', tipo: 'voa', nivel: 2 }, // 56
  { gera: 'memoria', nivel: 2, seg: 8 }, // 57
  { q: 'No livro, “Frankenstein” é o nome de quem?', a: ['Do cientista', 'Do monstro', 'Do castelo', 'Do ajudante'], d: 'O monstro nem tem nome!', seg: 18 }, // 58
  { gera: 'gira', nivel: 2, seg: 14 }, // 59
  { q: 'CHEFONA: a Aranha! Órgão assombrado! Toque a cor quando a nota chegar na linha.', tipo: 'ritmo', nivel: 2, chefe: 'aranha' }, // 60
  { q: 'Qual é o osso mais comprido do corpo?', a: ['O fêmur', 'O do braço', 'O da canela', 'A costela'], d: 'Fica na coxa!', seg: 18, arte: 'osso' }, // 61
  { gera: 'letra', nivel: 2, seg: 17 }, // 62
  { q: 'Vai cair raio! Toque numa casa SEM marca para fugir.', tipo: 'raios', nivel: 2 }, // 63
  { q: '“Esta frase é FALSA.” Se for verdade, é falsa. Se for falsa, é verdade! Como se chama isso?', a: ['Paradoxo', 'Metáfora', 'Sinônimo', 'Anagrama'], d: 'Palavra de gênio, começa com P!', seg: 25 }, // 64
  { q: '2 portas, 1 saída. Um guarda só mente, o outro só diz a verdade. Pergunto a um deles: “Qual porta o OUTRO diria que é a saída?” Ele diz: a A. Por onde eu saio?', a: ['Pela B', 'Pela A', 'Tanto faz', 'Não dá para saber'], d: 'Essa resposta sai sempre errada, com qualquer guarda!', seg: 40 }, // 65
  { q: 'Trem fantasma! Pegue os ossos sem bater em nada.', tipo: 'cobra', nivel: 2 }, // 66
  { gera: 'dias', nivel: 2, seg: 25 }, // 67
  { q: 'Qual destes anos NÃO foi bissexto?', a: ['1900', '2000', '2024', '1996'], d: 'Ano que acaba em 00 tem regra especial!', seg: 22 }, // 68
  { gera: 'relogio', nivel: 2, seg: 22 }, // 69
  { q: 'CHEFONA: a Bruxa! Seta VERDE: obedeça! Seta ROXA: vá para o lado CONTRÁRIO!', tipo: 'setas', nivel: 3, chefe: 'bruxa' }, // 70
  { q: 'Qual destes números é primo?', a: ['97', '91', '87', '57'], d: 'Teste dividir por 3 e por 7!', seg: 22 }, // 71
  { gera: 'dados', nivel: 3, seg: 18 }, // 72
  { q: 'Abra a fechadura! Toque quando o ponteiro passar pela marca.', tipo: 'cadeado', nivel: 3 }, // 73
  { q: 'Jogo 2 moedas. Qual é a chance de sair pelo menos UMA cara?', a: ['3 em 4', '1 em 2', '1 em 4', '2 em 3'], d: 'Só falha se saírem duas coroas!', seg: 25 }, // 74
  { q: 'Quantas pessoas preciso juntar para ter CERTEZA de que 2 fazem aniversário no mesmo mês?', a: ['13', '12', '24', '366'], d: 'Os 12 primeiros podem ser todos diferentes!', seg: 25 }, // 75
  { q: 'Estátua! Ande até a porta, mas pare quando o olho abrir.', tipo: 'estatua', nivel: 3, seg: 46 }, // 76
  { gera: 'altura', nivel: 3, seg: 25 }, // 77
  { q: 'O dobro de um número mais a metade dele dá 50. Que número é?', a: ['20', '25', '10', '15'], d: 'Teste cada resposta!', seg: 28 }, // 78
  { gera: 'maior', nivel: 3, seg: 16 }, // 79
  { q: 'CHEFONA: Dona Cida acordou no escuro! Leve o vaga-lume até a saída sem encostar na teia!', tipo: 'fio', nivel: 3, seg: 55, chefe: 'vovo' }, // 80
  { q: 'Quantos QUADRADOS, de todos os tamanhos, tem num jogo da velha fechado, de 3 por 3?', a: ['14', '9', '10', '13'], d: 'Tem pequenos, médios e o grandão!', seg: 28 }, // 81
  { gera: 'sequencia', nivel: 3, seg: 28 }, // 82
  { q: 'Verdade ou mentira? Seja rápido!', tipo: 'verdade', nivel: 3, seg: 42 }, // 83
  { q: 'A poção custava 100 moedas. Subiu 10% e depois baixou 10%. Quanto custa agora?', a: ['99', '100', '101', '90'], d: 'Os 10% de baixar são sobre o preço novo!', seg: 25, arte: 'pocao' }, // 84
  { q: 'Comi metade do bolo, depois metade do que sobrou, depois metade do que sobrou. Quanto RESTOU?', a: ['1/8', '1/6', '1/4', '1/16'], d: 'Corte ao meio 3 vezes!', seg: 28 }, // 85
  { q: 'Labirinto no escuro! Ache a saída antes que a vela apague.', tipo: 'labirinto', nivel: 3, seg: 55 }, // 86
  { gera: 'igual', nivel: 3, seg: 10 }, // 87
  { q: '3 baús. Cada baú tem 3 caixas, e cada caixa tem 3 caixinhas. Contando baús, caixas e caixinhas, quantos são?', a: ['39', '27', '30', '36'], d: 'Conte os três tamanhos!', seg: 30 }, // 88
  { gera: 'memoria', nivel: 3, seg: 7 }, // 89
  { q: 'CHEFONA: a Lua! Voe entre as torres do castelo! Toque para bater as asas.', tipo: 'voa', nivel: 3, chefe: 'lua' }, // 90
  { q: '“Não tenho irmãos, mas o pai deste homem é filho do meu pai.” De quem ele fala?', a: ['Do próprio filho', 'De si mesmo', 'Do próprio pai', 'De um tio'], d: 'O filho único do meu pai sou eu!', seg: 30 }, // 91
  { gera: 'gira', nivel: 3, seg: 12 }, // 92
  { q: 'Trem fantasma! Pegue os ossos sem bater em nada.', tipo: 'cobra', nivel: 3 }, // 93
  { q: 'Às 3h30, qual é o ângulo entre os 2 ponteiros do relógio?', a: ['75 graus', '90 graus', '60 graus', '105 graus'], d: 'O ponteiro das horas também andou!', seg: 30 }, // 94
  { q: 'Quanto dá a soma de todos os números de 1 a 100?', a: ['5.050', '5.000', '10.100', '4.950'], d: '1 + 100, 2 + 99, 3 + 98… são 50 pares!', seg: 35 }, // 95
  { q: 'Órgão assombrado! Toque a cor quando a nota chegar na linha.', tipo: 'ritmo', nivel: 3 }, // 96
  { gera: 'conta', nivel: 3, seg: 16 }, // 97
  { q: 'Quantos minutos tem um dia inteiro?', a: ['1.440', '1.240', '2.400', '3.600'], d: '60 vezes 24!', seg: 20 }, // 98
  { q: 'Esta é a 99! Se você errar AGORA, vai para qual pergunta?', a: ['98', '99', '1', '100'], d: 'Vá lá conferir!', seg: 15 }, // 99
  { q: 'CHEFÃO FINAL: Conde Bigode! Toque nos OSSOS e fuja dos raios.', tipo: 'raios', nivel: 3, chefe: 'gatovamp', ossos: 9 }, // 100
];
const TITULOS = [[0, 'Medroso'], [10, 'Vela Acesa'], [25, 'Amigo do Morcego'], [50, 'Caçador de Fantasmas'], [75, 'Pesadelo do Pesadelo'], [100, 'Luz das Trevas']];
const ELOGIOS = ['Au! Mais uma vela acesa!', 'A escuridão tremeu!', 'O fantasma ficou branco!', 'Que cérebro iluminado!', 'Passou raspando!', 'O gato não acreditou!', 'Coragem de caramelo!', 'Não olhe para trás!'];
const ZOEIRAS = ['Mua-ha-ha!', 'As trevas agradecem!', 'Ouviu o gato rindo?', 'Que susto!', 'Buuu!'];
