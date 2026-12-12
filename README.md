# Financy

Aplicação para organizar receitas, despesas e categorias. O projeto é dividido em uma API GraphQL e uma interface React.

## Requisitos

- Node.js 20 ou superior e npm
- SQLite (o banco local é criado pelo Prisma)

## Como executar

Em um terminal, prepare a API:

```bash
cd backend
npm install
```

Copie `backend/.env.example` para `backend/.env` e defina uma chave própria em `JWT_SECRET`. Depois execute:

```bash
npx prisma migrate deploy
npm run dev
```

A API estará disponível em `http://localhost:3333/graphql`.

Se o Prisma apresentar `Schema engine error` ao criar o banco pela primeira vez no Windows, crie um arquivo vazio em `backend/prisma/dev.db` e execute novamente `npx prisma migrate deploy`.

Em outro terminal:

```bash
cd frontend
npm install
```

Copie `frontend/.env.example` para `frontend/.env` e execute:

```bash
npm run dev
```

Abra o endereço informado pelo Vite, crie uma conta e cadastre uma categoria para começar a registrar transações. Valores são armazenados em centavos. Categorias com transações vinculadas precisam ser esvaziadas antes da exclusão.

Para verificar a compilação, execute `npm run build` em cada pasta. O token de acesso é enviado no cabeçalho `Authorization: Bearer <token>` nas operações autenticadas.

Com a API em execução, rode `node test/integration.mjs` na pasta `backend` para verificar os principais fluxos e o isolamento entre contas. O teste cria contas no banco configurado; use um banco de desenvolvimento.

## Organização do backend

- `src/app/functions`: regras de autenticação, usuários, categorias e transações.
- `src/infra/graphql`: esquema e resolvers da API.
- `src/infra/auth`: leitura do token e identificação do usuário.
- `src/infra/db`: cliente Prisma.
- `src/env.ts` e `src/server.ts`: configuração e inicialização da aplicação.
