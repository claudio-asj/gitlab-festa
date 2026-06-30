# GitLab Festa do Closed

Extensao simples para Chrome e Firefox que observa o board do GitLab e dispara
confete + som quando um card de issue entra em uma coluna `Closed`,
`Concluido`, `Done`, `Completed` ou `Finalizado`.

O projeto foi enxugado para ficar no formato mais direto de uma WebExtension:

- um unico `content script`
- sem `background` ou permissoes extras
- manifests separados para Chrome e Firefox
- build unico para gerar `dist/chrome` e `dist/firefox`

## Ambiente

O projeto assume desenvolvimento somente em Linux.

- comandos e exemplos usam shell Linux
- fluxo principal de dev: `npm` + `web-ext` no Linux
- suporte de desenvolvimento em Windows ficou fora de escopo

## Estrutura

```text
gitlab-festa/
|-- src/
|   |-- content/
|   |   |-- index.js
|   |   |-- config.js
|   |   |-- effects/
|   |   |   |-- confetti.js
|   |   |   `-- sound.js
|   |   |-- gitlab/
|   |   |   `-- board-monitor.js
|   |   `-- utils/
|   |       |-- dom.js
|   |       `-- text.js
|   |-- icons/
|   `-- manifests/
|       |-- chrome.json
|       `-- firefox.json
|-- dist/
|-- build.mjs
`-- package.json
```

## Como funciona

1. O `content script` roda nas paginas do GitLab definidas no manifest.
2. Ele procura colunas com nome de fechamento, como `Closed` ou `Concluido`.
3. Para cada coluna monitorada, ele tira um snapshot dos cards atuais.
4. Quando aparece uma nova issue nessa coluna, toca o som e solta confete.

Esse snapshot evita festa no carregamento inicial e reduz falso positivo quando o
board rerenderiza.

## Requisitos

- Linux
- Node.js 20+
- npm
- Firefox para `npm run dev`
- Chrome ou Chromium para teste manual da build Chromium

## Scripts

- `npm run build`: gera `dist/chrome`, `dist/firefox` e os `.zip`
- `npm run build:watch`: rebuild automatico
- `npm run clean`: limpa `dist/`
- `npm run lint`: roda o ESLint
- `npm run dev`: watch + Firefox com `web-ext`
- `npm run dev:chrome`: watch para Chromium

## Instalar localmente

### Chrome / Chromium

1. Rode `npm run build`
2. Abra `chrome://extensions`
3. Ative `Modo do desenvolvedor`
4. Clique em `Carregar sem compactacao`
5. Selecione `dist/chrome`

### Firefox

1. Rode `npm run build`
2. Abra `about:debugging#/runtime/this-firefox`
3. Clique em `Carregar complemento temporario`
4. Selecione `dist/firefox/manifest.json`

## Ajustes rapidos

Os nomes das colunas aceitas ficam em
[`src/content/config.js`](C:/Users/claju/Documents/gitlab-festa/src/content/config.js:1).

Se sua instancia do GitLab usa outro dominio, ajuste os `matches` em:

- [`src/manifests/chrome.json`](C:/Users/claju/Documents/gitlab-festa/src/manifests/chrome.json:1)
- [`src/manifests/firefox.json`](C:/Users/claju/Documents/gitlab-festa/src/manifests/firefox.json:1)
