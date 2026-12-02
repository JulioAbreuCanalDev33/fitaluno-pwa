<div align="center">

# FitAluno

### Seu treino e sua rotina financeira em um só lugar.

Uma Progressive Web App (PWA) mobile-first para alunos acompanharem treinos, planos e pagamentos — com experiência instalável no iPhone, treinos liberados automaticamente e backend no Supabase.

[**Abrir aplicação**](https://fitaluno.vercel.app) · [**Repositório**](https://github.com/JulioAbreuCanalDev33/fitaluno-pwa) · [**Reportar problema**](https://github.com/JulioAbreuCanalDev33/fitaluno-pwa/issues)

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![npm](https://img.shields.io/badge/npm-CB3837?style=for-the-badge&logo=npm&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)

</div>

---

## 🔗 Links rápidos

| O que | Link |
| --- | --- |
| **App em produção** | https://fitaluno.vercel.app |
| **Repositório** | https://github.com/JulioAbreuCanalDev33/fitaluno-pwa |
| **Projeto no Supabase (dashboard)** | https://supabase.com/dashboard/project/idduoilpmwdajhzpmmwc |
| **Tabelas (Table Editor)** | https://supabase.com/dashboard/project/idduoilpmwdajhzpmmwc/editor |
| **Usuários (Auth)** | https://supabase.com/dashboard/project/idduoilpmwdajhzpmmwc/auth/users |
| **SQL Editor** | https://supabase.com/dashboard/project/idduoilpmwdajhzpmmwc/sql |

> A URL `https://idduoilpmwdajhzpmmwc.supabase.co` é a **URL da API**, usada pelo app. Se você abri-la no navegador, receberá **404** — isso é normal. Para visualizar o projeto, use o **dashboard** acima.

---

## Sobre o projeto

O **FitAluno** reúne em uma interface simples e adaptada para celular as informações essenciais da rotina de treino. O aluno consulta os exercícios disponíveis, acompanha o plano e confere o histórico financeiro. Os treinos do catálogo aparecem automaticamente para todos os alunos — sem aba de instrutor nem atribuições manuais. Autenticação e dados ficam no Supabase.

> Projeto independente, inspirado em funcionalidades comuns de plataformas fitness. **Não é afiliado, patrocinado ou endossado pela Next Fit.**

## Funcionalidades

### Aluno

- **Conta:** cadastro e login com e-mail e senha pelo Supabase Auth, além de magic link.
- **Perfil:** criado automaticamente no cadastro.
- **Visão geral:** resumo do plano, dos treinos, do progresso e da próxima cobrança.
- **Treinos:** catálogo disponível automaticamente, com detalhe de séries, repetições, carga e vídeo.
- **Conclusão:** botão **Marcar como concluído**, salvo no banco.
- **Financeiro:** assinatura, plano, valor, próxima cobrança e histórico de pagamentos.
- **Forma de pagamento:** escolha entre **PIX**, **cartão de crédito** e **cartão de débito**, com validação e máscara; apenas bandeira e últimos 4 dígitos ficam salvos no aparelho.
- **PWA:** instalação na tela inicial do iPhone, ícone próprio e interface offline.
- **Modo demonstração:** explore a interface sem configurar o Supabase.

> O catálogo de treinos é administrado diretamente no banco (SQL Editor do Supabase). Como toda escrita é bloqueada por RLS no app, qualquer treino cadastrado aparece para todos os alunos na próxima abertura.

## Tecnologias e linguagens

### Linguagens presentes no repositório

- **TypeScript** — aplicação React, componentes, páginas e tipagem dos dados.
- **JavaScript** — configuração do Vite e ecossistema web.
- **CSS** — estilos da interface, com foco em telas móveis.
- **PL/pgSQL** — tabelas, funções, gatilhos e policies no Supabase.
- **HTML** — documento de entrada da aplicação.

### Ferramentas e serviços

Versões conferidas no `package-lock.json`.

| Camada | Tecnologia | Versão |
| --- | --- | --- |
| Interface | **React** + React DOM | 18.3.1 |
| Build/dev server | **Vite** + `@vitejs/plugin-react` | 6.4.6 / 4.7.0 |
| Linguagem | **TypeScript** (`strict: true`) | 5.9.3 |
| Backend | **Supabase** (`@supabase/supabase-js`) | 2.119.2 |
| PWA | manifest + service worker (`public/`) | — |
| Deploy | **Vercel** | — |
| Controle de versão | **Git** + **GitHub** | — |

---

## Começar

### Pré-requisitos

- Node.js 18+ (recomendado 20+) e npm 9+.
- Conta no Supabase para usar dados reais. Para experimentar sem backend, use o modo demonstração.

### 1. Configurar o Supabase

O projeto em produção é https://supabase.com/dashboard/project/idduoilpmwdajhzpmmwc. Para recriá-lo em outro projeto:

1. [Crie um projeto Supabase](https://supabase.com/dashboard/new) (plano free).
2. No **SQL Editor**, execute o conteúdo de [`supabase/schema.sql`](supabase/schema.sql).
3. Em **Project Settings → API**, obtenha a **Project URL** e a **publishable key**.

#### Treinos automáticos

Não há perfis nem atribuições manuais. Para publicar um treino, insira-o em `public.treinos` e seus exercícios em `public.treino_exercicios` pelo SQL Editor; ele aparecerá para todos os alunos autenticados. O `schema.sql` inclui uma migração que remove o antigo papel de instrutor e a tabela de vínculos em projetos já existentes — pode reexecutá-lo sem duplicar dados.

Todo exercício exibe um vídeo de demonstração focado no movimento. O catálogo inicial traz 5 categorias com pelo menos 7 exercícios cada, todos com `video_url` preenchido. Se o link estiver vazio, o app abre automaticamente uma busca de execução no YouTube pelo nome do exercício. O `schema.sql` também preenche e atualiza os vídeos do catálogo inicial em bancos já existentes.

### 2. Instalar e iniciar

```bash
git clone https://github.com/JulioAbreuCanalDev33/fitaluno-pwa.git
cd fitaluno-pwa
cp .env.example .env.local
# preencha VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY
npm install
npm run dev
```

Acesse [http://localhost:5173](http://localhost:5173).

### Modo demonstração

Adicione ao `.env.local`:

```dotenv
VITE_DEMO=true
```

Na tela de login, use **Entrar na demonstração** para explorar o app com dados de exemplo — inclusive o histórico com PIX, crédito e débito.

## Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento. |
| `npm run build` | Verifica os tipos TypeScript e gera a versão de produção em `dist/`. |
| `npm run preview` | Executa uma prévia local do build de produção. |
| `npm test` | Roda os testes da validação de cartões (PIX/crédito/débito). |

## Publicação

Aplicação publicada: **https://fitaluno.vercel.app**

1. Importe [o repositório](https://github.com/JulioAbreuCanalDev33/fitaluno-pwa) na [Vercel](https://vercel.com/new).
2. Use `npm run build` como comando de build e `dist` como diretório de saída.
3. Configure as variáveis de ambiente:

```dotenv
VITE_SUPABASE_URL=https://idduoilpmwdajhzpmmwc.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sua-chave-publicavel
VITE_DEMO=false
```

4. Publique e acesse a aplicação pelo endereço HTTPS gerado.

> **Segurança:** nunca exponha a chave `service_role` no frontend ou em variáveis `VITE_*`. Use somente a chave publicável no cliente; as policies de acesso ficam no Supabase.

Netlify e Cloudflare Pages usam o mesmo build e diretório `dist`.

### Instalar no iPhone

1. Abra https://fitaluno.vercel.app no **Safari**.
2. Toque em **Compartilhar → Adicionar à Tela de Início**.
3. Abra o ícone adicionado para usar o app em modo standalone.

A instalação de PWAs no iOS é limitada em outros navegadores; use o Safari.

## Estrutura do projeto

```text
.
├── public/                 # Manifesto, service worker e ícones da PWA
├── src/
│   ├── components/
│   │   ├── BottomNav.tsx   # Navegação inferior (Início, Treinos, Financeiro, Perfil)
│   │   └── Login.tsx       # Login, cadastro, magic link e modo demo
│   ├── pages/
│   │   ├── Home.tsx        # Resumo do aluno
│   │   ├── Treinos.tsx     # Lista e detalhes dos treinos
│   │   ├── Financeiro.tsx  # Plano, PIX, crédito/débito e histórico
│   │   └── Perfil.tsx      # Conta e encerramento de sessão
│   ├── App.tsx             # Sessão, carregamento e troca de abas
│   ├── demo.ts             # Dados do modo demonstração
│   ├── format.ts           # Formatação de moeda e data
│   ├── pagamentos.ts       # Máscaras, Luhn e persistência do método escolhido
│   ├── styles.css          # Estilos mobile-first
│   ├── supabase.ts         # Cliente Supabase
│   └── types.ts            # Tipos TypeScript
├── tests/
│   └── pagamentos.test.ts  # Testes da validação de cartões
└── supabase/
    └── schema.sql          # Tabelas, RLS, dados iniciais, gatilho e migração
```

## Dados de demonstração em produção

O `schema.sql` é idempotente e já populou o projeto com:

- nomes e telefones realistas nos alunos existentes;
- 5 treinos com pelo menos 7 exercícios cada (35 no total), todos com vídeo, disponíveis para todos;
- 5 conclusões de treino;
- 9 pagamentos (PIX, crédito e débito) e assinaturas com próxima cobrança.

Pode reexecutar o SQL sem duplicar registros.

## Escopo atual

- O app permite escolher PIX, crédito ou débito, mas **não processa cobranças reais**. O cartão é uma preferência local: número completo e CVV nunca são salvos. Para cobrar, conecte um gateway com webhook ou Edge Function.
- Ainda não há evolução de carga nem avaliações físicas.
- Ainda não há agendamento de aulas.
- Notificações push remotas ainda não estão disponíveis (o service worker já existe).

## Ideias para evolução

- Acompanhamento da evolução de cargas e avaliações físicas.
- Agendamento de aulas.
- Checkout real com PIX e cartão de crédito/débito via gateway.
- Notificações push com VAPID/Edge Function.

## Contribuições

Sugestões e melhorias são bem-vindas! Abra uma [issue](https://github.com/JulioAbreuCanalDev33/fitaluno-pwa/issues) para relatar um problema ou propor uma funcionalidade.

---

<div align="center">

Feito para tornar a rotina fitness mais simples. 💪

</div>
