# Requisitos, regras de negócio e casos de uso

## Visão e escopo

O CortaAí é uma plataforma para aproximar clientes e barbearias. Ela cobre desde a descoberta de estabelecimentos até o gerenciamento da operação diária, com separação entre a conta do dono e os acessos individuais dos profissionais da equipe.

O escopo atual contempla agendamentos, autenticação, gestão de barbearias, equipe, serviços, horários, clientes, planos, pagamentos, suporte e localização. O envio de lembretes pelo WhatsApp é deliberadamente manual: a aplicação prepara a mensagem e abre a conversa para que o responsável confirme o envio.

## Atores

| Ator | Descrição |
| --- | --- |
| Visitante | Pessoa que consulta barbearias e pode realizar uma reserva sem criar conta. |
| Cliente | Usuário cadastrado que acompanha seus próprios agendamentos e edita o perfil. |
| Dono da barbearia | Usuário do tipo BARBEIRO que administra as próprias barbearias, equipe e agenda. |
| Profissional da equipe | Barbeiro cadastrado pelo dono, com credencial individual e acesso restrito à própria agenda e aos próprios clientes. |
| Serviços externos | PostgreSQL, Google, Gmail, Mercado Pago e OpenStreetMap/Nominatim. |

## Casos de uso principais

| Código | Caso de uso | Ator principal | Resultado esperado |
| --- | --- | --- | --- |
| UC-01 | Criar e confirmar conta | Cliente ou dono | Conta confirmada por código enviado ao e-mail. |
| UC-02 | Entrar na plataforma | Cliente ou dono | Sessão autenticada e redirecionamento conforme o perfil. |
| UC-03 | Localizar barbearia | Visitante ou cliente | Lista de estabelecimentos filtrada por estado e cidade. |
| UC-04 | Agendar serviço | Visitante ou cliente | Reserva vinculada ao telefone e, quando houver, à conta do cliente. |
| UC-05 | Gerenciar barbearia | Dono | Dados, fotos, localização, profissionais, serviços e horários atualizados. |
| UC-06 | Gerenciar agenda | Dono | Consulta da agenda e alteração do status de atendimentos da própria barbearia. |
| UC-07 | Entregar acesso à equipe | Dono | Usuário e senha provisória entregues uma única vez ao profissional. |
| UC-08 | Trabalhar com acesso individual | Profissional | Visualização e alteração apenas de atendimentos e clientes próprios. |
| UC-09 | Contratar ou cancelar plano | Dono | Status da assinatura e limites atualizados pelo fluxo de pagamento. |
| UC-10 | Solicitar suporte | Dono | Relato encaminhado ao e-mail configurado para suporte. |

## Requisitos funcionais

| ID | Requisito | Situação |
| --- | --- | --- |
| RF-01 | Permitir cadastro de cliente e de dono de barbearia por e-mail e senha. | Implementado |
| RF-02 | Exigir confirmação do e-mail por código com validade de cinco minutos. | Implementado |
| RF-03 | Permitir login por e-mail/senha e por Google OAuth2. | Implementado |
| RF-04 | Permitir busca pública de barbearias por estado, cidade e texto. | Implementado |
| RF-05 | Exibir página pública da barbearia, seus profissionais e seus serviços. | Implementado |
| RF-06 | Permitir agendamento sem login usando nome e telefone do cliente. | Implementado |
| RF-07 | Impedir reserva em horário ocupado ou fora da disponibilidade do profissional. | Implementado |
| RF-08 | Permitir que clientes acompanhem e cancelem os próprios agendamentos. | Implementado |
| RF-09 | Permitir ao dono cadastrar, editar, ativar ou remover as próprias barbearias. | Implementado |
| RF-10 | Permitir gerir profissionais, serviços, horários, fotos e localização da barbearia. | Implementado |
| RF-11 | Permitir gestão da agenda, confirmação, conclusão e cancelamento de atendimentos. | Implementado |
| RF-12 | Aplicar limites de recursos conforme os planos Básico, Profissional e Premium. | Implementado |
| RF-13 | Criar credenciais individuais para cada profissional da equipe. | Implementado |
| RF-14 | Restringir o profissional da equipe à própria agenda e aos próprios clientes. | Implementado |
| RF-15 | Preparar lembrete de WhatsApp para envio manual pelo dono. | Implementado |
| RF-16 | Permitir abertura de solicitação de suporte por dono de barbearia. | Implementado |

