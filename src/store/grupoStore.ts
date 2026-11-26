import { create } from 'zustand';
import { Grupo, GrupoState, TipoPontuacao, Usuario, ConfiguracaoPontos } from '@/types';
import { storageService } from '@/services/storageService';
import { useAuthStore } from './authStore';
import { gerarId } from '@/utils/gerarId';

export const DEFAULT_CONFIGURACAO_PONTOS: ConfiguracaoPontos = {
  pontosPorLeitura: 10,
  pontosPorPagina: 1,
  pontosPorLivroNovo: 20,
  bonusStreakDiario: 5,
};

export const METODO_PONTUACAO_PADRAO: TipoPontuacao = 'paginas';

function aplicarPontosPadrao(grupo: Grupo): Grupo {
  return {
    ...grupo,
    configuracaoPontos: grupo.configuracaoPontos ?? DEFAULT_CONFIGURACAO_PONTOS,
    metodoPontuacao: grupo.metodoPontuacao ?? METODO_PONTUACAO_PADRAO,
  };
}

export const useGrupoStore = create<GrupoState>((set, get) => ({
  grupos: [],
  grupoSelecionado: null,
  carregando: false,
  erro: null,

  criarGrupo: async (nome: string, descricao: string) => {
    set({ carregando: true, erro: null });
    try {
      const usuario = useAuthStore.getState().usuario;
      if (!usuario) throw new Error('Usuário não autenticado');

      const grupos = await storageService.listarGrupos();
      const novoGrupo: Grupo = {
        id: gerarId(),
        nome,
        descricao,
        codigoConvite: Math.random().toString(36).substring(2, 8).toUpperCase(),
        criadoPor: usuario.id,
        criadoEm: new Date().toISOString(),
        membros: [usuario.id],
        configuracaoPontos: DEFAULT_CONFIGURACAO_PONTOS,
        metodoPontuacao: METODO_PONTUACAO_PADRAO,
      };
      await storageService.salvarGrupos([...grupos, novoGrupo]);
      set({
        grupos: [...grupos, novoGrupo],
        grupoSelecionado: novoGrupo,
        carregando: false,
      });
    } catch (error: any) {
      set({ erro: error.message || 'Erro ao criar grupo', carregando: false });
    }
  },

  entrarGrupo: async (codigoConvite: string, usuario?: Usuario | null) => {
    set({ carregando: true, erro: null });
    const authUser = usuario !== undefined ? usuario : useAuthStore.getState().usuario;
    if (!authUser) {
      set({ erro: 'Usuário não autenticado', carregando: false });
      return;
    }
    try {
      const grupos = await storageService.listarGrupos();
      const indice = grupos.findIndex((g) => g.codigoConvite === codigoConvite);
      if (indice === -1) throw new Error('Código de convite inválido');

      const grupo = grupos[indice];
      if (grupo.membros.includes(authUser.id)) {
        throw new Error('Você já é membro deste grupo');
      }

      const grupoAtualizado = { ...grupo, membros: [...grupo.membros, authUser.id] };
      const gruposAtualizados = [...grupos];
      gruposAtualizados[indice] = grupoAtualizado;
      await storageService.salvarGrupos(gruposAtualizados);
      set({ grupos: gruposAtualizados, carregando: false });
    } catch (error: any) {
      set({ erro: error.message || 'Erro ao entrar no grupo', carregando: false });
    }
  },

  carregarGrupos: async (usuarioId: string) => {
    set({ carregando: true });
    try {
      const grupos = await storageService.listarGrupos();
      const gruposDoUsuario = grupos.filter(
        (g) => g.membros.includes(usuarioId) || g.criadoPor === usuarioId
      );
      set({ grupos: gruposDoUsuario.map(aplicarPontosPadrao), carregando: false });
    } catch {
      set({ carregando: false });
    }
  },

  carregarGrupoPorId: async (id: string) => {
    const grupos = await storageService.listarGrupos();
    const grupo = grupos.find((g) => g.id === id);
    set({ grupoSelecionado: grupo ? aplicarPontosPadrao(grupo) : null });
  },

  setGrupoSelecionado: (grupo: Grupo | null) => set({ grupoSelecionado: grupo }),
  limparErro: () => set({ erro: null }),

  definirMetodoPontuacao: async (metodo: TipoPontuacao) => {
    set({ carregando: true, erro: null });
    try {
      const grupos = await storageService.listarGrupos();
      const indice = grupos.findIndex((g) => g.id === get().grupoSelecionado?.id);
      if (indice === -1) throw new Error('Grupo não encontrado');

      const grupoAtualizado = { ...grupos[indice], metodoPontuacao: metodo };
      const gruposAtualizados = [...grupos];
      gruposAtualizados[indice] = grupoAtualizado;
      await storageService.salvarGrupos(gruposAtualizados);
      set({
        grupos: gruposAtualizados.map(aplicarPontosPadrao),
        grupoSelecionado: aplicarPontosPadrao(grupoAtualizado),
        carregando: false,
      });
    } catch (error: any) {
      set({ erro: error.message || 'Erro ao definir método de pontuação', carregando: false });
    }
  },

  definirConfiguracaoPontos: async (config: Partial<ConfiguracaoPontos>) => {
    set({ carregando: true, erro: null });
    try {
      const grupos = await storageService.listarGrupos();
      const indice = grupos.findIndex((g) => g.id === get().grupoSelecionado?.id);
      if (indice === -1) throw new Error('Grupo não encontrado');

      const grupoAtualizado = {
        ...grupos[indice],
        configuracaoPontos: { ...grupos[indice].configuracaoPontos, ...config },
      };
      const gruposAtualizados = [...grupos];
      gruposAtualizados[indice] = grupoAtualizado;
      await storageService.salvarGrupos(gruposAtualizados);
      set({
        grupos: gruposAtualizados.map(aplicarPontosPadrao),
        grupoSelecionado: aplicarPontosPadrao(grupoAtualizado),
        carregando: false,
      });
    } catch (error: any) {
      set({ erro: error.message || 'Erro ao definir configuração de pontos', carregando: false });
    }
  },
}));