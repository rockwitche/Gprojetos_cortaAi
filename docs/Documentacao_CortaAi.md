# Documentação do Sistema — CortaAí

---

## 1. Identificação

**Nome do sistema:** CortaAí

**Integrantes da equipe:**
- Rita de Cássia
- Naiana Conceição
- Ana Clara Gomes
- Gabriel Ramos

**Descrição do problema que o sistema resolve:**

O CortaAí é uma plataforma web desenvolvida para resolver a dificuldade de comunicação e organização entre barbearias e seus clientes. Muitas barbearias ainda dependem de agendamentos por telefone, WhatsApp ou presencialmente, o que gera conflitos de horário, perda de clientes e falta de controle sobre a agenda. Para os clientes, encontrar uma barbearia, saber os serviços disponíveis e agendar um horário pode ser trabalhoso.

A plataforma centraliza toda essa jornada: clientes podem descobrir barbearias por localização, consultar serviços e profissionais, e agendar horários de forma prática — até mesmo sem criar conta. Donos de barbearia ganham um painel administrativo completo para gerenciar sua equipe, serviços, agenda, clientes e planos de assinatura. Cada profissional da equipe recebe um acesso individual para consultar apenas sua própria agenda.

---

## 2. Links

| Recurso | Link |
| --- | --- |
| Protótipo hospedado (Frontend) | https://cortaai.netlify.app |
| Repositório GitHub | https://github.com/cortaai/cortaai |
| API (local) | `http://localhost:3000/api` |
| Frontend (local) | `http://localhost:4200` |

**Credenciais de teste:**

| Perfil | E-mail / Usuário | Senha | Observação |
| --- | --- | --- | --- |
| Dono de barbearia | Cadastrar via registro com perfil "Barbeiro" | Definida no cadastro | Confirmar e-mail com código recebido |
| Cliente | Cadastrar via registro com perfil "Cliente" | Definida no cadastro | Confirmar e-mail com código recebido |
| Profissional (equipe) | Usuário gerado pelo dono ao cadastrar profissional | Senha provisória entregue ao dono | Trocar senha no primeiro acesso em /equipe |

> **Nota:** O login com Google OAuth também está disponível para clientes e donos.

---

## 3. Telas

### 3.1 Página Inicial
Apresenta o sistema CortaAí com chamada para ação, permitindo ao visitante navegar para a busca de barbearias ou criar uma conta.

### 3.2 Busca de Barbearias
Tela pública onde o usuário filtra barbearias por estado e cidade. Exibe cards com informações resumidas de cada barbearia ativa cadastrada na plataforma.

### 3.3 Página Pública da Barbearia / Agendamento (`/agendar/:slug`)
Mostra os detalhes da barbearia selecionada (descrição, endereço, fotos, profissionais e serviços). O cliente escolhe profissional, serviço, data e horário disponíveis, informa nome e telefone, e confirma a reserva. Não exige login.

### 3.4 Registro / Criar Conta
Formulário de cadastro onde o usuário escolhe o perfil (Cliente ou Barbeiro/Dono), preenche nome, e-mail, telefone e senha. Após o envio, um código de confirmação é enviado ao e-mail.

### 3.5 Confirmação de E-mail
Tela para digitar o código de seis dígitos enviado ao e-mail. O código expira em 5 minutos e pode ser reenviado.

### 3.6 Login
Formulário de autenticação por e-mail e senha, com opção de "Continuar com Google". Redireciona clientes para a busca e donos para o painel administrativo.

### 3.7 Meu Perfil
Área do usuário autenticado para visualizar e editar dados pessoais (nome, telefone, avatar).

### 3.8 Meus Agendamentos
Lista os agendamentos vinculados à conta do cliente, com opção de cancelamento.

### 3.9 Painel do Dono — Dashboard
Painel administrativo exclusivo para donos de barbearia (perfil BARBEIRO). Menu lateral com acesso a: Minhas Barbearias, Agenda, Clientes, Planos, Suporte.

### 3.10 Minhas Barbearias (Dashboard)
Lista as barbearias do dono com opções de criar nova, editar ou remover. Formulário completo com dados comerciais, endereço, fotos, localização no mapa, profissionais, serviços e horários.

### 3.11 Agenda (Dashboard)
Visualização da agenda por data. O dono vê todos os atendimentos de suas barbearias, podendo alterar o status (Pendente → Confirmado → Concluído ou Cancelado). Inclui botão de lembrete via WhatsApp (envio manual).

### 3.12 Clientes (Dashboard)
Lista de clientes que agendaram na barbearia. Disponível a partir do plano Profissional.

