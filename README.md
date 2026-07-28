# RotaFlow

Optimizador de rotas para entregadores em Angola. Plataforma SaaS multi-tenant de rastreamento logístico e otimização de rotas, desenvolvida pela **ELEVEN (Eleven Inteligência em Software)**.

---

## Como o projeto está organizado

Este é um **monorepo** gerido com **pnpm workspaces**. Isso significa que dentro desta única pasta existem vários "sub-projetos" independentes que trabalham em conjunto:

```
rotaflow-angola172-atualiza-o/
├── artifacts/
│   ├── rotaflow/          ← FRONTEND (o site em si, o que o utilizador vê)
│   ├── api-server/        ← BACKEND (a API, o "cérebro" que processa os dados)
│   └── mockup-sandbox/    ← protótipos/testes visuais (não essencial para rodar o sistema)
├── lib/
│   ├── db/                ← Definição das tabelas da base de dados (schema Drizzle ORM)
│   ├── api-client-react/  ← Código gerado para o frontend comunicar com a API
│   ├── api-spec/          ← Especificação OpenAPI da API
│   └── api-zod/           ← Validação de dados (schemas Zod)
└── scripts/                ← Scripts utilitários do monorepo
```

### Onde está "o centro de tudo"

- **O Frontend** (o que aparece no navegador) está em `artifacts/rotaflow/`. Ele é construído com **React 19 + Vite + Tailwind CSS**.
- **O Backend** (a API que processa pedidos, autentica utilizadores, fala com a base de dados) está em `artifacts/api-server/`. É construído com **Node.js + Express 5**.
- **A Base de Dados** (onde ficam guardados utilizadores, motoristas, entregas, etc.) é um banco **PostgreSQL**, e o "desenho" das tabelas está definido em `lib/db/src/schema/`.

O frontend **não fala diretamente com a base de dados**. Ele faz pedidos HTTP ao backend (em `/api/...`), e é o backend que fala com o PostgreSQL. Esse fluxo é:

```
Navegador (Frontend, porta 5000)
        ↓  pedidos para /api/...
Backend / API (porta 8080)
        ↓  queries SQL
PostgreSQL (porta 5432)
```

---

## Pré-requisitos (o que precisa de estar instalado no PC)

Antes de conseguir ligar o projeto, o computador precisa de ter instalado:

1. **Node.js** (versão 20 ou superior) — https://nodejs.org
2. **pnpm** — depois de instalar o Node.js, instala o pnpm com:
   ```
   npm install -g pnpm
   ```
3. **PostgreSQL** (versão 16 ou superior) — https://www.postgresql.org/download/
   - Durante a instalação, vai pedir para definir uma senha para o utilizador `postgres`. Guarda essa senha.
4. **Git** — https://git-scm.com/downloads (normalmente já vem com o "Git Bash", que resolve alguns scripts do projeto que esperam um ambiente tipo Linux)

> **Nota para Windows:** Pode ser necessário libertar a execução de scripts no PowerShell na primeira vez, com o comando:
> ```
> Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
> ```

---

## Passo a passo: como ligar o projeto pela primeira vez

### 1. Descarregar o projeto

```bash
git clone https://github.com/Kleberson172/rotaflow-angola172-atualiza-o.git
cd rotaflow-angola172-atualiza-o
```

### 2. Instalar as dependências

Na **raiz do projeto** (a pasta principal, não dentro de `artifacts/`):

```bash
pnpm install
```

Isto instala tudo o que o frontend, o backend e as bibliotecas partilhadas precisam para funcionar. Pode demorar alguns minutos na primeira vez.

> Se aparecer uma pergunta tipo `pnpm approve-builds`, corre esse comando e aprova os pacotes pedidos (normalmente `esbuild` e `core-js`) — são scripts de instalação legítimos de bibliotecas conhecidas.

### 3. Criar a base de dados

Abre o terminal `psql` (ou usa o pgAdmin, se preferir interface gráfica):

```bash
psql -U postgres
```

Dentro do `psql`, cria a base de dados:

```sql
CREATE DATABASE rotaflow;
\q
```

### 4. Criar as tabelas e popular dados de teste

Ainda na raiz do projeto, entra na pasta da base de dados:

```bash
cd lib/db
```

Define a variável de ambiente com a ligação à base de dados (substitui `SUA_SENHA` pela senha que definiste no PostgreSQL):

**Windows (PowerShell):**
```powershell
$env:DATABASE_URL="postgresql://postgres:SUA_SENHA@localhost:5432/rotaflow"
```

