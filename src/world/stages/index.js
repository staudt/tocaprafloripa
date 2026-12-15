import { etapa1 } from './etapa1.js'
import { etapa2 } from './etapa2.js'
import { etapa3 } from './etapa3.js'
import { etapa4 } from './etapa4.js'
import { etapa5 } from './etapa5.js'

/**
 * As etapas na ordem da viagem. A hora de uma começa onde a anterior parou
 * (`horaInicial` / `horaFinal` em cada uma), e o fim de uma é o começo da
 * próxima. `cartaoFim` é o cartão de tela cheia que aparece na passagem; o
 * da última é a chegada.
 */
export const ETAPAS = [etapa1, etapa2, etapa3, etapa4, etapa5]
