# Sons

Todas as gravações vêm do [Freesound](https://freesound.org) e são **CC0**
(domínio público). Não precisam de crédito, mas fica o registro de onde saiu
cada uma e quem gravou.

| arquivo | origem | o que é |
|---|---|---|
| `motor-*.wav` | [152661](https://freesound.org/s/152661/) — "Car Acceleration Inside Car" | arrancada de dentro do carro; sete laços de giro constante (1.860 a 4.190 rpm) |
| `lenta.wav` | [269771](https://freesound.org/s/269771/) — "car idle", seth-m | Mini Cooper 1.6 4 cilindros em marcha lenta, ~890 rpm |
| `rodagem.wav` | [591079](https://freesound.org/s/591079/) — "Car rolling on asphalt" | Suzuki Alto rodando no asfalto, de dentro |
| `cascalho.wav` | [251662](https://freesound.org/s/251662/) — "Tires on Gravel Road 2" | pneu em estrada de chão |
| `chuva.wav` | [128707](https://freesound.org/s/128707/) — "Rain on Car Windshield" | chuva no para-brisa |
| `pneu.wav` | [71739](https://freesound.org/s/71739/) — "Chrysler LHS tire squeal 04", audible-edge | cantada de pneu |
| `buzina.wav` | [434878](https://freesound.org/s/434878/) — "Car Honking" | bi-bi |
| `batida.wav` | [675466](https://freesound.org/s/675466/) — "Two cars crash foley" | tranco de lata |

## Como foram feitos

Os scripts estão em `dev/sfx/` (Python com numpy e scipy). Partindo das prévias
HQ do Freesound convertidas pra wav mono 44,1 kHz numa pasta `wav44/`:

```
py rastreia.py wav44/152661.wav 1.0 8.6 45 170 f152661.npy   # acha o giro ao longo da arrancada
py lacos.py wav44/152661.wav f152661.npy sfx 2.3,3.2,4.1,5.0,6.6,7.5,8.0
py camas.py                                                  # laços de ruído, lenta e sons curtos
```

O `lacos.py` achata o tom de cada trecho (reamostra pela fase de explosão do
motor), tira o envelope de volume e fecha o laço num número inteiro de ciclos
de 4 tempos, então ele roda sem emenda. O rpm de cada laço está em
`src/audio/engine.js` (`MOTOR`); se refizer os laços, atualize lá.

Ficam em WAV de propósito: MP3 e AAC põem silêncio de enchimento no começo e
no fim, e o laço passa a dar um soluço.

# Música (o rádio)

Não há gravação nenhuma: o rádio é sintetizado em WebAudio
(`src/audio/radio.js`) a partir das partituras em `src/data/musicas.js`.
Arranjo, síntese e as melodias de hoje são do próprio projeto — originais
"à moda de", com nome de lugar da viagem. O que vem da tradição são os
ritmos (vanerão, rancheira, milonga, chamamé, xote), que não têm dono.

Melodia tradicional de verdade só entra transcrita de partitura em domínio
público, com a fonte anotada aqui e no campo `fonte` da música. Nunca de
memória, nunca de transcrição ou arranjo moderno protegido. Fontes boas:

- IMSLP, *Ensaio sobre música brasileira*, Mário de Andrade, 1928 (DP no
  Brasil desde 2016): [Prenda Minha](https://imslp.org/wiki/Prenda_minha_(Folk_Songs,_Brazilian))
  ("recolhida no R. G. do Sul"), [Ronda](https://imslp.org/wiki/Ronda_(Folk_Songs,_Brazilian))
  (zona missioneira).
- IMSLP, Ernani Braga, *Prenda minha*, Ricordi, 1947 (DP desde 2019).
- Cuidado: as gravações do IMSLP são CC BY-NC-ND ou "Non-PD US" — não servem.

| música | estação | origem da melodia |
|---|---|---|
| Vanerão da Freeway | Chimarrão FM | original do projeto |
| Vaneira do Uno | Chimarrão FM | original do projeto |
| Rancheira do Pedágio | Chimarrão FM | original do projeto |
| Milonga do Minuano | Minuano FM | original do projeto |
| Milonga do Farol | Minuano FM | original do projeto |
| Chamamé da Lagoa dos Barros | Minuano FM | original do projeto |
| Xote da Ilha | Rádio Ratoeira | original do projeto |
| Xote do Boi de Mamão | Rádio Ratoeira | original do projeto |
| Ratoeira da Lagoa | Rádio Ratoeira | original do projeto |
