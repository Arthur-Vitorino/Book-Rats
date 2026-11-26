import { useGrupoStore } from './grupoStore';
import { useAuthStore } from './authStore';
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
  useGrupoStore.setState({ grupos: [], grupoSelecionado: null, carregando: false, erro: null });
  useAuthStore.setState({ usuario: usuarioMock, isAuthenticated: true, token: null });
});

describe('grupoStore', () => {
  describe('criarGrupo', () => {
    it('deve criar um novo grupo', async () => {
      await useGrupoStore.getState().criarGrupo('Grupo de Leitura', 'Lendo juntos');

      const state = useGrupoStore.getState();
      expect(state.grupos).toHaveLength(1);
      expect(state.grupos[0].nome).toBe('Grupo de Leitura');
      expect(state.grupos[0].descricao).toBe('Lendo juntos');
      expect(state.grupos[0].criadoPor).toBe(usuarioMock.id);
      expect(state.grupos[0].membros).toContain(usuarioMock.id);
      expect(state.grupos[0].codigoConvite).toHaveLength(6);
      expect(state.grupoSelecionado).toBeTruthy();
      expect(state.grupoSelecionado?.id).toBe(state.grupos[0].id);
      expect(state.carregando).toBe(false);
      expect(state.erro).toBeNull();
    });

    it('deve definir erro se o usuario nao estiver autenticado', async () => {
      useAuthStore.setState({ usuario: null, isAuthenticated: false });

      await useGrupoStore.getState().criarGrupo('Grupo', 'Desc');

      const state = useGrupoStore.getState();
      expect(state.erro).toBe('Usuário não autenticado');
      expect(state.carregando).toBe(false);
    });
  });

  describe('entrarGrupo', () => {
    it('deve entrar em um grupo com codigo de convite valido', async () => {
      await useGrupoStore.getState().criarGrupo('Grupo A', 'Descricao A');
      const codigo = useGrupoStore.getState().grupos[0]!.codigoConvite;

      const outroUsuario = { ...usuarioMock, id: 'usuario-456', email: 'outro@test.com' };
      useAuthStore.setState({ usuario: outroUsuario, isAuthenticated: true });

      await useGrupoStore.getState().entrarGrupo(codigo);

      const state = useGrupoStore.getState();
      const grupo = state.grupos.find((g) => g.codigoConvite === codigo);
      expect(grupo?.membros).toContain('usuario-456');
    });

    it('deve definir erro se o codigo for invalido', async () => {
      await useGrupoStore.getState().entrarGrupo('INVALID');

      const state = useGrupoStore.getState();
      expect(state.erro).toBe('Código de convite inválido');
    });

    it('deve definir erro se o usuario ja for membro', async () => {
      await useGrupoStore.getState().criarGrupo('Grupo A', 'Desc');
      const codigo = useGrupoStore.getState().grupos[0]!.codigoConvite;

      await useGrupoStore.getState().entrarGrupo(codigo);

      const state = useGrupoStore.getState();
      expect(state.erro).toBe('Você já é membro deste grupo');
    });
  });

  describe('carregarGrupos', () => {
    it('deve carregar grupos do usuario', async () => {
      await useGrupoStore.getState().criarGrupo('Grupo 1', 'Desc 1');
      await useGrupoStore.getState().criarGrupo('Grupo 2', 'Desc 2');

      await useGrupoStore.getState().carregarGrupos(usuarioMock.id);

      const state = useGrupoStore.getState();
      expect(state.grupos).toHaveLength(2);
      expect(state.carregando).toBe(false);
    });
  });

  describe('carregarGrupoPorId', () => {
    it('deve carregar grupo pelo ID', async () => {
      await useGrupoStore.getState().criarGrupo('Grupo A', 'Desc A');
      const id = useGrupoStore.getState().grupos[0]!.id;

      await useGrupoStore.getState().carregarGrupoPorId(id);

      const state = useGrupoStore.getState();
      expect(state.grupoSelecionado).toBeTruthy();
      expect(state.grupoSelecionado?.id).toBe(id);
    });

    it('definir grupoSelecionado como null se nao encontrado', async () => {
      await useGrupoStore.getState().carregarGrupoPorId('nao-existe');

      const state = useGrupoStore.getState();
      expect(state.grupoSelecionado).toBeNull();
    });
  });

  describe('setGrupoSelecionado', () => {
    it('deve definir o grupo selecionado', async () => {
      await useGrupoStore.getState().criarGrupo('Grupo', 'Desc');
      const grupo = useGrupoStore.getState().grupos[0]!;

      useGrupoStore.getState().setGrupoSelecionado(grupo);

      const state = useGrupoStore.getState();
      expect(state.grupoSelecionado).toBe(grupo);
    });
  });

  describe('limparErro', () => {
    it('deve limpar o erro', async () => {
      await useGrupoStore.getState().entrarGrupo('INVALID');
      expect(useGrupoStore.getState().erro).toBe('Código de convite inválido');

      useGrupoStore.getState().limparErro();
      expect(useGrupoStore.getState().erro).toBeNull();
    });
  });
});
