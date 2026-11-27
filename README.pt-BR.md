# Gráfica / Vue 3

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

Plataforma de gráfica online em Vue 3 + Tailwind: catálogo com opções (tamanho/papel/acabamento) e preço dinâmico, upload de arte mock, orçamento, acompanhamento de produção (timeline), e gestão (pedidos, board de produção, produtos) com dashboard. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Catálogo com opções + preço dinâmico
- Upload de arte (mock) + orçamento
- Board de produção por etapa
- Dashboard: pedidos, faturamento, prazo
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Produto: Opções e preço
- Orçamento: Estimativa
- Produção: Board por etapa
- Dashboard: Pedidos e prazo

## Stack

- Vue 3
- TypeScript
- Vite 6
- Tailwind CSS v4
- Pinia
- Vue Router 4
- ApexCharts
- VeeValidate

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `grafica@print.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.

## Estrutura do projeto

```
src/
├── assets/  styles
├── components/  app, layout, print, ui
├── composables/
├── data/
├── i18n/  locales
├── lib/
├── router/
├── stores/
├── views/  app, public
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/print-react
- Angular 19: https://github.com/danilo62x/print-angular
- Laravel 11: https://github.com/danilo62x/print-laravel
- HTML estático: https://github.com/danilo62x/print-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
