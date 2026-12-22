# Mesc-digital

Assistente digital para MESCs. Mostra como separar o Missal Romano para a Missa do dia: a página do próprio, do prefácio, da Oração Eucarística e da bênção final.

## Como funciona

- `src/calendario.ts`: calendário litúrgico do Brasil, da Arquidiocese de São Paulo e da Paróquia São Francisco de Assis.
- `src/santos.ts`: Próprio dos Santos, com a página de cada celebração.
- `src/missal.ts`: páginas do Próprio do Tempo, prefácios, Orações Eucarísticas e bênçãos.
- `src/main.ts`: a tela.

As páginas são as da edição brasileira de 2023 (3ª edição típica, CNBB). O repositório guarda só páginas e títulos: os textos do Missal têm direitos autorais e não devem ser incluídos aqui, nem o PDF.

## Rodar

```
npm install
npm run dev
npm test
npm run build
```
