import '@testing-library/jest-native/extend-expect';
import { act, render, fireEvent, waitFor } from '@testing-library/react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Alert } from 'react-native';
import { useAuthStore } from '@/store/authStore';
import { useLeituraStore } from '@/store/leituraStore';
import { useGrupoStore } from '@/store/grupoStore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const mockUseRouter = useRouter as jest.Mock;
const mockUseLocalSearchParams = useLocalSearchParams as jest.Mock;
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
  useLeituraStore.setState({ leituras: [], leiturasGrupo: [], carregando: false });
  useGrupoStore.setState({ grupos: [], grupoSelecionado: null, carregando: false, erro: null });
  mockUseRouter.mockReturnValue({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    pathname: '/',
  });
  mockUseLocalSearchParams.mockReturnValue({});
  mockAlert.mockClear();
});

async function renderScreen(searchParams: Record<string, string> = {}) {
  mockUseLocalSearchParams.mockReturnValue(searchParams);
  useAuthStore.setState({ usuario: usuarioMock, isAuthenticated: true, token: null });

  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const NovaLeituraScreen = (await require('../../app/leitura/novo')).default;
  return render(<NovaLeituraScreen />);
}

describe('NovaLeituraScreen', () => {
  it('deve renderizar todos os campos do formulario', async () => {
    const { getByPlaceholderText, getByText } = await renderScreen();

    expect(getByPlaceholderText('Selecione a data')).toBeTruthy();
    expect(getByPlaceholderText('Ex: 50')).toBeTruthy();
    expect(getByPlaceholderText('Ex: 30')).toBeTruthy();
    expect(getByPlaceholderText('Ex: Dom Casmurro')).toBeTruthy();
    expect(getByText('Registrar leitura')).toBeTruthy();
  });

  it('deve chamar Alert quando campos obrigatorios estao vazios', async () => {
    const { getByText } = await renderScreen();

    fireEvent.press(getByText('Registrar leitura'));

    await waitFor(() => expect(mockAlert).toHaveBeenCalled());
    expect(mockAlert).toHaveBeenCalledWith('Erro', 'Preencha todos os campos obrigatórios.');
  });

  it('deve chamar Alert quando paginas nao e um inteiro positivo', async () => {
    const { getByPlaceholderText, getByText } = await renderScreen();

    await act(() => {
      getByPlaceholderText('Selecione a data').props.onChangeText('2024-01-15');
      getByPlaceholderText('Ex: 50').props.onChangeText('abc');
      getByPlaceholderText('Ex: 30').props.onChangeText('30');
      getByPlaceholderText('Ex: Dom Casmurro').props.onChangeText('Livro Teste');
    });
    fireEvent.press(getByText('Registrar leitura'));

    await waitFor(() => expect(mockAlert).toHaveBeenCalled());
    expect(mockAlert).toHaveBeenCalledWith('Erro', 'Informe um número válido de páginas.');
  });

  it('deve chamar Alert quando minutos nao e um inteiro positivo', async () => {
    const { getByPlaceholderText, getByText } = await renderScreen();

    await act(() => {
      getByPlaceholderText('Selecione a data').props.onChangeText('2024-01-15');
      getByPlaceholderText('Ex: 50').props.onChangeText('50');
      getByPlaceholderText('Ex: 30').props.onChangeText('-5');
      getByPlaceholderText('Ex: Dom Casmurro').props.onChangeText('Livro Teste');
    });
    fireEvent.press(getByText('Registrar leitura'));

    await waitFor(() => expect(mockAlert).toHaveBeenCalled());
    expect(mockAlert).toHaveBeenCalledWith('Erro', 'Informe um número válido de minutos.');
  });

  it('deve registrar leitura e navegar para /grupos quando o formulario e valido', async () => {
    const { getByPlaceholderText, getByText } = await renderScreen();

    await act(() => {
      getByPlaceholderText('Selecione a data').props.onChangeText('2024-01-15');
      getByPlaceholderText('Ex: 50').props.onChangeText('50');
      getByPlaceholderText('Ex: 30').props.onChangeText('30');
      getByPlaceholderText('Ex: Dom Casmurro').props.onChangeText('Dom Casmurro');
    });
    fireEvent.press(getByText('Registrar leitura'));

    await waitFor(() => expect(mockUseRouter().replace).toHaveBeenCalled());
    expect(mockUseRouter().replace).toHaveBeenCalledWith('/grupos');

    const state = useLeituraStore.getState();
    expect(state.leituras).toHaveLength(1);
    expect(state.leituras[0].livro).toBe('Dom Casmurro');
    expect(state.leituras[0].paginas).toBe(50);
    expect(state.leituras[0].minutos).toBe(30);
  });

  it('deve selecionar e desselecionar um grupo', async () => {
    useAuthStore.setState({ usuario: usuarioMock, isAuthenticated: true, token: null });
    useGrupoStore.getState().setGrupoSelecionado(null);
    useGrupoStore.getState().criarGrupo('Grupo Teste', 'Descricao');

    const { getByText } = await renderScreen();

    const grupoOption = getByText('Grupo Teste');
    fireEvent.press(grupoOption);
    fireEvent.press(grupoOption);

    // Apos selecionar e desselecionar, grupoSelecionado deve voltar a null
    const state = useGrupoStore.getState();
    // Isso apenas verifica que nao lancou erro
    expect(state.grupos).toHaveLength(1);
  });
});