**Mac/Linux:**
```bash
export DATABASE_URL="postgresql://postgres:SUA_SENHA@localhost:5432/rotaflow"
```

Cria as tabelas na base de dados:

```bash
pnpm run push
```

Popula com dados de teste (utilizadores, motoristas, entregas fictícias):

```bash
pnpm run seed
```

---

## Como ligar o projeto no dia a dia

Depois da configuração inicial (feita só uma vez), para trabalhar no projeto é preciso ter **dois terminais abertos ao mesmo tempo**: um para o backend, outro para o frontend.

### Terminal 1 — Backend (API)

```bash
cd artifacts/api-server
```

**Windows (PowerShell):**
```powershell
$env:DATABASE_URL="postgresql://postgres:SUA_SENHA@localhost:5432/rotaflow"
$env:NODE_ENV="development"
$env:PORT=8080
pnpm run build
pnpm run start
```

**Mac/Linux:**
```bash
export DATABASE_URL="postgresql://postgres:SUA_SENHA@localhost:5432/rotaflow"
export NODE_ENV="development"
export PORT=8080
pnpm run build
pnpm run start
```

Quando aparecer `Server listening, port: 8080`, o backend está pronto.

### Terminal 2 — Frontend

```bash
cd artifacts/rotaflow
```

**Windows (PowerShell):**
```powershell
$env:PORT=5000
$env:BASE_PATH="/"
pnpm run dev
```

**Mac/Linux:**
```bash
export PORT=5000
export BASE_PATH="/"
pnpm run dev
```

Quando aparecer `Local: http://localhost:5000/`, o frontend está pronto.

### 3. Aceder ao sistema

Abre o navegador em:

```
http://localhost:5000
```

O frontend está configurado para redirecionar automaticamente qualquer pedido a `/api/...` para o backend na porta 8080 — por isso é importante que **os dois estejam a correr ao mesmo tempo**.

---

## Atalhos para não repetir tudo sempre

Para evitar escrever estes comandos todas as vezes, podes criar dois ficheiros `.bat` (Windows) na Área de Trabalho:

**`ligar-backend.bat`**
```bat
@echo off
cd /d "CAMINHO_COMPLETO_DO_PROJETO\artifacts\api-server"
set DATABASE_URL=postgresql://postgres:SUA_SENHA@localhost:5432/rotaflow
set NODE_ENV=development
set PORT=8080
call pnpm run build
call pnpm run start
```

**`ligar-frontend.bat`**
```bat
@echo off
cd /d "CAMINHO_COMPLETO_DO_PROJETO\artifacts\rotaflow"
set PORT=5000
set BASE_PATH=/
call pnpm run dev
```

Substitui `CAMINHO_COMPLETO_DO_PROJETO` pelo caminho real onde o projeto ficou guardado no teu PC, e `SUA_SENHA` pela senha real do PostgreSQL.

Depois, basta clicar duas vezes em cada ficheiro para ligar tudo.

---

## Arquitetura técnica (resumo)

| Camada | Tecnologia |
|---|---|
| Frontend | React 19, Vite 7, Tailwind CSS 4, Framer Motion, Recharts, Leaflet (mapas) |
| Backend | Node.js, Express 5, TypeScript |
| Autenticação | JWT + bcryptjs |
| Base de Dados | PostgreSQL + Drizzle ORM |
| Gestão de dependências | pnpm workspaces (monorepo) |
| Exportação de relatórios | jsPDF + autoTable |

---

## Notas importantes

- Este projeto **já não depende da Replit**. Foi originalmente criado nessa plataforma, mas os plugins e configurações específicas da Replit foram removidos — corre de forma totalmente independente em qualquer PC com Node.js, pnpm e PostgreSQL instalados.
- **Nunca commitar** senhas reais, ficheiros `.env` com credenciais, ou a pasta `node_modules` para o Git — o `.gitignore` já está configurado para isso, mas convém ter atenção redobrada com a `DATABASE_URL`.
- Se aparecerem erros do tipo `Cannot find module '@rollup/rollup-...'` ou `lightningcss...` ao correr `pnpm run dev`, é um problema conhecido de dependências opcionais binárias específicas do sistema operativo. Resolve-se instalando o pacote nativo em falta, por exemplo:
  ```bash
  pnpm add -D @rollup/rollup-win32-x64-msvc -w
  ```
  (o nome exato do pacote depende do sistema operativo e é indicado na própria mensagem de erro)

---

## Contacto

**ELEVEN — Inteligência que transforma decisões**
Email: 1.eleven.onze.1@gmail.com
WhatsApp: +244 923 111 111
Luanda, Angola
