claude --resume 2a58a19d-32dc-4372-9861-9ca1a3082ffe
claude --resume 2a58a19d-32dc-4372-9861-9ca1a3082ffe
claude --resume 2a58a19d-32dc-4372-9861-9ca1a3082ffe
# 📚 Leitura App

Aplicativo de competição de leitura de livros desenvolvido com **React Native** e **Expo Go**. Registre sua leitura diária, crie ou participe de grupos e compita com amigos no leaderboard.

---

## 🚀 Funcionalidades

- **Cadastro e login** de usuários (persistência local com AsyncStorage)
- **Criação de grupos** de leitura com código de convite
- **Entrar em grupos** existentes por código
- **Registro diário de leitura** (data, páginas lidas, minutos, livro)
- **Leaderboard por grupo** com ranking dos membros
- **Perfil do usuário** com estatísticas pessoais
- Funcionamento **offline-first** (dados salvos localmente)

---

## 📱 Tecnologias

| Tecnologia | Uso |
|---|---|
| [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/) | Plataforma React Native |
| [Expo Router](https://docs.expo.dev/router/introduction) | Navegação baseada em arquivos |
| [TypeScript](https://www.typescriptlang.org/) | Tipagem estática |
| [AsyncStorage](https://react-native-async-storage.github.io/async-storage/) | Persistência local |
| [Zustand](https://zustand-demo.pmnd.rs/) | Gerenciamento de estado |
| [Lucide React Native](https://lucide.dev/) | Ícones |
| [date-fns](https://date-fns.org/) | Manipulação de datas |
| [Jest](https://jestjs.io/) + [React Native Testing Library](https://callstack.github.io/react-native-testing-library/) | Testes |

---

## 🛠️ Instalação e Execução

### Pré-requisitos

- [Node.js](https://nodejs.org/) (v18 ou superior)
- [npm](https://www.npmjs.com/) (v9 ou superior)
- [Expo Go](https://expo.dev/go) instalado no seu dispositivo iOS ou Android

### Passos

```bash
# 1. Acesse o diretório do projeto
cd leitura-app

# 2. Instale as dependências
npm install

# 3. Inicie o servidor de desenvolvimento
npx expo start
```

Depois de iniciar, escaneie o QR code com o app **Expo Go** no seu celular para abrir o aplicativo.

Ou execute diretamente no emulador:

```bash
npx expo start --android   # Android Emulator
npx expo start --ios       # iOS Simulator (apenas macOS)
npx expo start --web       # Navegador web
```

---

## 🧪 Testes

```bash
# Executa todos os testes
npm test

# Executa testes em modo watch
npm test -- --watch
```

---

## 📁 Estrutura do Projeto

```
leitura-app/
├── src/
│   ├── app/                 # Rotas do Expo Router
│   │   ├── _layout.tsx      # Layout raiz com provedores
│   │   ├── index.tsx        # Tela inicial / login
│   │   ├── cadastro.tsx     # Cadastro de usuário
│   │   ├── grupos/
│   │   │   ├── index.tsx    # Lista de grupos
│   │   │   ├── novo.tsx     # Criar grupo
│   │   │   └── [id].tsx     # Detalhes do grupo (leaderboard)
│   │   ├── leitura/
│   │   │   ├── index.tsx    # Histórico de leituras
│   │   │   └── novo.tsx     # Registrar leitura diária
│   │   └── perfil.tsx       # Perfil do usuário
│   ├── components/          # Componentes reutilizáveis
│   ├── hooks/               # Hooks customizados
│   ├── services/            # Serviços (storage, auth, grupos, leituras)
│   ├── store/               # Zustand stores
│   ├── types/               # Tipos TypeScript
│   ├── utils/               # Utilitários
│   └── constants/           # Constantes (cores, etc.)
├── assets/                  # Imagens e ícones
├── app.json                 # Configuração do Expo
├── package.json
├── tsconfig.json
└── README.md
```

---

## 📄 Documentação

- [Requisitos](docs/requisitos.md) — Requisitos funcionais e não-funcionais
- [Arquitetura](docs/arquitetura.md) — Stack, estrutura de pastas e decisões técnicas
- [Casos de Uso](docs/casos-de-uso.md) — Fluxos detalhados de cada funcionalidade

---

## 📜 Licença

MIT