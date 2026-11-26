# Casos de Uso — Leitura App

---

## UC01 — Cadastro de Usuário

**Ator:** Usuário não autenticado  
**Pré-condição:** App aberto, tela de cadastro exibida  
**Pós-condição:** Usuário cadastrado e autenticado, redirecionado para lista de grupos

**Fluxo principal:**
1. Usuário preenche nome, e-mail e senha
2. Usuário clica em "Criar conta"
3. App valida os campos
4. App salva o usuário localmente e inicia sessão
5. App redireciona para a lista de grupos

**Fluxo alternativo (e-mail já cadastrado):**
- App exibe mensagem: "Este e-mail já está cadastrado"

---

## UC02 — Login

**Ator:** Usuário não autenticado  
**Pré-condição:** App aberto, tela de login exibida  
**Pós-condição:** Usuário autenticado, redirecionado para lista de grupos

**Fluxo principal:**
1. Usuário preenche e-mail e senha
2. Usuário clica em "Entrar"
3. App valida as credenciais localmente
4. App inicia sessão e redireciona para lista de grupos

**Fluxo alternativo (credenciais inválidas):**
- App exibe mensagem: "E-mail ou senha incorretos"

---

## UC03 — Criar Grupo

**Ator:** Usuário autenticado  
**Pré-condição:** Tela de criação de grupo exibida  
**Pós-condição:** Grupo criado, usuário adicionado como membro, redirecionado para detalhes do grupo

**Fluxo principal:**
1. Usuário preenche nome e descrição do grupo
2. Usuário clica em "Criar grupo"
3. App gera um código de convite alfanumérico
4. App salva o grupo e adiciona o usuário como membro
5. App redireciona para os detalhes do grupo

---

## UC04 — Entrar em Grupo por Código

**Ator:** Usuário autenticado  
**Pré-condição:** Usuário possui código de convite de um grupo  
**Pós-condição:** Usuário adicionado como membro do grupo

**Fluxo principal:**
1. Usuário informa o código de convite
2. Usuário clica em "Entrar no grupo"
3. App valida o código
4. App adiciona o usuário como membro do grupo
5. App exibe confirmação e redireciona para a lista de grupos

---

## UC05 — Registrar Leitura Diária

**Ator:** Usuário autenticado  
**Pré-condição:** Tela de registro de leitura exibida  
**Pós-condição:** Leitura salva, estatísticas atualizadas

**Fluxo principal:**
1. Usuário seleciona a data (padrão: hoje)
2. Usuário informa páginas lidas, minutos e título do livro
3. Usuário clica em "Salvar leitura"
4. App salva a leitura vinculada ao usuário e à data
5. App exibe confirmação e retorna ao histórico

---

## UC06 — Visualizar Leaderboard do Grupo

**Ator:** Usuário autenticado, membro de um grupo  
**Pré-condição:** Tela de detalhes do grupo aberta  
**Pós-condição:** Ranking dos membros exibido

**Fluxo principal:**
1. Usuário seleciona um grupo da lista
2. App busca os membros do grupo e suas leituras
3. App calcula o total de páginas por membro
4. App exibe o ranking ordenado (maior para menor)

---

## UC07 — Visualizar Perfil

**Ator:** Usuário autenticado  
**Pré-condição:** Tela de perfil aberta  
**Pós-condição:** Estatísticas do usuário exibidas

**Fluxo principal:**
1. App busca os dados do usuário e suas leituras
2. App calcula: total de páginas, total de livros, grupos, média diária
3. App exibe as estatísticas no perfil