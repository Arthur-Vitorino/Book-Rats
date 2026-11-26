import { create } from 'zustand';
import { Leitura, MembroGrupo, LeituraState } from '@/types';
import { storageService } from '@/services/storageService';
import { useAuthStore } from './authStore';
import { DEFAULT_CONFIGURACAO_PONTOS } from './grupoStore';
import { gerarId } from '@/utils/gerarId';

export const useLeituraStore = create<LeituraState>((set, get) => ({
  leituras: [],
  leiturasGrupo: [],
  carregando: false,

  registrarLeitura: async (leitura) => {
    set({ carregando: true });
    try {
      const usuario = useAuthStore.getState().usuario;
      if (!usuario) throw new Error('Usuário não autenticado');

      const leituras = await storageService.listarLeituras();
      const novaLeitura: Leitura = {
        ...leitura,
        id: gerarId(),
        usuarioId: usuario.id,
        criadoEm: new Date().toISOString(),
      };
      await storageService.salvarLeituras([...leituras, novaLeitura]);

      const leiturasAtualizadas = [...leituras, novaLeitura];
      set({
        leituras: leiturasAtualizadas,
        carregando: false,
      });

      // Mantém leiturasGrupo sincronizado quando a leitura pertence a um grupo
      if (leitura.grupoId) {
        set({
          leiturasGrupo: leiturasAtualizadas.filter((l) => l.grupoId === leitura.grupoId),
        });
      }

      // Pontos de hustle: pontua a leitura conforme configuração do grupo
      if (leitura.grupoId) {
        const grupos = await storageService.listarGrupos();
        const grupo = grupos.find((g) => g.id === leitura.grupoId);
        const config = grupo?.configuracaoPontos ?? DEFAULT_CONFIGURACAO_PONTOS;

        // Verifica se é um livro novo para o usuário
        const leiturasUsuario = leituras.filter((l) => l.usuarioId === usuario.id);
        const livroJaLido = leiturasUsuario.some((l) => l.livro === leitura.livro);

        let pontos =
          config.pontosPorLeitura + leitura.paginas * config.pontosPorPagina;
        if (!livroJaLido) pontos += config.pontosPorLivroNovo;
        pontos += config.bonusStreakDiario;

        await useAuthStore.getState().adicionarPontos(usuario.id, pontos);
      }
    } catch {
      set({ carregando: false });
    }
  },

  editarLeitura: async (id: string, dados: Partial<Leitura>) => {
    set({ carregando: true });
    try {
      const leituras = await storageService.listarLeituras();
      const index = leituras.findIndex((l) => l.id === id);
      if (index === -1) throw new Error('Leitura não encontrada');

      const atualizada: Leitura = { ...leituras[index], ...dados };
      const atualizadas = leituras.map((l) => (l.id === id ? atualizada : l));
      await storageService.salvarLeituras(atualizadas);

      set({
        leituras: get().leituras.map((l) => (l.id === id ? atualizada : l)),
        leiturasGrupo: get().leiturasGrupo.map((l) => (l.id === id ? atualizada : l)),
        carregando: false,
      });
    } catch {
      set({ carregando: false });
    }
  },

  excluirLeitura: async (id: string) => {
    set({ carregando: true });
    try {
      await storageService.excluirLeitura(id);
      set({
        leituras: get().leituras.filter((l) => l.id !== id),
        leiturasGrupo: get().leiturasGrupo.filter((l) => l.id !== id),
        carregando: false,
      });
    } catch {
      set({ carregando: false });
    }
  },

  carregarLeiturasUsuario: async (usuarioId: string) => {
    set({ carregando: true });
    try {
      const leituras = await storageService.listarLeituras();
      const leiturasDoUsuario = leituras.filter((l) => l.usuarioId === usuarioId);
      set({ leituras: leiturasDoUsuario, carregando: false });
    } catch {
      set({ carregando: false });
    }
  },

  carregarLeiturasGrupo: async (grupoId: string) => {
    set({ carregando: true });
    try {
      const leituras = await storageService.listarLeituras();
      set({
        leiturasGrupo: leituras.filter((l) => l.grupoId === grupoId),
        carregando: false,
      });
    } catch {
      set({ carregando: false });
    }
  },

  obterRankingGrupo: async (grupoId: string): Promise<MembroGrupo[]> => {
    const { leiturasGrupo } = get();
    const leiturasDoGrupo = leiturasGrupo.filter((l) => l.grupoId === grupoId);

    // Busca nomes reais dos usuários e config do grupo
    const usuarios = await storageService.listarUsuarios();
    const nomes = new Map(usuarios.map((u) => [u.id, u.nome]));
    const grupos = await storageService.listarGrupos();
    const grupo = grupos.find((g) => g.id === grupoId);
    const metodoPontuacao = grupo?.metodoPontuacao ?? 'paginas';

    // Agrega dados por usuário
    const mapa = new Map<
      string,
      {
        paginas: number;
        minutos: number;
        livros: Set<string>;
        leituras: number;
        dias: Set<string>;
      }
    >();
    for (const leitura of leiturasDoGrupo) {
      if (!mapa.has(leitura.usuarioId)) {
        mapa.set(leitura.usuarioId, {
          paginas: 0,
          minutos: 0,
          livros: new Set(),
          leituras: 0,
          dias: new Set(),
        });
      }
      const dados = mapa.get(leitura.usuarioId)!;
      dados.paginas += leitura.paginas;
      dados.minutos += leitura.minutos;
      dados.livros.add(leitura.livro);
      dados.leituras += 1;
      dados.dias.add(leitura.data);
    }

    return Array.from(mapa.entries())
      .map(([usuarioId, dados]) => ({
        usuarioId,
        nome: nomes.get(usuarioId) || 'Usuário',
        totalPaginas: dados.paginas,
        totalLivros: dados.livros.size,
        totalMinutos: dados.minutos,
        totalLeituras: dados.leituras,
        diasAtivos: dados.dias.size,
        pontos:
          metodoPontuacao === 'minutos'
            ? dados.minutos
            : metodoPontuacao === 'livros'
              ? dados.livros.size
              : metodoPontuacao === 'leituras'
                ? dados.leituras
                : metodoPontuacao === 'dias'
                  ? dados.dias.size
                  : dados.paginas,
      }))
      .sort((a, b) => b.pontos - a.pontos);
  },

  limparLeituras: () => set({ leituras: [], leiturasGrupo: [] }),
}));