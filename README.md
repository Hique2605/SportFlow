<div align="center">

# ⚽ SportFlow

### Gestão inteligente de espaços esportivos, horários e reservas

API REST para centralizar a operação de estabelecimentos esportivos — do cadastro das quadras à avaliação final do agendamento, com um assistente de reservas com IA.

[![Java](https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://www.oracle.com/java/technologies/javase/jdk21-archive-downloads.html)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-4.1.1-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Maven](https://img.shields.io/badge/Maven-Build-C71A36?style=for-the-badge&logo=apachemaven&logoColor=white)](https://maven.apache.org/)
[![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io/)
[![LangChain4j](https://img.shields.io/badge/LangChain4j-1.18-1C3C3C?style=for-the-badge)](https://docs.langchain4j.dev/)
[![Gemini](https://img.shields.io/badge/Google_Gemini-IA-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)](https://ai.google.dev/)

[Sobre](#-sobre-o-projeto) •
[Tecnologias](#-tecnologias) •
[Como executar](#-como-executar) •
[API](#-documentação-da-api) •
[Regras de negócio](#-regras-de-negócio) •
[IA](#-assistente-de-reservas-com-ia) •
[Arquitetura](#-arquitetura) •
[Testes](#-testes)

</div>

---

## 💡 Sobre o projeto

O **SportFlow** é o back-end de uma plataforma de gerenciamento esportivo. A aplicação organiza usuários, estabelecimentos, funcionários (gestores), quadras, modalidades e horários, além de controlar o ciclo completo de agendamentos, pagamentos e avaliações.

O front-end (HTML, CSS e JavaScript puro) fica na pasta [`SportFlow-Front/`](SportFlow-Front/README.md), dentro deste repositório, e consome esta API.

### Principais recursos

- Cadastro e autenticação de usuários com **JWT**; senhas protegidas com **BCrypt**;
- Perfis **ADMIN** e **CLIENTE**, e **gestores** de estabelecimento (clientes vinculados como funcionários);
- Gestão de estabelecimentos, funcionários, quadras e esportes (cada quadra informa os esportes que aceita);
- Horários disponíveis por quadra, dia da semana e modalidade;
- Agendamentos com validação de conflito, cálculo automático do valor e proteção contra reserva dupla simultânea;
- Ciclo de vida da reserva com encerramento automático das reservas que já passaram;
- Pagamentos e avaliações ligados ao agendamento;
- **Assistente de reservas com IA** (LangChain4j + Google Gemini) que encontra horários livres a partir de um pedido em linguagem natural;
- Versionamento do banco com **Flyway**, documentação com **OpenAPI/Swagger** e tratamento centralizado de erros.

## 🛠️ Tecnologias

| Categoria | Tecnologia |
|---|---|
| Linguagem | Java 21 |
| Framework | Spring Boot 4.1.1 |
| API | Spring Web MVC |
| Segurança | Spring Security, JWT (java-jwt) e BCrypt |
| Persistência | Spring Data JPA / Hibernate |
| Banco de dados | PostgreSQL |
| Migrações | Flyway |
| Validação | Jakarta Bean Validation |
| Documentação | Springdoc OpenAPI / Swagger UI |
| Inteligência artificial | LangChain4j 1.18 + Google Gemini |
| Tarefas agendadas | Spring Scheduling |
| Produtividade | Lombok |
| Testes | JUnit, MockMvc e H2 |
| Build | Maven Wrapper |

## 🚀 Como executar

### Pré-requisitos

- [Git](https://git-scm.com/);
- [Java JDK 21](https://www.oracle.com/java/technologies/javase/jdk21-archive-downloads.html);
- [PostgreSQL](https://www.postgresql.org/download/);
- Uma chave da API do Gemini (opcional, só para o assistente de IA): [Google AI Studio](https://aistudio.google.com/apikey).

> O Maven não precisa estar instalado globalmente: o repositório já inclui o Maven Wrapper.

### 1. Clone o repositório

```bash
git clone https://github.com/Hique2605/SportFlow.git
cd SportFlow
```

### 2. Crie o banco de dados

Com o PostgreSQL em execução, crie um banco chamado `sportflow`:

```sql
CREATE DATABASE sportflow;
```

As tabelas, os relacionamentos e o usuário administrador são criados pelo Flyway na primeira inicialização.

### 3. Configure o ambiente

| Variável | Obrigatória | Valor padrão | Descrição |
|---|:---:|---|---|
| `DB_PASSWORD` | Sim | — | Senha do usuário do PostgreSQL |
| `GEMINI_API_KEY` | Não | — | Chave da API do Gemini. Sem ela, o assistente de IA fica indisponível e o resto funciona normalmente |
| `JWT_SECRET` | Recomendado | Configuração local | Chave usada para assinar os tokens JWT |
| `SPRING_DATASOURCE_URL` | Não | `jdbc:postgresql://localhost:5432/sportflow` | URL de conexão com o banco |
| `SPRING_DATASOURCE_USERNAME` | Não | `postgres` | Usuário do PostgreSQL |

No **PowerShell**:

```powershell
$env:DB_PASSWORD = "sua_senha_do_postgres"
$env:GEMINI_API_KEY = "sua_chave_do_gemini"
```

No **Linux/macOS**:

```bash
export DB_PASSWORD="sua_senha_do_postgres"
export GEMINI_API_KEY="sua_chave_do_gemini"
```

No **IntelliJ**, use *Run → Edit Configurations → Environment variables* (ex.: `DB_PASSWORD=senha;GEMINI_API_KEY=chave`).

Em vez da variável `GEMINI_API_KEY`, também é possível criar o arquivo `ia-local.properties` na raiz do projeto com a linha abaixo. Esse arquivo está no `.gitignore` e **não deve ser versionado**:

```properties
sportflow.ia.api-key=sua_chave_do_gemini
```

> Em produção, nunca versione credenciais ou reutilize os valores de desenvolvimento.

### 4. Inicie a aplicação

No Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

No Linux/macOS:

```bash
./mvnw spring-boot:run
```

Quando a inicialização terminar, a API estará disponível em `http://localhost:8080`. O CORS aceita requisições de `http://localhost:*` e `http://127.0.0.1:*` (por exemplo, o front-end rodando no Live Server).

Para usar o front-end, abra a pasta `SportFlow-Front/` com um servidor local (Live Server do VS Code ou o navegador do IntelliJ) e entre com `admin` / `admin`. O passo a passo está no [README do front-end](SportFlow-Front/README.md).

### Configurações da aplicação

Além das variáveis acima, o `application.properties` tem estas configurações próprias do SportFlow:

| Propriedade | Padrão | Descrição |
|---|---|---|
| `sportflow.fuso-horario` | `America/Sao_Paulo` | Fuso usado para saber se uma reserva já começou ou terminou |
| `sportflow.agendador.ativo` | `true` | Liga o encerramento automático das reservas passadas |
| `sportflow.agendador.atraso-inicial-ms` | `30000` | Espera após a aplicação subir antes da primeira execução |
| `sportflow.agendador.intervalo-ms` | `300000` | Intervalo entre execuções (5 minutos) |
| `sportflow.ia.modelo` | `gemini-3.5-flash-lite` | Modelo principal do Gemini |
| `sportflow.ia.modelo-reserva` | `gemini-3.8-flash` | Modelo usado se o principal falhar (vazio = sem reserva) |
| `sportflow.ia.temperatura` | `0.2` | Criatividade das respostas (baixa = mais previsível) |
| `sportflow.ia.timeout-segundos` | `25` | Tempo máximo de espera por resposta do Gemini |
| `sportflow.ia.log-requisicoes` | `false` | Mostra no console o que é enviado e recebido do Gemini |

## 📚 Documentação da API

Com o projeto em execução, acesse:

- **Swagger UI:** [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)
- **OpenAPI JSON:** [http://localhost:8080/v3/api-docs](http://localhost:8080/v3/api-docs)

### Autenticação

As rotas de cadastro, login e documentação são públicas. Todas as demais exigem um token JWT no cabeçalho da requisição:

```http
Authorization: Bearer SEU_TOKEN_JWT
```

#### 1. Cadastre um usuário

```bash
curl --request POST http://localhost:8080/auth/register \
  --header "Content-Type: application/json" \
  --data '{
    "name": "Maria Silva",
    "email": "maria@sportflow.com",
    "password": "uma-senha-segura"
  }'
```

> A senha precisa ter pelo menos 8 caracteres.

#### 2. Faça login

```bash
curl --request POST http://localhost:8080/auth/login \
  --header "Content-Type: application/json" \
  --data '{
    "email": "maria@sportflow.com",
    "password": "uma-senha-segura"
  }'
```

Resposta esperada:

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9..."
}
```

Use o token retornado nas próximas requisições. Ele possui validade de **24 horas**.

### Credenciais e perfis

A migration `V1.2` cria o administrador inicial e a `V1.3` simplifica o login dele:

| Perfil | Usuário | Senha |
|---|---|---|
| ADMIN | `admin` | `admin` |

Todo usuário criado por `POST /auth/register` recebe o perfil **CLIENTE**. Um ADMIN pode criar outros administradores em `POST /usuarios` (campo `"perfil": "ADMIN"`).

**Gestor de estabelecimento:** não é um perfil novo. É um CLIENTE que o ADMIN vincula como funcionário (`POST /api/funcionarios`). Todo funcionário ativo gerencia o estabelecimento ao qual está ligado, e uma pessoa pode ser funcionária de vários. `GET /usuarios/me/estabelecimentos` lista os que o usuário gerencia.

| Recurso | CLIENTE | GESTOR (só nos seus estabelecimentos) | ADMIN |
|---|---|---|---|
| Esportes, usuários, funcionários | Consulta esportes | Consulta esportes | Tudo |
| Estabelecimentos | Consulta | Edita | Tudo (criar, editar, excluir) |
| Quadras e horários | Consulta | Cria, edita e exclui | Tudo |
| Agendamentos | Cria, consulta, altera e cancela **os próprios** | Vê, cancela e muda o status | Tudo, inclusive `DELETE` |
| Pagamentos | Cria, consulta e cancela **os dos próprios agendamentos** | Vê, confirma e cancela | Tudo, inclusive alterar e excluir |
| Avaliações | Avalia **os próprios** agendamentos | — | Tudo |
| Assistente de IA | Usa | Usa | Usa |

Códigos de erro: **400** dados inválidos; **401** sem token, token inválido/vencido ou senha errada; **403** usuário logado sem permissão; **404** não encontrado; **409** conflito ou regra de negócio; **429** limite do assistente; **503** IA indisponível. Os erros de validação e de regra de negócio vêm no formato *ProblemDetail* (`status`, `title`, `detail`).

### Testando com Postman ou Swagger

- **Postman:** importe `teste_postman/SportFlow.postman_collection.json` e rode as pastas em ordem. Os logins salvam os tokens e cada POST guarda o id criado.
- **Swagger:** faça `POST /auth/login`, copie o valor de `token`, clique em **Authorize** e cole só o token (sem `Bearer`).

### Endpoints

| Módulo | Método e rota | Descrição |
|---|---|---|
| Autenticação | `POST /auth/register` | Cadastra um usuário (CLIENTE) |
| Autenticação | `POST /auth/login` | Autentica e retorna um JWT |
| Usuários | `GET /usuarios/me` | Dados do usuário logado |
| Usuários | `GET /usuarios/me/estabelecimentos` | Estabelecimentos que o usuário logado gerencia |
| Usuários | `POST /usuarios` | Cria um usuário (ADMIN) |
| Usuários | `GET /usuarios` · `GET /usuarios/{id}` | Lista ou consulta usuários |
| Usuários | `PUT /usuarios/{id}` · `DELETE /usuarios/{id}` | Atualiza ou remove um usuário |
| Estabelecimentos | `POST /api/estabelecimentos` | Cria um estabelecimento |
| Estabelecimentos | `GET /api/estabelecimentos` · `GET /api/estabelecimentos/{id}` | Lista ou consulta estabelecimentos |
| Estabelecimentos | `PUT /api/estabelecimentos/{id}` · `DELETE /api/estabelecimentos/{id}` | Atualiza ou remove um estabelecimento |
| Funcionários | `POST /api/funcionarios` | Vincula um usuário a um estabelecimento (gestor) |
| Funcionários | `GET /api/funcionarios` · `GET /api/funcionarios/{id}` | Lista ou consulta funcionários |
| Funcionários | `PUT /api/funcionarios/{id}` · `DELETE /api/funcionarios/{id}` | Atualiza ou remove um funcionário |
| Quadras | `POST /api/quadras` | Cria uma quadra (com `esporteIds`) |
| Quadras | `GET /api/quadras` · `GET /api/quadras/{id}` | Lista ou consulta quadras |
| Quadras | `PUT /api/quadras/{id}` · `DELETE /api/quadras/{id}` | Atualiza ou remove uma quadra |
| Esportes | `POST /api/esportes` | Cria uma modalidade esportiva |
| Esportes | `GET /api/esportes` · `GET /api/esportes/{id}` | Lista ou consulta esportes |
| Esportes | `PUT /api/esportes/{id}` · `DELETE /api/esportes/{id}` | Atualiza ou remove um esporte |
| Horários | `POST /api/horarios` | Cria um horário disponível |
| Horários | `GET /api/horarios` · `GET /api/horarios/{id}` | Lista ou consulta horários |
| Horários | `PUT /api/horarios/{id}` · `DELETE /api/horarios/{id}` | Atualiza ou remove um horário |
| Agendamentos | `POST /agendamentos` | Cria um agendamento |
| Agendamentos | `GET /agendamentos` · `GET /agendamentos/{id}` | Lista ou consulta agendamentos |
| Agendamentos | `GET /agendamentos/usuario/{usuarioId}` | Lista os agendamentos de um usuário |
| Agendamentos | `PUT /agendamentos/{id}` | Altera um agendamento pendente |
| Agendamentos | `PATCH /agendamentos/{id}/status` | Altera o status (ADMIN ou gestor) |
| Agendamentos | `PATCH /agendamentos/{id}/cancelar` | Cancela um agendamento |
| Agendamentos | `DELETE /agendamentos/{id}` | Remove um agendamento (ADMIN) |
| Pagamentos | `POST /pagamentos` | Registra um pagamento |
| Pagamentos | `GET /pagamentos` · `GET /pagamentos/{id}` | Lista ou consulta pagamentos |
| Pagamentos | `GET /pagamentos/agendamento/{agendamentoId}` | Consulta pelo agendamento |
| Pagamentos | `PUT /pagamentos/{id}` | Altera a forma de pagamento (ADMIN) |
| Pagamentos | `PATCH /pagamentos/{id}/confirmar` | Confirma um pagamento (ADMIN ou gestor) |
| Pagamentos | `PATCH /pagamentos/{id}/cancelar` | Cancela um pagamento pendente |
| Pagamentos | `DELETE /pagamentos/{id}` | Remove um pagamento não confirmado (ADMIN) |
| Avaliações | `POST /avaliacao` | Registra uma avaliação |
| Avaliações | `GET /avaliacao` · `GET /avaliacao/{id}` | Lista ou consulta avaliações |
| Avaliações | `PUT /avaliacao/{id}` · `DELETE /avaliacao/{id}` | Atualiza ou remove uma avaliação |
| Assistente IA | `GET /api/ia/assistente/status` | Informa se a IA está configurada |
| Assistente IA | `POST /api/ia/assistente` | Envia uma mensagem ao assistente |
| Assistente IA | `DELETE /api/ia/assistente` | Começa uma conversa nova |

## 📏 Regras de negócio

### Horários e quadras

- Cada quadra informa os esportes que aceita (`esporteIds`, obrigatório). Um horário só pode usar um esporte da lista da quadra.
- Dois horários da mesma quadra não podem se sobrepor no mesmo dia da semana.
- Não é possível remover de uma quadra um esporte que ainda tem horários cadastrados.
- `diaSemana` vai de `0` (domingo) a `6` (sábado).

### Agendamentos

- A data precisa cair no dia da semana do horário, e as horas precisam ficar dentro da faixa dele.
- Não é possível reservar um horário que já começou (o "agora" considera o fuso `sportflow.fuso-horario`).
- Quadra, horário e estabelecimento precisam estar ativos.
- Não pode haver outro agendamento (não cancelado) na mesma quadra com horário sobreposto. A quadra é travada no banco (`SELECT ... FOR UPDATE`) durante a reserva, então dois pedidos simultâneos não geram reserva dupla.
- O `valorTotal` é calculado pelo servidor: valor por hora da quadra × duração.
- Só agendamentos `PENDENTE` podem ser alterados. Um CLIENTE só agenda para si mesmo.

### Ciclo de vida do agendamento

```mermaid
stateDiagram-v2
    [*] --> PENDENTE
    PENDENTE --> CONFIRMADO: pagamento confirmado ou gestor
    PENDENTE --> CANCELADO: cancelamento ou horário passou sem confirmação
    CONFIRMADO --> CONCLUIDO: depois do horário de término
    CONFIRMADO --> CANCELADO: cancelamento
    CONCLUIDO --> [*]
    CANCELADO --> [*]
```

- `CANCELADO` e `CONCLUIDO` são finais; qualquer outra mudança responde **409**.
- Uma tarefa agendada roda a cada 5 minutos e encerra as reservas cujo horário já terminou: `CONFIRMADO` vira `CONCLUIDO` e `PENDENTE` vira `CANCELADO`.
- Cancelar um agendamento também cancela o pagamento, se ele ainda estiver pendente.

### Pagamentos

- Um pagamento por agendamento; não é possível pagar um agendamento cancelado.
- O valor é sempre o `valorTotal` do agendamento. O campo `valor` é opcional; se for enviado, precisa ser igual (senão **400**).
- Ao confirmar um pagamento, o agendamento pendente passa para `CONFIRMADO`.
- Só pagamentos `PENDENTE` podem ser alterados, confirmados ou cancelados; pagamentos `PAGO` não podem ser excluídos.

### Avaliações

- Uma avaliação por agendamento, com nota de 1 a 5.
- Só depois do jogo: o agendamento precisa estar `CONCLUIDO`, ou `CONFIRMADO` com o horário já encerrado.

### Status disponíveis

| Recurso | Status |
|---|---|
| Agendamento | `PENDENTE`, `CONFIRMADO`, `CANCELADO`, `CONCLUIDO` |
| Pagamento | `PENDENTE`, `PAGO`, `CANCELADO`, `ESTORNADO` |

## 🤖 Assistente de reservas com IA

O cliente descreve o que quer jogar em linguagem natural ("beach tennis sábado à tarde até R$ 100") e o assistente devolve até 3 horários **livres de verdade**. No front-end, cada sugestão aparece com um botão **Reservar**.

**Como funciona (LangChain4j + Google Gemini):**

1. `POST /api/ia/assistente` recebe a mensagem do usuário logado.
2. O `AssistenteService` monta um `AiServices` com o modelo Gemini (`IAConfig`), a memória da conversa de cada usuário (`MemoriaAssistente`) e as ferramentas `@Tool` de `FerramentasReserva`.
3. O Gemini decide quando chamar as ferramentas: `listarEsportes`, `listarEstabelecimentos`, `buscarHorariosLivres` e `minhasReservas`. Elas consultam o banco pelo `DisponibilidadeService`, então a IA não inventa horário nem preço.
4. Cada opção encontrada recebe um código (OP1, OP2...). A IA responde citando os códigos, e o backend troca cada código pelo horário real, conferindo de novo se ainda está livre. Códigos inventados são ignorados.
5. A IA **só sugere**: a reserva é feita pelo cliente no `POST /agendamentos` normal, com todas as validações.

As instruções do assistente (prompt de sistema) ficam em `src/main/resources/prompts/assistente-reservas.st`.

**Exemplo:**

```http
POST /api/ia/assistente
Authorization: Bearer SEU_TOKEN_JWT
Content-Type: application/json

{ "mensagem": "Quero jogar futebol na próxima semana à tarde" }
```

```json
{
  "mensagem": "Encontrei uma ótima opção de futebol para a semana que vem à tarde: ...",
  "sugestoes": [
    {
      "horarioId": "…",
      "dataAgendamento": "2026-11-30",
      "horaInicio": "14:00:00",
      "horaFim": "15:00:00",
      "estabelecimentoNome": "Unesc",
      "quadraNome": "Quadra 1",
      "esporteNome": "Futebol",
      "valor": 45.00,
      "notaMedia": null
    }
  ]
}
```

**Detalhes:**

- A conversa tem memória por usuário (últimas 20 mensagens, em memória do servidor). `DELETE /api/ia/assistente` começa uma conversa nova.
- Limite de 10 mensagens por minuto por usuário, para proteger a cota gratuita do Gemini (**429**).
- Se o modelo principal falhar (por exemplo, sobrecarga do Gemini), o backend tenta o `sportflow.ia.modelo-reserva` sem perder a conversa.
- Sem chave configurada, `GET /api/ia/assistente/status` devolve `disponivel: false` e o envio de mensagens responde **503**.

## 🧱 Arquitetura

O projeto segue uma arquitetura em camadas, separando as responsabilidades HTTP, regras de negócio e acesso a dados:

```mermaid
flowchart LR
    Client[Front-end] --> Controller[Controllers REST]
    Controller --> Service[Services]
    Service --> Repository[Repositories JPA]
    Repository --> Database[(PostgreSQL)]
    Service --> IA[LangChain4j]
    IA --> Gemini[Google Gemini]
    IA -. "@Tool" .-> Service
    Security[Spring Security + JWT] -. protege .-> Controller
    Flyway[Flyway] -. versiona .-> Database
    Agendador[Tarefa agendada] -. encerra reservas .-> Service
```

```text
src/
├── main/
│   ├── java/com/example/SportFlow/
│   │   ├── config/       # Segurança, JWT, CORS, OpenAPI, relógio e tarefa agendada
│   │   ├── Controller/   # Endpoints REST
│   │   ├── doc/          # Documentação Swagger do login/cadastro
│   │   ├── Dto/          # Objetos de entrada e saída
│   │   ├── Entity/       # Entidades JPA
│   │   ├── Enum/         # Perfis e status do domínio
│   │   ├── Exception/    # Tratamento global de erros
│   │   ├── ia/           # Assistente de IA: modelo Gemini, ferramentas @Tool e memória
│   │   ├── Repository/   # Acesso ao banco de dados
│   │   └── Service/      # Regras de negócio
│   └── resources/
│       ├── db/migration/ # Migrações do Flyway
│       ├── prompts/      # Instruções do assistente de IA
│       └── application.properties
└── test/                 # Testes de integração
```

### Migrações do banco

| Versão | Conteúdo |
|---|---|
| `V1` | Criação das tabelas |
| `V1.1` | Status do pagamento como enum |
| `V1.2` | Perfil do usuário, status do pagamento como texto com CHECK e administrador inicial |
| `V1.3` | Login simplificado do administrador (`admin` / `admin`) |
| `V1.4` | Funcionário em vários estabelecimentos |
| `V1.5` | Esportes aceitos por quadra (`quadra_esporte`) |

### Modelo de domínio

```mermaid
erDiagram
    USUARIO ||--o{ FUNCIONARIO : "pode ser gestor"
    ESTABELECIMENTO ||--o{ FUNCIONARIO : possui
    ESTABELECIMENTO ||--o{ QUADRA : possui
    QUADRA }o--o{ ESPORTE : "aceita (quadra_esporte)"
    QUADRA ||--o{ HORARIO : disponibiliza
    ESPORTE ||--o{ HORARIO : configura
    USUARIO ||--o{ AGENDAMENTO : realiza
    HORARIO ||--o{ AGENDAMENTO : recebe
    AGENDAMENTO ||--o| PAGAMENTO : gera
    AGENDAMENTO ||--o| AVALIACAO : recebe
```

## 🧪 Testes

```powershell
.\mvnw.cmd test
```

Os testes usam H2 em memória (o Flyway fica desligado e o Hibernate cria as tabelas) e passam por todas as camadas, do login com JWT até o banco. Os testes do assistente usam um modelo de IA simulado, então não precisam de internet nem de chave.

| Classe | O que verifica |
|---|---|
| `SportFlowApplicationTests` | A aplicação sobe |
| `CrudIntegrationTests` | Autenticação, perfis, validações, CRUD do catálogo, gestor e o fluxo agendamento → pagamento → avaliação |
| `RegrasDeNegocioTests` | Valor do pagamento, ciclo de vida do status, encerramento automático, horário que já passou e itens inativos |
| `ConcorrenciaAgendamentoTests` | Vários clientes reservando o mesmo horário ao mesmo tempo: só um consegue |
| `AssistenteIATests` | A IA chama as ferramentas, só sugere horários livres e ignora códigos inventados; memória e limite de mensagens |
| `AssistenteModeloReservaTests` | Troca para o modelo reserva quando o principal falha |
| `AssistenteSemChaveTests` | Sem chave, o assistente responde 503 |

## 📦 Build

Para gerar o arquivo executável da aplicação:

```powershell
.\mvnw.cmd clean package -DskipTests
```

No Linux/macOS, substitua `mvnw.cmd` por `./mvnw`.

O artefato será criado no diretório `target/` e poderá ser executado com:

```bash
java -jar target/SportFlow-0.0.1-SNAPSHOT.jar
```

## 🤝 Como contribuir

1. Faça um fork deste repositório;
2. Crie uma branch para sua alteração: `git checkout -b feature/minha-feature`;
3. Faça o commit: `git commit -m "feat: adiciona minha feature"`;
4. Envie a branch: `git push origin feature/minha-feature`;
5. Abra um Pull Request.

---

<div align="center">

Desenvolvido com dedicação pela equipe **SportFlow**.

</div>