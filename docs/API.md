# Referência da API

Base local: `http://localhost:3000/api`.

As rotas autenticadas recebem a sessão por cookie HttpOnly. `Cliente` representa uma conta autenticada, `Dono` representa uma conta do tipo `BARBEIRO` e `Equipe` representa um profissional que entrou pela rota `/equipe`.

## Autenticação

| Método e rota | Acesso | Finalidade |
| --- | --- | --- |
| `GET /auth/check` | Cliente ou dono | Verifica se a sessão JWT está válida. |
| `GET /auth/me` | Cliente ou dono | Retorna os dados públicos da conta atual. |
| `GET /auth/check-email` | Público | Consulta situação do e-mail antes do cadastro. |
| `POST /auth/register` | Público | Cria conta pendente de confirmação. |
| `POST /auth/login` | Público | Autentica por e-mail e senha. |
| `POST /auth/verify-email` | Público com token temporário | Confirma o código de e-mail. |
| `POST /auth/resend-code` | Público com token temporário | Reenvia código de confirmação. |
| `POST /auth/forgot-password` | Público | Solicita recuperação de senha. |
| `POST /auth/reset-password` | Público com token temporário | Define nova senha. |
| `POST /auth/logout` | Cliente ou dono | Encerra a sessão. |
| `GET /auth/google` | Público | Inicia Google OAuth. |
| `GET /auth/google/callback` | Google OAuth | Processa retorno do provedor. |

Exemplo de cadastro:

```json
{
  "nome": "Ana Silva",
  "email": "ana@example.com",
  "telefone": "89999999999",
  "senha": "UmaSenhaSegura123",
  "tipo": "CLIENTE",
  "rememberMe": false
}
```

## Barbearias, profissionais, serviços e horários

| Método e rota | Acesso | Finalidade |
| --- | --- | --- |
| `GET /barbearias` | Público | Lista barbearias com filtros de estado, cidade e busca. |
| `GET /barbearias/:slugOuId` | Público | Retorna detalhes públicos de uma barbearia. |
| `GET /barbearias/owner/me` | Dono | Lista as barbearias do usuário atual. |
| `POST /barbearias` | Dono | Cria barbearia. |
| `PUT /barbearias/:id` | Dono | Atualiza barbearia própria. |
| `DELETE /barbearias/:id` | Dono | Remove barbearia própria. |
| `POST /barbearias/:id/fotos` | Dono | Envia até dez fotos multipart no campo `fotos`. |
| `DELETE /barbearias/:id/fotos` | Dono | Remove foto pelo campo `fotoUrl`. |
| `GET /barbearias/:barbeariaId/barbeiros` | Público | Lista os profissionais cadastrados na barbearia. |
| `POST /barbearias/:barbeariaId/barbeiros` | Dono | Cria profissional e retorna credencial provisória. |
| `PUT /barbearias/:barbeariaId/barbeiros/:id` | Dono | Atualiza profissional. |
| `DELETE /barbearias/:barbeariaId/barbeiros/:id` | Dono | Remove profissional. |
| `POST /barbearias/:barbeariaId/barbeiros/:id/foto` | Dono | Envia foto multipart no campo `foto`. |
| `POST /barbearias/:barbeariaId/barbeiros/:id/acesso` | Dono | Gera nova credencial provisória e encerra a sessão anterior. |
| `GET /barbearias/:barbeariaId/servicos` | Público | Lista serviços da barbearia. |
| `POST /barbearias/:barbeariaId/servicos` | Dono | Cria serviço. |
| `PUT /barbearias/:barbeariaId/servicos/:id` | Dono | Atualiza serviço. |
| `DELETE /barbearias/:barbeariaId/servicos/:id` | Dono | Exclui serviço. |
| `GET /barbeiros/:barbeiroId/horarios` | Público | Lista disponibilidade semanal. |
| `PUT /barbeiros/:barbeiroId/horarios` | Dono | Substitui horários do profissional. |

## Agendamentos

