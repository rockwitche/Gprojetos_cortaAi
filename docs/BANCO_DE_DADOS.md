# Modelo de dados

## Diagrama entidade-relacionamento

```mermaid
erDiagram
    User ||--o{ Barbearia : possui
    User o|--o{ Agendamento : realiza
    Barbearia ||--o{ Barbeiro : possui
    Barbearia ||--o{ Servico : oferece
    Barbearia ||--o{ Agendamento : recebe
    Barbeiro ||--o| AcessoEquipe : pode_receber
    Barbeiro ||--o{ HorarioDisponivel : define
    Barbeiro o|--o{ Servico : executa
    Barbeiro ||--o{ Agendamento : atende
    Servico ||--o{ Agendamento : compoe

    User {
      string id PK
      string email UK
      string tipo
      string plano
      boolean emailVerified
    }
    Barbearia {
      string id PK
      string slug UK
      string ownerId FK
      string nome
      boolean ativa
    }
    Barbeiro {
      string id PK
      string barbeariaId FK
      string nome
      boolean ativo
    }
    AcessoEquipe {
      string barbeiroId PK_FK
      string usuario UK
      string senhaHash
      boolean provisoria
    }
    Servico {
      string id PK
      string barbeariaId FK
      string barbeiroId FK
      string nome
      float preco
      int duracao
    }
    HorarioDisponivel {
      string id PK
      string barbeiroId FK
      int diaSemana
      string horaInicio
      string horaFim
    }
    Agendamento {
      string id PK
      string barbeariaId FK
      string barbeiroId FK
      string servicoId FK
      string userId FK
      string data
      string horario
      string status
    }
```

## Entidades

### User

Representa uma conta da plataforma. Armazena nome, e-mail único, telefone, tipo de perfil, plano, dados de autenticação, verificação de e-mail, integração Google e estado da assinatura.

Tipos de usuário:

- `CLIENTE` para quem consulta e agenda serviços.
- `BARBEIRO` para o dono que administra uma ou mais barbearias.

### Barbearia

Pertence a um `User` do tipo `BARBEIRO`. Reúne dados comerciais, endereço, coordenadas, fotos, configuração de lembrete, estado de ativação e o `slug` usado na URL pública.

### Barbeiro

É o profissional cadastrado dentro de uma barbearia. Possui serviços, disponibilidade semanal, agendamentos e, opcionalmente, um acesso individual de equipe.

### AcessoEquipe

Mantém a autenticação individual de um profissional. O relacionamento é um para um com `Barbeiro`. Guarda somente hash de senha e sessão, sem expor a senha provisória em listagens públicas.

### Servico

Define nome, preço, duração, barbearia e, quando aplicável, o profissional responsável. Um serviço pode gerar vários agendamentos.

### HorarioDisponivel

Define a agenda semanal de um profissional por dia da semana, horário de início, horário de fim e intervalo de almoço opcional.

### Agendamento

Relaciona cliente, barbearia, profissional e serviço. O vínculo com `User` é opcional para permitir agendamento sem login. O status pode ser `PENDENTE`, `CONFIRMADO`, `CONCLUIDO` ou `CANCELADO`.

## Integridade e exclusões

- Excluir uma barbearia remove seus profissionais, serviços e agendamentos associados.
- Excluir um profissional remove seus horários, acessos e agendamentos associados.
- Excluir um usuário não apaga necessariamente um agendamento feito por ele. O campo `userId` é definido como nulo para preservar o histórico do atendimento.
- Serviços vinculados a agendamentos usam exclusão em cascata conforme o schema atual.
- Um serviço pode pertencer somente à barbearia ou ser associado a um profissional específico. O acesso individual também é opcional para um profissional.

## Índices relevantes

| Tabela | Índice | Finalidade |
| --- | --- | --- |
| `barbearias` | `ativa, estado, cidade` | Busca pública por localização. |
| `barbearias` | `ownerId` | Listagem de barbearias do dono. |
| `barbeiros` | `barbeariaId` | Consulta de equipe por barbearia. |
| `servicos` | `barbeariaId`, `barbeiroId` | Catálogo e serviços do profissional. |
| `agendamentos` | `barbeariaId, data` | Agenda administrativa. |
| `agendamentos` | `barbeiroId, data` | Agenda individual da equipe. |
| `agendamentos` | `userId` | Meus agendamentos do cliente. |

## Atualizações SQL

O projeto possui atualizações SQL manuais em `backend/prisma/updates`:

| Arquivo | Conteúdo |
| --- | --- |
| `20261109_horarios_agendamentos.sql` | Cria horários disponíveis, agendamentos, índices, chaves estrangeiras e RLS nas tabelas novas. |
| `20261119_acessos_equipe.sql` | Cria a tabela de credenciais individuais da equipe. |

Cada atualização deve ser aplicada uma única vez no PostgreSQL do ambiente. Faça backup antes de aplicá-las e registre a execução no processo de entrega do projeto.
