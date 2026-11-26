export interface Usuario {
  id: string;
  nome: string;
  email: string;
  senha: string;
  dataCadastro: string;
  pontos: number;
  streakDias: number;
  ultimaLeituraEm: string | null;
}

export type TipoPontuacao = 'paginas' | 'minutos' | 'livros' | 'leituras' | 'dias';

export interface ConfiguracaoPontos {
  pontosPorLeitura: number;
  pontosPorPagina: number;
  pontosPorLivroNovo: number;
  bonusStreakDiario: number;
}

export interface Grupo {
  id: string;
  nome: string;
  descricao: string;
  codigoConvite: string;
  criadoPor: string;
  criadoEm: string;
  membros: string[]; // IDs de usuários
  configuracaoPontos: ConfiguracaoPontos;
  metodoPontuacao: TipoPontuacao;
}

export interface Leitura {
  id: string;
  usuarioId: string;
  grupoId: string | null;
  data: string; // YYYY-MM-DD
  paginas: number;
  minutos: number;
  livro: string;
  criadoEm: string;
}

export interface MembroGrupo {
  usuarioId: string;
  nome: string;
  totalPaginas: number;
  totalLivros: number;
  totalMinutos: number;
  totalLeituras: number;
  diasAtivos: number;
  pontos: number;
}

export interface EstatisticasUsuario {
  totalPaginas: number;
  totalLivros: number;
  totalMinutos: number;
  totalGrupos: number;
  mediaDiaria: number;
  leiturasMes: number;
  pontos: number;
}

export interface Comentario {
  id: string;
  usuarioId: string;
  texto: string;
  criadoEm: string;
}

export interface Post {
  id: string;
  usuarioId: string;
  texto: string;
  tipo: 'leitura' | 'geral';
  leituraId?: string;
  curtidas: string[]; // IDs de usuários que curtiram
  comentarios: Comentario[];
  criadoEm: string;
}

export type AuthState = {
  usuario: Usuario | null;
  token: string | null;
  isAuthenticated: boolean;
  metaLeituraMensal: number;
  login: (email: string, senha: string) => Promise<void>;
  cadastrar: (nome: string, email: string, senha: string) => Promise<void>;
  logout: () => void;
  carregarSessao: () => Promise<void>;
  definirMetaLeitura: (valor: number) => void;
  atualizarPerfil: (dados: Partial<Pick<Usuario, 'nome' | 'email' | 'senha'>>) => Promise<void>;
  adicionarPontos: (usuarioId: string, pontos: number) => Promise<void>;
};

export type GrupoState = {
  grupos: Grupo[];
  grupoSelecionado: Grupo | null;
  carregando: boolean;
  erro: string | null;
  criarGrupo: (nome: string, descricao: string) => Promise<void>;
  entrarGrupo: (codigoConvite: string, usuario?: Usuario | null) => Promise<void>;
  carregarGrupos: (usuarioId: string) => Promise<void>;
  carregarGrupoPorId: (id: string) => Promise<void>;
  setGrupoSelecionado: (grupo: Grupo | null) => void;
  limparErro: () => void;
  definirMetodoPontuacao: (metodo: TipoPontuacao) => Promise<void>;
  definirConfiguracaoPontos: (config: Partial<ConfiguracaoPontos>) => Promise<void>;
};

export type LeituraState = {
  leituras: Leitura[];
  leiturasGrupo: Leitura[];
  carregando: boolean;
  registrarLeitura: (leitura: Omit<Leitura, 'id' | 'criadoEm'>) => Promise<void>;
  editarLeitura: (id: string, dados: Partial<Leitura>) => Promise<void>;
  excluirLeitura: (id: string) => Promise<void>;
  carregarLeiturasUsuario: (usuarioId: string) => Promise<void>;
  carregarLeiturasGrupo: (grupoId: string) => Promise<void>;
  obterRankingGrupo: (grupoId: string) => Promise<MembroGrupo[]>;
  limparLeituras: () => void;
};

export type PostState = {
  posts: Post[];
  carregando: boolean;
  criarPost: (post: Omit<Post, 'id' | 'curtidas' | 'comentarios' | 'criadoEm'>) => Promise<void>;
  curtirPost: (postId: string, usuarioId: string) => Promise<void>;
  adicionarComentario: (postId: string, comentario: Omit<Comentario, 'id' | 'criadoEm'>) => Promise<void>;
  carregarPosts: () => Promise<void>;
  limparPosts: () => void;
};
