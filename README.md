<div align="center">

# SquadBuilder
### Copiloto de IA para dimensionar squads de engenharia

Descreva o projeto, receba o squad ideal com custo, prazo e risco, e negocie o cenário antes de contratar.

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)

[O problema](#o-problema) ·
[Funcionalidades](#funcionalidades) ·
[Telas](#telas) ·
[Arquitetura](#arquitetura) ·
[Como executar](#como-executar)

<img src="docs/screenshots/hero.jpeg" alt="Tela inicial do SquadBuilder" width="90%">

</div>

---

## O problema

Quase todo fundador erra o tamanho do time na hora de criar um produto digital, para um de dois lados:

| Subestimar | Superestimar |
|---|---|
| Acha o projeto "simples" e coloca tudo nas costas de poucas pessoas. | Contrata um squad grande demais, com papéis que a fase atual não pede. |
| **Resultado:** sobrecarga, burnout, prazo estourado e sistema cheio de bugs. | **Resultado:** custo mensal alto, caixa queimado antes de o MVP validar. |

O **SquadBuilder** é uma camada de realidade entre a ideia e a contratação. Ele ajuda a encontrar o ponto de equilíbrio entre **time, custo, prazo e risco**, e mostra o impacto de cada decisão antes de gastar com contratações.

## Como funciona

1. **Descreva o projeto** em texto livre e escolha alguns chips (tipo de produto, plataforma, estágio, complexidade).
2. **Receba o diagnóstico:** composição sugerida do squad, custo mensal, prazo estimado e índice de risco.
3. **Negocie em linguagem natural:** "e se eu tirar o QA e reduzir o prazo para 2 meses?"
4. **Veja o trade-off real** de cada ajuste e compare as versões do cenário.

## Funcionalidades

| Recurso | Descrição |
|---|---|
| **Entrada híbrida** | Chips de classificação rápida, texto livre e prazo ou teto mensal opcionais |
| **Leitura de escopo editável** | A interpretação da IA aparece como chips corrigíveis, e uma correção sua nunca é revertida em silêncio |
| **Dashboard do squad** | Headcount, custo mensal, prazo, investimento total, curva de alocação por papel e mês, composição e "por que este squad" |
| **Índice de risco** | Pontuação de 0 a 100 com os fatores que a compõem |
| **Premissas editáveis** | Contratação PJ ou CLT e custo de referência por papel, recalculando o cenário de verdade |
| **Negociação** | Chat em linguagem natural com trilha de versões comparáveis |
| **Menu de comando** | `Ctrl/Cmd + K` para navegar entre as seções |

## Telas

### Entrada do projeto
<img src="docs/screenshots/hero.jpeg" alt="Tela inicial" width="100%">

### Squad sugerido
<img src="docs/screenshots/squad.jpeg" alt="Squad sugerido" width="100%">

### Composição do time
<img src="docs/screenshots/composicao.jpeg" alt="Composição do time" width="100%">

### Índice de risco
<img src="docs/screenshots/indice.jpeg" alt="Índice de risco" width="100%">

### Negociação em linguagem natural
<img src="docs/screenshots/negociacao.jpeg" alt="Negociação do cenário" width="100%">

## Arquitetura

A regra central do projeto: **a IA nunca calcula custo, prazo ou risco.** Esses números saem de um motor determinístico em TypeScript puro. A LLM faz só duas coisas: extrair dados estruturados de texto livre e narrar em português os números que o motor já calculou.

Isso evita que a IA invente um número diferente a cada chamada para o mesmo input, e dá ao usuário uma estimativa em que ele pode confiar para uma decisão real de contratação.

```text
ProjectInput (chips + texto livre)
        │
        ▼
   /api/analyze   ──▶  Gemini extrai a ScopeAnalysis (tipos de produto, plataformas,
        │               estágio, complexidade, esforço, capacidades exigidas)
        ▼
  /api/recompute  ──▶  squadPlanner  → composição inicial     (determinístico)
        │               calculator    → custo e prazo          (determinístico)
        │               riskEngine   → índice de risco        (determinístico)
        │               Gemini só narra o resumo
        ▼
     Scenario (squad, custo mensal, prazo, risco, alertas, premissas)
        │
        ▼
  /api/negotiate  ──▶  Gemini interpreta a mensagem e devolve a proposta;
                        o motor recalcula tudo e nunca aceita números da LLM
```

### Módulos principais (`src/lib`)

| Arquivo | Responsabilidade |
|---|---|
| `server/gemini.ts` | Único ponto de contato com a API do Gemini |
| `engine/squadPlanner.ts` | Sugere a composição inicial do squad |
| `engine/calculator.ts` | Calcula custo mensal, prazo e monta o `Scenario` |
| `engine/riskEngine.ts` | Índice de risco (0 a 100) e seus fatores |
| `engine/allocationCurve.ts` | Curva de alocação mensal por papel |
| `engine/narrativeGuard.ts` | Detecta contradição entre o texto da LLM e o squad real |
| `engine/negotiationImpact.ts` | Descreve o trade-off entre duas versões do cenário |
| `engine/rates.ts` | Custos de referência por papel e senioridade, multiplicador CLT |

### Modelo de dados

```text
ProjectInput  →  (LLM)  →  ScopeAnalysis  →  (motor determinístico)  →  Scenario
```

Cada correção de premissa ou negociação gera uma `ScenarioVersion`, um snapshot comparável do cenário.

### Estrutura de pastas

```text
src/
├── app/
│   ├── api/analyze/       # extração de escopo (LLM)
│   ├── api/recompute/     # recálculo determinístico + narração
│   └── api/negotiate/     # negociação em linguagem natural
├── components/
│   ├── input/             # escopo, leitura do projeto e restrições
│   ├── dashboard/         # KPIs, curva de alocação, composição e risco
│   ├── negotiation/       # chat, impacto do ajuste e versões
│   ├── hero/              # preview e shader da home
│   ├── ui/                # primitivos e componentes compartilhados
│   └── SquadBuilderApp.tsx
├── hooks/                 # hooks de viewport
├── lib/
│   ├── engine/            # motor determinístico (squad, custo, prazo, risco)
│   ├── server/            # Gemini, validação de API e rate limit
│   └── fixtures/          # cenários de mock, preview e testes
└── types/                 # modelo de dados central

docs/
├── design/                # diretrizes e revisões de UI
└── screenshots/
```

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 16 (App Router) + React 19 |
| Linguagem | TypeScript |
| Estilo | Tailwind CSS v4 |
| Animações | Motion |
| IA | `@google/genai` (Gemini) |
| Validação | Zod, para o JSON estruturado que volta da LLM |
| Testes | Vitest + Testing Library |

Sem biblioteca de componentes de UI e sem banco de dados: o estado vive no client, e recarregar a página perde o progresso.

## Como executar

### Pré-requisitos

- Node 20 ou superior
- Chave gratuita da API do Gemini, gerada em [aistudio.google.com/apikey](https://aistudio.google.com/apikey), sem cartão de crédito

### Instalação

```bash
git clone https://github.com/miguelquintanilhapy/SquadBuilder.git
cd SquadBuilder
npm install
```

Copie o arquivo de exemplo e preencha sua chave em `GEMINI_API_KEY`:

```bash
cp .env.local.example .env.local
```

> [!WARNING]
> Nunca faça commit do `.env.local` nem da sua chave.

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

### Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run start` | Serve o build |
| `npm run lint` | ESLint |
| `npm test` | Testes com Vitest |

### Modo de preview, sem gastar cota da API

Fora de produção, a home aceita `?mock=<nome>` na URL para carregar um cenário fixo, rodando o motor determinístico de verdade sem chamar o Gemini. Os cenários ficam em `src/lib/fixtures/mockFixtures.ts`. O botão "Preview" carrega um cenário de `src/lib/fixtures/previewFixtures.ts`.

## Autor

Desenvolvido por **Miguel Quintanilha Gomes de Sales**.