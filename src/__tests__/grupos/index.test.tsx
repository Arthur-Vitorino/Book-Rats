import '@testing-library/jest-native/extend-expect';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { useGrupoStore } from '@/store/grupoStore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const mockUseRouter = useRouter as jest.Mock;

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
  mockUseRouter.mockReturnValue({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    pathname: '/',
  });
});

async function renderScreen(autenticado = false) {
  if (autenticado) {
    useAuthStore.setState({ usuario: usuarioMock, isAuthenticated: true, token: null });
  }
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const GruposScreen = (await require('../../app/grupos/index')).default;
  return render(<GruposScreen />);
}

describe('GruposScreen', () => {
  it('deve renderizar cabecalho e botoes sem usuario', async () => {
    const { getByText } = await renderScreen(false);

    expect(getByText('Meus grupos')).toBeTruthy();
    expect(getByText('Novo grupo')).toBeTruthy();
  });

  it('deve renderizar lista de grupos quando autenticado', async () => {
    useAuthStore.setState({ usuario: usuarioMock, isAuthenticated: true, token: null });
    await useGrupoStore.getState().criarGrupo('Grupo Leitura', 'Lendo juntos');

    const { getByText, findByText } = await renderScreen(true);

    await waitFor(() => expect(findByText('Grupo Leitura')).resolves.toBeTruthy());
    expect(getByText('Lendo juntos')).toBeTruthy();
    expect(getByText('1 membro')).toBeTruthy();
  });

  it('deve exibir mensagem vazia quando nao ha grupos', async () => {
    const { getByText } = await renderScreen(true);

    expect(getByText('Você não está em nenhum grupo ainda.')).toBeTruthy();
  });

  it('deve navegar para /grupos/novo ao clicar em Novo grupo', async () => {
    const { getByText } = await renderScreen(true);

    fireEvent.press(getByText('Novo grupo'));
    expect(mockUseRouter().push).toHaveBeenCalledWith('/grupos/novo');
  });

  it('deve navegar para /grupos/[id] ao clicar em um grupo', async () => {
    useAuthStore.setState({ usuario: usuarioMock, isAuthenticated: true, token: null });
    await useGrupoStore.getState().criarGrupo('Grupo Teste', 'Descricao');

    const { getByText } = await renderScreen(true);

    await waitFor(() => expect(getByText('Grupo Teste')).toBeTruthy());

    // O card do grupo contem o nome do grupo; pressionar ele navega para a rota de detalhe
    fireEvent.press(getByText('Grupo Teste'));
    expect(mockUseRouter().push).toHaveBeenCalledWith(expect.stringContaining('/grupos/'));
  });
});
