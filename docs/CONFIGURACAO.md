# Configuração e execução

## Pré-requisitos

- Node.js 20 LTS ou superior.
- npm.
- PostgreSQL acessível pela API.
- Credenciais dos serviços externos quando o fluxo correspondente for utilizado.

## Instalação

```powershell
# Na raiz do projeto
npm install

# No backend
cd backend
npm install
Copy-Item .env.example .env
```

Edite `backend/.env` localmente. Esse arquivo é ignorado pelo Git e não deve ser compartilhado.

## Variáveis de ambiente

| Variável | Obrigatória para | Descrição |
| --- | --- | --- |
| `DATABASE_URL` | Sempre | URL de conexão PostgreSQL usada pela aplicação. |
| `DIRECT_URL` | Administração do banco | URL direta do PostgreSQL para operações administrativas quando aplicável. |
| `JWT_SECRET` | Sempre | Segredo aleatório com pelo menos 32 caracteres. |
| `FRONTEND_URL` | Sempre | Origem do frontend, por exemplo `http://localhost:4200`. |
| `NODE_ENV` | Sempre | `development` ou `production`. |
| `PORT` | Sempre | Porta HTTP do backend, normalmente `3000`. |
| `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REFRESH_TOKEN`, `GMAIL_USER` | E-mail | Envio de confirmação, recuperação e suporte. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` | Login Google | OAuth2 do Google. |
| `MERCADO_PAGO_PUBLIC_KEY`, `MERCADO_PAGO_ACCESS_TOKEN`, `MERCADO_PAGO_WEBHOOK_SECRET` | Pagamentos | Planos pagos e validação de webhook. |
| `MERCADO_PAGO_TEST_MODE`, `MERCADO_PAGO_TEST_PAYER_EMAIL` | Homologação | Modo e comprador de teste do Mercado Pago. |
| `BACKEND_URL` | Pagamentos | URL pública/local usada nas integrações de pagamento. |
| `SUPPORT_EMAIL` | Suporte | Destinatário de relatos de donos de barbearia. |
| `UPLOAD_DIR` | Imagens | Diretório local de armazenamento de imagens; se ausente, usa `uploads/images`. |

Use `backend/.env.example` como referência de formato. Não substitua os placeholders por valores em arquivos versionados.

## Iniciar a aplicação

Em terminais separados:

```powershell
# backend
cd backend
npm run start:dev

# frontend, a partir da raiz do projeto
npm start
```

Endereços locais:

| Serviço | Endereço |
| --- | --- |
| Frontend | `http://localhost:4200` |
| API | `http://localhost:3000/api` |
| Uploads locais | `http://localhost:3000/uploads/images/...` |

Durante o desenvolvimento, o arquivo `proxy.conf.json` faz o Angular encaminhar `/api` e `/uploads` ao backend. Use sempre `localhost` nos dois serviços. Alternar entre `localhost` e `127.0.0.1` cria origens diferentes e pode impedir o envio de cookies de sessão.

## Banco de dados e atualizações SQL

O Prisma usa PostgreSQL, porém duas atualizações do projeto estão em arquivos SQL manuais:

1. `backend/prisma/updates/20261109_horarios_agendamentos.sql`
2. `backend/prisma/updates/20261119_acessos_equipe.sql`

Faça backup do banco. Confirme se cada atualização ainda não foi aplicada e execute-a uma única vez no banco do ambiente. Copiar o arquivo .env não carrega suas variáveis no PowerShell: defina ou carregue DATABASE_URL na sessão atual. Em seguida, na raiz do repositório e com o psql instalado, execute:

```powershell
psql $env:DATABASE_URL -f backend/prisma/updates/20261109_horarios_agendamentos.sql
psql $env:DATABASE_URL -f backend/prisma/updates/20261119_acessos_equipe.sql
```

Para qualquer mudança no `schema.prisma`, gere novamente o cliente:

```powershell
cd backend
npx prisma generate
```

## Google OAuth

1. Crie um cliente OAuth do tipo Web application no Google Cloud.
2. Cadastre `GOOGLE_CALLBACK_URL` como URI de redirecionamento autorizado.
3. Para ambiente local, use `http://localhost:3000/api/auth/google/callback`.
4. Configure `FRONTEND_URL` com a origem exata do Angular.

## E-mail com Gmail OAuth2

1. Configure um cliente OAuth Google com acesso à conta remetente.
2. Gere o refresh token com permissão de envio de e-mail.
3. Preencha as quatro variáveis `GMAIL_*`.
4. Execute `npm run check:auth-config` dentro de `backend` para verificar a configuração sem revelar segredos.

## Mercado Pago

1. Configure as credenciais de teste durante o desenvolvimento.
2. Defina uma URL pública para o webhook quando testar fora da máquina local.
3. Cadastre `/api/pagamento/webhook` no painel do Mercado Pago.
4. Preencha `MERCADO_PAGO_WEBHOOK_SECRET` para validar a assinatura das notificações.

O checkout com cartão deve ser validado somente com contas e cartões de teste do provedor durante a homologação.

## Testes e build

```powershell
# frontend, na raiz
npm run build
npm test -- --watch=false --browsers=ChromeHeadless

# backend
cd backend
npm test
npm run test:e2e
npm run test:auth
npm run lint
```

## Solução de problemas

| Sintoma | Verificação |
| --- | --- |
| `Internal server error` no login | Confirme que `DATABASE_URL` aponta para um banco ativo, com host, porta, usuário, senha e SSL corretos. O backend iniciar não garante que a conexão com o banco esteja válida. |
| Frontend sem resposta da API | Confirme que o backend está em `http://localhost:3000`, que o Angular está em `http://localhost:4200` e que o proxy está ativo. |
| Sessão não permanece | Use o mesmo hostname em todo o teste. Confira `FRONTEND_URL`, `NODE_ENV` e as configurações de cookie do navegador. |
| Google retorna falha | Compare exatamente a URL cadastrada no Google Cloud com `GOOGLE_CALLBACK_URL`. |
| Código de e-mail não chega | Revise variáveis `GMAIL_*`, a validade do refresh token e a caixa de spam. |
| Imagens desaparecem após deploy | Use armazenamento persistente ou um serviço de objetos no ambiente publicado. |
