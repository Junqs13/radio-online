# Conteúdo das redes da Antena Rock

Este ramo guarda o calendário de posts, reels e stories. Ele não faz parte do site, e o deploy usa só o ramo `main`.

- `calendario.json`: as semanas e as peças, com legendas, hashtags e horários. `arquivos` lista cada arquivo de mídia com uma versão (sha1 curto), e o Radar baixa de novo quando a versão muda.
- `img/<pasta>full/<arq>.jpg`: arte em tamanho real (capa, no caso dos reels).
- `img/<pasta>mini/<arq>.webp`: miniatura.
- `img/<pasta>video/<arq>.mp4`: vídeo dos reels.
- `index.html`: a página do Calendário Antena Rock (artefato do Claude, slug `de5f393c-2af2-45ce-8180-b25a242694bd`). Ela lê o `calendario.json`. O artefato publica estes mesmos arquivos, com os mesmos caminhos.

Quem lê:
- O Radar (D:\geek-news), na aba Redes, baixa daqui pelo raw.githubusercontent.com.
- O artefato Calendário Antena Rock, que tem uma cópia destes arquivos.

Pedidos novos chegam pela tabela `pedidos_conteudo` do Supabase do Radar (projeto geek-news). Os status são `novo`, `em_producao`, `pronto`, `erro` e `cancelado`.

As artes são geradas por `marca/redes-sociais/gerar.mjs` e os reels por `marca/redes-sociais/reels.mjs`, no ramo `main`.

## Peça

```json
{ "dia": 14, "tipo": "p1 | p2 | rl | st", "hora": "18h", "tema": "...", "arq": "seg-14-reel-africa",
  "legenda": "...", "tags": "#... #AntenaRock", "nota": "orientação para a hora de postar ou null" }
```

## Semana

```json
{ "id": "dezembro-14-a-20", "titulo": "14 a 20 de dezembro", "ritmo": "...", "pasta": "s6/", "comSom": true,
  "fim": "noite de domingo, 20", "zip": "antena-rock-artes-14-a-20-dez.zip",
  "dias": [{ "sem": "Segunda", "n": 14, "m": 12, "fato": "texto curto ou null" }], "pecas": [ ... ] }
```

A semana mais nova vem primeiro em `semanas`.