| Método e rota | Acesso | Finalidade |
| --- | --- | --- |
| `POST /agendamentos` | Público ou cliente | Cria agendamento. A API vincula o usuário autenticado quando houver sessão. |
| `GET /agendamentos/meus` | Cliente ou dono | Lista agendamentos da própria conta. |
| `POST /agendamentos/consultar` | Público | Consulta agendamentos por telefone e comprovantes locais. |
| `PUT /agendamentos/:id/cancelar-telefone` | Público com comprovante | Cancela uma reserva feita sem conta. |
| `GET /agendamentos/ocupados/:barbeiroId` | Público | Consulta horários ocupados em uma data. |
| `GET /agendamentos/uso-mensal` | Dono | Retorna consumo mensal do plano. |
| `GET /agendamentos/agenda` | Dono | Retorna agenda das barbearias do dono. |
| `GET /agendamentos/barbearia/:barbeariaId` | Dono | Retorna agenda de uma barbearia própria. |
| `PUT /agendamentos/:id/status` | Dono | Altera o status de um atendimento próprio. |
| `PUT /agendamentos/:id/cancelar` | Cliente ou dono | Cancela agendamento da própria conta. |
| `GET /agendamentos/lembretes/pendentes` | Dono | Lista lembretes prontos para envio manual. |
| `PUT /agendamentos/:id/lembrete-enviado` | Dono | Registra que o lembrete foi enviado. |
| `GET /agendamentos/clientes` | Dono com plano compatível | Lista clientes da barbearia. |

Parâmetros úteis: GET /agendamentos/ocupados/:barbeiroId requer data no formato AAAA-MM-DD e aceita duracao em minutos; GET /agendamentos/agenda aceita data opcional no mesmo formato.

Exemplo de agendamento público:

```json
{
  "barbeariaId": "uuid-da-barbearia",
  "barbeiroId": "uuid-do-barbeiro",
  "servicoId": "uuid-do-servico",
  "data": "2026-11-26",
  "horario": "14:00",
  "nomeCliente": "Ana Silva",
  "telefoneCliente": "89999999999"
}
```

## Área da equipe

| Método e rota | Acesso | Finalidade |
| --- | --- | --- |
| `POST /equipe/login` | Profissional | Faz login com usuário e senha provisória ou pessoal. |
| `GET /equipe/me` | Equipe | Retorna nome do profissional e da barbearia. |
| `GET /equipe/agenda?data=AAAA-MM-DD` | Equipe | Retorna somente os atendimentos do profissional autenticado. |
| `PUT /equipe/agenda/:id` | Equipe | Altera status somente de atendimento próprio. |
| `GET /equipe/clientes` | Equipe em plano compatível | Retorna somente clientes próprios. |
| `POST /equipe/sair` | Equipe | Encerra a sessão individual. |

## Perfil, planos, localização, pagamento e suporte

### Conta, perfil e plano

Todas as rotas desta tabela exigem sessão de cliente ou dono.

| Método e rota | Finalidade |
| --- | --- |
| PUT /user/plano | Altera o plano informado para a conta atual. |
| GET /user/plano/limites | Retorna limites e benefícios do plano atual. |
| GET /user/profile | Retorna o perfil da conta atual. |
| PUT /user/profile | Atualiza dados do perfil da conta atual. |
| POST /user/avatar | Envia uma imagem no campo multipart file; limite de 5 MB. |
| DELETE /user/avatar | Remove o avatar atual. |
| DELETE /user/account | Exclui a própria conta. |

| Prefixo | Rotas principais |
| --- | --- |
| `/user` | Perfil, avatar, exclusão de conta, plano e limites. |
| `/mapa` | `GET /mapa/buscar` para geocodificação de endereço. |
| `/pagamento` | Configuração pública, criação/cancelamento/status da assinatura, retorno e webhook. |
| `/suporte` | `POST /suporte` para relatos de bug ou sugestão do dono. |

No início do fluxo Google, o frontend pode enviar os parâmetros tipo e rememberMe. Eles preservam a escolha de perfil e a preferência de duração da sessão até o retorno do provedor.

> Observação de implementação: a busca geral de barbearias filtra estabelecimentos ativos no backend. Já as consultas públicas diretas por identificador e a lista direta de profissionais não aplicam esse filtro no servidor; a interface pública oculta profissionais inativos.

## Respostas de erro

| Código | Significado esperado |
| --- | --- |
| `400` | Dados inválidos ou regra de validação não atendida. |
| `401` | Sessão ausente, expirada ou credencial inválida. |
| `403` | Perfil, propriedade ou plano não permite a operação. |
| `404` | Recurso inexistente ou indisponível ao usuário. |
| `409` | Conflito, como e-mail já utilizado. |
| `5xx` | Falha em banco, integração externa ou configuração do servidor. |
