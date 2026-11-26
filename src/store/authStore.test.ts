import { useAuthStore } from './authStore';
import AsyncStorage from '@react-native-async-storage/async-storage';

beforeEach(async () => {
  await AsyncStorage.clear();
  useAuthStore.setState({ usuario: null, token: null, isAuthenticated: false });
});

describe('authStore', () => {
  describe('cadastrar', () => {
    it('deve cadastrar um novo usuario', async () => {
      await useAuthStore.getState().cadastrar('Joao Silva', 'joao@test.com', 'senha123');

      const state = useAuthStore.getState();
      expect(state.usuario).toBeTruthy();
      expect(state.usuario?.nome).toBe('Joao Silva');
      expect(state.usuario?.email).toBe('joao@test.com');
      expect(state.isAuthenticated).toBe(true);
    });

    it('deve lançar erro se o e-mail ja estiver cadastrado', async () => {
      await useAuthStore.getState().cadastrar('Joao', 'joao@test.com', 'senha123');

      await expect(
        useAuthStore.getState().cadastrar('Maria', 'joao@test.com', 'senha456')
      ).rejects.toThrow('Este e-mail já está cadastrado');
    });
  });

  describe('login', () => {
    beforeEach(async () => {
      await useAuthStore.getState().cadastrar('Joao', 'joao@test.com', 'senha123');
    });

    it('deve logar o usuario com credenciais validas', async () => {
      await useAuthStore.getState().login('joao@test.com', 'senha123');

      const state = useAuthStore.getState();
      expect(state.usuario?.email).toBe('joao@test.com');
      expect(state.isAuthenticated).toBe(true);
    });

    it('deve lançar erro com senha incorreta', async () => {
      await expect(
        useAuthStore.getState().login('joao@test.com', 'senhaerrada')
      ).rejects.toThrow('E-mail ou senha incorretos');
    });

    it('deve lançar erro se o usuario nao existir', async () => {
      await expect(
        useAuthStore.getState().login('nao@existe.com', 'qualquer')
      ).rejects.toThrow('E-mail ou senha incorretos');
    });
  });

  describe('logout', () => {
    it('deve limpar o estado de autenticacao', async () => {
      await useAuthStore.getState().cadastrar('Joao', 'joao@test.com', 'senha123');
      useAuthStore.getState().logout();

      const state = useAuthStore.getState();
      expect(state.usuario).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });
  });

  describe('carregarSessao', () => {
    it('deve ser funcao que nao lança erro', async () => {
      await expect(useAuthStore.getState().carregarSessao()).resolves.toBeUndefined();
    });
  });
});
