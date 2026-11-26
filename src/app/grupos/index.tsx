import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { useGrupoStore } from '@/store/grupoStore';
import { useAuthStore } from '@/store/authStore';
import { Header } from '@/components/Header';
import { Button } from '@/components/Button';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/colors';

export default function GruposScreen() {
  const router = useRouter();
  const { grupos, carregando, carregarGrupos, limparErro, erro } = useGrupoStore();
  const { usuario } = useAuthStore();

  useEffect(() => {
    if (usuario) {
      carregarGrupos(usuario.id);
      limparErro();
    }
    return () => limparErro();
  }, [usuario, carregarGrupos, limparErro]);

  if (carregando && !grupos.length) {
    return (
      <View style={styles.container}>
        <StatusBar style="auto" />
        <Header title="Meus grupos" />
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Carregando grupos...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      <Header
        title="Meus grupos"
        showMenu
        onMenuPress={() => router.push('/perfil')}
      />
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>Seus grupos</Text>
          <View style={styles.buttonRow}>
            <Button variant="outline" title="Novo grupo" onPress={() => router.push('/grupos/novo')} />
            <Button variant="outline" title="Entrar no grupo" onPress={() => router.push('/grupos/entrar')} />
            <Button variant="outline" title="Feed social" onPress={() => router.push('/feed')} />
          </View>
        </View>

        {erro && (
          <View style={styles.error}>
            <Text style={styles.errorText}>{erro}</Text>
          </View>
        )}

        <FlatList
          data={grupos}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => router.push(`/grupos/${item.id}`)}>
              <View style={styles.cardContent}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardAvatar}>
                    <Text style={styles.cardAvatarText}>{item.nome.charAt(0).toUpperCase()}</Text>
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={styles.cardNome}>{item.nome}</Text>
                    <Text style={styles.cardMembros}>
                      {item.membros.length} membro{item.membros.length !== 1 ? 's' : ''}
                    </Text>
                  </View>
                </View>
                <Text style={styles.cardDesc}>{item.descricao}</Text>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <View style={styles.emptyBadge}>
                <Text style={styles.emptyBadgeText}>📚</Text>
              </View>
              <Text style={styles.emptyText}>Você não está em nenhum grupo ainda.</Text>
              <Text style={styles.emptySubtext}>
                Crie um grupo ou entre em um usando um código de convite para começar a competir.
              </Text>
            </View>
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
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
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  cardContent: {
    gap: Spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xs,
  },
  cardAvatar: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  cardAvatarText: {
    fontSize: 18,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.accentDark,
  },
  cardInfo: {
    flex: 1,
  },
  cardNome: {
    ...Typography.md,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text,
  },
  cardDesc: {
    ...Typography.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  cardMembros: {
    ...Typography.xs,
    color: Colors.accent,
    fontWeight: Typography.fontWeight.semibold,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyBadge: {
    marginBottom: Spacing.md,
  },
  emptyBadgeText: {
    fontSize: 48,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  error: {
    backgroundColor: '#FEF2F2',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorText: {
    fontSize: 14,
    color: Colors.error,
  },
});
