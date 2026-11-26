import { View, Text, KeyboardAvoidingView, TouchableOpacity, Alert, Platform, StyleSheet, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Header } from '@/components/Header';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { Colors, Spacing, BorderRadius } from '@/constants/colors';
import { useLeituraStore } from '@/store/leituraStore';
import { useGrupoStore } from '@/store/grupoStore';
import { useAuthStore } from '@/store/authStore';

export default function EditarLeituraScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { usuario } = useAuthStore();
  const { leituras, editarLeitura, excluirLeitura, carregando } = useLeituraStore();
  const { grupos, carregarGrupos } = useGrupoStore();

  // Hooks são chamados incondicionalmente, antes de qualquer retorno antecipado.
  useEffect(() => {
    if (usuario) {
      carregarGrupos(usuario.id);
    }
  }, [usuario, carregarGrupos]);

  const leitura = leituras.find((l) => l.id === id);

  const [data, setData] = useState<string>(leitura ? leitura.data : '');
  const [paginas, setPaginas] = useState<string>(leitura ? String(leitura.paginas) : '');
  const [minutos, setMinutos] = useState<string>(leitura ? String(leitura.minutos) : '');
  const [livro, setLivro] = useState<string>(leitura ? leitura.livro : '');
  const [grupoSelecionado, setGrupoSelecionado] = useState<string | null>(leitura ? leitura.grupoId : null);

  if (!id) {
    return (
      <View style={styles.container}>
        <StatusBar style="auto" />
        <Header title="Editar leitura" onBackPress={() => router.back()} />
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Leitura não informada.</Text>
        </View>
      </View>
    );
  }

  if (!leitura) {
    if (carregando) {
      return (
        <View style={styles.container}>
          <StatusBar style="auto" />
          <Header title="Editar leitura" onBackPress={() => router.back()} />
          <View style={styles.loading}>
            <Text style={styles.loadingText}>Carregando leitura...</Text>
          </View>
        </View>
      );
    }
    return (
      <View style={styles.container}>
        <StatusBar style="auto" />
        <Header title="Editar leitura" onBackPress={() => router.back()} />
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Leitura não encontrada.</Text>
        </View>
      </View>
    );
  }

  async function handleSalvar() {
    if (!usuario) {
      Alert.alert('Erro', 'Usuário não autenticado.');
      return;
    }

    if (!data || !paginas || !minutos || !livro) {
      Alert.alert('Erro', 'Preencha todos os campos obrigatórios.');
      return;
    }

    const paginasNum = Number(paginas);
    const minutosNum = Number(minutos);

    if (!Number.isInteger(paginasNum) || paginasNum <= 0) {
      Alert.alert('Erro', 'Informe um número válido de páginas.');
      return;
    }

    if (!Number.isInteger(minutosNum) || minutosNum <= 0) {
      Alert.alert('Erro', 'Informe um número válido de minutos.');
      return;
    }

    try {
      await editarLeitura(id!, {
        data,
        paginas: paginasNum,
        minutos: minutosNum,
        livro,
        grupoId: grupoSelecionado,
      });
      router.replace('/leitura');
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao editar leitura');
    }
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
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <StatusBar style="auto" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Header title="Editar leitura" onBackPress={() => router.back()} />

        <View style={styles.form}>
          <Input
            label="Data"
            placeholder="Selecione a data"
            value={data}
            onChangeText={setData}
            keyboardType="numeric"
          />
          <Input
            label="Páginas lidas"
            placeholder="Ex: 50"
            value={paginas}
            onChangeText={setPaginas}
            keyboardType="numeric"
          />
          <Input
            label="Minutos lidos"
            placeholder="Ex: 30"
            value={minutos}
            onChangeText={setMinutos}
            keyboardType="numeric"
          />
          <Input
            label="Título do livro"
            placeholder="Ex: Dom Casmurro"
            value={livro}
            onChangeText={setLivro}
          />

          <View style={styles.grupoSection}>
            <Text style={styles.grupoLabel}>Grupo (opcional)</Text>
            {grupos.length === 0 ? (
              <Text style={styles.grupoEmpty}>Você não está em nenhum grupo.</Text>
            ) : (
              <View style={styles.grupoSelect}>
                {grupos.map((g: { id: string; nome: string }) => (
                  <TouchableOpacity
                    key={g.id}
                    style={[
                      styles.grupoOption,
                      grupoSelecionado === g.id && styles.grupoOptionSelected,
                    ]}
                    onPress={() => setGrupoSelecionado(grupoSelecionado === g.id ? null : g.id)}
                  >
                    <Text style={[styles.grupoOptionText, grupoSelecionado === g.id && styles.grupoOptionTextSelected]}>
                      {g.nome}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <Button title="Salvar alterações" onPress={handleSalvar} disabled={carregando} />
          <Button title="Excluir leitura" onPress={handleExcluir} variant="outline" />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  form: {
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  grupoSection: {
    marginTop: Spacing.md,
  },
  grupoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  grupoEmpty: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    marginBottom: Spacing.md,
  },
  grupoSelect: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  grupoOption: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  grupoOptionSelected: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accentLight,
  },
  grupoOptionText: {
    fontSize: 14,
    color: Colors.text,
  },
  grupoOptionTextSelected: {
    color: Colors.accent,
    fontWeight: '700',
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
