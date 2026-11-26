# Arquitetura — Leitura App

---

## 1. Stack de Tecnologias

| Camada | Tecnologia | Versão |
|---|---|---|
| Framework | React Native (via Expo) | 0.88.1 / Expo SDK 58 |
| Linguagem | TypeScript | 6.0.3 |
| Navegação | Expo Router | 58.0.x |
| Estado | Zustand | latest |
| Persistência | AsyncStorage | latest |
| Ícones | Lucide React Native | latest |
| Datas | date-fns | latest |
| Testes | Jest + React Native Testing Library | latest |

---

## 2. Estrutura de Pastas

```
src/
├── app/               # Rotas do Expo Router (cada arquivo = uma tela)
│   ├── _layout.tsx    # Layout raiz (providers + navegação)
│   ├── index.tsx      # Tela inicial (login/dashboard)
│   ├── cadastro.tsx   # Cadastro de usuário
│   ├── grupos/
│   │   ├── index.tsx  # Lista de grupos do usuário
│   │   ├── novo.tsx   # Criação de grupo
│   │   └── [id].tsx   # Detalhes do grupo + leaderboard
│   ├── leitura/
│   │   ├── index.tsx  # Histórico de leituras
│   │   └── novo.tsx   # Registro de leitura diária
│   └── perfil.tsx     # Perfil e estatísticas
├── components/        # Componentes reutilizáveis (UI pura)
├── hooks/             # Hooks customizados (ex: useAuth, useGrupos)
├── services/          # Camada de acesso a dados (AsyncStorage)
├── store/             # Stores Zustand (auth, grupos, leituras)
├── types/             # Tipos TypeScript compartilhados
├── utils/             # Funções utilitárias (formatação, validação)
└── constants/         # Cores, espaçamentos, temas
```

---

## 3. Decisões Técnicas

### Expo Router
Usamos Expo Router em vez de React Navigation porque:
- É o padrão recomendado pelo Expo (conforme AGENTS.md)
- Navegação baseada em arquivos reduz boilerplate
- Suporte nativo a deep links e compartilhamento de telas

### Persistência Local (AsyncStorage)
O app é **offline-first**. Todos os dados (usuário, grupos, leituras) são salvos localmente. Não há backend remoto nesta versão, permitindo uso imediato sem infraestrutura.

### Zustand
Escolhido por ser leve, com pouca boilerplate e fácil integração com TypeScript. Cada domínio tem sua própria store (auth, grupos, leituras).

### CNG (Continuous Native Generation)
As pastas `ios/` e `android/` não são criadas ou editadas manualmente. Toda configuração nativa vai em `app.json` e config plugins.

---

## 4. Fluxo de Dados

1. Usuário abre o app → `_layout.tsx` verifica sessão (auth store)
2. Se não autenticado → redireciona para `/` (login)
3. Se autenticado → redireciona para `/grupos` (dashboard)
4. Ações do usuário atualizam a store → store persiste em AsyncStorage → UI re-renderiza

---

## 5. Segurança (Nota)

Como este é um MVP com armazenamento local, senhas são salvas em AsyncStorage sem criptografia. Para produção, substitua por autenticação com backend (JWT/OAuth) e armazenamento seguro (expo-secure-store).