# SportFlow — Front-end

HTML, CSS e JavaScript puro, sem framework e sem build, consumindo a API do SportFlow.

Esta pasta fica dentro do repositório do backend, em `SportFlow/SportFlow-Front/`.

## Como rodar

1. Suba o backend no IntelliJ. Ele precisa responder em `http://localhost:8080`.
2. Abra esta pasta `SportFlow-Front/` por um servidor local. **Não** dê duplo clique no HTML:
   aberto como `file://`, o navegador bloqueia as chamadas para a API (CORS).
   - **VS Code:** extensão *Live Server* → botão direito no `index.html` → *Open with Live Server*
     (abre em `http://127.0.0.1:5500`).
   - **IntelliJ:** abra o `index.html` e clique no ícone do navegador no canto superior direito
     (abre em `http://localhost:63342/...`).
3. Entre com `admin` / `admin`.

O backend já libera `localhost` e `127.0.0.1` em qualquer porta (`config/CorsConfig.java`).
O endereço da API fica em `js/config.js` (`API_URL`); se mudar a porta do Spring, mude só ali.

Para o **Assistente IA** responder, o backend precisa ter a chave do Gemini configurada (veja o README do backend). Sem ela, a tela avisa que o assistente não está configurado no servidor.

## Contas para testar

| Perfil | Login | Senha |
|---|---|---|
| ADMIN | admin | admin |

Clientes: crie pela tela "Cadastre-se" ou pelo admin em Gerenciar > Usuários.

**Gestor:** é um cliente vinculado como funcionário de um estabelecimento (o admin faz isso em Gerenciar > Funcionários). Ele ganha o menu "Meu estabelecimento" e, em Agendamentos, a visão "Do meu estabelecimento", onde confirma pagamentos e muda o status das reservas do seu estabelecimento.

## O que cada perfil vê no menu

| Menu | Cliente | Gestor | Admin |
|---|:---:|:---:|:---:|
| Início | ✓ | ✓ | ✓ |
| Onde jogar | ✓ | ✓ | ✓ |
| Meus agendamentos / Agendamentos | ✓ | ✓ | ✓ |
| Pagamentos | ✓ | ✓ | ✓ |
| ✦ Assistente IA | ✓ | ✓ | ✓ |
| Meu estabelecimento | | ✓ | |
| Gerenciar | | | ✓ |

## Estrutura

```
SportFlow-Front/
├── index.html            # login
├── cadastro.html         # criar conta
├── home.html             # início (cliente: seus jogos | admin: painel)
├── estabelecimentos.html # onde jogar: busca e filtro por esporte
├── estabelecimento.html  # quadras e horários; clicar num horário reserva (?id=...)
├── agendamentos.html     # reservas: pagar, alterar, cancelar, avaliar
├── pagamentos.html       # pagamentos (admin confirma)
├── assistente.html       # assistente de reservas com IA
├── admin.html            # gerenciar cadastros (ADMIN) ou o próprio estabelecimento (gestor)
├── css/style.css         # todo o visual
└── js/
    ├── config.js         # endereço da API
    ├── auth.js           # token: salvar, ler, sair, proteger páginas
    ├── api.js            # função api(): toda chamada ao backend passa por aqui
    ├── utils.js          # formatação, dias da semana, URL, alertas
    ├── ui.js             # ícones, modal, confirmação, toast, estrelas
    ├── dados.js          # junta catálogo (horário -> quadra -> estabelecimento) e datas
    ├── acoes.js          # modais de reservar, alterar, pagar e avaliar
    ├── layout.js         # barra superior com menu por perfil (e selo GESTOR)
    └── <página>.js       # lógica de cada página (login, cadastro, home, assistente...)
```

Ordem dos scripts nas páginas logadas: `config` → `auth` → `api` → `utils` → `ui` → `dados` → `acoes` → `layout` → página.
Nas telas de login e cadastro: `config` → `auth` → `api` → `utils` → página.
A ordem importa: cada arquivo usa funções criadas pelos anteriores (não há `import`).

## Etapas

| # | Etapa | Onde |
|---|---|---|
| 1 | Login, JWT e início | index.html, home.html |
| 2 | Cadastro de usuário | cadastro.html |
| 3 | Lista de estabelecimentos | estabelecimentos.html |
| 4 | Quadras e horários | estabelecimento.html |
| 5 | Reservar quadra | modal em estabelecimento.html (acoes.js) |
| 6 | Meus agendamentos: alterar e cancelar | agendamentos.html |
| 7 | Pagamentos | modal "Pagar" + pagamentos.html |
| 8 | Avaliações | modal "Avaliar" em agendamentos.html |
| 9 | ADMIN: gerenciar catálogo | admin.html (estabelecimentos, quadras, horários, esportes) |
| 10 | ADMIN: usuários, funcionários, avaliações e painel | admin.html + home.html do admin |
| 10b | Gestor: gerenciar o próprio estabelecimento e as reservas dele | admin.html + agendamentos.html (visão do estabelecimento) |
| 11 | Assistente de reservas com IA (Gemini): o cliente descreve o que quer jogar e recebe horários livres com botão Reservar | assistente.html (js/assistente.js) |