### 3.13 Planos (Dashboard)
Comparação entre os planos Básico (gratuito), Profissional e Premium, com detalhes de limites e funcionalidades. Botão para contratar via Mercado Pago.

### 3.14 Suporte (Dashboard)
Formulário para o dono enviar relatos de problemas ou sugestões à equipe de suporte.

### 3.15 Acesso da Equipe (`/equipe`)
Tela de login separada para profissionais da equipe. Após autenticar, o profissional acessa apenas sua agenda e seus clientes, sem acesso ao painel do dono.

---

## 4. Como utilizar

### 4.1 Ponto de vista do Cliente / Visitante

1. **Encontrar uma barbearia:** Acesse a página de barbearias, selecione o estado e a cidade desejados. Os estabelecimentos ativos serão listados.
2. **Agendar um serviço:** Clique no cartão da barbearia e use o botão "Agendar". Escolha o profissional, o serviço, a data e o horário disponíveis. Informe nome e telefone. Criar conta é opcional.
3. **Revisar e confirmar:** Confira os dados do agendamento e confirme a reserva.
4. **Consultar agendamentos (sem conta):** Se agendou sem login, mantenha o mesmo navegador. O sistema guarda um comprovante local vinculado ao telefone informado.
5. **Criar conta:** Vá em "Criar minha conta", selecione o perfil "Cliente", preencha os dados e confirme o e-mail com o código de 6 dígitos.
6. **Acompanhar reservas (com conta):** Após o login, acesse "Meus Agendamentos" para ver e cancelar reservas.
7. **Editar perfil:** Em "Meu Perfil", atualize nome, telefone e avatar.

### 4.2 Ponto de vista do Dono da Barbearia (Administrador)

1. **Criar conta de dono:** Registre-se com o perfil "Barbeiro" e confirme o e-mail.
2. **Acessar o painel:** Faça login e abra o "Painel da Barbearia".
3. **Cadastrar barbearia:** Em "Minhas Barbearias", crie uma nova barbearia preenchendo dados comerciais, endereço, estado, cidade e demais informações.
4. **Cadastrar profissionais:** Adicione profissionais à barbearia. O sistema gera um usuário e senha provisória para cada um.
5. **Configurar serviços e horários:** Para cada profissional, cadastre os serviços oferecidos (nome, preço, duração) e defina os horários de disponibilidade semanal.
6. **Enviar fotos:** Faça upload de fotos da barbearia (até 10 imagens, 5 MB cada).
7. **Configurar localização:** Pesquise o endereço no mapa para facilitar a descoberta pública.
8. **Gerenciar agenda:** Em "Agenda", selecione a data e acompanhe os atendimentos. Atualize o status conforme necessário. Use o botão de WhatsApp para enviar lembretes manualmente.
9. **Consultar clientes:** Em "Clientes" (disponível no plano Profissional ou superior), veja a lista de clientes que agendaram.
10. **Gerenciar plano:** Em "Planos", compare os planos e contrate Profissional ou Premium via Mercado Pago.
11. **Pedir suporte:** Em "Suporte", envie relatos de problemas ou sugestões.

### 4.3 Ponto de vista do Profissional da Equipe

1. **Receber credenciais:** O dono da barbearia entrega (de forma privada) o usuário e a senha provisória gerados ao cadastrar o profissional.
2. **Primeiro acesso:** Abra a página "Acesso da Equipe" (`/equipe`), informe o usuário e a senha provisória, e crie uma senha pessoal.
3. **Consultar agenda:** Em "Minha Agenda", selecione a data e veja apenas seus próprios atendimentos.
4. **Atualizar atendimento:** Altere o status dos seus atendimentos (Confirmado, Concluído ou Cancelado).
5. **Consultar clientes:** Em "Meus Clientes" (quando o plano permite), veja apenas os clientes que você atendeu.
6. **Encerrar sessão:** Clique em "Sair", especialmente em dispositivos compartilhados.

> **Importante:** O profissional da equipe não tem acesso ao painel do dono, configurações financeiras, dados de outras barbearias ou agendas de colegas.

---

## 5. Fluxo do Sistema

### 5.1 Fluxo do Cliente

```
┌──────────────┐     ┌───────────────────┐     ┌──────────────────────────┐
│ Página       │────►│ Busca de          │────►│ Página da Barbearia /    │
│ Inicial      │     │ Barbearias        │     │ Agendamento              │
└──────────────┘     └───────────────────┘     └──────────┬───────────────┘
                                                          │
                                                          ▼
                                               ┌──────────────────────┐
                                               │ Selecionar           │
                                               │ Profissional,        │
                                               │ Serviço, Data/Hora   │
                                               └──────────┬───────────┘
                                                          │
                                                          ▼
                                               ┌──────────────────────┐
                                               │ Informar Nome e      │
                                               │ Telefone             │
                                               └──────────┬───────────┘
                                                          │
                                                          ▼
                                               ┌──────────────────────┐
                                               │ Confirmar Reserva    │
                                               └──────────────────────┘
```

