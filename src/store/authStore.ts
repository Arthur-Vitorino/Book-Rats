import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Usuario, AuthState } from '@/types';
import { storageService } from '@/services/storageService';
import { gerarId } from '@/utils/gerarId';

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      usuario: null,
      token: null,
      isAuthenticated: false,
      metaLeituraMensal: 0,

      login: async (email: string, senha: string) => {
        const usuarioDoStorage = await storageService.buscarUsuarioPorEmail(email);
        if (!usuarioDoStorage || usuarioDoStorage.senha !== senha) {
          throw new Error('E-mail ou senha incorretos');
        }
        const raw = usuarioDoStorage as unknown as Record<string, unknown>;
        const usuario: Usuario = {
          ...usuarioDoStorage,
          pontos: (raw.pontos ?? 0) as number,
          streakDias: (raw.streakDias ?? 0) as number,
          ultimaLeituraEm: (raw.ultimaLeituraEm ?? null) as string | null,
        };
        set({ usuario, isAuthenticated: true });
      },

      cadastrar: async (nome: string, email: string, senha: string) => {
        const existente = await storageService.buscarUsuarioPorEmail(email);
        if (existente) {
          throw new Error('Este e-mail já está cadastrado');
        }
        const novoUsuario: Usuario = {
          id: gerarId(),
          nome,
          email,
          senha,
          dataCadastro: new Date().toISOString(),
          pontos: 0,
          streakDias: 0,
          ultimaLeituraEm: null,
        };
        const usuarios = await storageService.listarUsuarios();
        await storageService.salvarUsuarios([...usuarios, novoUsuario]);
        set({ usuario: novoUsuario, isAuthenticated: true });
      },

      logout: () => {
        set({ usuario: null, isAuthenticated: false });
      },

      definirMetaLeitura: (valor: number) => {
        set({ metaLeituraMensal: valor });
      },

      atualizarPerfil: async (dados: Partial<Pick<Usuario, 'nome' | 'email' | 'senha'>>) => {
        const usuario = useAuthStore.getState().usuario;
        if (!usuario) throw new Error('Usuário não autenticado');

        if (dados.email && dados.email !== usuario.email) {
          const existente = await storageService.buscarUsuarioPorEmail(dados.email);
          if (existente) throw new Error('Este e-mail já está em uso');
        }

        const atualizado: Usuario = { ...usuario, ...dados };

        const usuarios = await storageService.listarUsuarios();
        const index = usuarios.findIndex((u) => u.id === usuario.id);
        if (index === -1) throw new Error('Usuário não encontrado');
        usuarios[index] = atualizado;
        await storageService.salvarUsuarios(usuarios);

        set({ usuario: atualizado });
      },

      adicionarPontos: async (usuarioId: string, pontos: number) => {
        const usuario = useAuthStore.getState().usuario;
        if (!usuario || usuario.id !== usuarioId) throw new Error('Usuário não autenticado');

        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);
        const hojeStr = hoje.toISOString().split('T')[0];

        let streakDias = usuario.streakDias;
        let ultimaLeituraEm = usuario.ultimaLeituraEm;

        if (ultimaLeituraEm) {
          const ontem = new Date(hoje);
          ontem.setDate(ontem.getDate() - 1);
          ontem.setHours(0, 0, 0, 0);
          const ontemStr = ontem.toISOString().split('T')[0];

          if (ultimaLeituraEm !== hojeStr) {
            streakDias = ultimaLeituraEm === ontemStr ? streakDias + 1 : 1;
          }
        } else {
          streakDias = 1;
        }

        ultimaLeituraEm = hojeStr;

        const atualizado: Usuario = {
          ...usuario,
          pontos: usuario.pontos + pontos,
          streakDias,
          ultimaLeituraEm,
        };

        const usuarios = await storageService.listarUsuarios();
        const index = usuarios.findIndex((u) => u.id === usuarioId);
        if (index === -1) throw new Error('Usuário não encontrado');
        usuarios[index] = atualizado;
        await storageService.salvarUsuarios(usuarios);

        set({ usuario: atualizado });
      },

      carregarSessao: async () => {
        // O persist middleware já restaura o estado do AsyncStorage
      },
    }),
    {
      name: '@leitura_app/auth',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);