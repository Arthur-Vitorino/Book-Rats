import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Header } from '@/components/Header';
import { Button } from '@/components/Button';
import { PostCard } from '@/components/PostCard';
import { Colors, Spacing, Typography } from '@/constants/colors';
import { usePostStore } from '@/store/postStore';
import { useAuthStore } from '@/store/authStore';
import { Post } from '@/types';
import { storageService } from '@/services/storageService';

export default function FeedScreen() {
  const router = useRouter();
  const { posts, carregando, carregarPosts, limparPosts } = usePostStore();
  const { usuario } = useAuthStore();
  const [autores, setAutores] = useState<Map<string, string>>(new Map());

  useEffect(() => {
    carregarPosts();
    void (async () => {
      const usuarios = await storageService.listarUsuarios();
      setAutores(new Map(usuarios.map((u) => [u.id, u.nome])));
    })();
    return () => limparPosts();
  }, [carregarPosts, setAutores, limparPosts]);

  function autorNome(post: Post) {
    return autores.get(post.usuarioId) || 'Usuário';
  }

  function handleNovoPost() {
    router.push('/feed/novo');
  }

  const renderItem = ({ item }: { item: Post }) => (
    <PostCard post={item} autorNome={autorNome(item)} />
  );

  if (!usuario) {
    return null;
  }

  const isLoading = carregando && posts.length === 0;

  return (
    <FlatList
      style={styles.container}
      ListHeaderComponent={
        <View style={styles.headerWrapper}>
          <StatusBar style="auto" />
          <Header title="Feed" onBackPress={() => router.back()} />
          <View style={styles.headerActions}>
            <Button title="Novo post" onPress={handleNovoPost} variant="outline" />
          </View>
        </View>
      }
      ListEmptyComponent={
        isLoading ? (
          <View style={styles.loading}>
            <Text style={styles.loadingText}>Carregando feed...</Text>
          </View>
        ) : (
          <View style={styles.empty}>
            <View style={styles.emptyBadge}>
              <Text style={styles.emptyBadgeText}>📖</Text>
            </View>
            <Text style={styles.emptyText}>Nenhum post ainda.</Text>
            <Text style={styles.emptySubtext}>
              Seja o primeiro a compartilhar uma leitura ou uma ideia!
            </Text>
          </View>
        )
      }
      data={posts}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.listContent}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background,
  },
  headerWrapper: {
    paddingHorizontal: Spacing.md,
  },
  headerActions: {
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: Spacing.xl,
  },
  loadingText: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  emptyBadge: {
    marginBottom: Spacing.md,
  },
  emptyBadgeText: {
    fontSize: 48,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  listContent: {
    paddingBottom: Spacing.lg,
    paddingHorizontal: Spacing.md,
  },
});
