import '@testing-library/jest-native/extend-expect';
import { act, render, fireEvent, waitFor } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import { Alert } from 'react-native';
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
  const NovoGrupoScreen = (await require('../../app/grupos/novo')).default;
  return render(<NovoGrupoScreen />);
}

describe('NovoGrupoScreen', () => {
  it('deve renderizar o formulario de novo grupo', async () => {
    const { getByPlaceholderText, getByText } = await renderScreen();

    expect(getByPlaceholderText('Clube do Livro')).toBeTruthy();
    expect(getByPlaceholderText('Leitura semanal de ficção')).toBeTruthy();
    expect(getByText('Criar grupo')).toBeTruthy();
  });

  it('deve navegar para /grupos ao criar um grupo com sucesso', async () => {
    useAuthStore.setState({ usuario: usuarioMock, isAuthenticated: true, token: null });

    const { getByPlaceholderText, getByText } = await renderScreen();

    await act(() => {
      getByPlaceholderText('Clube do Livro').props.onChangeText('Meu Grupo');
      getByPlaceholderText('Leitura semanal de ficção').props.onChangeText('Lendo juntos');
    });
    fireEvent.press(getByText('Criar grupo'));

    await waitFor(() => expect(mockUseRouter().replace).toHaveBeenCalledWith('/grupos'));
  });

  it('deve definir erro no store quando nao ha usuario autenticado', async () => {
    const { getByPlaceholderText, getByText } = await renderScreen();

    await act(() => {
      getByPlaceholderText('Clube do Livro').props.onChangeText('Meu Grupo');
      getByPlaceholderText('Leitura semanal de ficção').props.onChangeText('Lendo juntos');
    });
    fireEvent.press(getByText('Criar grupo'));

    await waitFor(() => expect(useGrupoStore.getState().erro).toBe('Usuário não autenticado'));
  });

  it('deve chamar Alert quando ocorre erro inesperado ao criar grupo', async () => {
    useAuthStore.setState({ usuario: usuarioMock, isAuthenticated: true, token: null });
    useGrupoStore.setState({
      criarGrupo: jest.fn().mockRejectedValue(new Error('Erro ao salvar grupo')),
    });

    const { getByPlaceholderText, getByText } = await renderScreen();

    await act(() => {
      getByPlaceholderText('Clube do Livro').props.onChangeText('Meu Grupo');
      getByPlaceholderText('Leitura semanal de ficção').props.onChangeText('Lendo juntos');
    });
    fireEvent.press(getByText('Criar grupo'));

    await waitFor(() => expect(mockAlert).toHaveBeenCalled());
    expect(mockAlert).toHaveBeenCalledWith('Erro', 'Erro ao salvar grupo');
  });

  it('deve limpar o erro ao montar', async () => {
    useGrupoStore.setState({ erro: 'Erro anterior' });

    await renderScreen();

    await waitFor(() => expect(useGrupoStore.getState().erro).toBeNull());
  });
});