### 5.2 Fluxo do Dono

```
┌──────────┐    ┌──────────┐    ┌────────────────┐    ┌────────────────────┐
│ Registro │───►│ Login    │───►│ Dashboard      │───►│ Minhas Barbearias  │
│ (Barb.)  │    │          │    │ (Painel)       │    │ (Criar/Editar)     │
└──────────┘    └──────────┘    └───────┬────────┘    └────────────────────┘
                                        │
                        ┌───────────────┼───────────────┬──────────────┐
                        ▼               ▼               ▼              ▼
                 ┌────────────┐  ┌────────────┐  ┌──────────┐  ┌──────────┐
                 │ Agenda     │  │ Clientes   │  │ Planos   │  │ Suporte  │
                 │ (por data) │  │            │  │          │  │          │
                 └────────────┘  └────────────┘  └──────────┘  └──────────┘
```

### 5.3 Fluxo do Profissional da Equipe

```
┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│ Acesso da Equipe │───►│ Trocar Senha     │───►│ Minha Agenda     │
│ (Login)          │    │ (1º acesso)      │    │ (por data)       │
└──────────────────┘    └──────────────────┘    └────────┬─────────┘
                                                         │
                                                         ▼
                                                ┌──────────────────┐
                                                │ Meus Clientes    │
                                                │ (se plano        │
                                                │  permitir)       │
                                                └──────────────────┘
```

---

## 6. Limitações Conhecidas

| # | Limitação | Detalhe |
| --- | --- | --- |
| 1 | **Armazenamento de imagens local** | As fotos de barbearias e avatares são armazenadas localmente no servidor backend. Em produção, é necessário configurar volume persistente ou serviço de armazenamento de objetos (ex: AWS S3, Google Cloud Storage), caso contrário as imagens podem ser perdidas em deploys. |
| 2 | **Dependência de credenciais externas** | O envio de e-mails (Gmail OAuth2), login social (Google OAuth2) e pagamentos (Mercado Pago) dependem de credenciais externas configuradas por ambiente. Sem essas configurações, os fluxos correspondentes não funcionam. |
| 3 | **Lembrete de WhatsApp manual** | O sistema apenas prepara a mensagem e abre a conversa no WhatsApp Web. O envio não é automático — o dono precisa confirmar manualmente. Uma integração oficial futura exigiria conta WhatsApp Business e consentimento do cliente. |
| 4 | **Sessão da equipe e sessão comum compartilham o mesmo cookie** | Se um profissional fizer login pela área da equipe no mesmo navegador/perfil em que já estava logado como cliente ou dono, a sessão anterior será substituída. Para testar ambos os perfis simultaneamente, é necessário usar perfis de navegador diferentes. |
| 5 | **Plano Básico com limites** | O plano gratuito (Básico) permite apenas 1 barbearia, 2 profissionais, 3 serviços por profissional e 30 agendamentos mensais. Funcionalidades como gestão de clientes, fotos e lembretes não estão disponíveis nesse plano. |
| 6 | **Acessibilidade visual** | A acessibilidade (teclado, leitor de tela, contraste) deve ser validada formalmente com testes específicos antes de uma publicação ampla. |
| 7 | **Relatórios** | A funcionalidade de relatórios está prevista exclusivamente para o plano Premium, mas ainda não foi totalmente implementada na interface. |
| 8 | **Filtro de barbearias inativas** | A busca geral filtra apenas barbearias ativas no backend. Consultas públicas diretas por slug/id e listagem de profissionais não aplicam esse filtro no servidor — a interface apenas oculta profissionais inativos no frontend. |

---

## Tecnologias Utilizadas

| Camada | Tecnologias |
| --- | --- |
| Frontend | Angular 21, TypeScript, SCSS, RxJS, Leaflet (mapas), Font Awesome |
| Backend | NestJS 12, TypeScript, Prisma 7, PostgreSQL, Passport, JWT, bcrypt |
| Serviços externos | Google OAuth2, Gmail OAuth2, Mercado Pago, OpenStreetMap/Nominatim |
| Testes | Jasmine/Karma/Chrome Headless (frontend), Vitest (backend) |

---

*Documento gerado em novembro de 2026.*
