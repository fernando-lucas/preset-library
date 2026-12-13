# Preset Library

Preset Library e uma aplicacao local-first para organizar presets de guitarra, agrupados por setlists e associados a amplificadores.

Esta documentacao descreve o estado da aplicacao no fechamento da versao `v0.8.0`.

## Objetivo

O objetivo da aplicacao e permitir que o usuario mantenha uma biblioteca pessoal de presets de guitarra, com busca, tags, organizacao por setlists, detalhes de amplificadores e backup manual dos dados.

A aplicacao roda no navegador e armazena os dados localmente em IndexedDB. Nao ha backend, login ou sincronizacao remota nesta versao.

## Stack

- React
- TypeScript
- Vite
- React Router
- Dexie
- IndexedDB
- Tailwind CSS
- ESLint

## Funcionalidades

### Presets

- Listagem de presets da setlist ativa.
- Busca por nome, descricao e tags.
- Filtro por tags disponiveis na setlist ativa.
- Criacao de presets.
- Edicao de presets.
- Exclusao de presets.
- Visualizacao detalhada de um preset.
- Associacao de preset a um amplificador.
- Reordenacao manual de presets.
- Reordenacao preservada mesmo quando ha busca ou filtro por tag ativo.

### Setlists

- Listagem de setlists.
- Criacao de setlists.
- Edicao de setlists.
- Selecao de setlist ativa.
- Exclusao de setlists.
- Ao excluir uma setlist, os presets vinculados a ela tambem sao removidos.
- Se a setlist ativa for excluida, outra setlist disponivel passa a ser definida como ativa.
- Se todas as setlists forem excluidas, uma setlist padrao e criada automaticamente.

### Amplificadores

- Listagem de amplificadores cadastrados no banco local.
- Visualizacao detalhada de um amplificador.
- Listagem de presets que usam determinado amplificador.
- Amplificadores iniciais criados via seed.
- Nesta versao, os amplificadores ainda nao possuem tela de cadastro ou edicao.

### Backup

- Exportacao da biblioteca para um arquivo JSON.
- Importacao de backup JSON.
- O backup inclui:
  - presets
  - amplificadores
  - setlists
  - setlist ativa
  - versao do formato do backup
  - data de exportacao
- A importacao substitui todos os dados locais atuais.
- A importacao valida a estrutura basica e a versao do backup.
- Se a setlist ativa do backup nao existir nos dados importados, a aplicacao usa a primeira setlist disponivel como fallback.

## Rotas

| Rota | Descricao |
| --- | --- |
| `/` | Home com presets da setlist ativa |
| `/preset/:id` | Detalhes de um preset |
| `/new-preset` | Criacao de preset |
| `/preset/:id/edit` | Edicao de preset |
| `/setlists` | Listagem e selecao de setlists |
| `/new-setlist` | Criacao de setlist |
| `/setlists/:id/edit` | Edicao de setlist |
| `/amps` | Listagem de amplificadores |
| `/amp/:id` | Detalhes de um amplificador |
| `/backup` | Exportacao e importacao de dados |

## Modelo de dados

### Preset

```ts
interface Preset {
  id: string
  name: string
  ampId: string
  description: string
  setlistId: string
  tags: string[]
  order: number
}
```

### Amp

```ts
interface Amp {
  id: string
  name: string
  brand: string
  image: string
  description: string
}
```

### Setlist

```ts
interface Setlist {
  id: string
  name: string
  description: string
}
```

## Persistencia

Os dados sao armazenados localmente no navegador usando IndexedDB via Dexie.

Banco:

```ts
PresetLibraryDatabase
```

Tabelas:

- `presets`
- `amps`
- `setlists`

Indices atuais:

```ts
presets: 'id, name, ampId, setlistId'
amps: 'id, name, brand'
setlists: 'id, name, description'
```

A setlist ativa e armazenada separadamente em `localStorage`, usando a chave:

```ts
activeSetlistId
```

## Uso offline

Em producao, um Service Worker armazena em cache o HTML e os arquivos do app
(JavaScript, CSS e imagens) para permitir a abertura e a navegacao offline. Os
dados continuam no IndexedDB do proprio navegador; nao ha sincronizacao entre
dispositivos.

