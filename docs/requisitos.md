# Requisitos — Leitura App

Este documento descreve os requisitos funcionais e não-funcionais do aplicativo.

---

## 1. Requisitos Funcionais

### RF01 — Cadastro de usuário
O usuário deve conseguir criar uma conta informando nome, e-mail e senha. Os dados são salvos localmente (AsyncStorage).

### RF02 — Login
O usuário deve conseguir fazer login com e-mail e senha. Após o login, o app deve manter a sessão ativa.

### RF03 — Logout
O usuário deve conseguir sair da aplicação, encerrando a sessão local.

### RF04 — Criar grupo
O usuário autenticado deve conseguir criar um grupo de leitura informando nome e descrição. O grupo recebe um código de convite gerado automaticamente.

### RF05 — Listar grupos
O usuário deve visualizar a lista de grupos dos quais é membro.

### RF06 — Entrar em grupo
O usuário deve conseguir entrar em um grupo existente informando o código de convite.

### RF07 — Detalhes do grupo (leaderboard)
Ao abrir um grupo, o usuário vê o ranking dos membros ordenado pelo total de páginas lidas no período.

### RF08 — Registrar leitura diária
O usuário deve conseguir registrar sua leitura diária informando: data, número de páginas, tempo em minutos e título do livro.

### RF09 — Histórico de leituras
O usuário deve visualizar seu histórico de leituras registradas.

### RF10 — Perfil do usuário
O usuário deve visualizar seu perfil com estatísticas: total de páginas lidas, total de livros, grupos participando, média diária.

---

## 2. Requisitos Não-Funcionais

| ID | Categoria | Descrição |
|---|---|---|
| RNF01 | Plataforma | React Native com Expo Go (SDK 58) |
| RNF02 | Navegação | Expo Router (baseado em arquivos) |
| RNF03 | Persistência | AsyncStorage (armazenamento local, offline-first) |
| RNF04 | Estado | Zustand |
| RNF05 | Tipagem | TypeScript (strict mode) |
| RNF06 | Orientação | Retrato (portrait) |
| RNF07 | Testes | Jest + React Native Testing Library |
| RNF08 | Design | Mobile-first, responsivo, suporte a dark/light via userInterfaceStyle |
| RNF09 | Build | EAS Build (CNG — sem pastas ios/ ou android/ editadas manualmente) |

---

## 3. Regras de Negócio

- Um usuário pode pertencer a múltiplos grupos.
- O código de convite do grupo é alfanumérico, gerado automaticamente ao criar o grupo.
- A leitura diária é registrada por data (uma entrada por usuário por dia).
- O leaderboard considera o total de páginas lidas por todos os membros do grupo.