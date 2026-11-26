import '@testing-library/jest-native/extend-expect';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { useLeituraStore } from '@/store/leituraStore';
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
  useLeituraStore.setState({ leituras: [], leiturasGrupo: [], carregando: false });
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
  const LeituraScreen = (await require('../../app/leitura/index')).default;
  return render(<LeituraScreen />);
}

describe('LeituraScreen', () => {
  it('deve renderizar o cabecalho e o botao de nova leitura sem usuario', async () => {
    const { getAllByText, getByText, queryByText } = await renderScreen(false);

    expect(getAllByText('Minhas leituras')).toHaveLength(2);
    expect(getByText('Nova leitura')).toBeTruthy();
    expect(queryByText('Nenhuma leitura registrada ainda.')).toBeTruthy();
  });

  it('deve renderizar lista de leituras quando o usuario esta autenticado', async () => {
    useAuthStore.setState({ usuario: usuarioMock, isAuthenticated: true, token: null });
    await useLeituraStore.getState().registrarLeitura({
      data: '2024-01-15',
      paginas: 50,
      minutos: 30,
      livro: 'Dom Casmurro',
      grupoId: null,
      usuarioId: usuarioMock.id,
    });

    const { getByText, findByText } = await renderScreen(true);

    await waitFor(() => expect(findByText('Dom Casmurro')).resolves.toBeTruthy());
    expect(getByText(/^50 páginas$/)).toBeTruthy();
    expect(getByText(/^30 min$/)).toBeTruthy();
  });

  it('deve navegar para /leitura/novo ao clicar em Nova leitura', async () => {
    const { getByText } = await renderScreen(true);

    fireEvent.press(getByText('Nova leitura'));
    expect(mockUseRouter().push).toHaveBeenCalledWith('/leitura/novo');
  });

  it('deve exibir mensagem vazia quando nao ha leituras', async () => {
    const { getByText } = await renderScreen(true);

    expect(getByText('Nenhuma leitura registrada ainda.')).toBeTruthy();
  });
});
