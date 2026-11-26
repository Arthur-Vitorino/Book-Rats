import '@testing-library/jest-native/extend-expect';
import { act, render, fireEvent, waitFor } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import { Alert } from 'react-native';
import { useAuthStore } from '@/store/authStore';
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
  const CadastroScreen = (await require('../app/cadastro')).default;
  return render(<CadastroScreen />);
}

describe('CadastroScreen', () => {
  it('deve renderizar o formulario de cadastro', async () => {
    const { getByPlaceholderText, getByText, getAllByText } = await renderScreen();

    expect(getByPlaceholderText('João da Silva')).toBeTruthy();
    expect(getByPlaceholderText('seu@email.com')).toBeTruthy();
    expect(getByPlaceholderText('••••••••')).toBeTruthy();
    expect(getAllByText('Criar conta')).toHaveLength(2);
  });

  it('deve navegar para / ao clicar em Faça login', async () => {
    const { getByText } = await renderScreen();

    fireEvent.press(getByText('Faça login'));
    expect(mockUseRouter().push).toHaveBeenCalledWith('/');
  });

  it('deve cadastrar um novo usuario com sucesso', async () => {
    const { getByPlaceholderText, getAllByText } = await renderScreen();

    await act(() => {
      getByPlaceholderText('João da Silva').props.onChangeText('Joao Silva');
      getByPlaceholderText('seu@email.com').props.onChangeText('novo@test.com');
      getByPlaceholderText('••••••••').props.onChangeText('senha123');
    });
    fireEvent.press(getAllByText('Criar conta')[1]);

    await waitFor(() => expect(mockUseRouter().replace).toHaveBeenCalledWith('/grupos'));
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().usuario?.email).toBe('novo@test.com');
  });

  it('deve chamar Alert quando email ja existe', async () => {
    // Cadastra um usuario primeiro
    await useAuthStore.getState().cadastrar('Joao Silva', 'joao@test.com', 'senha123');

    const { getByPlaceholderText, getAllByText } = await renderScreen();

    await act(() => {
      getByPlaceholderText('João da Silva').props.onChangeText('Outro Nome');
      getByPlaceholderText('seu@email.com').props.onChangeText('joao@test.com');
      getByPlaceholderText('••••••••').props.onChangeText('outra senha');
    });
    fireEvent.press(getAllByText('Criar conta')[1]);

    await waitFor(() => expect(mockAlert).toHaveBeenCalled());
    expect(mockAlert).toHaveBeenCalledWith('Erro', 'Este e-mail já está cadastrado');
  });

  it('deve redirecionar para /grupos quando ja esta autenticado', async () => {
    useAuthStore.setState({ usuario: usuarioMock, isAuthenticated: true, token: null });

    await renderScreen();

    await waitFor(() => expect(mockUseRouter().replace).toHaveBeenCalledWith('/grupos'));
  });
});