## Requisitos não funcionais

| ID | Requisito | Estratégia adotada |
| --- | --- | --- |
| RNF-01 | Segurança de senhas | Senhas de contas e de equipe são armazenadas como hash bcrypt. |
| RNF-02 | Segurança de sessão | Sessões principais e da equipe usam cookies HttpOnly; o backend valida a autorização. |
| RNF-03 | Isolamento de dados | Operações do dono verificam propriedade; operações da equipe filtram por profissional autenticado. |
| RNF-04 | Integridade de agenda | A API valida disponibilidade e conflitos antes de criar a reserva. |
| RNF-05 | Manutenibilidade | Frontend Angular e backend NestJS são separados em módulos, serviços, controladores e DTOs. |
| RNF-06 | Portabilidade | A execução local utiliza Node.js, PostgreSQL e variáveis de ambiente, sem segredos no código-fonte. |
| RNF-07 | Observabilidade | Falhas de configuração e integração retornam erros HTTP; ambiente de produção deve registrar e monitorar essas falhas. |

## Regras de negócio

| ID | Regra |
| --- | --- |
| RN-01 | Uma conta recém-criada só pode entrar após a confirmação do e-mail. |
| RN-02 | O código de confirmação expira em cinco minutos e pode ser reenviado. |
| RN-03 | Uma barbearia pertence a um único dono; o dono só administra recursos das próprias barbearias. |
| RN-04 | Reservas sem conta mantêm o vínculo por telefone e comprovante local do navegador. |
| RN-05 | Cada reserva precisa apontar para uma barbearia, um profissional, um serviço, uma data e um horário disponíveis. |
| RN-06 | O plano Básico limita recursos; os planos Profissional e Premium possuem agendamentos mensais ilimitados. |
| RN-07 | O plano Profissional libera gestão de clientes, fotos e lembretes; relatórios são exclusivos do Premium. |
| RN-08 | A credencial provisória da equipe é mostrada ao dono apenas no momento de sua geração ou regeneração. |
| RN-09 | O profissional da equipe não pode consultar nem alterar agenda ou clientes de outro profissional. |
| RN-10 | O lembrete de WhatsApp não é enviado automaticamente pelo sistema; o dono decide e confirma o envio. |

## Critérios de aceitação resumidos

- Uma reserva pública deve falhar quando o horário já estiver ocupado.
- Um dono não deve conseguir abrir ou editar recursos pertencentes a outro dono.
- Um profissional autenticado pela rota de equipe deve receber somente seus atendimentos e clientes.
- O plano Profissional e o Premium devem apresentar uso mensal de agendamentos como ilimitado.
- A criação de uma conta deve solicitar confirmação de e-mail antes do login.
- Nenhuma senha, token ou URL de banco com credenciais deve ser versionado no repositório.

## Limitações conhecidas e evolução

- O armazenamento de imagens é local no backend e precisa de volume persistente ou armazenamento de objetos em produção.
- A entrega de e-mails, OAuth e pagamentos depende de credenciais externas configuradas por ambiente.
- O lembrete de WhatsApp é assistido e manual; uma integração oficial futura exigirá conta WhatsApp Business e consentimento adequado.
- A acessibilidade visual deve ser validada formalmente com testes de teclado, leitor de tela e contraste antes de uma publicação ampla.
- A sessão de equipe e a sessão comum compartilham o mesmo cookie no navegador; para testar os dois perfis ao mesmo tempo, use perfis ou navegadores diferentes.
