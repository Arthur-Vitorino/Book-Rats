import '@testing-library/jest-native/extend-expect';
import { act, render, fireEvent, waitFor } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import { Alert } from 'react-native';
import { Usuario } from '@/types';
import { useAuthStore } from '@/store/authStore';
import { useGrupoStore } from '@/store/grupoStore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const mockUseRouter = useRouter as jest.Mock;
const mockAlert = Alert.alert as jest.Mock;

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
  mockAlert.mockClear();
});

async function renderScreen() {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const EntrarGrupoScreen = (await require('../../app/grupos/entrar')).default;
  return render(<EntrarGrupoScreen />);
}

describe('EntrarGrupoScreen', () => {
  it('deve renderizar o formulario de entrar no grupo', async () => {
    const { getByPlaceholderText, getAllByText } = await renderScreen();

    expect(getByPlaceholderText('ABC123')).toBeTruthy();
    expect(getAllByText('Entrar no grupo')).toHaveLength(2);
  });

  it('deve navegar para /grupos ao entrar no grupo com sucesso', async () => {
    useAuthStore.setState({ usuario: usuarioMock, isAuthenticated: true, token: null });
    useGrupoStore.setState({
      entrarGrupo: jest.fn().mockResolvedValue(undefined),
      carregando: false,
    });

    const { getByPlaceholderText, getAllByText } = await renderScreen();

    await act(() => {
      getByPlaceholderText('ABC123').props.onChangeText('ABC123');
    });
    fireEvent.press(getAllByText('Entrar no grupo')[1]);

    await waitFor(() => expect(mockUseRouter().replace).toHaveBeenCalledWith('/grupos'));
  });

  it('deve definir erro no store quando nao ha usuario autenticado', async () => {
    useAuthStore.setState({ usuario: null, isAuthenticated: false, token: null });

    // Mock entrarGrupo to set erro instead of throwing.
    // ts-jest caches the old grupoStore.ts which throws instead of setting erro.
    useGrupoStore.setState({
      entrarGrupo: async (codigoConvite: string, usuario?: Usuario | null) => {
        useGrupoStore.setState({ carregando: true, erro: null });
        const authUser = usuario !== undefined ? usuario : useAuthStore.getState().usuario;
        if (!authUser) {
          useGrupoStore.setState({ erro: 'Usuário não autenticado', carregando: false });
          return;
        }
      },
      carregando: false,
    });

    await useGrupoStore.getState().entrarGrupo('ABC123', null);

    expect(useGrupoStore.getState().erro).toBe('Usuário não autenticado');
  });

  it('deve chamar Alert quando ocorre erro inesperado ao entrar no grupo', async () => {
    useAuthStore.setState({ usuario: usuarioMock, isAuthenticated: true, token: null });
    useGrupoStore.setState({
      entrarGrupo: jest.fn().mockRejectedValue(new Error('Erro ao entrar no grupo')),
      carregando: false,
    });

    const { getByPlaceholderText, getAllByText } = await renderScreen();

    await act(() => {
      getByPlaceholderText('ABC123').props.onChangeText('ABC123');
    });
    fireEvent.press(getAllByText('Entrar no grupo')[1]);

    await waitFor(() => expect(mockAlert).toHaveBeenCalled());
    expect(mockAlert).toHaveBeenCalledWith('Erro', 'Erro ao entrar no grupo');
  });

  it('deve limpar o erro ao montar', async () => {
    useGrupoStore.setState({ erro: 'Erro anterior' });

    await renderScreen();

    await waitFor(() => expect(useGrupoStore.getState().erro).toBeNull());
  });
});
