/**
 * As falas da viagem. Disparam quando o jogador passa de certo ponto (s).
 * quem: 'motorista' | 'mae' | 'pai' | 'irmao' | 'radio' | 'placa'
 * Mantenha curto — é pra ler de relance a 180 por hora.
 */

export const FALAS = {
  'poa-viamao': [
    { s: 60, quem: 'motorista', txt: 'Bah, finalmente. Só mais seis horas e a gente tá na praia.' },
    { s: 230, quem: 'irmao', txt: 'Guri, tu trouxe a cuia?' },
    { s: 300, quem: 'motorista', txt: 'Tu acha que eu ia esquecer a cuia?' },

    { s: 520, quem: 'motorista', txt: 'Tchau, Guaíba. Te vejo em três semanas.' },
    { s: 900, quem: 'radio', txt: '♪ ...e agora, na Rádio Gaúcha, o trânsito da Freeway ♪' },
    { s: 1150, quem: 'irmao', txt: 'Liga no rádio que o Inter joga hoje.' },
    { s: 1240, quem: 'motorista', txt: 'Hoje é quinta.' },
    { s: 1320, quem: 'irmao', txt: 'E daí?' },

    { s: 1700, quem: 'mae', txt: 'Filho? Já saíram? Comeram alguma coisa?' },
    { s: 1820, quem: 'motorista', txt: 'Saímos agora, mãe. Faz quatro minutos.' },
    { s: 1920, quem: 'mae', txt: 'Então para numa padaria. Tu não pode dirigir de estômago vazio.' },

    { s: 2500, quem: 'motorista', txt: 'Canoas. Respira fundo.' },
    { s: 2700, quem: 'irmao', txt: 'Por que que tem sempre obra aqui?' },
    { s: 2820, quem: 'motorista', txt: 'Ninguém sabe. É assim desde que eu nasci.' },
    { s: 3100, quem: 'radio', txt: '♪ Lentidão de oito quilômetros na BR-116 ♪' },
    { s: 3200, quem: 'motorista', txt: 'Que bom que a gente não tá na 116.' },
    { s: 3600, quem: 'irmao', txt: 'A gente tá na 116?' },
    { s: 3700, quem: 'motorista', txt: '...' },

    { s: 4300, quem: 'motorista', txt: 'Pronto. Saiu da cidade. Agora sim.' },
    { s: 4700, quem: 'pai', txt: 'Guri, tu calibrou o pneu antes de sair?' },
    { s: 4800, quem: 'motorista', txt: 'Calibrei, pai.' },
    { s: 4900, quem: 'pai', txt: 'Os quatro?' },
    { s: 5000, quem: 'motorista', txt: 'Os quatro, pai.' },
    { s: 5100, quem: 'pai', txt: 'E o estepe?' },

    { s: 5600, quem: 'irmao', txt: 'Olha as coxilhas! Parece aquele papel de parede do Windows.' },
    { s: 6100, quem: 'motorista', txt: 'Esse Uno é 1.0, mas no plano ele voa.' },
    { s: 6400, quem: 'irmao', txt: 'E na subida?' },
    { s: 6500, quem: 'motorista', txt: 'Na subida a gente reza.' },

    { s: 6900, quem: 'radio', txt: '♪ ...vinte e dois graus em Porto Alegre, e o sol se põe às 19h42 ♪' },
    { s: 7400, quem: 'mae', txt: 'Filho? Tá dirigindo? Então desliga o telefone.' },
    { s: 7500, quem: 'motorista', txt: 'Tu que ligou, mãe.' },

    { s: 8000, quem: 'irmao', txt: 'Ã? Essa placa aí dizia Viamão?' },
    { s: 8120, quem: 'motorista', txt: 'Dizia.' },
    { s: 8240, quem: 'irmao', txt: 'Viamão não é pro outro lado?' },
    { s: 8360, quem: 'motorista', txt: 'É.' },
    { s: 8500, quem: 'irmao', txt: 'E a gente tá indo pra praia.' },
    { s: 8620, quem: 'motorista', txt: 'Tamo.' },
    { s: 8740, quem: 'irmao', txt: 'Então por que...' },
    { s: 8860, quem: 'motorista', txt: 'Confia.' },

    { s: 9400, quem: 'radio', txt: '♪ ...zzzk... sinal perdido ...zzzk... ♪' },
    { s: 9600, quem: 'irmao', txt: 'Por que que aquele tambor tá pegando fogo?' },
    { s: 9750, quem: 'motorista', txt: 'Não olha.' },
    { s: 10100, quem: 'irmao', txt: 'Tem um cara numa torre com binóculo.' },
    { s: 10250, quem: 'motorista', txt: 'Eu disse pra não olhar.' },

    { s: 10700, quem: 'mae', txt: 'Filho, cadê vocês? O mapa diz que vocês estão no meio do nada.' },
    { s: 10850, quem: 'motorista', txt: 'A gente tá em Viamão, mãe.' },
    { s: 10980, quem: 'mae', txt: 'Mas vocês não iam pra praia?' },
    { s: 11100, quem: 'motorista', txt: 'A gente vai. Por Viamão.' },
    { s: 11250, quem: 'mae', txt: 'Isso é coisa do teu pai.' },

    { s: 11800, quem: 'irmao', txt: 'Aquele Fusca tá nos seguindo faz dez minutos.' },
    { s: 11950, quem: 'motorista', txt: 'É um Fusca. Ele não segue ninguém, ele só vai.' },

    { s: 12500, quem: 'pai', txt: 'Guri. Quando chegar, manda mensagem.' },
    { s: 12620, quem: 'motorista', txt: 'Mando, pai.' },
    { s: 12740, quem: 'pai', txt: 'E calibra o pneu quando parar.' },

    { s: 13200, quem: 'motorista', txt: 'Ó lá. Dá pra sentir o cheiro de sal já.' },
    { s: 13500, quem: 'irmao', txt: 'Isso é cheiro de embreagem.' },
    { s: 13700, quem: 'motorista', txt: 'É cheiro de férias, guri.' },
  ],
}

export const QUEM = {
  motorista: { nome: 'VOCÊ', classe: '' },
  mae: { nome: 'MÃE (LIGAÇÃO)', classe: 'mae' },
  pai: { nome: 'PAI (LIGAÇÃO)', classe: 'pai' },
  irmao: { nome: 'TEU IRMÃO', classe: 'irmao' },
  radio: { nome: 'RÁDIO', classe: 'radio' },
  placa: { nome: '', classe: 'radio' },
}
