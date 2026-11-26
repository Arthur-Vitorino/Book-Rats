import { View, Text, Alert, StyleSheet, ScrollView, Animated } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo } from 'react';
import { Header } from '@/components/Header';
import { Button } from '@/components/Button';
import { Colors, Spacing, BorderRadius } from '@/constants/colors';
import { useLeituraStore } from '@/store/leituraStore';
import { useGrupoStore } from '@/store/grupoStore';
import { format } from 'date-fns';

export default function LeituraDetalheScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { leituras, excluirLeitura, carregando } = useLeituraStore();
  const { grupos } = useGrupoStore();

  const leitura = leituras.find((l) => l.id === id);
  const grupo = leitura?.grupoId ? grupos.find((g) => g.id === leitura.grupoId) : undefined;

  const fadeAnim = useMemo(() => new Animated.Value(0), []);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  if (!id) {
    return (
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        <View style={styles.container}>
          <StatusBar style="auto" />
          <Header title="Detalhe da leitura" onBackPress={() => router.back()} />
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Leitura não informada.</Text>
          </View>
        </View>
      </Animated.View>
    );
  }

  if (!leitura) {
    if (carregando) {
      return (
        <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
          <View style={styles.container}>
            <StatusBar style="auto" />
            <Header title="Detalhe da leitura" onBackPress={() => router.back()} />
            <View style={styles.loading}>
              <Text style={styles.loadingText}>Carregando leitura...</Text>
            </View>
          </View>
        </Animated.View>
      );
    }
    return (
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        <View style={styles.container}>
          <StatusBar style="auto" />
          <Header title="Detalhe da leitura" onBackPress={() => router.back()} />
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Leitura não encontrada.</Text>
          </View>
        </View>
      </Animated.View>
    );
  }

  function handleExcluir() {
    Alert.alert(
      'Excluir leitura',
      'Tem certeza que deseja excluir esta leitura?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await excluirLeitura(id!);
              router.replace('/leitura');
            } catch (error: any) {
              Alert.alert('Erro', error.message || 'Erro ao excluir leitura');
            }
          },
        },
      ]
    );
  }

  return (
    <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
      <View style={styles.container}>
        <StatusBar style="auto" />
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Header title="Detalhe da leitura" onBackPress={() => router.back()} />

          <View style={styles.card}>
            <Text style={styles.titulo}>{leitura.livro}</Text>
            <Text style={styles.data}>
              {format(new Date(leitura.data), 'dd/MM/yyyy')}
            </Text>
            <View style={styles.statsRow}>
              <Text style={styles.stat}>{String(leitura.paginas)} páginas</Text>
              <Text style={styles.stat}>{String(leitura.minutos)} min</Text>
            </View>
            {grupo && (
              <View style={styles.grupoRow}>
                <Text style={styles.grupoLabel}>Grupo</Text>
                <Text style={styles.grupoNome}>{grupo.nome}</Text>
              </View>
            )}
          </View>

          <View style={styles.acoes}>
            <Button title="Editar" onPress={() => router.push(`/leitura/${id!}/editar`)} />
            <Button title="Excluir leitura" onPress={handleExcluir} variant="outline" />
          </View>
        </ScrollView>
      </View>
    </Animated.View>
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
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  titulo: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  data: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  stat: {
    fontSize: 14,
    color: Colors.accent,
    fontWeight: '600',
  },
  grupoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  grupoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  grupoNome: {
    fontSize: 14,
    color: Colors.text,
  },
  acoes: {
    gap: Spacing.sm,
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
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: Spacing.xl,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
});
