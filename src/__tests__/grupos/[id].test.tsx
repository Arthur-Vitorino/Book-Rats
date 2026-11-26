import '@testing-library/jest-native/extend-expect';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { useGrupoStore } from '@/store/grupoStore';
import { useLeituraStore } from '@/store/leituraStore';
import { TipoPontuacao } from '@/types';
import AsyncStorage from '@react-native-async-storage/async-storage';

const mockUseRouter = useRouter as jest.Mock;
const mockUseLocalSearchParams = useLocalSearchParams as jest.Mock;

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

const grupoMock = {
  id: 'grupo-123',
  nome: 'Grupo Leitura',
  descricao: 'Lendo juntos',
  codigoConvite: 'ABC123',
  criadoPor: 'usuario-123',
  criadoEm: '2024-01-01T00:00:00.000Z',
  membros: ['usuario-123'],
  configuracaoPontos: {
    pontosPorLeitura: 10,
    pontosPorPagina: 1,
    pontosPorLivroNovo: 20,
    bonusStreakDiario: 5,
  },
  metodoPontuacao: 'paginas' as TipoPontuacao,
};

const rankingMock = [
  { usuarioId: 'u1', nome: 'Joao Silva', totalPaginas: 100, totalLivros: 2, totalMinutos: 60 },
  { usuarioId: 'u2', nome: 'Maria Souza', totalPaginas: 50, totalLivros: 1, totalMinutos: 30 },
];

beforeEach(async () => {
  await AsyncStorage.clear();
  useAuthStore.setState({ usuario: null, token: null, isAuthenticated: false });
  useGrupoStore.setState({ grupos: [], grupoSelecionado: null, carregando: false, erro: null });
  useLeituraStore.setState({ leituras: [], leiturasGrupo: [], carregando: false });
  mockUseRouter.mockReturnValue({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    pathname: '/',
  });
  mockUseLocalSearchParams.mockReturnValue({ id: 'grupo-123' });
});

async function renderScreen() {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const GrupoDetalheScreen = (await require('../../app/grupos/[id]')).default;
  return render(<GrupoDetalheScreen />);
}

describe('GrupoDetalheScreen', () => {
  it('deve renderizar estado de carregamento', async () => {
    useGrupoStore.setState({ carregando: true, grupoSelecionado: null });

    const { getByText } = await renderScreen();

    expect(getByText('Carregando grupo...')).toBeTruthy();
  });

  it('deve renderizar mensagem quando grupo nao e encontrado', async () => {
    useGrupoStore.setState({ carregando: false, grupoSelecionado: null });

    const { getByText } = await renderScreen();

    expect(getByText('Grupo não encontrado.')).toBeTruthy();
  });

  it('deve renderizar informacoes do grupo e ranking', async () => {
    useGrupoStore.setState({
      carregando: false,
      grupoSelecionado: grupoMock,
      carregarGrupoPorId: jest.fn(),
      limparErro: jest.fn(),
    });
    useLeituraStore.setState({
      carregarLeiturasGrupo: jest.fn(),
      limparLeituras: jest.fn(),
      obterRankingGrupo: jest.fn().mockResolvedValue(rankingMock),
    });

    const { getByText, findByText } = await renderScreen();

    expect(getByText('Grupo Leitura')).toBeTruthy();
    expect(getByText('Lendo juntos')).toBeTruthy();
    expect(getByText('ABC123')).toBeTruthy();
    expect(getByText('1')).toBeTruthy();

    await waitFor(() => expect(findByText('Joao Silva')).resolves.toBeTruthy());
    await waitFor(() => expect(findByText('Maria Souza')).resolves.toBeTruthy());
  });

  it('deve navegar para /leitura/novo ao clicar em Registrar leitura', async () => {
    useGrupoStore.setState({
      carregando: false,
      grupoSelecionado: grupoMock,
      carregarGrupoPorId: jest.fn(),
      limparErro: jest.fn(),
    });
    useLeituraStore.setState({
      carregarLeiturasGrupo: jest.fn(),
      limparLeituras: jest.fn(),
      obterRankingGrupo: jest.fn().mockResolvedValue([]),
    });

    const { getByText } = await renderScreen();

    fireEvent.press(getByText('Registrar leitura'));
    expect(mockUseRouter().push).toHaveBeenCalledWith(
      expect.stringContaining('/leitura/novo?grupoId=grupo-123')
    );
  });
});
