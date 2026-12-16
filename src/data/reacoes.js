/**
 * Reações da família a coisas que ACONTECEM na estrada, e gritaria dos outros
 * motoristas pela janela.
 *
 * REACOES: cada evento tem uma lista de conversas curtas (1 a 3 falas). O jogo
 *   sorteia uma que ainda não saiu e interrompe a conversa em andamento. A
 *   primeira fala reage NA HORA, porque aparece no instante em que acontece.
 * FALAS_DE_FORA: o que os outros motoristas gritam. String simples, ou
 *   { txt, tipos: [...] } quando só serve pra certo tipo de carro.
 *
 * Regras de tom: as mesmas do conversas.js. Ninguém se machuca, ninguém é
 * multado, ninguém para. O pai nunca admite nada. A velocidade máxima é 140
 * (160 com o pisa fundo).
 */

// O que a família fala quando ALGO ACONTECE na estrada. Interrompe a conversa
// em andamento. Cada evento é uma lista de conversas curtas sorteadas sem repetir.
export const REACOES = {

  // O Uno deu uma ré... quer dizer, uma encostada leve na traseira de outro.
  batida: [
    { falas: [
      { quem: 'mae', txt: 'Ai! Tu encostou nele!' },
      { quem: 'pai', txt: 'Foi um beijinho. Ele que freou cedo.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, tu bateu no carro da frente!' },
      { quem: 'pai', txt: 'Eu cumprimentei. É educação de estrada.' },
      { quem: 'mae', txt: 'Cumprimento a gente faz com a mão.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Ui! Fez toc!' },
      { quem: 'pai', txt: 'Não fez nada. Foi o asfalto.' },
      { quem: 'guri', txt: 'O asfalto tem placa, pai?' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Ele freou do nada!' },
      { quem: 'mae', txt: 'Tinha um carro parado, querido.' },
      { quem: 'pai', txt: 'Parado de um jeito suspeito.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Meu Deus, a minha sacola de bergamota!' },
      { quem: 'guri', txt: 'Rolou tudo pra debaixo do banco.' },
      { quem: 'pai', txt: 'Estoque estratégico. Tá guardado.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pegou de leve!' },
      { quem: 'guri', txt: 'Dá pra pegar mais forte da próxima?' },
      { quem: 'mae', txt: 'Não tem próxima.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Esse para-choque já tava assim.' },
      { quem: 'mae', txt: 'Esse para-choque era novo, querido.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'O moço da frente tá olhando pra gente.' },
      { quem: 'pai', txt: 'Dá tchau, filha. Sorri.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Bah! Olha pra frente!' },
      { quem: 'pai', txt: 'Eu tava olhando pra frente. Ele que tava perto.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Foi tipo bate-bate de parque, só que de graça.' },
      { quem: 'pai', txt: 'Isso. Cortesia da casa.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Meu suco derramou no mate do pai!' },
      { quem: 'pai', txt: 'Suco de mate. Tá inventado.' },
      { quem: 'mae', txt: 'Tá nojento.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Tu viu o carro, querido?' },
      { quem: 'pai', txt: 'Vi. Faltou eu ver a distância.' },
      { quem: 'mae', txt: 'Primeira vez que tu admite alguma coisa.' },
      { quem: 'pai', txt: 'Não admiti. Foi uma observação técnica.' },
    ] },
  ],

  // Passou raspando na lateral de outro carro.
  raspao: [
    { falas: [
      { quem: 'mae', txt: 'Ai, o retrovisor!' },
      { quem: 'pai', txt: 'Ele que abriu demais o retrovisor.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Raspou! Ouvi o chiado!' },
      { quem: 'pai', txt: 'É a pintura se cumprimentando.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Credo, eu vi a cara dele!' },
      { quem: 'pai', txt: 'Uma cara simpática. Até acenou.' },
      { quem: 'mae', txt: 'Acenou com o dedo.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Tinha espaço de sobra.' },
      { quem: 'mae', txt: 'Pra um fusquinha, quem sabe.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Tu tá ultrapassando ou tá dançando com ele?' },
      { quem: 'pai', txt: 'Um pouco das duas coisas.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Faltou um dedo, pai! Um dedo!' },
      { quem: 'pai', txt: 'Um dedo é margem de segurança.' },
      { quem: 'mae', txt: 'Um dedo é o que sobrou do susto.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Tá vendo? Raspou, mas passou.' },
      { quem: 'guri', txt: 'Isso é filosofia de vida?' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Mãe, o carro do lado tá fazendo careta.' },
      { quem: 'mae', txt: 'Não olha, filha. Finge que a gente é de outra cidade.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'A lataria fez um barulho horrível.' },
      { quem: 'pai', txt: 'Foi o dele. O Uno é blindado de orgulho.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Que raspão, tchê! Bem de cinema!' },
      { quem: 'pai', txt: 'Chama de ultrapassagem justa.' },
    ] },
  ],

  // Pancada: rodou, atravessou, escorregou de lado. O susto vem primeiro.
  acidente: [
    { falas: [
      { quem: 'mae', txt: 'AAAAI! SEGURA!' },
      { quem: 'guri', txt: 'DE NOVO! DE NOVO!' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'BAAAH! Tô rindo e chorando!' },
      { quem: 'pai', txt: 'Tudo sob controle!' },
      { quem: 'mae', txt: 'O carro tá virado pro outro lado!' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Rodou! Rodou igual pião!' },
      { quem: 'pai', txt: 'Manobra de retorno rápido.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'QUERIDOOOO!' },
      { quem: 'pai', txt: 'FOI DE PROPÓSITO!' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Meu estômago ficou lá atrás!' },
      { quem: 'guri', txt: 'Meu também! Foi o melhor!' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'A gente andou DE LADO, pai! De lado!' },
      { quem: 'pai', txt: 'Tração lateral. Coisa de carro italiano.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'SEGURA TODO MUNDO!' },
      { quem: 'guria', txt: 'EU TÔ SEGURANDO A BONECA!' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Ai meu Deus, ai meu Deus, ai meu Deus!' },
      { quem: 'guri', txt: 'Mãe, tu repetiu três vezes!' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'AAAAAH! Quero descer! Não, quero de novo!' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Mais uma volta, pai! Mais uma!' },
      { quem: 'mae', txt: 'NEM PENSA!' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Opa! Pista escorregadia!' },
      { quem: 'mae', txt: 'Tá seco!' },
      { quem: 'pai', txt: 'Seco e escorregadio. Acontece.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'O MATE! SALVA O MATE!' },
      { quem: 'pai', txt: 'TÔ SALVANDO!' },
      { quem: 'guri', txt: 'Ele largou o volante pra salvar o mate!' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Foi igual o brinquedo da praia!' },
      { quem: 'guri', txt: 'Só que sem fila!' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Esse foi o melhor momento da viagem!' },
      { quem: 'mae', txt: 'Ainda não terminou. Tô rezando.' },
    ] },
  ],

  // Alguns segundos depois do susto: todo mundo vivo, pai desconversando.
  depoisDoAcidente: [
    { falas: [
      { quem: 'mae', txt: 'Um, dois... Cadê o guri?' },
      { quem: 'guri', txt: 'Aqui! Quero repetir!' },
      { quem: 'mae', txt: 'Três. A guria?' },
      { quem: 'guria', txt: 'Aqui. Vou vomitar.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Foi uma manobra.' },
      { quem: 'mae', txt: 'Foi um pião.' },
      { quem: 'pai', txt: 'Manobra em formato de pião.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'O Uno é guerreiro. Tá inteiro.' },
      { quem: 'guri', txt: 'Só o retrovisor tá mirando o céu.' },
      { quem: 'pai', txt: 'Estilo.' },
    ] },
    { falas: [
      { quem: 'vo', txt: 'Alô? Eu senti um arrepio. Vocês tão bem?' },
      { quem: 'mae', txt: 'Tá tudo bem, mãe. Foi... trânsito.' },
      { quem: 'vo', txt: 'Sei. É o teu marido que tá dirigindo, né.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Todo mundo de cinto? Todo mundo inteiro?' },
      { quem: 'guri', txt: 'Eu perdi um tênis.' },
      { quem: 'guria', txt: 'Tá debaixo do meu banco. Cheira mal.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Alguém viu o que aconteceu?' },
      { quem: 'mae', txt: 'Todo mundo viu.' },
      { quem: 'pai', txt: 'Então ninguém comenta.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Pai, eu perdi um dente?' },
      { quem: 'mae', txt: 'Esse já tava mole, querida.' },
      { quem: 'guria', txt: 'Ganhei do Uno!' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, o mapa tá de cabeça pra baixo.' },
      { quem: 'mae', txt: 'O mapa tá certo. A gente que tava.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Isso aí é o charme do Uno.' },
      { quem: 'mae', txt: 'Rodar no meio da estrada?' },
      { quem: 'pai', txt: 'Ter um recurso que os outros não têm.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Respira, respira. A gente tá vivo.' },
      { quem: 'pai', txt: 'Eu tô respirando normal.' },
      { quem: 'guri', txt: 'Tu tá segurando o volante com os dois pés.' },
    ] },
    { falas: [
      { quem: 'vo', txt: 'Eu sonhei com um pião vermelho, filho.' },
      { quem: 'pai', txt: 'Foi coincidência, vó.' },
      { quem: 'vo', txt: 'Coincidência é o teu nome.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Mãe, posso contar pra vó que a gente rodou?' },
      { quem: 'mae', txt: 'Pode contar que a gente "dançou".' },
      { quem: 'pai', txt: 'Boa. Dançou.' },
    ] },
  ],

  // Um motorista bravo bateu de propósito no Uno.
  levouPancada: [
    { falas: [
      { quem: 'mae', txt: 'Ele bateu na gente! De propósito!' },
      { quem: 'pai', txt: 'Foi um toque de amizade.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Bah! Ele deu uma trombada em nós!' },
      { quem: 'pai', txt: 'Gente nervosa. Aceito.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'O moço tá com raiva da gente?' },
      { quem: 'mae', txt: 'Um pouquinho, querida. O pai explica.' },
      { quem: 'pai', txt: 'É um mal-entendido.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Capaz que ele não viu a gente.' },
      { quem: 'guri', txt: 'Pai, ele tá do lado, olhando.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'O que tu fez pra esse homem?' },
      { quem: 'pai', txt: 'Nada. Só passei bem na frente.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Tá tri! Parece filme de ação!' },
      { quem: 'mae', txt: 'Filme de ação não tem mãe junto.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Esse aí precisa de uns dias de praia.' },
      { quem: 'mae', txt: 'Todo mundo aqui precisa.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Pai, pede desculpa pra ele!' },
      { quem: 'pai', txt: 'Eu não devo desculpa.' },
      { quem: 'mae', txt: 'Deve, sim. Mas deixa.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Acelera. Sai de perto dele.' },
      { quem: 'pai', txt: 'Eu não fujo. Eu tomo outro caminho.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Ele tá vermelho igual tomate!' },
      { quem: 'guria', txt: 'Igual o Uno!' },
      { quem: 'pai', txt: 'O Uno é vermelho por classe.' },
    ] },
  ],

  // Raspando na defensa metálica, com faísca.
  guardrail: [
    { falas: [
      { quem: 'guri', txt: 'Faíscas! Tá saindo faísca!' },
      { quem: 'pai', txt: 'Efeito especial. De fábrica.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Tá encostando no guard-rail!' },
      { quem: 'pai', txt: 'Estou usando como guia.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Que barulho feio! Parece unha no quadro!' },
      { quem: 'mae', txt: 'Sai de lá!' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'A defensa tá no lugar errado.' },
      { quem: 'mae', txt: 'Ela tá no lugar dela há trinta anos.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Parece Réveillon!' },
      { quem: 'pai', txt: 'Já tô comemorando a chegada.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Meu Deus, a pintura!' },
      { quem: 'pai', txt: 'A pintura aguenta. É tinta de Uno.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Tá fazendo cosquinha no meu lado!' },
      { quem: 'guri', txt: 'Tá fazendo música!' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'É um carinho. A estrada gosta da gente.' },
      { quem: 'mae', txt: 'Estrada não gosta de ninguém.' },
    ] },
  ],

  // Pegou alguma coisa da beira: poste, placa, árvore, tambor, muro.
  obstaculo: [
    { falas: [
      { quem: 'mae', txt: 'Tu pegou a placa!' },
      { quem: 'pai', txt: 'Ela que tava torta. Endireitei.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, o poste!' },
      { quem: 'pai', txt: 'O poste tá ótimo. Eu conferi.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Bum! Que que foi isso?' },
      { quem: 'pai', txt: 'Um quebra-molas de lado.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Meu retrovisor... ainda tá aí?' },
      { quem: 'guri', txt: 'Tá. Meio virado pro céu.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Quem planta árvore na beira da estrada?' },
      { quem: 'mae', txt: 'A natureza, querido. Faz cem anos.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Derrubou alguma coisa lá atrás!' },
      { quem: 'pai', txt: 'Não derrubou nada. Ela que sentou.' },
    ] },
  ],

  // Rodando por muito tempo fora do asfalto.
  foraDaPista: [
    { falas: [
      { quem: 'mae', txt: 'Tu saiu da estrada!' },
      { quem: 'pai', txt: 'Atalho. Conheço este chão.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, a gente tá na grama.' },
      { quem: 'pai', txt: 'É pista verde. Mais ecológica.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Tô sacudindo toda! Vou vomitar sacudida!' },
      { quem: 'mae', txt: 'Volta pro asfalto, pelo amor de Deus.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Isso é uma tendência: turismo de aventura.' },
      { quem: 'mae', txt: 'A gente só queria ir pra praia.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Olha! Uma vaca!' },
      { quem: 'pai', txt: 'Ela que saiu da estrada. Eu tô na minha.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Tá poeira em tudo! Minha bergamota tá marrom!' },
      { quem: 'pai', txt: 'Tá com sabor de campo.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Estamos perdidos de novo?' },
      { quem: 'pai', txt: 'Nunca perdidos. Explorando.' },
      { quem: 'mae', txt: 'Perdidos, filha.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'O Uno é 4x4, então.' },
      { quem: 'pai', txt: 'Sempre foi. Ninguém acreditava.' },
    ] },
  ],

  // Deu meia-volta e está andando pra trás na viagem (pra Porto Alegre).
  contramao: [
    { falas: [
      { quem: 'mae', txt: 'Querido, Floripa é pro OUTRO lado.' },
      { quem: 'pai', txt: 'Eu sei. Esqueci de dar tchau pra uma vaca.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, aquela placa a gente já passou.' },
      { quem: 'pai', txt: 'Tô conferindo se ela tava certa.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'A gente vai voltar pra casa? Esqueci a boneca!' },
      { quem: 'pai', txt: 'Não, filha. É uma manobra.' },
      { quem: 'mae', txt: 'Uma manobra de vinte quilômetros.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'O sol tava na frente. Agora tá atrás.' },
      { quem: 'pai', txt: 'O sol que mudou de lugar.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'A gente tá indo de ré pra praia?' },
      { quem: 'pai', txt: 'De frente. A praia é que tá de costas.' },
    ] },
    { falas: [
      { quem: 'vo', txt: 'Já voltaram? Que bom, fiz bolo!' },
      { quem: 'mae', txt: 'Não, mãe. É só o teu genro.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Tu tá dando volta, né?' },
      { quem: 'pai', txt: 'Tô pegando embalo. Quem anda pra trás pega mais.' },
    ] },
  ],

  // Desvirou: depois da contramão, apontou pro lado certo de novo.
  desvirou: [
    { falas: [
      { quem: 'pai', txt: 'Pronto. Rota recalculada.' },
      { quem: 'mae', txt: 'Rota recalculada por mim.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Agora o sol voltou pra frente.' },
      { quem: 'pai', txt: 'Viu? Ele que tinha saído.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Ufa. Praia de novo?' },
      { quem: 'pai', txt: 'Sempre foi praia, filha.' },
    ] },
  ],

  // Derrapada longa, de cinema.
  derrapada: [
    { falas: [
      { quem: 'guri', txt: 'Que derrapada, pai! Nota dez!' },
      { quem: 'pai', txt: 'Isso é técnica.' },
      { quem: 'mae', txt: 'Isso é loucura.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'O carro tá de lado! De lado!' },
      { quem: 'pai', txt: 'Eu sei. Tá no controle.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Uuuuh... tô enjoando de lado.' },
      { quem: 'pai', txt: 'Olha pro horizonte, filha. Ele também tá de lado.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Parece rali!' },
      { quem: 'pai', txt: 'Fiz curso por correspondência.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Contra-esterço. Coisa fina.' },
      { quem: 'mae', txt: 'Contra-esterço é eu te dando um tapa.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Faz de novo, pai! Mas mais comprido!' },
      { quem: 'mae', txt: 'Não faz nada.' },
      { quem: 'pai', txt: 'Faço devagarinho. Só o necessário.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Meu suco foi pro teto!' },
      { quem: 'guri', txt: 'O meu foi pro sapato!' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Os pneus estão gritando!' },
      { quem: 'pai', txt: 'Eles estão cantando. Estão felizes.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Tu devia ter feito isso na autoescola!' },
      { quem: 'pai', txt: 'Fiz. Passei por mérito.' },
      { quem: 'mae', txt: 'Passou por sorte e um instrutor com sono.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Mãe, tô vendo a estrada pelo vidro da frente e do lado.' },
      { quem: 'mae', txt: 'Fecha o olho, filha. Pensa num pão com manteiga.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Controle absoluto.' },
      { quem: 'guri', txt: 'Pai, tu tá rindo de nervoso.' },
      { quem: 'pai', txt: 'Rindo de prazer.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Isso não é jeito de fazer curva.' },
      { quem: 'pai', txt: 'É o jeito rápido. O seguro é o mais lento.' },
      { quem: 'mae', txt: 'E o mais vivo.' },
    ] },
  ],

  // Pai sentou o pé: Uno no limite.
  turbo: [
    { falas: [
      { quem: 'guri', txt: 'O Uno tá urrando!' },
      { quem: 'pai', txt: 'É a alma dele acordando.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Vai fundir o motor!' },
      { quem: 'pai', txt: 'Esse motor é de confiança. Já viu coisa pior.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Mãe, o carro tá tremendo!' },
      { quem: 'mae', txt: 'Ele tá com medo, querida. Igual a gente.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Cento e sessenta! Eu vi no mostrador!' },
      { quem: 'pai', txt: 'É um número otimista.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Segura o mate que lá vamos nós!' },
      { quem: 'mae', txt: 'Segura o Uno, que ele vai soltar a porta.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Isso aí! Esse é o meu pai!' },
      { quem: 'mae', txt: 'Esse é o problema.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'A paisagem tá virando risco!' },
      { quem: 'pai', txt: 'Isso é velocidade, filha. Arte moderna.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Tá ouvindo esse barulho de lata?' },
      { quem: 'pai', txt: 'É o rádio.' },
      { quem: 'mae', txt: 'O rádio tá desligado.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Hoje o Uno é um foguete.' },
      { quem: 'guri', txt: 'Foguete sem asa e com porta-malas cheio de mala.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Mais! Mais! Mais!' },
      { quem: 'guria', txt: 'Menos! Menos! Menos!' },
      { quem: 'mae', txt: 'Tô com a guria.' },
    ] },
  ],

  // O pai fechou outro motorista (cortou na frente).
  fechou: [
    { falas: [
      { quem: 'mae', txt: 'Tu fechou ele!' },
      { quem: 'pai', txt: 'Ele que não tinha pressa.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Fechada de mestre! Ele quase caiu!' },
      { quem: 'pai', txt: 'Estratégia de reposicionamento.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'O moço tá buzinando de bravo!' },
      { quem: 'pai', txt: 'Tá agradecendo. Dá tchau.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Tinha espaço.' },
      { quem: 'mae', txt: 'Tinha espaço pra uma bicicleta.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Pisca antes, homem de Deus!' },
      { quem: 'pai', txt: 'Eu pisquei por dentro. Mentalmente.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Ele ficou com a cara de um peixe!' },
      { quem: 'pai', txt: 'Admirado com a minha condução.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'O lugar tava vago.' },
      { quem: 'mae', txt: 'Ele tava dentro dele.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Pai, tu cortou o caminho do Fusca!' },
      { quem: 'pai', txt: 'O Fusca entende. Já foi jovem.' },
    ] },
  ],

  // Um motorista emparelhou e quer correr.
  corredor: [
    { falas: [
      { quem: 'guri', txt: 'Pai! Ele quer um racha!' },
      { quem: 'mae', txt: 'Nem pensa nisso.' },
      { quem: 'pai', txt: 'Eu nem tô pensando. Tô sentindo.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Passa ele, pai! Passa ele!' },
      { quem: 'mae', txt: 'Olha pra mim.' },
      { quem: 'pai', txt: 'Só um pouquinho, meu bem.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'O homem do lado tá te encarando.' },
      { quem: 'pai', txt: 'Eu não olho. Aceito com os pneus.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Esse aí não sabe com quem tá falando.' },
      { quem: 'guria', txt: 'Com um Uno?' },
      { quem: 'pai', txt: 'Com UM Uno. Tá errado.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Ele tá fazendo sinal de vem!' },
      { quem: 'mae', txt: 'Isso é sinal de ninguém ligar.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Vou só dar uma acelerada simbólica.' },
      { quem: 'mae', txt: 'Simbólica quanto?' },
      { quem: 'pai', txt: 'Até o fim do pedal.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Pai, ele tá de óculos escuros!' },
      { quem: 'pai', txt: 'Ele tem medo de mim. Tá se escondendo.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'A gente tem uma família no carro.' },
      { quem: 'pai', txt: 'Uma família veloz.' },
      { quem: 'guri', txt: 'Vamos, vamos!' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Aposto uma bala que tu ganha, pai.' },
      { quem: 'pai', txt: 'Aceito a aposta.' },
      { quem: 'mae', txt: 'Eu não aceito nada.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Hoje eu tô inspirado.' },
      { quem: 'mae', txt: 'Hoje tu tá é com o mate batendo no cérebro.' },
    ] },
  ],

  // O Uno deixou o desafiante pra trás.
  ganhouRacha: [
    { falas: [
      { quem: 'guri', txt: 'Ganhamos! Ganhamos!' },
      { quem: 'pai', txt: 'Foi só um passeio em ritmo vivo.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Eu avisei que o Uno era bom.' },
      { quem: 'mae', txt: 'Tu nunca avisou. Tu rezou.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Ele ficou pequenininho lá atrás!' },
      { quem: 'guri', txt: 'Do tamanho de um grão de arroz!' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Muito bem. Agora reduz.' },
      { quem: 'pai', txt: 'Eu reduzo quando a vitória chegar na cabeça.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, tu é um herói!' },
      { quem: 'pai', txt: 'Eu sei, filho. Mas fala baixo, pra não dar sorte.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Tá vendo? Humildade e motor.' },
      { quem: 'mae', txt: 'Tá faltando a humildade.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Meu suco nem derramou!' },
      { quem: 'pai', txt: 'Condução de campeão, filha.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Tá bom, tá bom. Tu ganhou. Agora respira.' },
      { quem: 'pai', txt: 'Eu tô respirando. Em marcha ré emocional.' },
    ] },
  ],

  // O desafiante abriu e deixou o Uno pra trás: pai dá desculpa.
  perdeuRacha: [
    { falas: [
      { quem: 'pai', txt: 'O Uno tá pesado. Tem muita mala.' },
      { quem: 'mae', txt: 'Tem três mala.' },
      { quem: 'pai', txt: 'E o mate. O mate pesa.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Ele ganhou, pai!' },
      { quem: 'pai', txt: 'Eu deixei. Cortesia.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Perdi porque o carro ainda tá esquentando.' },
      { quem: 'mae', txt: 'Estamos na estrada há duas horas.' },
      { quem: 'pai', txt: 'É um motor tímido.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Ele foi embora. Tchau!' },
      { quem: 'pai', txt: 'Não dá tchau pra ele, filha.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Ainda bem. Dessa vez perdeu e não aconteceu nada.' },
      { quem: 'pai', txt: 'Eu não perdi. Eu cheguei depois.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Foi o peso da vergonha, né, pai?' },
      { quem: 'pai', txt: 'Foi o vento contra.' },
      { quem: 'mae', txt: 'Tá sem vento.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Esse aí tem turbo.' },
      { quem: 'guria', txt: 'Esse tem asa?' },
      { quem: 'pai', txt: 'Tem. Tá escondida.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Pelo menos a gente tá inteiro.' },
      { quem: 'pai', txt: 'E com a dignidade. Mais ou menos.' },
    ] },
  ],

  // Um motorista bravo está atrás, buzinando e gritando.
  brabo: [
    { falas: [
      { quem: 'guri', txt: 'Pai! Tem um homem bravo atrás!' },
      { quem: 'pai', txt: 'Tá com pressa. Deixa ele.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Ele tá colado na gente!' },
      { quem: 'pai', txt: 'Tá admirando o para-choque.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Ele tá fazendo careta de monstro!' },
      { quem: 'mae', txt: 'Não olha pra trás, filha.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Ele tá gritando pra caramba!' },
      { quem: 'pai', txt: 'Deve estar cantando. Gosta de música.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'O que tu fez pra ele?' },
      { quem: 'pai', txt: 'Nada. Eu sou inocente até que provem o contrário.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Eu não fujo. Eu só ando rápido.' },
      { quem: 'guri', txt: 'Anda rápido, então!' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Mãe, ele buzinou no meu ouvido!' },
      { quem: 'mae', txt: 'Põe a boneca na orelha, filha.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Que perseguição! Parece filme!' },
      { quem: 'mae', txt: 'Filme de terror.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Todo mundo calmo. É gente que não tem mate.' },
      { quem: 'mae', txt: 'Esse gritou mais alto que o mate.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Acelera um pouco, vai.' },
      { quem: 'pai', txt: 'Tá vendo? Até tu concorda.' },
      { quem: 'mae', txt: 'Concordo com a fuga, não com o motivo.' },
    ] },
  ],

  // O bravo desistiu ou ficou pra trás.
  braboDesistiu: [
    { falas: [
      { quem: 'guri', txt: 'Ele sumiu! Foi embora!' },
      { quem: 'pai', txt: 'Respeito conquistado.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Ufa. Já não era sem tempo.' },
      { quem: 'pai', txt: 'Eu nunca me preocupei.' },
      { quem: 'mae', txt: 'Tu tava suando.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'O moço bravo ficou lá longe!' },
      { quem: 'guri', txt: 'Do tamanho de uma formiga!' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Viu? Ele só queria conversar.' },
      { quem: 'mae', txt: 'Ele queria te dar um tapa.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Ele desistiu porque o Uno é veloz.' },
      { quem: 'pai', txt: 'Isso. Foi o Uno.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Agora pisca antes da próxima, por favor.' },
      { quem: 'pai', txt: 'Vou piscar com os dois olhos.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Posso olhar pra trás agora?' },
      { quem: 'mae', txt: 'Pode, filha. Acabou o monstro.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Esse tipo de gente cansa rápido.' },
      { quem: 'guri', txt: 'Tu também ficou cansado, pai. Tava arfando.' },
    ] },
  ],

  // Alguém buzinou.
  buzinaram: [
    { falas: [
      { quem: 'guri', txt: 'Alguém buzinou pra gente!' },
      { quem: 'pai', txt: 'Foi um elogio.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Que buzinaço! O que tu fez?' },
      { quem: 'pai', txt: 'Existi. Isso incomoda alguns.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Pi-pi! Pi-pi! Buzina também, pai!' },
      { quem: 'pai', txt: 'Respondo à altura.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Buzina de quem não sabe dirigir.' },
      { quem: 'mae', txt: 'Buzina de quem sabe.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Foi o caminhão! Parecia um navio!' },
      { quem: 'pai', txt: 'Um navio no meio da estrada. Coisa de Rio Grande.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Ele buzinou duas vezes.' },
      { quem: 'pai', txt: 'Uma de saudação, outra de arrependimento.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Meu ouvido tá fazendo biiiiii.' },
      { quem: 'mae', txt: 'É a buzina, filha. Vai passar.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, tu fez alguma coisa, né.' },
      { quem: 'pai', txt: 'Filho, eu faço tudo. Ninguém reconhece.' },
    ] },
  ],

  // Um apressado passou costurando o trânsito, buzinando, sem bater em ninguém.
  apressado: [
    { falas: [
      { quem: 'guri', txt: 'Olha esse aí, pai! Passou voando!' },
      { quem: 'pai', txt: 'Esse aí vai chegar antes e esperar a gente.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Esse aí deixou o feijão no fogo.' },
      { quem: 'guria', txt: 'Coitado do feijão.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Costurando o trânsito! Isso é que é barbeiragem.' },
      { quem: 'guri', txt: 'Tu fez igual agora há pouco.' },
      { quem: 'pai', txt: 'Eu fiz com técnica.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Ele tá com pressa de ir no banheiro, igual eu.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Deixa ir, querido. Não é corrida.' },
      { quem: 'pai', txt: 'Eu nem tinha pensado em correr.' },
      { quem: 'guri', txt: 'Ele já tá com a mão no câmbio.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Pai, por que ele buzinou pra todo mundo?' },
      { quem: 'pai', txt: 'É o jeito dele dizer bom dia.' },
    ] },
    { falas: [
      { quem: 'mae', txt: 'Lá na frente a gente encontra ele no pedágio.' },
      { quem: 'pai', txt: 'E eu vou dar tchauzinho.' },
      { quem: 'mae', txt: 'Não vai dar tchauzinho nenhum.' },
    ] },
    { falas: [
      { quem: 'guri', txt: 'Ele trocou de faixa sem pisca!' },
      { quem: 'pai', txt: 'Pisca é pra quem tem tempo, filho.' },
      { quem: 'mae', txt: 'Ensina direito o guri!' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Vrummm! Fez vrummm!' },
      { quem: 'pai', txt: 'O Uno também faz vrummm.' },
      { quem: 'guri', txt: 'O Uno faz vrum. Um vrum só.' },
    ] },
    { falas: [
      { quem: 'pai', txt: 'Apressado come cru, já dizia meu pai.' },
      { quem: 'guria', txt: 'Ele vai comer cru?' },
      { quem: 'mae', txt: 'Vai comer poeira, se o pai deixar.' },
    ] },
  ],

  // Trocaram a rádio (R). O locutor entra com a vinheta, e às vezes alguém
  // tem opinião. Uma lista por estação, mais o desligou.
  radio_chimarrao: [
    { falas: [{ quem: 'radio', txt: 'Chimarrão FM, noventa e oito e um! Vanerão até o litoral!' }] },
    { falas: [
      { quem: 'radio', txt: 'Chimarrão FM! A que toca o Rio Grande!' },
      { quem: 'pai', txt: 'Essa sim é música de estrada.' },
    ] },
    { falas: [
      { quem: 'radio', txt: 'Noventa e oito e um, Chimarrão! Arrasta o pé, vivente!' },
      { quem: 'guria', txt: 'Eu sei dançar essa!' },
      { quem: 'mae', txt: 'Sentada, filha. Com cinto.' },
    ] },
    { falas: [
      { quem: 'radio', txt: 'Chimarrão FM, com a gaita mais ligeira do Sul!' },
      { quem: 'guri', txt: 'Por que a gaita do rádio faz piu-piu de videogame?' },
      { quem: 'pai', txt: 'É modernidade, filho.' },
    ] },
  ],
  radio_minuano: [
    { falas: [{ quem: 'radio', txt: 'Minuano FM, noventa e um e sete. Milonga pra quem vai longe.' }] },
    { falas: [
      { quem: 'radio', txt: 'Minuano FM. Chamamé e milonga, sem pressa.' },
      { quem: 'mae', txt: 'Essa é boa pra guria dormir.' },
      { quem: 'guria', txt: 'Eu não tô com sono!' },
    ] },
    { falas: [
      { quem: 'radio', txt: 'Minuano, noventa e um e sete, soprando contigo.' },
      { quem: 'pai', txt: 'Música de pensar na vida.' },
      { quem: 'guri', txt: 'Pensar em quê?' },
      { quem: 'pai', txt: 'No caminho. Que eu sei qual é.' },
    ] },
  ],
  radio_ratoeira: [
    { falas: [{ quem: 'radio', txt: 'Rádio Ratoeira, cento e quatro e três, direto do litoral!' }] },
    { falas: [
      { quem: 'radio', txt: 'Ratoeira, cento e quatro e três! Xote pra quem vai pra praia!' },
      { quem: 'guria', txt: 'Ratoeira? Tem rato na rádio?' },
      { quem: 'mae', txt: 'É uma dança de roda lá de Santa Catarina.' },
    ] },
    { falas: [
      { quem: 'radio', txt: 'Rádio Ratoeira! Já tá cheirando a maresia!' },
      { quem: 'guri', txt: 'Eu não sinto cheiro nenhum.' },
      { quem: 'pai', txt: 'É rádio, guri. Tem que imaginar.' },
    ] },
  ],
  radio_desligado: [
    { falas: [{ quem: 'mae', txt: 'Até que enfim, silêncio.' }] },
    { falas: [{ quem: 'guri', txt: 'Ah, pai! Liga de novo!' }] },
    { falas: [
      { quem: 'pai', txt: 'Agora dá pra ouvir o motor.' },
      { quem: 'mae', txt: 'Que delícia.' },
    ] },
    { falas: [
      { quem: 'guria', txt: 'Eu canto, então! Lá-lá-lá...' },
      { quem: 'mae', txt: 'Liga o rádio.' },
    ] },
  ],
}

// O que os outros motoristas gritam pela janela. Strings simples; ou
// { txt, tipos: ['caminhao'] } quando só serve pra um tipo de carro.
export const FALAS_DE_FORA = {

  // Desafiante chamando pro racha.
  desafio: [
    'Esse Uno não passa de cem!',
    'Bora, Uno 1.0!',
    'Vem, se tu tem coragem!',
    'Duvido tu me passar!',
    'Quero ver o motor de panela!',
    'Aposto um chimarrão!',
    'Aí, tchê! Vamo ver!',
    'Chega mais, vivente!',
    { txt: 'Meu Fusca ganha de ti!', tipos: ['fusca'] },
    { txt: 'A Brasília aqui é mais veloz!', tipos: ['brasilia'] },
    { txt: 'Tá com medo da minha Kombi?', tipos: ['kombi'] },
    { txt: 'Opala não perde pra Uno!', tipos: ['opala'] },
  ],

  // Emparelhado, provocando.
  lado: [
    'Tá devagar hoje, hein!',
    'Cadê o turbo, guri?',
    'Eu tô só no segundo!',
    'Acorda, Uno!',
    'Tá com a mala cheia, né!',
    'Dá pra ouvir o motor chorar!',
    'Olha pra mim, bem de perto!',
    'Vem, vem, vem!',
    { txt: 'O Chevette te alcança!', tipos: ['chevette'] },
    { txt: 'Meu caminhão pesa mais!', tipos: ['caminhao'] },
  ],

  // O desafiante passou e foi embora.
  corredorGanhou: [
    'Fica aí no retrovisor!',
    'Tchau, tchau, Uno!',
    'Até a próxima, guri!',
    'Aprende com o mestre!',
    'Bah! Mais devagar, hein!',
    'Passei! Passei!',
    'Te vejo no posto!',
    { txt: 'Fusca é raça, tchê!', tipos: ['fusca'] },
  ],

  // O desafiante ficou pra trás, mau perdedor.
  corredorPerdeu: [
    'Foi sorte! Foi sorte!',
    'Tava com o freio de mão!',
    'Revanche! Quero revanche!',
    'Me enganaram no combustível!',
    'Eu tava só aquecendo!',
    'Aquele Uno é turbinado!',
    'Capaz! Isso não vale!',
    { txt: 'A Kombi tava carregada!', tipos: ['kombi'] },
  ],

  // Motorista bravo perseguindo.
  xinga: [
    'Ô, barbeiro!',
    'Volta pra autoescola!',
    'Quem te deu carteira?',
    'Aprende a dirigir, guri!',
    'Tá pensando que a estrada é tua?',
    'Vai tomar um mate e sossega!',
    'Olha o que tu fez, tchê!',
    'Maluco! Maluquinho!',
    'Para de cortar, bagual!',
    'Eu tenho advogado!',
    'Eu vou te achar na praia!',
    { txt: 'Meu Fusca é mais velho que ti!', tipos: ['fusca'] },
    { txt: 'Vou te atropelar com a Kombi!', tipos: ['kombi'] },
    { txt: 'Sai da frente, tá pesado!', tipos: ['caminhao'] },
  ],

  // Motorista bravo batendo no Uno.
  ataca: [
    'Toma!',
    'Aprende!',
    'Isso é pra ti!',
    'Recebe!',
    'Pra tu criar juízo!',
    'Lembrança de Porto Alegre!',
    'Te ensino na marra!',
    { txt: 'Toma uma da Brasília!', tipos: ['brasilia'] },
  ],

  // Motorista bravo desistindo.
  desiste: [
    'Vai, vai...',
    'Sorte tua que eu tô atrasado.',
    'Eu me canso, ô!',
    'Tá bom, tá bom...',
    'Hoje eu tô de bom humor.',
    'Deixa pra lá, tchê.',
    'Tu me paga na próxima!',
    { txt: 'O Chevette esquentou...', tipos: ['chevette'] },
  ],

  // Motorista tímido, passou perto demais ou foi acertado.
  assustado: [
    'Calma, moço!',
    'Meu Deus do céu!',
    'Eu tenho família!',
    'Ai, minha nossa!',
    'Devagar, por favor!',
    'Eu só tava passando!',
    'Cuidado, tchê!',
    { txt: 'Minha Kombi é frágil!', tipos: ['kombi'] },
  ],

  // O carro que o Uno acabou de encostar atrás.
  batido: [
    'Ô! Tá cego?',
    'Meu para-choque novo!',
    'Quem te deu carteira, guri?',
    'Olha onde anda, bagual!',
    'Eu tinha acabado de lavar!',
    'Pra que tanta pressa?',
    'Ai, meu carrinho!',
    { txt: 'Logo o meu Fusca, ô!', tipos: ['fusca'] },
  ],

  // O apressado costurando, pra quem está atrapalhando o caminho dele.
  apressado: [
    'Sai da frente, Uno!',
    'Tô atrasado, tchê!',
    'Dá licença, vivente!',
    'Abre, abre, abre!',
    'Pista da esquerda é pra correr!',
    'Bora, que eu tenho hora!',
    'Com licença, com licença!',
    'Encosta essa carroça!',
    { txt: 'A Kombi tem pressa também!', tipos: ['kombi'] },
    { txt: 'Opala não espera ninguém!', tipos: ['opala'] },
  ],
}
