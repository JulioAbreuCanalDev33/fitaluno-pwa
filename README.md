<div align="center">

# FitAluno

### Seu treino e sua rotina financeira em um só lugar.

Uma Progressive Web App (PWA) mobile-first para alunos acompanharem treinos, planos e pagamentos — com experiência instalável no iPhone e backend no Supabase.

[**Abrir aplicação**](https://fitaluno-pwa.vercel.app) · [**Reportar problema**](https://github.com/JulioAbreuCanalDev33/fitaluno-pwa/issues)

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)

</div>

---

## Sobre o projeto

O **FitAluno** reúne em uma interface simples e adaptada para celular as informações essenciais da rotina de treino. O aluno pode consultar os exercícios atribuídos, acompanhar seu plano e conferir o histórico financeiro. A autenticação e os dados da aplicação são gerenciados pelo Supabase.

> Projeto independente, inspirado em funcionalidades comuns de plataformas fitness. **Não é afiliado, patrocinado ou endossado pela Next Fit.**

## Funcionalidades

- **Conta do aluno:** cadastro e login com e-mail e senha pelo Supabase Auth.
- **Perfil:** criação automática do perfil no cadastro.
- **Visão geral:** resumo do plano, dos treinos e da próxima cobrança.
- **Treinos:** lista de treinos atribuídos e detalhes de séries, repetições, carga e vídeo.
- **Conclusão de exercícios:** registro da conclusão salvo no banco de dados.
- **Financeiro:** consulta de assinatura, plano, valor, próxima cobrança e histórico de pagamentos.
- **PWA:** instalação na tela inicial do iPhone, ícone próprio e interface disponível offline.
- **Modo demonstração:** permite explorar a interface com dados de exemplo, sem configurar o Supabase.

## Tecnologias e linguagens

### Linguagens presentes no repositório

- **TypeScript** — aplicação React, componentes, páginas e tipagem dos dados.
- **CSS** — estilos da interface, com foco em telas móveis.
- **PL/pgSQL** — estrutura e lógica do banco Supabase, incluindo funções e gatilhos SQL.
- **JavaScript** — scripts e arquivos da aplicação/ecossistema web.
- **HTML** — documento de entrada da aplicação.

### Ferramentas e serviços

- **React 18** para construção da interface.
- **Vite 6** para desenvolvimento local e geração do build.
- **Supabase** para autenticação e persistência de dados.
- **Vercel** para publicação da aplicação.
- **PWA** com manifest, service worker e ícones em `public/`.

## Começar

### Pré-requisitos

- Node.js e npm instalados.
- Uma conta Supabase para usar autenticação e dados reais. Para experimentar sem backend, use o modo demonstração.

### 1. Configurar o Supabase

1. [Crie um projeto Supabase](https://supabase.com/dashboard/new).
2. No **SQL Editor** do projeto, execute o conteúdo de [`supabase/schema.sql`](supabase/schema.sql).
3. Em **Project Settings → API**, obtenha a URL do projeto e a chave publicável (*publishable key*).

### 2. Instalar e iniciar

```bash
# Clone o repositório e entre na pasta
 git clone https://github.com/JulioAbreuCanalDev33/fitaluno-pwa.git
 cd fitaluno-pwa

# Crie as variáveis locais a partir do exemplo
cp .env.example .env.local
```

Edite `.env.local` e configure os valores do seu projeto:

```dotenv
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sua-chave-publicavel
```

Depois, instale as dependências e inicie o servidor:

```bash
npm install
npm run dev
```

Acesse [http://localhost:5173](http://localhost:5173).

### Modo demonstração

Para testar sem Supabase, adicione esta variável ao `.env.local`:

```dotenv
VITE_DEMO=true
```

O modo demonstração carrega dados de exemplo e não exige login nem conexão com o banco.

## Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento. |
| `npm run build` | Verifica os tipos TypeScript e gera a versão de produção em `dist/`. |
| `npm run preview` | Executa uma prévia local do build de produção. |

## Publicação

A aplicação pode ser publicada na Vercel ou em outro provedor de sites estáticos compatível com Vite.

1. Importe este repositório na [Vercel](https://vercel.com/new).
2. Configure as variáveis de ambiente `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. Use `npm run build` como comando de build e `dist` como diretório de saída.
4. Publique e acesse a aplicação pelo endereço HTTPS gerado.

> **Segurança:** não exponha a chave `service_role` no frontend ou em variáveis `VITE_*`. Use somente a chave publicável no cliente. As políticas de acesso ao banco devem ser configuradas no Supabase.

### Instalar no iPhone

1. Abra a aplicação publicada no **Safari**.
2. Toque em **Compartilhar → Adicionar à Tela de Início**.
3. Abra o ícone adicionado para usar o app em modo standalone.

A instalação de PWAs no iOS é limitada em outros navegadores; para esta experiência, use o Safari.

## Estrutura do projeto

```text
.
├── public/                 # Manifesto, service worker e ícones da PWA
├── src/
│   ├── components/         # Componentes compartilhados
│   │   ├── BottomNav.tsx   # Navegação inferior
│   │   └── Login.tsx       # Login, cadastro e magic link
│   ├── pages/              # Telas principais
│   │   ├── Home.tsx        # Resumo do aluno
│   │   ├── Treinos.tsx     # Lista e detalhes dos treinos
│   │   ├── Financeiro.tsx  # Plano, assinatura e pagamentos
│   │   └── Perfil.tsx      # Conta e encerramento de sessão
│   ├── App.tsx             # Aplicação, autenticação e carregamento de dados
│   ├── demo.ts             # Dados do modo demonstração
│   ├── styles.css          # Estilos mobile-first
│   ├── supabase.ts         # Cliente Supabase
│   └── types.ts            # Tipos TypeScript
└── supabase/
    └── schema.sql          # Tabelas, RLS, dados iniciais e gatilho
```

## Escopo atual

- O app exibe plano e histórico, mas **não processa cobranças reais**. Pagamentos exigem integração com um gateway e um fluxo seguro de confirmação, como webhook ou Edge Function.
- Treinos e planos são cadastrados pelo SQL Editor ou painel do Supabase; ainda não há painel para instrutores ou gestores.
- Notificações push ainda não estão disponíveis.

## Ideias para evolução

- Painel do instrutor para criação e atribuição de treinos.
- Acompanhamento da evolução de cargas e avaliações físicas.
- Agendamento de aulas.
- Checkout com PIX e confirmação de pagamento.
- Notificações push.

## Contribuições

Sugestões e melhorias são bem-vindas! Abra uma [issue](https://github.com/JulioAbreuCanalDev33/fitaluno-pwa/issues) para relatar um problema ou propor uma funcionalidade.

---

<div align="center">

Feito para tornar a rotina fitness mais simples. 💪

</div>
