import { useLeituraStore } from './leituraStore';
import { useAuthStore } from './authStore';
import { storageService } from '@/services/storageService';
import AsyncStorage from '@react-native-async-storage/async-storage';

const usuarioMock = {
  id: 'usuario-123',
  nome: 'Joao Silva',
  email: 'joao@test.com',
  senha: 'senha123',
  dataCadastro: '2024-01-01T00:00:00.000Z',
  pontos: 0,
  streakDias: 0,
  ultimaLeituraEm: null,
};

beforeEach(async () => {
  await AsyncStorage.clear();
  useAuthStore.setState({ usuario: null, token: null, isAuthenticated: false });
  useLeituraStore.setState({ leituras: [], leiturasGrupo: [], carregando: false });
  useAuthStore.setState({ usuario: usuarioMock, isAuthenticated: true, token: null });
});

describe('leituraStore', () => {
  describe('registrarLeitura', () => {
    it('deve registrar uma nova leitura', async () => {
      await useLeituraStore.getState().registrarLeitura({
        data: '2024-01-15',
        paginas: 50,
        minutos: 30,
        livro: 'Dom Casmurro',
        grupoId: null,
        usuarioId: usuarioMock.id,
      });

      const state = useLeituraStore.getState();
      expect(state.leituras).toHaveLength(1);
      expect(state.leituras[0].livro).toBe('Dom Casmurro');
      expect(state.leituras[0].paginas).toBe(50);
      expect(state.leituras[0].minutos).toBe(30);
      expect(state.leituras[0].usuarioId).toBe(usuarioMock.id);
      expect(state.carregando).toBe(false);
    });

    it('nao adiciona leitura quando usuario nao esta autenticado', async () => {
      useAuthStore.setState({ usuario: null, isAuthenticated: false });

      await useLeituraStore.getState().registrarLeitura({
        data: '2024-01-15',
        paginas: 50,
        minutos: 30,
        livro: 'Teste',
        grupoId: null,
        usuarioId: 'qualquer',
      });

      const state = useLeituraStore.getState();
      expect(state.leituras).toHaveLength(0);
      expect(state.carregando).toBe(false);
    });
  });

  describe('carregarLeiturasUsuario', () => {
    it('deve carregar apenas as leituras do usuario', async () => {
      await storageService.salvarLeituras([
        {
          id: '1',
          usuarioId: usuarioMock.id,
          grupoId: null,
          data: '2024-01-15',
          paginas: 50,
          minutos: 30,
          livro: 'Livro 1',
          criadoEm: '2024-01-15T00:00:00.000Z',
        },
        {
          id: '2',
          usuarioId: 'usuario-456',
          grupoId: null,
          data: '2024-01-15',
          paginas: 30,
          minutos: 20,
          livro: 'Livro 2',
          criadoEm: '2024-01-15T00:00:00.000Z',
        },
      ]);

      await useLeituraStore.getState().carregarLeiturasUsuario(usuarioMock.id);

      const state = useLeituraStore.getState();
      expect(state.leituras).toHaveLength(1);
      expect(state.leituras[0].usuarioId).toBe(usuarioMock.id);
      expect(state.carregando).toBe(false);
    });
  });

  describe('carregarLeiturasGrupo', () => {
    it('deve carregar leituras de um grupo especifico', async () => {
      await storageService.salvarLeituras([
        {
          id: '1',
          usuarioId: usuarioMock.id,
          grupoId: 'grupo-1',
          data: '2024-01-15',
          paginas: 50,
          minutos: 30,
          livro: 'Livro 1',
          criadoEm: '2024-01-15T00:00:00.000Z',
        },
        {
          id: '2',
          usuarioId: usuarioMock.id,
          grupoId: 'grupo-2',
          data: '2024-01-15',
          paginas: 30,
          minutos: 20,
          livro: 'Livro 2',
          criadoEm: '2024-01-15T00:00:00.000Z',
        },
      ]);

      await useLeituraStore.getState().carregarLeiturasGrupo('grupo-1');

      const state = useLeituraStore.getState();
      expect(state.leiturasGrupo).toHaveLength(1);
      expect(state.leiturasGrupo[0].grupoId).toBe('grupo-1');
    });
  });

  describe('obterRankingGrupo', () => {
    beforeEach(async () => {
      await storageService.salvarUsuarios([
        {
          id: 'usuario-a',
          nome: 'Usuario A',
          email: 'a@test.com',
          senha: 'senha123',
          dataCadastro: '2024-01-01T00:00:00.000Z',
          pontos: 0,
          streakDias: 0,
          ultimaLeituraEm: null,
        },
        {
          id: 'usuario-b',
          nome: 'Usuario B',
          email: 'b@test.com',
          senha: 'senha123',
          dataCadastro: '2024-01-01T00:00:00.000Z',
          pontos: 0,
          streakDias: 0,
          ultimaLeituraEm: null,
        },
      ]);
    });

    it('deve retornar ranking ordenado por total de paginas', async () => {
      await storageService.salvarLeituras([
        {
          id: '1',
          usuarioId: 'usuario-a',
          grupoId: 'grupo-1',
          data: '2024-01-15',
          paginas: 100,
          minutos: 60,
          livro: 'Livro A',
          criadoEm: '2024-01-15T00:00:00.000Z',
        },
        {
          id: '2',
          usuarioId: 'usuario-b',
          grupoId: 'grupo-1',
          data: '2024-01-15',
          paginas: 50,
          minutos: 30,
          livro: 'Livro B',
          criadoEm: '2024-01-15T00:00:00.000Z',
        },
        {
          id: '3',
          usuarioId: 'usuario-a',
          grupoId: 'grupo-1',
          data: '2024-01-15',
          paginas: 200,
          minutos: 120,
          livro: 'Livro C',
          criadoEm: '2024-01-15T00:00:00.000Z',
        },
      ]);

      await useLeituraStore.getState().carregarLeiturasGrupo('grupo-1');

      const ranking = await useLeituraStore.getState().obterRankingGrupo('grupo-1');

      expect(ranking).toHaveLength(2);
      expect(ranking[0].usuarioId).toBe('usuario-a');
      expect(ranking[0].nome).toBe('Usuario A');
      expect(ranking[0].totalPaginas).toBe(300);
      expect(ranking[1].usuarioId).toBe('usuario-b');
      expect(ranking[1].nome).toBe('Usuario B');
      expect(ranking[1].totalPaginas).toBe(50);
    });

    it('deve contar livros distintos por usuario', async () => {
      await storageService.salvarLeituras([
        {
          id: '1',
          usuarioId: 'usuario-a',
          grupoId: 'grupo-1',
          data: '2024-01-15',
          paginas: 100,
          minutos: 60,
          livro: 'Livro A',
          criadoEm: '2024-01-15T00:00:00.000Z',
        },
        {
          id: '2',
          usuarioId: 'usuario-a',
          grupoId: 'grupo-1',
          data: '2024-01-16',
          paginas: 50,
          minutos: 30,
          livro: 'Livro A', // mesmo livro, nao deve duplicar
          criadoEm: '2024-01-16T00:00:00.000Z',
        },
        {
          id: '3',
          usuarioId: 'usuario-b',
          grupoId: 'grupo-1',
          data: '2024-01-15',
          paginas: 30,
          minutos: 20,
          livro: 'Livro B',
          criadoEm: '2024-01-15T00:00:00.000Z',
        },
      ]);

      await useLeituraStore.getState().carregarLeiturasGrupo('grupo-1');

      const ranking = await useLeituraStore.getState().obterRankingGrupo('grupo-1');

      expect(ranking[0].totalLivros).toBe(1); // usuario-a leu apenas Livro A (distinto)
      expect(ranking[1].totalLivros).toBe(1); // usuario-b leu apenas Livro B
    });

    it('deve exibir Usuário quando nome nao encontrado', async () => {
      await storageService.salvarLeituras([
        {
          id: '1',
          usuarioId: 'usuario-sem-nome',
          grupoId: 'grupo-1',
          data: '2024-01-15',
          paginas: 50,
          minutos: 30,
          livro: 'Livro X',
          criadoEm: '2024-01-15T00:00:00.000Z',
        },
      ]);

      await useLeituraStore.getState().carregarLeiturasGrupo('grupo-1');

      const ranking = await useLeituraStore.getState().obterRankingGrupo('grupo-1');

      expect(ranking).toHaveLength(1);
      expect(ranking[0].nome).toBe('Usuário');
    });
  });

  describe('limparLeituras', () => {
    it('deve limpar todas as leituras', async () => {
      await useLeituraStore.getState().registrarLeitura({
        data: '2024-01-15',
        paginas: 50,
        minutos: 30,
        livro: 'Livro',
        grupoId: null,
        usuarioId: usuarioMock.id,
      });

      useLeituraStore.getState().limparLeituras();

      const state = useLeituraStore.getState();
      expect(state.leituras).toHaveLength(0);
      expect(state.leiturasGrupo).toHaveLength(0);
    });
  });
});
