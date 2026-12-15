/**
 * As conversas da viagem, escritas à mão, em gauchês de carinho.
 *
 * CONVERSAS: cada região tem um monte de diálogos curtos (1 a 4 falas). O jogo
 *   sorteia um que ainda não saiu naquela partida, então quanto mais, melhor.
 * ROTEIRO: falas que SEMPRE acontecem num ponto fixo da etapa (s, em metros).
 *
 * Regras de tom:
 * - 'quem' é um destes: pai, mae, guri, guria, radio, vo.
 * - Fala curta, de ler de relance a 140 por hora: mire em menos de 70 letras.
 * - A forma mais engraçada: o guri repara, o pai desconversa, a mãe fecha a conta.
 * - Nunca maldade. A família implica um com o outro, mas se gosta.
 * - Nada que dependa de evento que o jogo não tem: ninguém para, ninguém é
 *   multado. Batida, derrapada e motorista brabo têm reação própria, em
 *   reacoes.js: aqui é conversa de estrada.
 * - Piada não se repete entre regiões. Antes de escrever, procure se já existe.
 */

// Conversas sorteadas, por região. O jogo escolhe uma que ainda não saiu.
export const CONVERSAS = {

  // Porto Alegre: saída de casa, sinais, Guaíba, mate, Gre-Nal (sempre de
  // forma equilibrada, ninguém é chamado de nada). A família ainda está inteira
  // e animada, e a mãe ainda está conferindo se deixou o gás ligado.
  cidade: [
    { falas: [
      { quem: 'guri', txt: 'Pai, o sinal ficou verde.' },
      { quem: 'pai', txt: 'Eu sei. Tô respeitando o ritmo da cidade.' },
      { quem: 'mae', txt: 'O ritmo da cidade é buzina, querido.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Por que o Guaíba é marrom?' },
      { quem: 'pai', txt: 'É um rio, filha.' },
      { quem: 'guri', txt: 'É um lago.' },
      { quem: 'mae', txt: 'Nunca resolveram isso. Deixa pra lá.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, aquela chaminé é o Gasômetro?' },
      { quem: 'pai', txt: 'É. Famoso pelo pôr do sol.' },
      { quem: 'guria', txt: 'Cadê o sol?' },
      { quem: 'pai', txt: 'Tá se arrumando, filha.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Alguém serve um mate?' },
      { quem: 'mae', txt: 'Tu tá dirigindo.' },
      { quem: 'pai', txt: 'Mate é o meu combustível. O do Uno é fé.' },
    ] },
    { falas: [
      { quem: 'radio', txt: 'Domingo tem Gre-Nal! A cidade já escolheu lado.' },
      { quem: 'mae', txt: 'E aqui dentro do carro?' },
      { quem: 'pai', txt: 'Neutralidade total.' },
      { quem: 'guri', txt: 'Tu escondeu a camisa no porta-luvas, eu vi.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, tu prefere o Beira-Rio ou a Arena?' },
      { quem: 'pai', txt: 'Eu sou da Suíça, filho.' },
      { quem: 'mae', txt: 'De segunda a sexta.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Será que eu desliguei o ferro?' },
      { quem: 'pai', txt: 'Tu não liga o ferro desde o Natal.' },
      { quem: 'mae', txt: 'Por isso. Vai que ele aprendeu sozinho.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Passei no amarelo!' },
      { quem: 'guri', txt: 'Já tava vermelho faz uma semana.' },
      { quem: 'pai', txt: 'Amarelo velho, filho. Ainda vale.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Tem gente tomando mate em cima da moto.' },
      { quem: 'pai', txt: 'Habilidade gaúcha.' },
      { quem: 'mae', txt: 'Burrice gaúcha.' },
      { quem: 'pai', txt: 'Habilidade com traços de burrice.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Mãe, tô com saudade de casa.' },
      { quem: 'mae', txt: 'A gente saiu faz dez minutos.' },
      { quem: 'guria', txt: 'Eu sei. É muito tempo.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Quantos quilômetros até Floripa?' },
      { quem: 'mae', txt: 'Quatrocentos e sessenta.' },
      { quem: 'pai', txt: 'Muito pouco, na escala do Brasil.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Na volta a gente passa no Mercado Público.' },
      { quem: 'pai', txt: 'Mulher, a gente nem saiu da cidade.' },
      { quem: 'mae', txt: 'Quem planeja a volta nunca se perde.' },
      { quem: 'pai', txt: 'Hm.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Que trânsito tranquilo hoje.' },
      { quem: 'mae', txt: 'A gente tá a doze por hora.' },
      { quem: 'pai', txt: 'Tranquilo, eu disse.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, liga o ar.' },
      { quem: 'pai', txt: 'O ar é a janela.' },
      { quem: 'guri', txt: 'Mas a janela não gela.' },
      { quem: 'pai', txt: 'Gela se tu andar rápido.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Pai, a bagagem do teto tá dançando.' },
      { quem: 'pai', txt: 'É a amarração relaxando.' },
      { quem: 'mae', txt: 'Eu falei pra usar duas cordas.' },
      { quem: 'pai', txt: 'Uma é corda. A outra é fé.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Aquele moço tá correndo atrás do ônibus.' },
      { quem: 'pai', txt: 'É exercício, filha.' },
      { quem: 'guria', txt: 'Ele tá gritando "espera!".' },
      { quem: 'pai', txt: 'Exercício de voz.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Adeus, Porto Alegre. Foi lindo, foi intenso.' },
      { quem: 'guri', txt: 'A gente volta domingo.' },
      { quem: 'pai', txt: 'Foi intenso mesmo assim.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Já avisei a vó que a gente saiu.' },
      { quem: 'guria', txt: 'Ela chorou?' },
      { quem: 'mae', txt: 'Perguntou se a gente já almoçou.' },
      { quem: 'guri', txt: 'A gente tinha acabado de acordar.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Quantas pessoas moram em Porto Alegre?' },
      { quem: 'pai', txt: 'Uns um milhão e meio.' },
      { quem: 'guria', txt: 'E todas tão na nossa frente?' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Olha o motoboy! Passou entre nós e o ônibus!' },
      { quem: 'pai', txt: 'Motoboy tem GPS na alma.' },
      { quem: 'mae', txt: 'E fé em Deus.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Respirem fundo. Cheiro de Porto Alegre.' },
      { quem: 'guri', txt: 'Cheiro de ônibus.' },
      { quem: 'pai', txt: 'É o que eu disse.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, por que tem tanto semáforo?' },
      { quem: 'pai', txt: 'Pra gente aprender paciência.' },
      { quem: 'guri', txt: 'E funciona?' },
      { quem: 'pai', txt: 'Eu ainda tô aprendendo.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Essa é a rua mais bonita de Porto Alegre.' },
      { quem: 'mae', txt: 'Tu fala isso de todas.' },
      { quem: 'pai', txt: 'Todas são.' },
    ] },
  ],

  // Pare-e-siga. O tédio é o personagem: o guri conta carros, a guria pergunta
  // "falta muito", o pai finge que está tudo sob controle e a mãe cobra.
  engarrafamento: [
    { falas: [
      { quem: 'guri', txt: 'Contei duzentos carros vermelhos.' },
      { quem: 'pai', txt: 'E o nosso?' },
      { quem: 'guri', txt: 'O nosso eu não conto. Eu moro nele.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Quando a gente chega?' },
      { quem: 'pai', txt: 'Já já.' },
      { quem: 'guria', txt: 'Tu falou isso faz uma hora.' },
      { quem: 'pai', txt: 'E continua verdade. O já já é elástico.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Que calor.' },
      { quem: 'pai', txt: 'Abre mais a janela.' },
      { quem: 'mae', txt: 'Pai, é uma janela, não uma sanfona.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'O adesivo da Kombi diz: Deus é fiel.' },
      { quem: 'pai', txt: 'Fiel é ele. O trânsito é outra história.' },
    ] },
    { falas: [
      { quem: 'radio', txt: 'Dica do trânsito: evite a BR-116.' },
      { quem: 'pai', txt: 'Ótimo conselho. Chegou bem na hora.' },
      { quem: 'guri', txt: 'A gente tá na 116?' },
      { quem: 'mae', txt: 'A gente tá em todas, filho.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Aqui só tem carro prata, branco e preto.' },
      { quem: 'pai', txt: 'Tu tá fazendo pesquisa?' },
      { quem: 'guri', txt: 'Tô fazendo tédio.' },
    ] },
    { falas: [
      { quem: 'guria', txt: '♪ Cai, cai, balão, cai, cai, balão...' },
      { quem: 'pai', txt: 'Filha, por favor.' },
      { quem: 'mae', txt: 'Deixa, ela tá distraída.' },
      { quem: 'pai', txt: 'Eu também queria ficar distraído.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Minha perna esquerda já fez três mil quilômetros.' },
      { quem: 'mae', txt: 'A gente andou oito.' },
      { quem: 'pai', txt: 'Em metros de embreagem, foram três mil.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Aquele cachorro tá com a cabeça pra fora! Posso?' },
      { quem: 'pai', txt: 'Tu é gente, filha.' },
      { quem: 'guria', txt: 'Gente que gosta de vento.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Tem atalho por dentro do bairro.' },
      { quem: 'pai', txt: 'Eu sou homem de fila, não de atalho.' },
      { quem: 'mae', txt: 'Em 2019 tu era de atalho. Chegamos dois dias depois.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'De bicicleta a gente já tinha chegado.' },
      { quem: 'pai', txt: 'Em Floripa?' },
      { quem: 'guri', txt: 'Na esquina.' },
      { quem: 'pai', txt: 'Aí sim.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Mãe, descasca a bergamota?' },
      { quem: 'mae', txt: 'Pronto, descascada.' },
      { quem: 'guria', txt: 'Agora tô sem fome.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Buzina não adianta.' },
      { quem: 'guri', txt: 'Então por que tu buzina?' },
      { quem: 'pai', txt: 'Pra desabafar.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'A cinco por hora, a gente chega em noventa e duas horas.' },
      { quem: 'pai', txt: 'Não conta isso na frente da tua irmã.' },
      { quem: 'guria', txt: 'Eu ouvi.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Aquele carro tá com o pisca ligado faz meia hora.' },
      { quem: 'pai', txt: 'Tá pensando em virar.' },
      { quem: 'mae', txt: 'Tá pensando na vida.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Aquele moço a pé tá ganhando da gente!' },
      { quem: 'pai', txt: 'Ele não tem mala, nem Uno.' },
      { quem: 'mae', txt: 'Nem família.' },
      { quem: 'pai', txt: 'Isso explica a velocidade.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Se eu soubesse, saía de madrugada.' },
      { quem: 'mae', txt: 'Eu falei ontem.' },
      { quem: 'pai', txt: 'Eu escutei. Só não concordei.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Todo mundo aqui tá indo pra praia?' },
      { quem: 'pai', txt: 'Parece que sim.' },
      { quem: 'guria', txt: 'Então a fila é a primeira praia.' },
      { quem: 'mae', txt: 'Sem o mar.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'O Trensurb passou a gente de novo.' },
      { quem: 'guria', txt: 'Dá pra gente pegar ele?' },
      { quem: 'pai', txt: 'E deixar o Uno aqui?' },
      { quem: 'mae', txt: 'Não seria má ideia.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'O caminhão da frente é tão grande que dá sombra.' },
      { quem: 'pai', txt: 'Aproveita. É ar-condicionado grátis.' },
      { quem: 'mae', txt: 'Ar-condicionado do povo.' },
    ] },
  ],

  // Canoas e Cachoeirinha: pista estreita, cone que já faz parte da família,
  // obra que "termina em breve" há décadas. O pai defende o asfalto.
  avenida: [
    { falas: [
      { quem: 'guri', txt: 'Esse cone tá aqui desde a minha primeira viagem.' },
      { quem: 'pai', txt: 'Ele é veterano.' },
      { quem: 'mae', txt: 'Já devia ter se aposentado.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Isso foi uma cratera?' },
      { quem: 'pai', txt: 'Foi um buraco.' },
      { quem: 'guri', txt: 'Deu eco.' },
      { quem: 'mae', txt: 'O Uno suspirou.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Lombada à frente. Segurem!' },
      { quem: 'guria', txt: 'Já tô segurando.' },
      { quem: 'mae', txt: 'Segurando o quê?' },
      { quem: 'guria', txt: 'A bolacha.' },
    ] },
    { falas: [
      { quem: 'radio', txt: 'Obras na avenida, previsão de término: em breve.' },
      { quem: 'pai', txt: 'Em breve é o que dizem desde que o Uno era zero.' },
      { quem: 'mae', txt: 'E eu ainda era solteira.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'O ônibus tá quase encostando em nós!' },
      { quem: 'pai', txt: 'Ele tá cumprimentando.' },
      { quem: 'mae', txt: 'Com o retrovisor.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Que pista apertada.' },
      { quem: 'mae', txt: 'É o caminhão que tá largo.' },
      { quem: 'guri', txt: 'Ou o Uno que tá com medo.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Os cones mudaram de lugar!' },
      { quem: 'pai', txt: 'Eles se mexem. Faz parte da obra.' },
      { quem: 'guri', txt: 'Então a obra nunca termina porque eles fogem?' },
      { quem: 'pai', txt: 'Exato.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'O moço de colete laranja tá dormindo em pé.' },
      { quem: 'pai', txt: 'Tá em pausa.' },
      { quem: 'guri', txt: 'Em pé?' },
      { quem: 'pai', txt: 'É o nível avançado.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Uma placa diz DESVIO e a outra diz SEM DESVIO.' },
      { quem: 'pai', txt: 'É pra confundir o inimigo.' },
      { quem: 'mae', txt: 'O inimigo somos nós.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Fecha o vidro, tá levantando pó.' },
      { quem: 'guri', txt: 'Já tô com gosto de cimento.' },
      { quem: 'pai', txt: 'É sal mineral. Faz bem.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Por que Cachoeirinha? Cadê a cachoeira?' },
      { quem: 'pai', txt: 'É pequena.' },
      { quem: 'guri', txt: 'Onde?' },
      { quem: 'pai', txt: 'Tá em obra.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'A estrada parece a colcha da vó.' },
      { quem: 'mae', txt: 'A colcha da vó é macia.' },
      { quem: 'pai', txt: 'A estrada tem personalidade.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'O moço atravessou sem olhar!' },
      { quem: 'pai', txt: 'Aqui pedestre tem fé.' },
      { quem: 'mae', txt: 'Aqui pedestre tem pressa.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Aquele caminhão tá jogando pedrinha!' },
      { quem: 'pai', txt: 'É pro asfalto.' },
      { quem: 'mae', txt: 'Tá indo pro parabrisa.' },
      { quem: 'pai', txt: 'Pro parabrisa também, na verdade.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'O moço sentado na calçada tá tomando mate.' },
      { quem: 'pai', txt: 'Aquele é o dono da obra.' },
      { quem: 'mae', txt: 'Fiscalizando, de cuia na mão.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Tá vendo? Asfalto novinho.' },
      { quem: 'guri', txt: 'Tá com um buraco.' },
      { quem: 'pai', txt: 'Novinho também.' },
    ] },
  ],

  // Canoas: BR-116 parada, aeroporto do lado, avião baixando em cima da
  // estrada, o Trensurb passando a gente, caminhão por todo lado. A família
  // olha o avião com inveja e o pai defende a estrada.
  canoas: [
    { falas: [
      { quem: 'guri', txt: 'Avião! Tá passando baixinho em cima da gente!' },
      { quem: 'guria', txt: 'Ele vai pra Floripa?' },
      { quem: 'pai', txt: 'Vai. E chega antes.' },
      { quem: 'mae', txt: 'Com menos curva errada.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Por que o avião não cai?' },
      { quem: 'pai', txt: 'Porque ele acredita.' },
      { quem: 'guri', txt: 'É por causa da asa.' },
      { quem: 'pai', txt: 'A asa acredita.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'O trem passou a gente de novo.' },
      { quem: 'pai', txt: 'Ele tem trilho só pra ele.' },
      { quem: 'mae', txt: 'E não erra a saída.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Pai, na volta a gente pode ir de avião?' },
      { quem: 'pai', txt: 'E perder tudo isso?' },
      { quem: 'mae', txt: 'Tudo isso o quê?' },
      { quem: 'pai', txt: 'A experiência.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Aquele avião em cima da coluna não voa mais?' },
      { quem: 'pai', txt: 'Aposentou. Agora só posa pra foto.' },
      { quem: 'mae', txt: 'Que nem tu na praia.' },
    ] },
    { falas: [
      { quem: 'radio', txt: 'Aeroporto informa: voo pra Florianópolis no horário.' },
      { quem: 'guri', txt: 'Eles chegam em quarenta minutos.' },
      { quem: 'pai', txt: 'Mas não viram a Lagoa dos Patos.' },
      { quem: 'mae', txt: 'Ninguém devia ter visto.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Quanto caminhão!' },
      { quem: 'guri', txt: 'Contei trinta e um.' },
      { quem: 'pai', txt: 'É a BR-116. Ela é deles, a gente só visita.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Quantas pistas tem essa estrada?' },
      { quem: 'pai', txt: 'Três pra lá, três pra cá.' },
      { quem: 'guri', txt: 'E nenhuma andando.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Aquele avião tá parado no ar?' },
      { quem: 'pai', txt: 'É ilusão. Ele tá rápido e a gente tá devagar.' },
      { quem: 'mae', txt: 'Mais a gente.' },
    ] },
  ],

  // Freeway: rápido, cheio, todo mundo indo pra praia no mesmo dia. Caminhão,
  // pedágio, ultrapassagem. O Uno acredita que é um carro esportivo.
  freeway: [
    { falas: [
      { quem: 'pai', txt: 'Vou ultrapassar esse caminhão.' },
      { quem: 'mae', txt: 'Com calma, amor.' },
      { quem: 'guri', txt: 'O Uno tá gemendo.' },
      { quem: 'pai', txt: 'É o som da vitória.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, quanto foi o pedágio?' },
      { quem: 'mae', txt: 'Dezessete e cinquenta.' },
      { quem: 'pai', txt: 'É quase um Uno.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Todo mundo tá indo pra praia!' },
      { quem: 'pai', txt: 'É época.' },
      { quem: 'guri', txt: 'Quem sobrou em Porto Alegre?' },
      { quem: 'mae', txt: 'Quem trabalha. E o Laçador.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'O caminhão tem um adesivo: "Se tá lendo isso, eu tô na frente."' },
      { quem: 'pai', txt: 'Por pouco tempo.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, o ponteiro passou do cento e quarenta!' },
      { quem: 'pai', txt: 'É o vento empurrando.' },
      { quem: 'mae', txt: 'Que vento?' },
      { quem: 'pai', txt: 'O que me quer bem.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Por que tem tantas faixas?' },
      { quem: 'pai', txt: 'Pra gente escolher.' },
      { quem: 'guri', txt: 'E tu escolheu a mais lenta.' },
      { quem: 'pai', txt: 'A mais confortável.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'O ônibus de excursão nos passou!' },
      { quem: 'pai', txt: 'Motor de ônibus.' },
      { quem: 'guri', txt: 'A gente tem de liquidificador.' },
      { quem: 'pai', txt: 'De liquidificador turbinado.' },
    ] },
    { falas: [
      { quem: 'radio', txt: 'Freeway com fluxo intenso rumo ao litoral.' },
      { quem: 'guri', txt: 'Rumo ao litoral é a gente.' },
      { quem: 'pai', txt: 'Somos parte do fluxo.' },
      { quem: 'mae', txt: 'Somos o entupimento.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Placa: Osório, oitenta quilômetros.' },
      { quem: 'guria', txt: 'É longe?' },
      { quem: 'pai', txt: 'É perto.' },
      { quem: 'mae', txt: 'Tudo é perto pra quem dirige.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Aquele carro tem um colchão amarrado no teto.' },
      { quem: 'pai', txt: 'É previdente.' },
      { quem: 'guria', txt: 'Ele vai dormir lá em cima?' },
      { quem: 'mae', txt: 'Onde der.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'O moço do lado tá cantando alto!' },
      { quem: 'pai', txt: 'Alegria de estrada.' },
      { quem: 'guri', txt: 'É funk.' },
      { quem: 'pai', txt: 'Alegria de estrada de outra geração.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Essa estrada eu conheço de olho fechado.' },
      { quem: 'mae', txt: 'Abre agora.' },
      { quem: 'pai', txt: 'Foi força de expressão.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Caminhão de melancia! Quero uma!' },
      { quem: 'pai', txt: 'A gente tá a cento e dez.' },
      { quem: 'guria', txt: 'Então pede com educação.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Esse Uno nasceu pra freeway.' },
      { quem: 'mae', txt: 'Tá tremendo todo.' },
      { quem: 'pai', txt: 'É emoção.' },
      { quem: 'mae', txt: 'Na roda da frente.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Na freeway, quem tá na esquerda manda.' },
      { quem: 'guri', txt: 'Então o ônibus manda?' },
      { quem: 'pai', txt: 'O ônibus acha que manda.' },
      { quem: 'mae', txt: 'E manda.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, o velocímetro diz oitenta.' },
      { quem: 'pai', txt: 'O velocímetro é pessimista.' },
      { quem: 'mae', txt: 'Eu sou a realista.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'O carro do lado tem uma família igual a nossa.' },
      { quem: 'guri', txt: 'Eles também tão discutindo?' },
      { quem: 'mae', txt: 'Toda família de estrada discute.' },
      { quem: 'pai', txt: 'É tradição.' },
    ] },
  ],

  // Cachoeirinha e Gravataí: avenida, fábrica, caminhão. O pai finalmente
  // está no caminho certo e não para de lembrar disso.
  cachoeirinha: [
    { falas: [
      { quem: 'pai', txt: 'Viu? Agora tá certo.' },
      { quem: 'mae', txt: 'Agora.' },
      { quem: 'pai', txt: 'O importante é o agora.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Quanto carro sai dessa fábrica por dia?' },
      { quem: 'pai', txt: 'Uns mil.' },
      { quem: 'guri', txt: 'E todos são mais novos que o nosso.' },
      { quem: 'pai', txt: 'Mas nenhum tem a nossa história.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Esse caminhão tá carregando carros?' },
      { quem: 'guri', txt: 'É a cegonha!' },
      { quem: 'guria', txt: 'Então os carros nascem de cegonha.' },
      { quem: 'mae', txt: 'Mais ou menos isso.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Liga pra tua mãe e avisa que a gente já saiu de Porto Alegre.' },
      { quem: 'pai', txt: 'Faz três horas que a gente saiu.' },
      { quem: 'mae', txt: 'De verdade, agora.' },
    ] },
    { falas: [
      { quem: 'vo', txt: 'Alô? Vocês já tão na praia?' },
      { quem: 'mae', txt: 'Em Cachoeirinha, mãe.' },
      { quem: 'vo', txt: 'Cachoeirinha tem praia?' },
      { quem: 'pai', txt: 'Hoje tudo tem praia.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Por que chama Cachoeirinha se não tem cachoeira?' },
      { quem: 'pai', txt: 'Tinha uma pequenininha.' },
      { quem: 'guri', txt: 'E onde tá?' },
      { quem: 'pai', txt: 'Foi pra praia também.' },
    ] },
    { falas: [
      { quem: 'radio', txt: 'Trânsito lento na saída de Gravataí. Paciência, motorista.' },
      { quem: 'pai', txt: 'Paciência eu tenho. O Uno é que não.' },
    ] },
  ],

  // Osório: vento, cata-vento gigante, morro com parapente. A fome bate.
  osorio: [
    { falas: [
      { quem: 'guria', txt: 'Os cata-ventos tão dando tchau!' },
      { quem: 'guri', txt: 'Eles giram com o vento.' },
      { quem: 'guria', txt: 'Então o vento tá dando tchau.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Quanto mede um cata-vento desses?' },
      { quem: 'pai', txt: 'Uns cem metros.' },
      { quem: 'guri', txt: 'Mais alto que o Gasômetro?' },
      { quem: 'mae', txt: 'Mais alto e mais útil.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Tô com fome.' },
      { quem: 'mae', txt: 'Já, já a gente para em Maquiné.' },
      { quem: 'guria', txt: 'Já, já é quanto?' },
      { quem: 'pai', txt: 'É um já e mais um já.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'O carro tá balançando.' },
      { quem: 'pai', txt: 'É o vento de Osório.' },
      { quem: 'mae', txt: 'Segura firme o volante.' },
      { quem: 'pai', txt: 'Eu e o vento somos amigos.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Mãe, eu quero ir voar no morro.' },
      { quem: 'mae', txt: 'Quando tiver dezoito.' },
      { quem: 'guria', txt: 'E o pai pode?' },
      { quem: 'mae', txt: 'O pai nem com cinquenta.' },
    ] },
    { falas: [
      { quem: 'radio', txt: 'Ventos de quarenta quilômetros por hora no litoral norte.' },
      { quem: 'guri', txt: 'Mais rápido que a gente na volta de Porto Alegre.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Que horas são?' },
      { quem: 'pai', txt: 'Hora de almoçar em Maquiné.' },
      { quem: 'mae', txt: 'Foi a primeira coisa certa que tu disse hoje.' },
    ] },
  ],

  // Coxilhas, gado, silêncio. Tudo é verde e devagar, a família relaxa. O pai
  // fica filosófico e a mãe fica sonhadora. Bicho e árvore falam mais que gente.
  campo: [
    { falas: [
      { quem: 'guri', txt: 'As vacas tão todas olhando pro mesmo lado.' },
      { quem: 'pai', txt: 'Elas sabem de algo.' },
      { quem: 'mae', txt: 'É o sol, filho.' },
      { quem: 'pai', txt: 'É o sol. Ou elas sabem de algo.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Os cata-ventos sabem que dão luz pra gente?' },
      { quem: 'pai', txt: 'Acho que não.' },
      { quem: 'guria', txt: 'Então a gente devia agradecer.' },
      { quem: 'pai', txt: 'Obrigado, cata-vento!' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Que verde bonito.' },
      { quem: 'pai', txt: 'É pasto.' },
      { quem: 'mae', txt: 'Pra mim é verde bonito.' },
      { quem: 'pai', txt: 'Pra vaca também.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Pai, que barulho é esse?' },
      { quem: 'pai', txt: 'Silêncio.' },
      { quem: 'guria', txt: 'Tá muito alto.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Esse campo parece o do vô, o do touro bravo.' },
      { quem: 'pai', txt: 'Não era bravo, era mal-humorado.' },
      { quem: 'guri', txt: 'Ele correu atrás de ti.' },
      { quem: 'pai', txt: 'Foi um mal-entendido.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Cheiro de bala de menta!' },
      { quem: 'mae', txt: 'É eucalipto. Só coala come.' },
      { quem: 'guria', txt: 'Mãe, eu sou coala.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Aquele passarinho tá gritando comigo.' },
      { quem: 'pai', txt: 'É o quero-quero.' },
      { quem: 'guri', txt: 'Ele não gosta de mim.' },
      { quem: 'pai', txt: 'Ele não gosta de ninguém. Defende o ninho.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Aquele cavalo tá correndo mais que a gente!' },
      { quem: 'pai', txt: 'O Uno tem cinquenta cavalos.' },
      { quem: 'guri', txt: 'Mas o dele tá inteiro.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, as coxilhas parecem ondas.' },
      { quem: 'pai', txt: 'É o mar de campo.' },
      { quem: 'guria', txt: 'Então a gente tá de barco?' },
      { quem: 'mae', txt: 'De Uno. Que enjoa igual.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pra que tanta cerca?' },
      { quem: 'pai', txt: 'Pra vaca não viajar sem avisar.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Tô sentindo cheiro de churrasco.' },
      { quem: 'guri', txt: 'Eu também. De costela.' },
      { quem: 'pai', txt: 'Gente, é lareira.' },
      { quem: 'mae', txt: 'Lareira de costela, então.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Nuvens caíram no campo!' },
      { quem: 'guri', txt: 'São ovelhas.' },
      { quem: 'guria', txt: 'Nuvens que balem.' },
      { quem: 'pai', txt: 'Nuvens com lã.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Isso é o Rio Grande de verdade.' },
      { quem: 'mae', txt: 'Tu fala isso em toda reta.' },
      { quem: 'pai', txt: 'Em toda reta bonita.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Essa reta nunca acaba.' },
      { quem: 'pai', txt: 'Aproveita.' },
      { quem: 'guri', txt: 'Já aproveitei duas retas.' },
      { quem: 'pai', txt: 'Tem mais.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Eu ia adorar morar num lugar assim.' },
      { quem: 'pai', txt: 'Peão acorda às quatro da manhã.' },
      { quem: 'mae', txt: 'Aí eu fico só com a paisagem.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Por que só tem uma árvore ali?' },
      { quem: 'pai', txt: 'É um umbu. Mora sozinho.' },
      { quem: 'guria', txt: 'Coitado.' },
      { quem: 'pai', txt: 'Ele gosta. Fica com a sombra toda.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'O moço de chapéu tá parado faz uma hora!' },
      { quem: 'pai', txt: 'É espantalho, filha.' },
      { quem: 'mae', txt: 'O único que trabalha sem reclamar.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Que barulho é esse?' },
      { quem: 'pai', txt: 'Cigarras.' },
      { quem: 'guri', txt: 'Elas estão reclamando de quê?' },
      { quem: 'mae', txt: 'Do calor. Igualzinho teu pai.' },
    ] },
  ],

  // Viamão, a curva errada: terra, poeira, barril pegando fogo, Mad Max.
  // O pai segue convicto de que é atalho, e quanto pior fica a paisagem,
  // mais firme ele fica. A mãe e o guri vão descrevendo o óbvio.
  deserto: [
    { falas: [
      { quem: 'guri', txt: 'Por que tem um cacto no Rio Grande do Sul?' },
      { quem: 'pai', txt: 'O Rio Grande é grande.' },
      { quem: 'mae', txt: 'Mas não tanto assim.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Aquele barril tá pegando fogo!' },
      { quem: 'pai', txt: 'É uma lareira urbana.' },
      { quem: 'guri', txt: 'No meio do nada?' },
      { quem: 'pai', txt: 'Por isso, é minimalista.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Faz uma hora que não vejo ninguém.' },
      { quem: 'pai', txt: 'Estrada exclusiva.' },
      { quem: 'mae', txt: 'Estrada esquecida.' },
      { quem: 'pai', txt: 'Estrada reservada.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Esse atalho vai pra onde?' },
      { quem: 'pai', txt: 'Pra frente.' },
      { quem: 'mae', txt: 'Todo caminho vai.' },
      { quem: 'pai', txt: 'Esse vai mais.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Isso aqui parece o Mad Max.' },
      { quem: 'pai', txt: 'Quem?' },
      { quem: 'guri', txt: 'O filme do deserto com carro pegando fogo.' },
      { quem: 'mae', txt: 'Tu tá dentro de um.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Aquela caveira de vaca na cerca é um aviso.' },
      { quem: 'pai', txt: 'É decoração regional.' },
      { quem: 'mae', txt: 'Decoração que diz: volta.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'A poeira entrou até no meu mate.' },
      { quem: 'pai', txt: 'Dá gosto de terra.' },
      { quem: 'mae', txt: 'Dá gosto de arrependimento.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'O mapa não mostra nada aqui.' },
      { quem: 'pai', txt: 'O mapa é conservador.' },
      { quem: 'mae', txt: 'O mapa tá certo. Aqui não tem nada.' },
      { quem: 'pai', txt: 'Tem eu.' },
    ] },
    { falas: [
      { quem: 'radio', txt: 'Bom dia... zzzk... sol... zzzk... céu aber... zzzk...' },
      { quem: 'guri', txt: 'O rádio tá com medo.' },
      { quem: 'pai', txt: 'É sinal fraco.' },
      { quem: 'mae', txt: 'É sinal de alerta.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Pai, tô com medo.' },
      { quem: 'pai', txt: 'Do quê?' },
      { quem: 'guria', txt: 'Da paisagem.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, aquilo é uma duna?' },
      { quem: 'pai', txt: 'Tá vendo? A praia já tá chegando.' },
      { quem: 'mae', txt: 'Isso é terra, não é areia.' },
      { quem: 'pai', txt: 'Terra de praia.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Passou uma bola de mato rolando!' },
      { quem: 'pai', txt: 'Natureza nômade.' },
      { quem: 'mae', txt: 'Isso é coisa do Texas.' },
      { quem: 'pai', txt: 'Globalização.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'O urubu tá voando em círculo em cima da gente.' },
      { quem: 'pai', txt: 'Ele gosta do Uno.' },
      { quem: 'mae', txt: 'Ele tá apostando no motor.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Eu conheço essa estrada.' },
      { quem: 'guri', txt: 'Quando tu veio aqui?' },
      { quem: 'pai', txt: 'Num sonho.' },
      { quem: 'mae', txt: 'Foi um pesadelo.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Tem uma cadeira sozinha no meio do nada.' },
      { quem: 'mae', txt: 'Deve ser de alguém que errou o caminho.' },
      { quem: 'pai', txt: 'Ou de alguém que tá descansando.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, a estrada acabou!' },
      { quem: 'pai', txt: 'Ela só tá em outra fase.' },
      { quem: 'mae', txt: 'De terra.' },
      { quem: 'pai', txt: 'De raiz.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'O Uno nasceu pra isso.' },
      { quem: 'mae', txt: 'Pra deserto?' },
      { quem: 'pai', txt: 'Pra aventura.' },
      { quem: 'guri', txt: 'Ele tá com cara de quem queria ficar na garagem.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Perdi o sinal do celular.' },
      { quem: 'pai', txt: 'Ótimo, sem interrupção.' },
      { quem: 'mae', txt: 'E se a vó ligar?' },
      { quem: 'pai', txt: 'A gente tem uma desculpa.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'O moço da torre tá nos olhando de binóculo.' },
      { quem: 'pai', txt: 'Ele é do turismo.' },
      { quem: 'mae', txt: 'Turismo sério.' },
      { quem: 'pai', txt: 'Muito sério.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Pai, onde estão as pessoas?' },
      { quem: 'pai', txt: 'Em casa.' },
      { quem: 'guria', txt: 'Aqui só tem terra.' },
      { quem: 'mae', txt: 'Elas são espertas.' },
    ] },
  ],

  // Maquiné: serra, mata, curva atrás de curva. A guria enjoa, o ouvido tampa,
  // o Uno sofre na subida com dignidade. É o trecho do ar fresco e dos nervos.
  serra: [
    { falas: [
      { quem: 'guria', txt: 'Pai, eu vou passar mal.' },
      { quem: 'pai', txt: 'Olha pra frente, filha.' },
      { quem: 'guria', txt: 'Eu olhei. A frente tá girando.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Quantas curvas tem essa serra?' },
      { quem: 'pai', txt: 'Umas cem.' },
      { quem: 'guri', txt: 'Eu contei dezessete.' },
      { quem: 'pai', txt: 'Pareceram cem.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Meu ouvido tampou.' },
      { quem: 'pai', txt: 'Engole.' },
      { quem: 'guri', txt: 'Tô engolindo desde o último morro.' },
      { quem: 'mae', txt: 'Chupa uma bala.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Vai, Uno, tu consegue.' },
      { quem: 'mae', txt: 'Ele tá a quinze por hora.' },
      { quem: 'pai', txt: 'Quinze com dignidade.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Respira esse ar, gente.' },
      { quem: 'guri', txt: 'Tô respirando.' },
      { quem: 'guria', txt: 'Tô tentando não vomitar.' },
      { quem: 'mae', txt: 'Respira com cuidado.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, tem bananal!' },
      { quem: 'pai', txt: 'Banana de Maquiné é famosa.' },
      { quem: 'mae', txt: 'Famosa por quê?' },
      { quem: 'pai', txt: 'Por ser banana.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Que nuvem baixa!' },
      { quem: 'pai', txt: 'A gente é que tá alto.' },
      { quem: 'guria', txt: 'Então a gente tá no céu?' },
      { quem: 'mae', txt: 'Se o Uno aguentar.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Devagar nessa curva.' },
      { quem: 'pai', txt: 'Eu tô devagar.' },
      { quem: 'mae', txt: 'Tu tá a sessenta.' },
      { quem: 'pai', txt: 'Pra curva fechada, é devagar.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Hora do mate.' },
      { quem: 'mae', txt: 'Em curva?' },
      { quem: 'pai', txt: 'Eu sei dirigir com uma mão.' },
      { quem: 'mae', txt: 'Eu sei rezar com duas.' },
    ] },
    { falas: [
      { quem: 'guria', txt: '♪ A roda do Uno gira, gira, gira...' },
      { quem: 'pai', txt: 'Ela tá cantando de novo.' },
      { quem: 'mae', txt: 'Enjoada e cantando. É um milagre.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Será que tem onça?' },
      { quem: 'pai', txt: 'Tem. Mas é tímida.' },
      { quem: 'guri', txt: 'Vou olhar pela janela.' },
      { quem: 'mae', txt: 'Fecha a janela.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'As árvores se encontram em cima da estrada.' },
      { quem: 'pai', txt: 'É um túnel verde.' },
      { quem: 'guria', txt: 'Dá medo.' },
      { quem: 'mae', txt: 'Dá vontade de ficar.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'O ciclista passou a gente na subida!' },
      { quem: 'pai', txt: 'Eu deixei.' },
      { quem: 'guri', txt: 'Ele nem pediu licença.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'A gente tá a quantos metros de altura?' },
      { quem: 'pai', txt: 'Uns trezentos.' },
      { quem: 'guri', txt: 'É muito?' },
      { quem: 'pai', txt: 'Pro Uno é um Everest.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'A placa diz: curva perigosa.' },
      { quem: 'pai', txt: 'Todas as curvas são.' },
      { quem: 'mae', txt: 'Então bota a placa nas retas.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Tá um cheiro estranho vindo do motor.' },
      { quem: 'pai', txt: 'É o Uno pensando.' },
      { quem: 'guri', txt: 'Pensando em quê?' },
      { quem: 'pai', txt: 'Na descida.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Tem uma fila de carros atrás da gente.' },
      { quem: 'pai', txt: 'Tão admirando o Uno.' },
      { quem: 'mae', txt: 'Tão com pressa.' },
      { quem: 'pai', txt: 'Admirando com pressa.' },
    ] },
  ],

  // Tramandaí até Torres: cheiro de mar, protetor solar, areia em tudo, a briga
  // pela cama de cima. A viagem virou férias e o pai está de bom humor.
  litoral: [
    { falas: [
      { quem: 'guria', txt: 'Tô sentindo cheiro de mar!' },
      { quem: 'guri', txt: 'Eu tô sentindo cheiro de sanduíche.' },
      { quem: 'mae', txt: 'Os dois tão certos.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Passa protetor.' },
      { quem: 'guria', txt: 'Já passei.' },
      { quem: 'mae', txt: 'Quando?' },
      { quem: 'guria', txt: 'Em Gravataí.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Eu quero a cama de cima do beliche!' },
      { quem: 'guria', txt: 'Eu também!' },
      { quem: 'pai', txt: 'Decidam como adultos.' },
      { quem: 'mae', txt: 'Quem brigar dorme no chão.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Esse ano ninguém entra no carro com areia.' },
      { quem: 'mae', txt: 'Ainda tem a do ano passado.' },
      { quem: 'pai', txt: 'Aquela é de estimação.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Olha a gaivota!' },
      { quem: 'guri', txt: 'É um albatroz.' },
      { quem: 'guria', txt: 'É uma gaivota.' },
      { quem: 'pai', txt: 'Ninguém aqui sabe.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Toda a vizinhança tá aqui.' },
      { quem: 'mae', txt: 'Parece Porto Alegre de chinelo.' },
      { quem: 'pai', txt: 'Sem ônibus.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'A água de Tramandaí é marrom!' },
      { quem: 'pai', txt: 'É o rio encontrando o mar.' },
      { quem: 'guri', txt: 'Eles estão brigando?' },
      { quem: 'pai', txt: 'Estão se conhecendo.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Quero ser sereia.' },
      { quem: 'mae', txt: 'Tu vai ser.' },
      { quem: 'guria', txt: 'Mas eu tenho medo do mar.' },
      { quem: 'mae', txt: 'Então tu vai ser sereia de piscina.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Vai ter pastel de praia?' },
      { quem: 'pai', txt: 'Vai.' },
      { quem: 'mae', txt: 'Aquele com gosto de areia.' },
      { quem: 'pai', txt: 'Areia é tempero local.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Aquele moço levou a prancha de surf na bicicleta!' },
      { quem: 'pai', txt: 'É talento.' },
      { quem: 'mae', txt: 'É teimosia.' },
      { quem: 'pai', txt: 'Talento teimoso.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Vi o mar! Uma faixa azul enorme!' },
      { quem: 'pai', txt: 'Isso aí é um outdoor.' },
      { quem: 'guri', txt: 'Era azul.' },
      { quem: 'mae', txt: 'De cerveja.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Dá pra subir a duna com o Uno?' },
      { quem: 'pai', txt: 'Não.' },
      { quem: 'guri', txt: 'Ele nem sobe lombada.' },
      { quem: 'pai', txt: 'Sobe com respeito.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Pai, por que as pedras de Torres são tão grandes?' },
      { quem: 'pai', txt: 'É Torres.' },
      { quem: 'guria', txt: 'Tem rei?' },
      { quem: 'pai', txt: 'Tem turista.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Já vim de sunga por baixo.' },
      { quem: 'pai', txt: 'Isso é planejamento.' },
      { quem: 'mae', txt: 'Isso é assadeira.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'A maresia come lataria.' },
      { quem: 'pai', txt: 'Esse Uno já enferrujou o que tinha pra enferrujar.' },
    ] },
    { falas: [
      { quem: 'radio', txt: '♪ ...e o litoral norte amanhece de céu de brigadeiro ♪' },
      { quem: 'guri', txt: 'Céu de brigadeiro? Eu quero um.' },
      { quem: 'pai', txt: 'É o céu sem nuvem, filho.' },
      { quem: 'guri', txt: 'Então eu quero o outro.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, na praia tem fliperama?' },
      { quem: 'pai', txt: 'Tem. Primeiro o mar.' },
      { quem: 'guri', txt: 'O mar não aceita ficha.' },
      { quem: 'pai', txt: 'Por isso é de graça.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Lembraram das toalhas?' },
      { quem: 'mae', txt: 'De duas.' },
      { quem: 'pai', txt: 'Somos em quatro.' },
      { quem: 'mae', txt: 'Então tu divide com o mar.' },
    ] },
  ],

  // Depois do almoço, na planície da Lagoa dos Quadros: barriga cheia, sono,
  // enjoo de sobremesa. Ninguém tem pressa, menos o guri.
  quadros: [
    { falas: [
      { quem: 'guri', txt: 'Pai, tô com sono de pastel.' },
      { quem: 'pai', txt: 'Isso é digestão.' },
      { quem: 'mae', txt: 'Isso é o terceiro pastel.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Tô enjoada.' },
      { quem: 'mae', txt: 'Foi a curva ou o sorvete?' },
      { quem: 'guria', txt: 'Foi a curva com o sorvete dentro.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Depois do almoço o Uno anda melhor.' },
      { quem: 'mae', txt: 'Tu é que tá mais calmo.' },
      { quem: 'pai', txt: 'Ele sente o cheiro da praia.' },
    ] },
    { falas: [
      { quem: 'radio', txt: '♪ ...trânsito bom na BR-101 nesta tarde... ♪' },
      { quem: 'pai', txt: 'Viu? Até o rádio concorda comigo.' },
      { quem: 'mae', txt: 'O rádio não te conhece.' },
    ] },
    { falas: [
      { quem: 'vo', txt: 'Alô? Já almoçaram?' },
      { quem: 'pai', txt: 'Já, mãe. Pastel.' },
      { quem: 'vo', txt: 'Pastel não é comida. Come uma fruta.' },
      { quem: 'guria', txt: 'Tem banana no porta-malas!' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Por que tem tanta lagoa aqui?' },
      { quem: 'mae', txt: 'O litoral é uma lagoa do lado da outra.' },
      { quem: 'guri', txt: 'Parece colar de miçanga.' },
      { quem: 'pai', txt: 'Colar de água doce.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Vou dormir. Quando eu acordar é praia.' },
      { quem: 'pai', txt: 'Combinado.' },
      { quem: 'guria', txt: 'Já é praia?' },
      { quem: 'pai', txt: 'Tu dormiu dez segundos.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, quanto falta pra Floripa?' },
      { quem: 'pai', txt: 'Menos que antes do almoço.' },
      { quem: 'guri', txt: 'Isso não é número.' },
      { quem: 'mae', txt: 'É resposta de pai.' },
    ] },
  ],

  // Torres: as pedras, o farol, a ilha dos lobos, os balões e o pôr do sol.
  // Último pedaço de Rio Grande: a família fica um pouco saudosa.
  torres: [
    { falas: [
      { quem: 'guri', txt: 'Dá pra subir no Morro do Farol?' },
      { quem: 'pai', txt: 'Dá. A pé.' },
      { quem: 'guri', txt: 'Com o Uno não?' },
      { quem: 'mae', txt: 'O Uno já subiu a serra. Deixa ele.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'O farol acende de dia?' },
      { quem: 'pai', txt: 'Só de noite. Pros navios.' },
      { quem: 'guria', txt: 'E de dia os navios fazem o quê?' },
      { quem: 'mae', txt: 'Enxergam.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Que pôr do sol bonito.' },
      { quem: 'pai', txt: 'Encomendei pra ti.' },
      { quem: 'mae', txt: 'Chegou atrasado, que nem o motorista.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'O mar daqui é mais azul que o de Tramandaí.' },
      { quem: 'pai', txt: 'Não fala isso alto em Tramandaí.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Quero morar em Torres.' },
      { quem: 'mae', txt: 'E a escola?' },
      { quem: 'guria', txt: 'Escola de surf.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Por que lobo-marinho mora em ilha?' },
      { quem: 'mae', txt: 'Pra ninguém incomodar.' },
      { quem: 'pai', txt: 'E pra não pagar estacionamento.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'As pedras tão de pé dentro do mar.' },
      { quem: 'guri', txt: 'Tão tomando banho.' },
      { quem: 'pai', txt: 'Faz milhões de anos.' },
      { quem: 'mae', txt: 'Igual teu pai no chuveiro.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Último pedaço de Rio Grande. Alguém quer se despedir?' },
      { quem: 'guri', txt: 'Tchau, Grêmio! Tchau, Inter!' },
      { quem: 'pai', txt: 'Hoje eu sou motorista dos dois.' },
    ] },
    { falas: [
      { quem: 'radio', txt: '♪ ...céu colorido em Torres: é temporada de balão... ♪' },
      { quem: 'guri', txt: 'Tem balão no rádio e no céu!' },
      { quem: 'guria', txt: 'O do rádio eu não vejo.' },
      { quem: 'pai', txt: 'Esse é de ouvir.' },
    ] },
  ],

  // Santa Catarina: sotaque diferente, camarão, as pontes da ilha. A família
  // gaúcha em visita, tentando se comportar, e o pai com orgulho ferido.
  sc: [
    { falas: [
      { quem: 'guri', txt: 'Entramos em Santa Catarina!' },
      { quem: 'pai', txt: 'Respeitem a cultura local.' },
      { quem: 'guria', txt: 'Como?' },
      { quem: 'pai', txt: 'Falando devagar e comendo camarão.' },
    ] },
    { falas: [
      { quem: 'radio', txt: 'Fala, mano! Hoje o dia tá um espetáculo!' },
      { quem: 'guria', txt: 'Ele chamou a gente de mano!' },
      { quem: 'mae', txt: 'Eles chamam todo mundo.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Qual é a ponte de Floripa?' },
      { quem: 'pai', txt: 'Tem três.' },
      { quem: 'guri', txt: 'Qual é a nossa?' },
      { quem: 'pai', txt: 'A que estiver livre.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'A ponte velha não é a Hercílio Luz?' },
      { quem: 'pai', txt: 'É. Hoje é só pra turista.' },
      { quem: 'guria', txt: 'Então a gente passa por onde?' },
      { quem: 'pai', txt: 'Pela que funciona.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Floripa é ilha mesmo?' },
      { quem: 'pai', txt: 'É.' },
      { quem: 'guri', txt: 'E se a ponte sumir?' },
      { quem: 'mae', txt: 'A gente vira catarinense.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Tá chegando?' },
      { quem: 'pai', txt: 'Tá.' },
      { quem: 'guria', txt: 'Tu falou isso em Viamão.' },
      { quem: 'pai', txt: 'Em Viamão a gente tava longe.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Hoje tem camarão.' },
      { quem: 'guri', txt: 'E pastel.' },
      { quem: 'guria', txt: 'Quero tudo.' },
      { quem: 'pai', txt: 'Tu vai comer até virar camarão.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Esse é o mar catarinense.' },
      { quem: 'guri', txt: 'Parece o gaúcho.' },
      { quem: 'pai', txt: 'Pior: é igual, só que mais bonito.' },
      { quem: 'mae', txt: 'Traidor.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Gente, comportamento. É casa dos outros.' },
      { quem: 'guri', txt: 'É praia.' },
      { quem: 'mae', txt: 'É casa dos outros com areia.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Tem muito carro com placa do Rio Grande do Sul.' },
      { quem: 'pai', txt: 'Somos a fronteira.' },
      { quem: 'mae', txt: 'Somos a invasão.' },
      { quem: 'pai', txt: 'Somos o turismo.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Qual é a nossa praia?' },
      { quem: 'pai', txt: 'A que tiver vaga.' },
      { quem: 'mae', txt: 'A que tiver sombra.' },
      { quem: 'guri', txt: 'A que tiver pastel.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Por que todo mundo diz Floripa e ninguém diz Florianópolis?' },
      { quem: 'pai', txt: 'Por preguiça.' },
      { quem: 'mae', txt: 'Por férias.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Vou avisar a vó que a gente tá chegando.' },
      { quem: 'guria', txt: 'Ela vai perguntar se a gente comeu.' },
      { quem: 'guri', txt: 'Diz que não. Quem sabe ela manda pastel.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Placa: Floripa, dezoito quilômetros.' },
      { quem: 'pai', txt: 'É perto.' },
      { quem: 'mae', txt: 'Tu falou isso em Osório.' },
      { quem: 'pai', txt: 'Em Osório era longe. Agora é perto.' },
    ] },
  ],

  // Sombrio: arrozal até a serra, a lagoa, o céu roxo do fim da tarde. Todo
  // mundo cansado e bonzinho; o pai começa a achar que já chegou.
  sombrio: [
    { falas: [
      { quem: 'guri', txt: 'Que muro é aquele lá no fundo?' },
      { quem: 'pai', txt: 'É a serra. Lá em cima é outro mundo.' },
      { quem: 'guria', txt: 'Mundo de quê?' },
      { quem: 'mae', txt: 'De frio. Lá usam casaco em janeiro.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Olha o céu, gente. Tá roxo!' },
      { quem: 'guria', txt: 'Parece picolé de uva.' },
      { quem: 'guri', txt: 'Agora fiquei com fome.' },
      { quem: 'pai', txt: 'Tu comeu quatro pastéis.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Mais uma lagoa.' },
      { quem: 'mae', txt: 'Lagoa do Sombrio.' },
      { quem: 'guri', txt: 'Por que sombrio?' },
      { quem: 'pai', txt: 'Porque ninguém conta o fim dos filmes de terror.' },
      { quem: 'mae', txt: 'É o nome da cidade, filho.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Quanto arroz cabe aqui?' },
      { quem: 'mae', txt: 'O Brasil inteiro almoça daqui.' },
      { quem: 'guria', txt: 'Então quem lava a louça?' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Essa estrada é um tapete.' },
      { quem: 'mae', txt: 'Tapete com pedágio.' },
      { quem: 'pai', txt: 'Tapete bom é caro.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'O sol tá indo dormir atrás da serra.' },
      { quem: 'guri', txt: 'E acorda onde?' },
      { quem: 'mae', txt: 'No mar, amanhã cedo. Igual a gente.' },
    ] },
    { falas: [
      { quem: 'radio', txt: 'Fim de tarde na BR, trânsito bom até Laguna.' },
      { quem: 'pai', txt: 'Ouviu? Até o rádio concorda comigo.' },
      { quem: 'mae', txt: 'O rádio não sabe que tu entrou em Viamão.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Lá em cima da serra tem cânion?' },
      { quem: 'pai', txt: 'Um buracão de dar vertigem.' },
      { quem: 'guria', txt: 'Vamos lá?' },
      { quem: 'mae', txt: 'Outra viagem. Essa aqui ainda nem acabou.' },
    ] },
    { falas: [
      { quem: 'vo', txt: 'Alô? Onde vocês tão?' },
      { quem: 'pai', txt: 'Santa Catarina, mãe!' },
      { quem: 'vo', txt: 'Já?! Então tá chovendo aí?' },
      { quem: 'guria', txt: 'Tá roxo, vó.' },
    ] },
  ],

  // Tubarão: o nome que assusta, a usina de carvão, o trem, os caminhões e a
  // cerâmica. O guri quer saber de onde vem a luz.
  tubarao: [
    { falas: [
      { quem: 'guria', txt: 'Tubarão tem tubarão?' },
      { quem: 'pai', txt: 'Só no nome.' },
      { quem: 'guria', txt: 'Então por que chama Tubarão?' },
      { quem: 'mae', txt: 'Pra ninguém nadar no rio.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Olha! Uma fábrica de nuvem!' },
      { quem: 'pai', txt: 'É a usina. Queima carvão e faz luz.' },
      { quem: 'guria', txt: 'A luz lá de casa vem daqui?' },
      { quem: 'mae', txt: 'Um pouquinho. Por isso apaga a luz do banheiro.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Um trem! Bora apostar corrida?' },
      { quem: 'pai', txt: 'Contra trem de carvão eu ganho fácil.' },
      { quem: 'mae', txt: 'Contra trem de carvão até a vó ganha.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Por que tem tanto caminhão?' },
      { quem: 'pai', txt: 'Tão levando telha e tijolo pro Brasil.' },
      { quem: 'guri', txt: 'Dá pra fazer uma casa com um caminhão?' },
      { quem: 'mae', txt: 'Com esse aí, dá até piscina.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Aquela chaminé é mais alta que o Gasômetro?' },
      { quem: 'pai', txt: 'Bem mais.' },
      { quem: 'guri', txt: 'E tem pôr do sol famoso?' },
      { quem: 'mae', txt: 'Tem fumaça famosa.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Tubarão é a Cidade Azul.' },
      { quem: 'guria', txt: 'Mas tá tudo cor de laranja.' },
      { quem: 'pai', txt: 'É o pôr do sol. De manhã ela é azul.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, carvão não é de churrasco?' },
      { quem: 'pai', txt: 'Esse é carvão de pedra. Sai da terra.' },
      { quem: 'guri', txt: 'Dá pra fazer churrasco?' },
      { quem: 'pai', txt: 'Dá. Um churrasco de mil anos.' },
    ] },
    { falas: [
      { quem: 'radio', txt: 'Tubarão, dezenove horas. Temperatura de vinte e sete graus.' },
      { quem: 'guria', txt: 'Vinte e sete de noite?' },
      { quem: 'mae', txt: 'É verão, filha. Até a noite tá de férias.' },
    ] },
  ],

  // Laguna: a ponte estaiada, a lagoa, os botos que pescam com o pessoal,
  // a Anita, o sambaqui e o casario. Boca da noite, todo mundo amolecido.
  laguna: [
    { falas: [
      { quem: 'mae', txt: 'Anita Garibaldi nasceu aqui em Laguna.' },
      { quem: 'guri', txt: 'Quem é ela?' },
      { quem: 'mae', txt: 'Brigou em revolução em dois países.' },
      { quem: 'pai', txt: 'E ainda cuidava dos filhos.' },
      { quem: 'mae', txt: 'Tá vendo? Dá pra fazer as duas coisas.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Os botos ajudam a pescar?' },
      { quem: 'pai', txt: 'Tocam o peixe pra beira e dão o sinal.' },
      { quem: 'guria', txt: 'E ganham o quê?' },
      { quem: 'mae', txt: 'O peixe que escapa da rede.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Por que aquele morro é branco?' },
      { quem: 'mae', txt: 'É um sambaqui. Um morro de concha, de antigamente.' },
      { quem: 'guria', txt: 'Alguém comeu tudo isso de marisco?' },
      { quem: 'pai', txt: 'Em uns mil anos.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Já é de noite?' },
      { quem: 'pai', txt: 'Boca da noite.' },
      { quem: 'guri', txt: 'A noite tem boca?' },
      { quem: 'mae', txt: 'Tem. E come o dia todo santo dia.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'O boto tem nome?' },
      { quem: 'pai', txt: 'Os pescadores dão nome pra cada um.' },
      { quem: 'guria', txt: 'Eu ia chamar de Pastel.' },
      { quem: 'mae', txt: 'Tu chamaria tudo de Pastel.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Laguna tem o carnaval mais animado de Santa Catarina.' },
      { quem: 'pai', txt: 'Mais animado que o banco de trás?' },
      { quem: 'guri', txt: 'Ninguém é mais animado que o banco de trás.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Que casinha colorida!' },
      { quem: 'mae', txt: 'Laguna é uma das cidades mais velhas daqui.' },
      { quem: 'guri', txt: 'Mais velha que o pai?' },
      { quem: 'pai', txt: 'Por pouco.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Lá no fim tem um farol?' },
      { quem: 'mae', txt: 'O de Santa Marta. Dá pra ver lá do alto-mar.' },
      { quem: 'guri', txt: 'E daqui?' },
      { quem: 'pai', txt: 'Só se tu subir no teto do Uno.' },
      { quem: 'mae', txt: 'Ninguém sobe no teto do Uno.' },
    ] },
    { falas: [
      { quem: 'vo', txt: 'Alô? Vocês já jantaram?' },
      { quem: 'mae', txt: 'Ainda não, mãe.' },
      { quem: 'vo', txt: 'Laguna tem camarão. Vou desligar pra vocês comerem.' },
      { quem: 'pai', txt: 'Vó, a gente tá na ponte!' },
    ] },
  ],

  // Imbituba e a Praia do Rosa, de noite: o atalho do pai (de novo), a
  // estradinha que sobe e desce o costão, a lua no mar, surfe, luau e a
  // baleia fora de época. A mãe já desistiu de brigar e só vai contando.
  rosa: [
    { falas: [
      { quem: 'guri', txt: 'Por que chama Praia do Rosa?' },
      { quem: 'mae', txt: 'Dizem que é por causa das flores.' },
      { quem: 'guri', txt: 'Não vi nenhuma.' },
      { quem: 'pai', txt: 'Tá de noite. Elas tão dormindo.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Baleia mora no mar ou na praia?' },
      { quem: 'mae', txt: 'No mar.' },
      { quem: 'guria', txt: 'E de noite?' },
      { quem: 'pai', txt: 'No mar também. Ela não tem casa de veraneio.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, tu já surfou?' },
      { quem: 'pai', txt: 'Uma vez. Em oitenta e oito.' },
      { quem: 'mae', txt: 'Ficou dois segundos em pé.' },
      { quem: 'pai', txt: 'Dois e meio.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Por que essa estrada sobe e desce tanto?' },
      { quem: 'pai', txt: 'Ela pula de uma praia pra outra por cima do morro.' },
      { quem: 'guria', txt: 'Meu estômago também tá pulando.' },
      { quem: 'mae', txt: 'Abre a janela, filha. Respira o mar.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Olha a lua no mar.' },
      { quem: 'guria', txt: 'Ela tá tomando banho?' },
      { quem: 'guri', txt: 'Lua não toma banho.' },
      { quem: 'mae', txt: 'Por isso que ela é toda manchada.' },
    ] },
    { falas: [
      { quem: 'vo', txt: 'Alô? Onde é que vocês tão?' },
      { quem: 'mae', txt: 'Na Praia do Rosa, mãe.' },
      { quem: 'vo', txt: 'Mas isso nem é caminho!' },
      { quem: 'pai', txt: 'É o caminho bonito, vó.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Uma Kombi com seis pranchas em cima!' },
      { quem: 'pai', txt: 'Surfista não vai pra praia. Se muda.' },
      { quem: 'mae', txt: 'Com Kombi e tudo.' },
    ] },
    { falas: [
      { quem: 'radio', txt: 'Mar pra amanhã: ondas de um metro e meio.' },
      { quem: 'guri', txt: 'Isso é grande?' },
      { quem: 'pai', txt: 'Pra mim, é o Himalaia.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Tem gente com lanterna na cabeça na praia.' },
      { quem: 'mae', txt: 'Tão pescando de noite.' },
      { quem: 'guri', txt: 'O peixe vem na luz?' },
      { quem: 'pai', txt: 'Vem. Igual tu na geladeira.' },
    ] },
  ],

  // Palhoça: o engarrafamento da chegada, placa gaúcha pra todo lado, o
  // Cambirela escuro em cima e a pressa de quem já sente o cheiro da praia.
  // Ninguém briga: estão todos cansados demais e felizes demais.
  palhoca: [
    { falas: [
      { quem: 'guri', txt: 'Pai, todo mundo aqui tá indo pra Floripa?' },
      { quem: 'pai', txt: 'E todo mundo de Floripa tá voltando pra casa.' },
      { quem: 'guri', txt: 'Então ninguém chega.' },
      { quem: 'mae', txt: 'Chega. Devagarinho.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'O carro da frente tem prancha, bicicleta e cadeira.' },
      { quem: 'mae', txt: 'Ele trouxe a casa junto.' },
      { quem: 'guri', txt: 'Igual a gente.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Olha ali: placa de Porto Alegre.' },
      { quem: 'guri', txt: 'E aquela. E aquela. E aquela também.' },
      { quem: 'mae', txt: 'Floripa em janeiro é bairro de Porto Alegre.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, o acostamento tá vazio.' },
      { quem: 'pai', txt: 'Acostamento é pra emergência.' },
      { quem: 'guria', txt: 'Eu tô com emergência de banheiro.' },
      { quem: 'mae', txt: 'Segura, filha. Falta pouquinho.' },
    ] },
    { falas: [
      { quem: 'radio', txt: 'Trânsito lento na BR-101 em Palhoça, sentido Ilha.' },
      { quem: 'pai', txt: 'Jura? Nem tinha reparado.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Mãe, conta até a gente andar.' },
      { quem: 'mae', txt: 'Um, dois, três...' },
      { quem: 'guria', txt: 'Andou!' },
      { quem: 'guri', txt: 'Parou.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Ostra é o bicho que tem pérola?' },
      { quem: 'mae', txt: 'Algumas têm.' },
      { quem: 'guri', txt: 'Então a gente vai jantar pérola?' },
      { quem: 'pai', txt: 'Pelo preço da ostra, vai.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'O Uno tá cansado?' },
      { quem: 'pai', txt: 'O Uno tá ótimo.' },
      { quem: 'guri', txt: 'Ele faz barulho de vó subindo escada.' },
    ] },
  ],

  // A Ilha, de noite: a ponte, a Hercílio Luz acesa, manezinho, vento sul e
  // a casa da vó logo ali. O cansaço virou alegria de chegada.
  ilha: [
    { falas: [
      { quem: 'guri', txt: 'Floripa tem quantas praias?' },
      { quem: 'mae', txt: 'Umas quarenta.' },
      { quem: 'guri', txt: 'Dá pra ir em todas amanhã?' },
      { quem: 'pai', txt: 'Amanhã a gente vai em uma. E dorme na areia.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Por que chama Ilha da Magia?' },
      { quem: 'mae', txt: 'Tem lenda de bruxa aqui.' },
      { quem: 'pai', txt: 'Mágica mesmo é achar vaga na praia.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'O que é manezinho?' },
      { quem: 'mae', txt: 'Quem nasce na Ilha.' },
      { quem: 'guri', txt: 'E quem nasce em Porto Alegre?' },
      { quem: 'pai', txt: 'Porto-alegrense. Não ganhou apelido.' },
      { quem: 'guria', txt: 'Eu quero ser manezinha.' },
    ] },
    { falas: [
      { quem: 'radio', txt: 'Previsão pra amanhã: sol, praia cheia e vento sul.' },
      { quem: 'pai', txt: 'Vento sul? Alguém trouxe casaco?' },
      { quem: 'mae', txt: 'Tu disse que era verão.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'A Hercílio Luz ficou fechada quanto tempo?' },
      { quem: 'mae', txt: 'Quase trinta anos, em obra.' },
      { quem: 'guri', txt: 'Mais que a obra de Canoas?' },
      { quem: 'pai', txt: 'Empate técnico.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Já posso botar o biquíni?' },
      { quem: 'mae', txt: 'São dez da noite, filha.' },
      { quem: 'guria', txt: 'Eu durmo de biquíni.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, onde é a casa da vó?' },
      { quem: 'pai', txt: 'Logo ali.' },
      { quem: 'mae', txt: 'Liga o mapa.' },
      { quem: 'pai', txt: 'Mapa é pra quem não tem...' },
      { quem: 'mae', txt: 'Liga. O. Mapa.' },
    ] },
    { falas: [
      { quem: 'vo', txt: 'Chegaram na Ilha? Cuidado com a ponte!' },
      { quem: 'pai', txt: 'Já passamos, vó.' },
      { quem: 'vo', txt: 'Então cuidado na volta.' },
    ] },
  ],

  // Chuva, em qualquer trecho. O pai desacelera e nega, o vidro embaça, os
  // guris inventam brincadeira. Mantenha o clima aconchegante, não ameaçador.
  chuva: [
    { falas: [
      { quem: 'guri', txt: 'Pai, a gente tá a quarenta.' },
      { quem: 'pai', txt: 'Tô na velocidade da estrada.' },
      { quem: 'guri', txt: 'A estrada tá a cem.' },
      { quem: 'pai', txt: 'Ela que se adapte.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'O limpador é lento mesmo.' },
      { quem: 'mae', txt: 'Ele tá parado.' },
      { quem: 'pai', txt: 'Tá meditando.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Que cheiro bom de terra molhada.' },
      { quem: 'guri', txt: 'Esse cheiro tem nome: petricor.' },
      { quem: 'pai', txt: 'Parece nome de pizza.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Desenhei o Uno no vidro embaçado!' },
      { quem: 'guri', txt: 'Parece um sapato.' },
      { quem: 'pai', txt: 'O Uno é um sapato. De luxo.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Corrida de gota! A minha é a azul.' },
      { quem: 'guria', txt: 'Gota não é azul.' },
      { quem: 'guri', txt: 'A minha é.' },
      { quem: 'guria', txt: 'Então ela perdeu.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Tá pingando no meu pé.' },
      { quem: 'pai', txt: 'É goteira.' },
      { quem: 'mae', txt: 'O Uno tem goteira?' },
      { quem: 'pai', txt: 'O Uno tem personalidade.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Chuva é pra quem não sabe dirigir.' },
      { quem: 'mae', txt: 'Tu tá agarrado no volante.' },
      { quem: 'pai', txt: 'Tô conectado.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Pai, trovão!' },
      { quem: 'pai', txt: 'É só barulho.' },
      { quem: 'guria', txt: 'Eu tenho medo.' },
      { quem: 'pai', txt: 'O trovão tem medo de ti.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'A chuva também tá indo pra praia?' },
      { quem: 'pai', txt: 'Parece que sim.' },
      { quem: 'mae', txt: 'Ela sempre chega antes da gente.' },
    ] },
    { falas: [
      { quem: 'radio', txt: 'Previsão: sol, chuva, vento e frio, dependendo da hora.' },
      { quem: 'guri', txt: 'Isso é previsão?' },
      { quem: 'pai', txt: 'É a certeza gaúcha.' },
      { quem: 'mae', txt: 'Quatro estações num dia.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Alguém lembrou do guarda-chuva?' },
      { quem: 'pai', txt: 'Tá em casa, bem arrumado.' },
      { quem: 'mae', txt: 'Perfeito. Tá protegendo a entrada.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Passa na poça, pai!' },
      { quem: 'pai', txt: 'O Uno não é lancha.' },
      { quem: 'mae', txt: 'Foi lancha.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'É chuva de verão, passa rápido.' },
      { quem: 'mae', txt: 'Faz uma hora.' },
      { quem: 'pai', txt: 'Chuva de verão persistente.' },
    ] },
  ],

  // Noite, em qualquer trecho. Sono, farol, rádio chiando. O pai jura que está
  // ótimo e a mãe vigia. Aqui o humor é mais baixinho, quase sussurrado.
  noite: [
    { falas: [
      { quem: 'pai', txt: 'Os guris dormiram?' },
      { quem: 'mae', txt: 'Um sim. O outro tá fingindo.' },
      { quem: 'guri', txt: 'Eu tô só pensando alto.' },
      { quem: 'mae', txt: 'Isso é ronco.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Pai, tem dois sóis vindo na estrada!' },
      { quem: 'pai', txt: 'É um caminhão, filha.' },
      { quem: 'guria', txt: 'Eu tô vendo estrelas.' },
      { quem: 'pai', txt: 'Fecha o olho que passa.' },
    ] },
    { falas: [
      { quem: 'radio', txt: '♪ ...ai, ai, ai, volta pra mim, meu bem... ♪' },
      { quem: 'guria', txt: 'Essa é a terceira música de volta.' },
      { quem: 'pai', txt: 'Música de estrada é toda de volta.' },
      { quem: 'mae', txt: 'Então tu já recebeu o recado.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Já passou da hora de parar.' },
      { quem: 'pai', txt: 'Eu tô ótimo.' },
      { quem: 'mae', txt: 'Tu bocejou duas vezes.' },
      { quem: 'pai', txt: 'Foi um bocejo estratégico.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Tem uma estrela que anda.' },
      { quem: 'guri', txt: 'É avião.' },
      { quem: 'guria', txt: 'É estrela de passeio.' },
      { quem: 'mae', txt: 'Pode ser.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'O parabrisa tá cheio de mosquito.' },
      { quem: 'pai', txt: 'São os que não chegaram.' },
      { quem: 'mae', txt: 'Foi uma viagem curta, mas intensa.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Tá muito escuro.' },
      { quem: 'pai', txt: 'É o escuro normal.' },
      { quem: 'mae', txt: 'É o farol do Uno que é fraco.' },
      { quem: 'pai', txt: 'É um farol discreto.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Se eu dormir, me acorda quando a gente ver o mar?' },
      { quem: 'pai', txt: 'Acordo.' },
      { quem: 'guria', txt: 'Promete?' },
      { quem: 'mae', txt: 'Eu acordo, filha. Ele esquece.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'O caminhão tá todo enfeitado de luzinha!' },
      { quem: 'pai', txt: 'É o Natal da estrada.' },
      { quem: 'mae', txt: 'Pra ser visto, também.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Tem uma luz seguindo a gente!' },
      { quem: 'pai', txt: 'É a lua.' },
      { quem: 'guria', txt: 'Ela gosta de nós?' },
      { quem: 'pai', txt: 'Ela é teimosa, que nem eu.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Olha a hora no painel.' },
      { quem: 'pai', txt: 'Tá parado.' },
      { quem: 'mae', txt: 'Desde quando?' },
      { quem: 'pai', txt: 'Desde que eu comprei.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Baixa o rádio, a guria dormiu.' },
      { quem: 'pai', txt: 'Já tá no mínimo.' },
      { quem: 'mae', txt: 'Então esse chiado é o quê?' },
      { quem: 'pai', txt: 'O rádio sonhando.' },
    ] },
  ],

  // Pode acontecer em qualquer lugar: vó ligando, lanche, barulho do Uno,
  // banheiro, a vida de família. A vó liga sempre na hora errada e se preocupa
  // com comida. O Uno é tratado como membro da família.
  qualquer: [
    { falas: [
      { quem: 'vo', txt: 'Alô? Já comeram?' },
      { quem: 'mae', txt: 'Já, vó.' },
      { quem: 'vo', txt: 'Então comam de novo.' },
    ] },
    { falas: [
      { quem: 'vo', txt: 'Filho, tu tá dirigindo?' },
      { quem: 'pai', txt: 'Tô, vó.' },
      { quem: 'vo', txt: 'Então desliga o telefone!' },
      { quem: 'pai', txt: 'Foi a senhora que ligou!' },
    ] },
    { falas: [
      { quem: 'vo', txt: 'Já botaram o cinto?' },
      { quem: 'guria', txt: 'Já, vó.' },
      { quem: 'guri', txt: 'O pai tá a cento e quarenta!' },
      { quem: 'vo', txt: 'Vou acender uma vela.' },
    ] },
    { falas: [
      { quem: 'vo', txt: 'Já chegaram?' },
      { quem: 'mae', txt: 'Vó, são quatrocentos quilômetros.' },
      { quem: 'vo', txt: 'Quando eu era moça demorava menos.' },
    ] },
    { falas: [
      { quem: 'vo', txt: 'Bota o casaco, guria, que vai esfriar.' },
      { quem: 'guria', txt: 'Quando?' },
      { quem: 'vo', txt: 'Em algum momento da vida.' },
    ] },
    { falas: [
      { quem: 'vo', txt: 'Mandei um pacote de bolacha no porta-malas.' },
      { quem: 'pai', txt: 'Vó, a gente já tinha saído.' },
      { quem: 'vo', txt: 'Eu botei antes.' },
      { quem: 'mae', txt: 'Por isso o Uno tava baixo!' },
    ] },
    { falas: [
      { quem: 'vo', txt: 'Alô? Quem fala?' },
      { quem: 'guri', txt: 'Vó, a senhora que ligou.' },
      { quem: 'vo', txt: 'Ah. Então eu queria falar com quem?' },
      { quem: 'mae', txt: 'Com a gente, vó.' },
    ] },
    { falas: [
      { quem: 'radio', txt: 'Dica do dia: beba bastante água.' },
      { quem: 'guria', txt: 'Mas aí eu preciso de banheiro.' },
      { quem: 'pai', txt: 'Tudo na vida é equilíbrio.' },
    ] },
    { falas: [
      { quem: 'radio', txt: 'A Mega-Sena acumulou! Prêmio de milhões!' },
      { quem: 'pai', txt: 'Se eu ganhar, compro um Uno novo.' },
      { quem: 'mae', txt: 'O mesmo carro?' },
      { quem: 'pai', txt: 'Sou fiel.' },
    ] },
    { falas: [
      { quem: 'radio', txt: 'Churrasqueira de aço inox, só hoje, imperdível!' },
      { quem: 'mae', txt: 'Tu já tem três.' },
      { quem: 'pai', txt: 'Mas não essa.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Mãe, essa bolacha é de ontem?' },
      { quem: 'mae', txt: 'É de hoje.' },
      { quem: 'guri', txt: 'Tá mole.' },
      { quem: 'mae', txt: 'É de hoje, só tem ontem dentro.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Quero suco.' },
      { quem: 'mae', txt: 'Não tem.' },
      { quem: 'guria', txt: 'Eu vi suco.' },
      { quem: 'pai', txt: 'É mate gelado. Mas tem alma de suco.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Quem comeu o salgadinho de queijo?' },
      { quem: 'guri', txt: 'Eu não.' },
      { quem: 'guria', txt: 'Eu também não.' },
      { quem: 'pai', txt: 'Foi o Uno. Ele come escondido.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Tem uma coisa verde no porta-luvas.' },
      { quem: 'mae', txt: 'Não abre.' },
      { quem: 'pai', txt: 'É a banana do ano passado.' },
      { quem: 'guri', txt: 'Ela se mexeu.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, que barulho é esse?' },
      { quem: 'pai', txt: 'O Uno falando.' },
      { quem: 'guri', txt: 'O que ele diz?' },
      { quem: 'mae', txt: 'Que precisa de revisão.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Escuta esse motor. Uma sinfonia.' },
      { quem: 'mae', txt: 'De lata.' },
      { quem: 'pai', txt: 'Da lata mais bonita do Brasil.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'O Uno tá fazendo tec-tec-tec.' },
      { quem: 'pai', txt: 'Tá se cuidando.' },
      { quem: 'mae', txt: 'Tá pedindo socorro.' },
      { quem: 'pai', txt: 'Pedindo carinho.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Esse vidro assobia.' },
      { quem: 'pai', txt: 'É ventilação.' },
      { quem: 'guri', txt: 'É assobio.' },
      { quem: 'pai', txt: 'Ventilação musical.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'O hodômetro volta pro zero depois do 99999?' },
      { quem: 'pai', txt: 'Volta.' },
      { quem: 'guri', txt: 'Então o Uno é zero quilômetro de novo?' },
      { quem: 'pai', txt: 'Tecnicamente.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Preciso de banheiro.' },
      { quem: 'pai', txt: 'Aguenta.' },
      { quem: 'guria', txt: 'Eu aguento, mas o meu corpo não.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Quem precisa de banheiro?' },
      { quem: 'guria', txt: 'Eu!' },
      { quem: 'pai', txt: 'Eu não.' },
      { quem: 'mae', txt: 'Mentira. Tu tá cruzando a perna.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Olha o mapa, pai.' },
      { quem: 'pai', txt: 'Eu sei onde eu tô.' },
      { quem: 'mae', txt: 'Eu sei onde tu tá. Quero saber onde tu vai.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'E se a gente tivesse ido de avião?' },
      { quem: 'pai', txt: 'Não tinha graça.' },
      { quem: 'guri', txt: 'Tinha chegado.' },
      { quem: 'pai', txt: 'Detalhe.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Todo mundo de cinto?' },
      { quem: 'guria', txt: 'O meu tá apertando.' },
      { quem: 'mae', txt: 'É pra apertar.' },
      { quem: 'pai', txt: 'É o jeito dele de dizer que ama.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, tu já ficou sem saber onde ia?' },
      { quem: 'pai', txt: 'Nunca.' },
      { quem: 'mae', txt: 'Ele sempre sabe onde vai. Chegar é outro assunto.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Pai, Uno quer dizer o quê?' },
      { quem: 'pai', txt: 'Um. Um só, que não tem igual.' },
      { quem: 'mae', txt: 'Ainda bem.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Sabia que o polvo tem três corações?' },
      { quem: 'guria', txt: 'Por quê?' },
      { quem: 'guri', txt: 'Porque ele ama muito.' },
      { quem: 'pai', txt: 'Igual a tua mãe.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Vamos cantar uma música de estrada!' },
      { quem: 'guria', txt: '♪ O pai dirige, a mãe reclama...' },
      { quem: 'mae', txt: 'Eu não reclamo!' },
      { quem: 'guri', txt: '♪ ...e a mãe nega que reclama!' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Meu celular tá com quatro por cento.' },
      { quem: 'pai', txt: 'Põe no carregador do Uno.' },
      { quem: 'mae', txt: 'Só carrega se eu segurar o fio.' },
      { quem: 'pai', txt: 'Então segura.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Tem uma mosca no carro!' },
      { quem: 'pai', txt: 'Ela mora aqui.' },
      { quem: 'guria', txt: 'Desde quando?' },
      { quem: 'pai', txt: 'Ela é de família.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Sabia que o carro mais rápido faz 490 por hora?' },
      { quem: 'pai', txt: 'Tem rádio?' },
      { quem: 'guri', txt: 'Não sei.' },
      { quem: 'pai', txt: 'Então não presta.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Quando eu crescer vou ter um Uno também.' },
      { quem: 'pai', txt: 'Vai ter este.' },
      { quem: 'guria', txt: 'Inteiro?' },
      { quem: 'pai', txt: 'O que sobrar.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, quanto vale o Uno?' },
      { quem: 'pai', txt: 'É inestimável.' },
      { quem: 'guri', txt: 'Na internet, três mil.' },
      { quem: 'pai', txt: 'A internet não conhece o Uno.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Pai, tu ama mais a mim ou o Uno?' },
      { quem: 'pai', txt: 'São categorias diferentes.' },
      { quem: 'mae', txt: 'Resposta de quem tá em apuros.' },
    ] },
  ],
}

// Falas de roteiro, que sempre acontecem naquele ponto da viagem.
export const ROTEIRO = {
  // O s de cada fala é ANTES do marco: a conversa tem que acontecer enquanto
  // ele está na tela (a 100 km/h, 400 m são uns 15 s de fala).
  'poa-viamao': [
    // Saída: o pai já planta a semente da curva errada ("mapa é pra quem não
    // tem instinto"). Lembre disso quando escrever o resto da viagem.
    { s: 40, falas: [
      { quem: 'pai', txt: 'Cinto, cuia e coragem. Floripa, aí vamos nós!' },
      { quem: 'guria', txt: 'Pai, já posso perguntar se tá chegando?' },
      { quem: 'pai', txt: 'Filha, a gente nem saiu da rua.' },
      { quem: 'mae', txt: 'Botei o mapa no celular, por precaução.' },
      { quem: 'pai', txt: 'Mapa é pra quem não tem instinto.' },
    ] },
    // O Beira-Rio na beira do Guaíba. Espelho da fala da Arena, lá no fim:
    // ninguém ganha o Gre-Nal dentro do Uno.
    { s: 650, falas: [
      { quem: 'guri', txt: 'O Beira-Rio! Parece um bolo de noiva.' },
      { quem: 'mae', txt: 'É o Gigante. Bem na beira do Guaíba.' },
      { quem: 'guria', txt: 'Pai, tu é colorado?' },
      { quem: 'pai', txt: 'Hoje eu sou motorista.' },
    ] },
    // Monumento da cuia, na orla.
    { s: 330, falas: [
      { quem: 'guri', txt: 'Olha a cuia gigante!' },
      { quem: 'pai', txt: 'O maior chimarrão do mundo. Falta só a erva.' },
      { quem: 'guria', txt: 'Quem toma tudo isso?' },
      { quem: 'mae', txt: 'Teu pai, se deixar.' },
    ] },
    // Centro: a Casa de Cultura, rosa.
    { s: 1500, falas: [
      { quem: 'guria', txt: 'Aquele prédio rosa é casa de boneca?' },
      { quem: 'mae', txt: 'É a Casa de Cultura. Era um hotel.' },
      { quem: 'guri', txt: 'O do Mario Quintana! A gente leu na escola.' },
      { quem: 'pai', txt: 'Eles passarão, eu passarinho.' },
      { quem: 'mae', txt: 'Tu passa é no sinal vermelho.' },
    ] },
    // Saiu da cidade.
    { s: 4300, falas: [
      { quem: 'pai', txt: 'Cidade pra trás! Agora é só reta e Uno.' },
      { quem: 'guria', txt: 'Agora posso perguntar se falta muito?' },
      { quem: 'pai', txt: 'Pode. A resposta é: um pouco.' },
      { quem: 'guria', txt: 'Um pouco quanto?' },
      { quem: 'mae', txt: 'Quatrocentos e trinta quilômetros de pouco.' },
    ] },
    // O grande momento: a curva errada para Viamão. O pai não admite nada.
    { s: 8000, falas: [
      { quem: 'guri', txt: 'Pai, a placa disse Viamão. Viamão não é pro outro lado?' },
      { quem: 'pai', txt: 'Isso é um atalho.' },
      { quem: 'guri', txt: 'Atalho pra onde? A praia é pra lá!' },
      { quem: 'mae', txt: 'Amor, tu errou a saída.' },
      { quem: 'pai', txt: 'Eu não errei. A estrada é que mudou de lugar.' },
    ] },
    // O pórtico enferrujado de Viamão: começa o deserto.
    { s: 9150, falas: [
      { quem: 'guri', txt: 'BEM-VINDO A VIAMÃO. A placa tá toda enferrujada.' },
      { quem: 'pai', txt: 'Charme rústico.' },
      { quem: 'guria', txt: 'Pai, o chão virou terra.' },
      { quem: 'pai', txt: 'É a natureza dando as boas-vindas.' },
      { quem: 'mae', txt: 'É a natureza pedindo pra voltar.' },
    ] },
    // A Lagoa dos Patos aparece: a guria acha que chegou no mar.
    { s: 10970, falas: [
      { quem: 'guria', txt: 'O MAR! Pai, olha o mar!' },
      { quem: 'mae', txt: 'É a Lagoa dos Patos, filha.' },
      { quem: 'guri', txt: 'Lagoa? Não dá pra ver o outro lado!' },
      { quem: 'pai', txt: 'Viu? Eu disse que o atalho dava na água.' },
      { quem: 'mae', txt: 'Na água errada.' },
    ] },
    // A Arena, já de volta e parados. Espelho do Beira-Rio.
    { s: 18840, falas: [
      { quem: 'guria', txt: 'Olha, outro estádio! Esse é azul.' },
      { quem: 'guri', txt: 'É a Arena. Do outro time.' },
      { quem: 'guria', txt: 'Pai, tu é gremista?' },
      { quem: 'pai', txt: 'Hoje eu sou motorista. Parado.' },
    ] },
    // A Ponte do Guaíba, com o vão que sobe.
    { s: 19590, falas: [
      { quem: 'guria', txt: 'Aquela ponte tem duas torres. É um castelo?' },
      { quem: 'pai', txt: 'É a ponte velha. O meio dela sobe pro navio passar.' },
      { quem: 'guri', txt: 'E se subir com a gente em cima?' },
      { quem: 'mae', txt: 'Aí a gente vira navio.' },
    ] },
    // Entrada em Canoas (depois da volta, como manda a ordem da viagem).
    { s: 19990, falas: [
      { quem: 'guri', txt: 'Canoas! Por que se chama Canoas?' },
      { quem: 'pai', txt: 'Porque antigamente o povo ia de canoa.' },
      { quem: 'guri', txt: 'E agora?' },
      { quem: 'pai', txt: 'Agora vai de Uno. Remando do mesmo jeito.' },
      { quem: 'mae', txt: 'Remando e desviando de buraco.' },
    ] },
    // O Laçador, na entrada do aeroporto: quem vai embora passa por ele.
    { s: 20270, falas: [
      { quem: 'guri', txt: 'O Laçador! Ele não cansa de ficar parado?' },
      { quem: 'pai', txt: 'É estátua, filho. Não tem o que cansar.' },
      { quem: 'guria', txt: 'Ele tá laçando o quê?' },
      { quem: 'pai', txt: 'A saudade de quem vai embora.' },
      { quem: 'mae', txt: 'Tá poético hoje.' },
    ] },
  ],
  'cachoeirinha-maquine': [
    // saída: o pai cobra a razão que acha que teve
    { s: 40, falas: [
      { quem: 'pai', txt: 'Cachoeirinha! Daqui é só reto.' },
      { quem: 'mae', txt: 'Tu disse isso em Viamão.' },
      { quem: 'pai', txt: 'Em Viamão eu tava testando o Uno.' },
    ] },
    // a ponte do Gravataí, com o banhado e as garças
    { s: 1150, falas: [
      { quem: 'guri', txt: 'Olha as garças no banhado!' },
      { quem: 'mae', txt: 'É o Rio Gravataí.' },
      { quem: 'guria', txt: 'Elas tão de meia branca.' },
      { quem: 'pai', txt: 'Meia e perna, filha. É tudo perna.' },
    ] },
    // a fábrica e a cegonha
    { s: 3550, falas: [
      { quem: 'guri', txt: 'Um caminhão cheio de carro novinho!' },
      { quem: 'pai', txt: 'É a cegonha. Saindo da fábrica.' },
      { quem: 'guria', txt: 'E cadê os bebês?' },
      { quem: 'mae', txt: 'Os carrinhos são os bebês, filha.' },
    ] },
    // o pedágio
    { s: 5850, falas: [
      { quem: 'pai', txt: 'Pedágio. Alguém tem trocado?' },
      { quem: 'mae', txt: 'Eu sempre tenho.' },
      { quem: 'guri', txt: 'Por que a gente paga pra andar?' },
      { quem: 'pai', txt: 'Pra andar mais rápido.' },
      { quem: 'mae', txt: 'Em teoria.' },
    ] },
    // o arrozal
    { s: 7150, falas: [
      { quem: 'guria', txt: 'Que grama verdinha!' },
      { quem: 'mae', txt: 'É arroz, filha.' },
      { quem: 'guri', txt: 'Arroz nasce dentro d\'água?' },
      { quem: 'pai', txt: 'Nasce e cresce. Igual a peixe.' },
    ] },
    // a Lagoa dos Barros, colada na pista
    { s: 13750, falas: [
      { quem: 'guria', txt: 'O MAR! Agora é o mar!' },
      { quem: 'mae', txt: 'É a Lagoa dos Barros.' },
      { quem: 'guria', txt: 'Vocês sempre dizem que não é o mar.' },
      { quem: 'pai', txt: 'Uma hora vai ser. Confia.' },
    ] },
    // o parque eólico
    { s: 17150, falas: [
      { quem: 'guri', txt: 'Os cata-ventos gigantes!' },
      { quem: 'pai', txt: 'É o parque eólico. Energia do vento.' },
      { quem: 'guria', txt: 'E quem sopra?' },
      { quem: 'mae', txt: 'Osório. A cidade dos bons ventos.' },
    ] },
    // o morro com parapente
    { s: 19900, falas: [
      { quem: 'guri', txt: 'Tem gente voando lá no morro!' },
      { quem: 'pai', txt: 'Parapente.' },
      { quem: 'mae', txt: 'Nem pensar.' },
      { quem: 'pai', txt: 'Eu não falei nada.' },
      { quem: 'mae', txt: 'Pensou.' },
    ] },
    // BR-101, rumo a Maquiné
    { s: 21700, falas: [
      { quem: 'mae', txt: 'Agora pega a 101 até Maquiné.' },
      { quem: 'pai', txt: 'Eu sei o caminho.' },
      { quem: 'mae', txt: 'Hoje tu sabe.' },
    ] },
    // bananas na beira da estrada
    { s: 22350, falas: [
      { quem: 'guria', txt: 'Banana! Pai, banana!' },
      { quem: 'pai', txt: 'A gente vai almoçar já, já.' },
      { quem: 'guri', txt: 'Banana é sobremesa, então.' },
    ] },
    // a parada: a guria finalmente vai ao banheiro
    { s: 23900, falas: [
      { quem: 'mae', txt: 'Ali, a parada. Encosta.' },
      { quem: 'pai', txt: 'Eu ia encostar.' },
      { quem: 'guria', txt: 'BANHEIRO!' },
      { quem: 'guri', txt: 'Pastel!' },
    ] },
  ],
  'maquine-torres': [
    // saída da parada, de barriga cheia
    { s: 40, falas: [
      { quem: 'pai', txt: 'Barriga cheia! Agora é praia.' },
      { quem: 'mae', txt: 'Tu disse isso antes do almoço.' },
      { quem: 'pai', txt: 'Antes do almoço era a fome falando.' },
      { quem: 'guri', txt: 'Comi três pastéis.' },
      { quem: 'guria', txt: 'Eu vi. Foram quatro.' },
    ] },
    // o túnel do Morro Alto aparece
    { s: 3600, falas: [
      { quem: 'guri', txt: 'Um túnel! Vai ficar escuro?' },
      { quem: 'pai', txt: 'Farol aceso, mão firme.' },
      { quem: 'guria', txt: 'Dá medo?' },
      { quem: 'mae', txt: 'Dá eco.' },
    ] },
    // dentro do túnel
    { s: 4180, falas: [
      { quem: 'guria', txt: 'ÊÔÔÔ!' },
      { quem: 'guri', txt: 'ÊÔÔÔ!' },
      { quem: 'mae', txt: 'Dentro do túnel não se grita.' },
      { quem: 'pai', txt: 'ÊÔÔÔ!' },
    ] },
    // a Lagoa dos Quadros: a guria ainda espera o mar
    { s: 5450, falas: [
      { quem: 'guria', txt: 'AGORA é o mar!' },
      { quem: 'mae', txt: 'Lagoa dos Quadros.' },
      { quem: 'guria', txt: 'Quem botou tanta lagoa no caminho?' },
      { quem: 'pai', txt: 'É pra treinar o olho pro mar.' },
    ] },
    // a placa manda seguir pra Torres; o pai entra em Tramandaí
    { s: 7850, falas: [
      { quem: 'mae', txt: 'A placa diz Torres reto.' },
      { quem: 'pai', txt: 'Vamos por Tramandaí. As crianças querem ver o mar.' },
      { quem: 'guri', txt: 'A gente quer é chegar.' },
      { quem: 'mae', txt: 'Isso não é atalho, é passeio.' },
      { quem: 'pai', txt: 'Passeio também é caminho.' },
    ] },
    // o mar, finalmente o de verdade
    { s: 9600, falas: [
      { quem: 'guria', txt: 'Aquilo é o mar? Me diz que é o mar!' },
      { quem: 'pai', txt: 'Agora é. O de verdade.' },
      { quem: 'mae', txt: 'Pode gritar, filha.' },
      { quem: 'guria', txt: 'MAAAAR!' },
    ] },
    // a plataforma de pesca
    { s: 10800, falas: [
      { quem: 'guri', txt: 'Uma ponte que não vai pra lugar nenhum!' },
      { quem: 'pai', txt: 'É a plataforma de pesca.' },
      { quem: 'guri', txt: 'E onde ela acaba?' },
      { quem: 'mae', txt: 'No peixe.' },
    ] },
    // a barra do rio
    { s: 12900, falas: [
      { quem: 'guri', txt: 'Olha os barquinhos voltando!' },
      { quem: 'mae', txt: 'É a barra. O rio entra no mar bem aqui.' },
      { quem: 'guria', txt: 'O rio sabe nadar?' },
      { quem: 'pai', txt: 'Melhor que o pai.' },
    ] },
    // a Estrada do Mar (eco do "Confia" da Lagoa dos Barros)
    { s: 13700, falas: [
      { quem: 'pai', txt: 'Estrada do Mar. Duna de um lado, casa do outro.' },
      { quem: 'guri', txt: 'E o mar?' },
      { quem: 'pai', txt: 'Atrás da duna. Confia.' },
      { quem: 'guria', txt: 'Vocês sempre dizem confia.' },
    ] },
    // as torres de basalto
    { s: 19400, falas: [
      { quem: 'guri', txt: 'Quem empilhou essas pedras?' },
      { quem: 'pai', txt: 'Vulcão. Faz muito tempo.' },
      { quem: 'guria', txt: 'Tem vulcão aqui?!' },
      { quem: 'mae', txt: 'Tinha. Foi embora, que nem a gente vai.' },
    ] },
    // a Ilha dos Lobos
    { s: 20700, falas: [
      { quem: 'guri', txt: 'Tem uma ilha lá no meio do mar!' },
      { quem: 'mae', txt: 'A Ilha dos Lobos. Mora lobo-marinho lá.' },
      { quem: 'guria', txt: 'Lobo que nada?' },
      { quem: 'pai', txt: 'Lobo de férias.' },
    ] },
    // os balões sobre a cidade
    { s: 21500, falas: [
      { quem: 'guria', txt: 'Balão! Tem balão no céu!' },
      { quem: 'guri', txt: 'Dá pra ir de balão até Floripa?' },
      { quem: 'pai', txt: 'Dá. Mas o Uno não cabe no cesto.' },
      { quem: 'mae', txt: 'E tu não larga o Uno.' },
    ] },
    // o Mampituba: tchau, Rio Grande
    { s: 22850, falas: [
      { quem: 'mae', txt: 'Rio Mampituba. Do outro lado é Santa Catarina.' },
      { quem: 'guri', txt: 'A gente vai sair do Rio Grande?' },
      { quem: 'pai', txt: 'Só de corpo. O coração fica.' },
      { quem: 'mae', txt: 'E a cuia vai no porta-luvas.' },
      { quem: 'guria', txt: 'Tchau, Rio Grande!' },
    ] },
    // Santa Catarina (eco dos "quatrocentos e trinta quilômetros de pouco")
    { s: 23750, falas: [
      { quem: 'guri', txt: 'Já é Floripa?' },
      { quem: 'pai', txt: 'Quase.' },
      { quem: 'mae', txt: 'Duzentos e oitenta quilômetros de quase.' },
    ] },
  ],
  'sombrio-laguna': [
    // do outro lado do Mampituba
    { s: 60, falas: [
      { quem: 'guri', txt: 'Agora é Santa Catarina de verdade?' },
      { quem: 'pai', txt: 'De verdade. Olha a estrada: duas pistas.' },
      { quem: 'mae', txt: 'Uma pra ir e uma pra quem desistiu.' },
    ] },
    // a serra aparecendo no fundo do arrozal
    { s: 2900, falas: [
      { quem: 'guria', txt: 'Mãe, a montanha tá cortada!' },
      { quem: 'mae', txt: 'É a Serra Geral. Ela termina assim, de paredão.' },
      { quem: 'guri', txt: 'Quem cortou?' },
      { quem: 'pai', txt: 'Ninguém. Ela já veio fatiada.' },
    ] },
    // o pôr do sol no arrozal
    { s: 5300, falas: [
      { quem: 'mae', txt: 'Para de falar um pouquinho. Olha isso.' },
      { quem: 'guria', txt: 'O arroz tá pegando fogo!' },
      { quem: 'pai', txt: 'É o sol batendo na água, filha.' },
      { quem: 'guri', txt: 'Arroz com pôr do sol. Prato do dia.' },
    ] },
    // a palavra difícil
    { s: 8350, falas: [
      { quem: 'guria', txt: 'A-ra-ra... A-ra-ran...' },
      { quem: 'guri', txt: 'Araranguá!' },
      { quem: 'guria', txt: 'Ararararanguá.' },
      { quem: 'pai', txt: 'Treina até Floripa.' },
    ] },
    // o pedágio
    { s: 10150, falas: [
      { quem: 'guri', txt: 'Pedágio em Santa Catarina também?' },
      { quem: 'pai', txt: 'Estrada boa tem pedágio em todo lugar.' },
      { quem: 'mae', txt: 'E estrada ruim tem buraco de graça.' },
    ] },
    // Tubarão
    { s: 11700, falas: [
      { quem: 'guria', txt: 'TUBARÃO?! Fecha a janela!' },
      { quem: 'pai', txt: 'É só o nome da cidade.' },
      { quem: 'guria', txt: 'Fecha mesmo assim.' },
    ] },
    // a usina aparecendo
    { s: 12700, falas: [
      { quem: 'guri', txt: 'Aquela chaminé tá soltando nuvem!' },
      { quem: 'mae', txt: 'É a termelétrica. Faz luz queimando carvão.' },
      { quem: 'guria', txt: 'E o trem traz o carvão?' },
      { quem: 'pai', txt: 'Traz. E a gente passa ele.' },
    ] },
    // o sambaqui
    { s: 17150, falas: [
      { quem: 'guri', txt: 'Aquele morro é feito de concha?' },
      { quem: 'mae', txt: 'Sambaqui. O povo antigo comia marisco e ia empilhando.' },
      { quem: 'guria', txt: 'E ninguém juntava o lixo?' },
      { quem: 'pai', txt: 'Juntava. Ali, ó. Virou morro.' },
    ] },
    // a ponte lá na frente
    { s: 18700, falas: [
      { quem: 'guri', txt: 'Que ponte gigante!' },
      { quem: 'pai', txt: 'Ponte Anita Garibaldi. É estaiada.' },
      { quem: 'guria', txt: 'Estaiada é o quê?' },
      { quem: 'pai', txt: 'Pendurada por esses cabos.' },
      { quem: 'guria', txt: 'E se arrebentar um?' },
      { quem: 'mae', txt: 'Tem mais quarenta.' },
    ] },
    // em cima da ponte
    { s: 19900, falas: [
      { quem: 'guri', txt: 'Lagoa dos dois lados!' },
      { quem: 'guria', txt: 'É o mar?' },
      { quem: 'mae', txt: 'Lagoa. Mas tu ganhou o mar hoje, filha.' },
      { quem: 'guria', txt: 'Ganhei. Tá guardado na memória.' },
    ] },
    // os botos
    { s: 20950, falas: [
      { quem: 'guria', txt: 'UM PEIXE PULOU! UM PEIXÃO!' },
      { quem: 'pai', txt: 'Boto. Os botos de Laguna.' },
      { quem: 'mae', txt: 'Eles pescam junto com o pessoal da tarrafa.' },
      { quem: 'guri', txt: 'Contrata eles pro nosso churrasco.' },
    ] },
    // o casario
    { s: 22500, falas: [
      { quem: 'mae', txt: 'Laguna. Terra da Anita Garibaldi.' },
      { quem: 'guri', txt: 'A da ponte?' },
      { quem: 'mae', txt: 'A da ponte, a da praça e a da história.' },
      { quem: 'pai', txt: 'Mulher que nunca perdeu o caminho.' },
      { quem: 'mae', txt: 'Ao contrário de certas pessoas.' },
    ] },
    // a placa, a noite, a última reta da etapa
    { s: 23800, falas: [
      { quem: 'guria', txt: 'Florianópolis, cem quilômetros.' },
      { quem: 'pai', txt: 'Cem é nada.' },
      { quem: 'mae', txt: 'Tu falou que Viamão era nada.' },
      { quem: 'guri', txt: 'Liga o farol, pai. Já é noite.' },
    ] },
  ],

  'laguna-floripa': [
    // a última etapa: o pai jura que não tem mais atalho
    { s: 60, falas: [
      { quem: 'guria', txt: 'É a última? A última mesmo?' },
      { quem: 'pai', txt: 'A última. Cem quilômetros e é Floripa.' },
      { quem: 'mae', txt: 'Cem quilômetros sem atalho.' },
      { quem: 'pai', txt: 'Sem atalho. Palavra de gaúcho.' },
    ] },
    // o porto de Imbituba aceso
    { s: 2350, falas: [
      { quem: 'guri', txt: 'Olha os guindastes acesos lá no mar!' },
      { quem: 'mae', txt: 'O porto de Imbituba. Navio de contêiner.' },
      { quem: 'guria', txt: 'Cabe o Uno num contêiner?' },
      { quem: 'pai', txt: 'Cabe o Uno e a casa da vó.' },
    ] },
    // a placa da Praia do Rosa: e lá vai ele
    { s: 3450, falas: [
      { quem: 'pai', txt: 'Praia do Rosa é logo ali. Cinco minutinhos.' },
      { quem: 'mae', txt: 'Não.' },
      { quem: 'pai', txt: 'É pra mostrar o mar de noite.' },
      { quem: 'mae', txt: 'Tu deu palavra de gaúcho!' },
      { quem: 'pai', txt: 'Isso não é atalho. É passeio.' },
    ] },
    // a estradinha
    { s: 4250, falas: [
      { quem: 'guri', txt: 'A estrada encolheu.' },
      { quem: 'mae', txt: 'Igual a minha paciência.' },
    ] },
    // o primeiro costão
    { s: 4650, falas: [
      { quem: 'guria', txt: 'Mãe, aquele morro entrou no mar!' },
      { quem: 'mae', txt: 'É o costão. Separa uma praia da outra.' },
      { quem: 'guri', txt: 'Igual a mala aqui no banco de trás.' },
    ] },
    // o luau
    { s: 5700, falas: [
      { quem: 'guri', txt: 'Tem uma fogueira na praia!' },
      { quem: 'pai', txt: 'É um luau. O pessoal canta e toca violão.' },
      { quem: 'guria', txt: 'A gente pode ir?' },
      { quem: 'mae', txt: 'A vó tá esperando, filha.' },
      { quem: 'guria', txt: 'A vó pode vir junto.' },
    ] },
    // a baleia, fora de época
    { s: 6500, falas: [
      { quem: 'guria', txt: 'MÃE! UMA BALEIA! COM UM FILHOTE!' },
      { quem: 'mae', txt: 'Baleia-franca? Mas ela só vem no inverno!' },
      { quem: 'guri', txt: 'Essa não leu a placa.' },
      { quem: 'pai', txt: 'Tá vendo? Valeu o atalho.' },
      { quem: 'mae', txt: 'Passeio.' },
    ] },
    // Garopaba
    { s: 8150, falas: [
      { quem: 'guri', txt: 'Aqui todo carro tem prancha em cima.' },
      { quem: 'pai', txt: 'O nosso tem mala.' },
      { quem: 'guria', txt: 'E uma família.' },
    ] },
    // de volta pra BR
    { s: 9600, falas: [
      { quem: 'mae', txt: 'Voltamos pra BR. Quanto tempo de passeio?' },
      { quem: 'pai', txt: 'Uns quarenta minutos.' },
      { quem: 'mae', txt: 'Cinco minutinhos, ele disse.' },
    ] },
    // a serra, no escuro: bate o sono
    { s: 10600, falas: [
      { quem: 'guria', txt: 'Tô com sono.' },
      { quem: 'mae', txt: 'Dorme, filha. Quando tu acordar, é Floripa.' },
      { quem: 'guria', txt: 'Promete?' },
      { quem: 'pai', txt: 'Prometo.' },
      { quem: 'guri', txt: 'Ele prometeu em Viamão também.' },
    ] },
    // o Cambirela
    { s: 13600, falas: [
      { quem: 'guri', txt: 'Que morrão escuro é aquele?' },
      { quem: 'mae', txt: 'O Cambirela. Tem gente que sobe lá de madrugada.' },
      { quem: 'guri', txt: 'Pra quê?' },
      { quem: 'pai', txt: 'Pra ver o sol nascer em cima de Floripa.' },
    ] },
    // a fila
    { s: 14800, falas: [
      { quem: 'pai', txt: 'Que fila é essa?' },
      { quem: 'mae', txt: 'Todo mundo chegando junto.' },
      { quem: 'guri', txt: 'Metade é gaúcho.' },
      { quem: 'pai', txt: 'E a outra metade?' },
      { quem: 'guri', txt: 'Também é gaúcho.' },
    ] },
    { s: 16000, falas: [
      { quem: 'guria', txt: 'A gente parou na Ilha?' },
      { quem: 'mae', txt: 'Ainda não. Isso é Palhoça.' },
      { quem: 'guria', txt: 'Palhoça é onde a gente para?' },
      { quem: 'pai', txt: 'Pelo jeito, é.' },
    ] },
    // a placa da Ilha: dessa vez ele segue
    { s: 17000, falas: [
      { quem: 'pai', txt: 'Florianópolis, à direita. Seguindo a placa!' },
      { quem: 'mae', txt: 'Olha só. Seguiu a placa.' },
      { quem: 'pai', txt: 'Eu sempre sigo a placa.' },
      { quem: 'guri', txt: 'Viamão.' },
      { quem: 'guria', txt: 'Viamão!' },
    ] },
    // a Hercílio Luz aparecendo, acesa
    { s: 18500, falas: [
      { quem: 'guri', txt: 'Olha aquela ponte acesa do lado!' },
      { quem: 'mae', txt: 'A Hercílio Luz. O cartão-postal de Floripa.' },
      { quem: 'guria', txt: 'Parece um colar!' },
      { quem: 'pai', txt: 'Um colar de cem anos.' },
    ] },
    // em cima da ponte
    { s: 19450, falas: [
      { quem: 'guria', txt: 'A gente tá em cima do mar!' },
      { quem: 'mae', txt: 'Da baía. Lá na frente é a Ilha.' },
      { quem: 'guri', txt: 'Então a gente tá chegando de verdade?' },
      { quem: 'pai', txt: 'De verdade, filho.' },
    ] },
    // a Ilha
    { s: 20450, falas: [
      { quem: 'mae', txt: 'Florianópolis.' },
      { quem: 'guria', txt: 'CHEGAMOS!' },
      { quem: 'guri', txt: 'CHEGAMOS! CHEGAMOS!' },
      { quem: 'pai', txt: 'Eu não disse? Toca pra Floripa!' },
    ] },
    { s: 21000, falas: [
      { quem: 'vo', txt: 'Chegaram? A janta tá no forno desde as seis!' },
      { quem: 'mae', txt: 'Chegamos, mãe! Tamo na Ilha.' },
      { quem: 'vo', txt: 'Graças a Deus. Teu marido se perdeu?' },
      { quem: 'mae', txt: 'Só um pouquinho.' },
    ] },
    // a última palavra
    { s: 21600, falas: [
      { quem: 'pai', txt: 'Viu? Nem me perdi.' },
      { quem: 'mae', txt: 'Viamão.' },
      { quem: 'pai', txt: 'Viamão foi turismo.' },
    ] },
  ],
}
