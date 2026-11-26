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
  const LoginScreen = (await require('../app/index')).default;
  return render(<LoginScreen />);
}

describe('LoginScreen', () => {
  it('deve renderizar o formulario de login', async () => {
    const { getByPlaceholderText, getByText } = await renderScreen();

    expect(getByPlaceholderText('seu@email.com')).toBeTruthy();
    expect(getByPlaceholderText('••••••••')).toBeTruthy();
    expect(getByText('Entrar')).toBeTruthy();
  });

  it('deve navegar para /cadastro ao clicar em Cadastre-se', async () => {
    const { getByText } = await renderScreen();

    fireEvent.press(getByText('Cadastre-se'));
    expect(mockUseRouter().push).toHaveBeenCalledWith('/cadastro');
  });

  it('deve chamar Alert quando credenciais estao incorretas', async () => {
    const { getByPlaceholderText, getByText } = await renderScreen();

    await act(() => {
      getByPlaceholderText('seu@email.com').props.onChangeText('nao@existe.com');
      getByPlaceholderText('••••••••').props.onChangeText('senhaerrada');
    });
    fireEvent.press(getByText('Entrar'));

    await waitFor(() => expect(mockAlert).toHaveBeenCalled());
    expect(mockAlert).toHaveBeenCalledWith('Erro', 'E-mail ou senha incorretos');
  });

  it('deve fazer login com credenciais validas e navegar para /grupos', async () => {
    await useAuthStore.getState().cadastrar('Joao Silva', 'joao@test.com', 'senha123');

    const { getByPlaceholderText, getByText } = await renderScreen();

    await act(() => {
      getByPlaceholderText('seu@email.com').props.onChangeText('joao@test.com');
      getByPlaceholderText('••••••••').props.onChangeText('senha123');
    });
    fireEvent.press(getByText('Entrar'));

    await waitFor(() => expect(mockUseRouter().replace).toHaveBeenCalledWith('/grupos'));
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });

  it('deve redirecionar para /grupos quando ja esta autenticado', async () => {
    useAuthStore.setState({ usuario: usuarioMock, isAuthenticated: true, token: null });

    await renderScreen();

    await waitFor(() => expect(mockUseRouter().replace).toHaveBeenCalledWith('/grupos'));
  });
});
