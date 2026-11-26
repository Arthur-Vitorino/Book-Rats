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
import { format } from 'date-fns';

export default function NovaLeituraScreen() {
  const router = useRouter();
  const { grupoId } = useLocalSearchParams<{ grupoId?: string }>();
  const { usuario } = useAuthStore();
  const { grupos, carregarGrupos } = useGrupoStore();
  const { registrarLeitura, carregando } = useLeituraStore();

  const [data, setData] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [paginas, setPaginas] = useState('');
  const [minutos, setMinutos] = useState('');
  const [livro, setLivro] = useState('');
  const [grupoSelecionado, setGrupoSelecionado] = useState<string | null>(grupoId ?? null);

  useEffect(() => {
    if (usuario) {
      carregarGrupos(usuario.id);
    }
  }, [usuario, carregarGrupos]);

  async function handleRegistrarLeitura() {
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
      await registrarLeitura({
        data,
        paginas: paginasNum,
        minutos: minutosNum,
        livro,
        grupoId: grupoSelecionado ?? null,
        usuarioId: usuario.id,
      });
      router.replace('/grupos');
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao registrar leitura');
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <StatusBar style="auto" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Header title="Nova leitura" onBackPress={() => router.back()} />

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

          <Button title="Registrar leitura" onPress={handleRegistrarLeitura} disabled={carregando} />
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
});