Para disponibilizar o app offline, abra-o primeiro com internet e aguarde o
carregamento completo. A instalacao/atualizacao do cache exige HTTPS (ou
`localhost` durante o desenvolvimento). Depois, rotas internas tambem abrem
offline. Uma primeira visita sem internet nao e possivel, pois o navegador ainda
nao tem como obter os arquivos do app.

## Seed inicial

### Adicionar ou alterar um amplificador da seed

1. Coloque a imagem em `src/assets/amps/`.
2. Em `src/data/ampImages.ts`, importe a imagem e adicione ou altere sua entrada em `ampImages` (`id`, `label` e `src`).
3. Em `src/database/seed.ts`, adicione ou altere a entrada correspondente em `seedAmps` (`id`, `name`, `brand`, `image` e `description`). Para usar a imagem, informe `imageById['id-da-imagem'] ?? defaultAmpImage`.
4. Para um amplificador novo, use um `id` unico e estavel. Nao reutilize o ID de outro amplificador.

Exemplo de imagem:

```txt
src/assets/amps/meu-amplificador.webp
```

### Alterar presets de exemplo da seed

Em `src/database/seed.ts`, edite a lista passada para `db.presets.bulkAdd`. O campo `ampId` deve corresponder ao `id` de um amplificador em `seedAmps`.

### Importante sobre dados ja salvos

- Amplificadores da seed com IDs novos sao adicionados ao banco local existente.
- Alterar dados de um amplificador cujo ID ja existe ou alterar os presets de exemplo nao atualiza registros ja salvos. A seed de presets so roda quando ainda nao ha presets.
- Para ver a seed atualizada como numa primeira instalacao, faca backup e limpe os dados do site no navegador. Isso apaga os dados locais desse app; depois, abra o app novamente para executar a seed.

## Formato do backup

O backup exportado segue o formato:

```json
{
  "version": 1,
  "exportedAt": "2026-05-23T00:00:00.000Z",
  "data": {
    "presets": [],
    "amps": [],
    "setlists": [],
    "activeSetlistId": null
  }
}
```

O formato do backup possui versao propria, independente da versao do schema do IndexedDB.

## Estrutura do projeto

```txt
src/
  components/
    AmpCard.tsx
    BottomNavigation.tsx
    PresetCard.tsx
    PresetForm.tsx
  database/
    db.ts
    seed.ts
  lib/
    activeSetlist.ts
    initializeApp.ts
  pages/
    AmpDetailsPage.tsx
    AmpsPage.tsx
    BackupPage.tsx
    EditPresetPage.tsx
    EditSetlistPage.tsx
    HomePage.tsx
    NewPresetPage.tsx
    NewSetlistPage.tsx
    PresetDetailsPage.tsx
    SetlistsPage.tsx
  services/
    ampService.ts
    backupService.ts
    presetService.ts
    setlistService.ts
  types/
    amp.ts
    preset.ts
    setlist.ts
```

## Comandos

Instalar dependencias:

```bash
npm install
```

Rodar em desenvolvimento:

```bash
npm run dev
```

Gerar build de producao:

```bash
npm run build
```

Rodar lint:

```bash
npm run lint
```

Preview do build:

```bash
npm run preview
```

## Limitacoes conhecidas da v0.8.0

- Nao ha cadastro ou edicao de amplificadores.
- Nao ha upload de imagens pelo usuario.
- As imagens dos amplificadores usam placeholder generico.
- Nao ha sincronizacao em nuvem.
- Nao ha testes automatizados.
- A importacao de backup substitui toda a biblioteca atual.
- Validacoes de formulario ainda sao simples.
- Algumas mensagens de interface ainda misturam portugues e ingles.

## Evolucoes planejadas

- Cadastro e edicao de amplificadores.
- Novos atributos para amplificadores.
- Suporte a imagem personalizada para amplificadores.
- Melhorias de validacao nos formularios.
- Melhorias de acessibilidade.
- Melhor tratamento de estados de carregamento e erro.
- Estrategia de merge para importacao de backup.
- Testes automatizados para servicos e fluxos principais.
