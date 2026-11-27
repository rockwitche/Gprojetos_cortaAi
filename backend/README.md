# Backend do CortaAí

API REST desenvolvida com NestJS, Prisma e PostgreSQL. Ela concentra autenticação, regras de plano, gestão de barbearias, agenda, acesso individual da equipe, pagamentos e integrações externas.

## Comandos

```powershell
npm install
npm run start:dev
```

A API inicia em `http://localhost:3000/api` por padrão.

```powershell
npm test
npm run test:e2e
npm run test:auth
npm run lint
```

Copie `.env.example` para `.env` e preencha as variáveis do ambiente antes de iniciar. Não versione esse arquivo.

## Documentação principal

- [Visão geral do projeto](../README.md)
- [Arquitetura](../docs/ARQUITETURA.md)
- [Referência da API](../docs/API.md)
- [Modelo de dados](../docs/BANCO_DE_DADOS.md)
- [Configuração e integrações](../docs/CONFIGURACAO.md)
- [Requisitos e regras de negócio](../docs/REQUISITOS.md)
- [Manual do usuário](../docs/MANUAL_DO_USUARIO.md)

O arquivo [AUTH.md](AUTH.md) preserva notas históricas de uma etapa anterior da autenticação. A referência atual do projeto está nos documentos acima.
