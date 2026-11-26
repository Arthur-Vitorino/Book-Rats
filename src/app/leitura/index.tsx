import { View, Text, FlatList, TouchableOpacity, Alert, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Header } from '@/components/Header';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Colors, Spacing, BorderRadius } from '@/constants/colors';
import { useLeituraStore } from '@/store/leituraStore';
import { useAuthStore } from '@/store/authStore';
import { format } from 'date-fns';

export default function LeituraScreen() {
  const router = useRouter();
  const { usuario } = useAuthStore();
  const { leituras, carregando, carregarLeiturasUsuario, limparLeituras, excluirLeitura } = useLeituraStore();

  useEffect(() => {
    if (usuario) {
      carregarLeiturasUsuario(usuario.id);
    }
    return () => limparLeituras();
  }, [usuario, carregarLeiturasUsuario, limparLeituras]);

  function handleAcoes(item: { id: string; livro: string }) {
    Alert.alert(
      `Leitura: ${item.livro}`,
      'Escolha uma opção:',
      [
        { text: 'Editar', onPress: () => router.push(`/leitura/${item.id}/editar`) },
        { text: 'Excluir', style: 'destructive', onPress: () => handleExcluir(item.id) },
        { text: 'Cancelar', style: 'cancel' },
      ]
    );
  }

  async function handleExcluir(id: string) {
    try {
      await excluirLeitura(id);
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao excluir leitura');
    }
  }

  if (carregando && !leituras.length) {
    return (
      <View style={styles.container}>
        <StatusBar style="auto" />
        <Header title="Minhas leituras" onBackPress={() => router.back()} />
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Carregando leituras...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      <Header title="Minhas leituras" onBackPress={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>Minhas leituras</Text>
          <Button variant="outline" title="Nova leitura" onPress={() => router.push('/leitura/novo')} />
        </View>

        <FlatList
          data={leituras}
          keyExtractor={(item) => item.id}
          renderItem={({ item }: { item: { id: string; livro: string; data: string; paginas: number; minutos: number } }) => (
            <TouchableOpacity style={styles.card} onPress={() => router.push(`/leitura/${item.id}`)}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitulo}>{item.livro}</Text>
                <TouchableOpacity style={styles.menuButton} onPress={(e) => { e.stopPropagation?.(); handleAcoes(item); }}>
                  <Text style={styles.menuText}>…</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.cardData}>
                {format(new Date(item.data), 'dd/MM/yyyy')}
              </Text>
              <View style={styles.statsRow}>
                <Text style={styles.stat}>{String(item.paginas)} páginas</Text>
                <Text style={styles.stat}>{String(item.minutos)} min</Text>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>Nenhuma leitura registrada ainda.</Text>
              <Text style={styles.emptySubtext}>Comece registrando sua primeira leitura.</Text>
            </View>
          }
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.lg,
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  cardContent: {},
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  menuButton: {
    padding: Spacing.xs,
  },
  menuText: {
    fontSize: 20,
    color: Colors.textSecondary,
  },
  cardTitulo: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  cardData: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  stat: {
    fontSize: 14,
    color: Colors.accent,
    fontWeight: '600',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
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
});
