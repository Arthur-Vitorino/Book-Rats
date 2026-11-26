import AsyncStorage from '@react-native-async-storage/async-storage';
import { Usuario, Grupo, Leitura, Post, Comentario } from '@/types';

const KEYS = {
  USUARIOS: '@leitura_app/usuarios',
  GRUPOS: '@leitura_app/grupos',
  LEITURAS: '@leitura_app/leituras',
  POSTS: '@leitura_app/posts',
} as const;

async function salvar<T>(chave: string, valor: T): Promise<void> {
  await AsyncStorage.setItem(chave, JSON.stringify(valor));
}

async function carregar<T>(chave: string, padrao: T): Promise<T> {
  const texto = await AsyncStorage.getItem(chave);
  if (texto === null) return padrao;
  try {
    return JSON.parse(texto) as T;
  } catch {
    return padrao;
  }
}

export const storageService = {
  // Usuários
  async listarUsuarios(): Promise<Usuario[]> {
    return carregar(KEYS.USUARIOS, []);
  },
  async salvarUsuarios(usuarios: Usuario[]): Promise<void> {
    await salvar(KEYS.USUARIOS, usuarios);
  },
  async buscarUsuarioPorEmail(email: string): Promise<Usuario | undefined> {
    const usuarios = await this.listarUsuarios();
    return usuarios.find((u) => u.email === email);
  },

  // Grupos
  async listarGrupos(): Promise<Grupo[]> {
    return carregar(KEYS.GRUPOS, []);
  },
  async salvarGrupos(grupos: Grupo[]): Promise<void> {
    await salvar(KEYS.GRUPOS, grupos);
  },

  // Leituras
  async listarLeituras(): Promise<Leitura[]> {
    return carregar(KEYS.LEITURAS, []);
  },
  async salvarLeituras(leituras: Leitura[]): Promise<void> {
    await salvar(KEYS.LEITURAS, leituras);
  },
  async excluirLeitura(id: string): Promise<void> {
    const leituras = await this.listarLeituras();
    await salvar(KEYS.LEITURAS, leituras.filter((l) => l.id !== id));
  },

  // Posts
  async listarPosts(): Promise<Post[]> {
    return carregar(KEYS.POSTS, []);
  },
  async salvarPosts(posts: Post[]): Promise<void> {
    await salvar(KEYS.POSTS, posts);
  },
  async excluirPost(id: string): Promise<void> {
    const posts = await this.listarPosts();
    await salvar(KEYS.POSTS, posts.filter((p) => p.id !== id));
  },
};