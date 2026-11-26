import { create } from 'zustand';
import { Post, Comentario, PostState } from '@/types';
import { storageService } from '@/services/storageService';
import { useAuthStore } from './authStore';
import { gerarId } from '@/utils/gerarId';

export const usePostStore = create<PostState>((set, get) => ({
  posts: [],
  carregando: false,

  criarPost: async (post) => {
    set({ carregando: true });
    try {
      const usuario = useAuthStore.getState().usuario;
      if (!usuario) throw new Error('Usuário não autenticado');

      const posts = await storageService.listarPosts();
      const novoPost: Post = {
        ...post,
        id: gerarId(),
        usuarioId: usuario.id,
        curtidas: [],
        comentarios: [],
        criadoEm: new Date().toISOString(),
      };
      await storageService.salvarPosts([...posts, novoPost]);
      set({
        posts: [...posts, novoPost],
        carregando: false,
      });
    } catch {
      set({ carregando: false });
    }
  },

  curtirPost: async (postId: string, usuarioId: string) => {
    set({ carregando: true });
    try {
      const posts = await storageService.listarPosts();
      const index = posts.findIndex((p) => p.id === postId);
      if (index === -1) throw new Error('Post não encontrado');

      const post = posts[index];
      const jaCurtiu = post.curtidas.includes(usuarioId);
      const curtidas = jaCurtiu
        ? post.curtidas.filter((id) => id !== usuarioId)
        : [...post.curtidas, usuarioId];

      const atualizado = { ...post, curtidas };
      const atualizados = posts.map((p) => (p.id === postId ? atualizado : p));
      await storageService.salvarPosts(atualizados);

      set({
        posts: get().posts.map((p) => (p.id === postId ? atualizado : p)),
        carregando: false,
      });
    } catch {
      set({ carregando: false });
    }
  },

  adicionarComentario: async (postId: string, comentario: Omit<Comentario, 'id' | 'criadoEm'>) => {
    set({ carregando: true });
    try {
      const usuario = useAuthStore.getState().usuario;
      if (!usuario) throw new Error('Usuário não autenticado');

      const posts = await storageService.listarPosts();
      const index = posts.findIndex((p) => p.id === postId);
      if (index === -1) throw new Error('Post não encontrado');

      const novoComentario: Comentario = {
        ...comentario,
        id: gerarId(),
        usuarioId: usuario.id,
        criadoEm: new Date().toISOString(),
      };

      const post = posts[index];
      const comentarios = [...post.comentarios, novoComentario];
      const atualizado = { ...post, comentarios };
      const atualizados = posts.map((p) => (p.id === postId ? atualizado : p));
      await storageService.salvarPosts(atualizados);

      set({
        posts: get().posts.map((p) => (p.id === postId ? atualizado : p)),
        carregando: false,
      });
    } catch {
      set({ carregando: false });
    }
  },

  carregarPosts: async () => {
    set({ carregando: true });
    try {
      const posts = await storageService.listarPosts();
      set({
        posts: [...posts].sort(
          (a, b) => new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime()
        ),
        carregando: false,
      });
    } catch {
      set({ carregando: false });
    }
  },

  limparPosts: () => set({ posts: [], carregando: false }),
}));
