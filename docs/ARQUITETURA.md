# Arquitetura do CortaAí

## Visão geral

O CortaAí segue uma arquitetura cliente-servidor. O Angular entrega a experiência para clientes e profissionais. O NestJS expõe uma API REST sob o prefixo `/api`, executa as regras de negócio e persiste os dados no PostgreSQL por meio do Prisma.

```mermaid
flowchart TB
    Web[Angular]
    API[NestJS]
    DB[(PostgreSQL)]
    Auth[Google OAuth2]
    Mail[Gmail OAuth2]
    Pay[Mercado Pago]
    Geo[OpenStreetMap / Nominatim]

    Web --> API
    API --> DB
    API --> Auth
    API --> Mail
    API --> Pay
    API --> Geo
```

## Camadas do backend

| Camada | Responsabilidade |
| --- | --- |
| Controllers | Recebem requisições HTTP, validam DTOs e escolhem o guard de acesso. |
| Services | Implementam regras de negócio, limites de plano e propriedade dos recursos. |
| Guards | Validam sessão JWT, perfil de dono e sessão individual da equipe. |
| Prisma | Mapeia entidades e relacionamentos para PostgreSQL. |
| Integrações | Encapsulam e-mail, pagamentos, localização e OAuth. |

Os módulos principais são `auth`, `user`, `barbearia`, `barbeiro`, `servico`, `horario`, `agendamento`, `equipe`, `pagamento`, `mapa` e `suporte`.

## Fluxos principais

### Cadastro e autenticação

1. A pessoa escolhe o perfil de cliente ou dono/barbeiro e envia o cadastro.
2. A API cria uma conta pendente e envia um código de confirmação com validade de cinco minutos.
3. Após a confirmação, a API grava a sessão em cookie HttpOnly.
4. O frontend direciona clientes à busca de barbearias e donos ao painel administrativo.

O login social usa Google OAuth2. A API valida o retorno do provedor antes de criar ou vincular a conta local.

### Agendamento público

1. O cliente abre `/agendar/:slug`.
2. Seleciona profissional, serviço, data e horário disponível.
3. Informa nome e telefone. O login é opcional.
4. A API valida conflito de horário, disponibilidade e limite do plano da barbearia.
5. Quando não há conta autenticada, o navegador recebe um comprovante local de acesso ao agendamento associado ao telefone informado.

### Gestão da barbearia

O dono autenticado configura a barbearia, profissionais, horários, serviços, fotos e localização. As operações de escrita verificam que a barbearia pertence ao usuário logado.

### Acesso individual da equipe

1. O dono cria um profissional ou gera novamente suas credenciais no formulário da barbearia.
2. A API entrega uma senha provisória uma única vez ao dono.
3. O profissional acessa `/equipe` usando usuário e senha provisória.
4. No primeiro acesso, cria uma senha pessoal.
5. A sessão da equipe tem duração limitada e só autoriza consultas e mudanças na agenda do próprio profissional.

Uma redefinição pelo dono encerra a sessão anterior do profissional.

## Controle de acesso

| Situação | Mecanismo |
| --- | --- |
| Sessão de cliente ou dono | JWT em cookie HttpOnly chamado access_token. |
| Dashboard do dono | `BarberAuthGuard`, que exige conta confirmada do tipo `BARBEIRO`. |
| Área da equipe | Sessão opaca validada por `EquipeGuard`, também armazenada no cookie HttpOnly access_token. |
| Recursos da barbearia | Conferência de propriedade pelo `ownerId`. |
| Dados da equipe | Filtro obrigatório por `barbeiroId` autenticado. |
| Dados públicos | Rotas específicas de consulta e agendamento, com validação de disponibilidade. |

## Regras de planos

| Recurso | Básico | Profissional | Premium |
| --- | ---: | ---: | ---: |
| Barbearias | 1 | 3 | Ilimitadas |
| Profissionais por barbearia | 2 | 5 | Ilimitados |
| Serviços por profissional | 3 | 10 | Ilimitados |
| Agendamentos mensais | 30 | Ilimitados | Ilimitados |
| Gestão de clientes, fotos e lembretes | Não | Sim | Sim |
| Relatórios | Não | Não | Sim |

O valor `ilimitado` é representado internamente pelo limite `-1`; o backend avalia isso antes de criar recursos ou agendamentos.

## Integrações externas

| Integração | Uso |
| --- | --- |
| PostgreSQL | Dados do domínio e autenticação. |
| Google OAuth2 | Login social. |
| Gmail OAuth2 | Códigos de confirmação, recuperação de senha e e-mails de suporte. |
| Mercado Pago | Assinaturas recorrentes dos planos pagos e webhook. |
| OpenStreetMap/Nominatim | Geocodificação e mapa das barbearias. |
| WhatsApp | Lembrete manual preparado na agenda pelo dono, sem envio automático por API. |

## Decisões relevantes

- Cookies HttpOnly reduzem a exposição do token no JavaScript do navegador.
- A API valida permissões mesmo quando a tela oculta ações não permitidas.
- Senhas são armazenadas como hash bcrypt.
- A senha provisória da equipe não fica disponível em consultas comuns e é exibida ao dono somente quando gerada.
- Uploads passam pelo backend e têm limite de 5 MB por arquivo; o envio de fotos da barbearia aceita até dez imagens por vez. O ambiente publicado deve usar armazenamento persistente para imagens.
- A sessão da equipe e a sessão comum usam o mesmo cookie no navegador. Entrar pela área da equipe no mesmo perfil do navegador substitui a sessão de cliente ou dono anterior.
