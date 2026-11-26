import { View, Text, KeyboardAvoidingView, TouchableOpacity, Alert, Platform, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Header } from '@/components/Header';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { Colors, Spacing, BorderRadius } from '@/constants/colors';
import { useGrupoStore } from '@/store/grupoStore';

export default function NovoGrupoScreen() {
  const router = useRouter();
  const { criarGrupo, carregando, erro, limparErro } = useGrupoStore();
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');

  // Limpa erro ao montar
  useEffect(() => {
    limparErro();
  }, [limparErro]);

  async function handleCriarGrupo() {
    try {
      await criarGrupo(nome, descricao);
      router.replace('/grupos');
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao criar grupo');
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <StatusBar style="auto" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Header title="Novo grupo" onBackPress={() => router.back()} />

        <View style={styles.form}>
          <Input
            label="Nome do grupo"
            placeholder="Clube do Livro"
            value={nome}
            onChangeText={setNome}
          />
          <Input
            label="Descrição"
            placeholder="Leitura semanal de ficção"
            value={descricao}
            onChangeText={setDescricao}
            multiline
          />
          <Button title="Criar grupo" onPress={handleCriarGrupo} disabled={carregando} />
        </View>

        {erro && (
          <View style={styles.error}>
            <Text style={styles.errorText}>{erro}</Text>
          </View>
        )}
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
  error: {
    backgroundColor: '#FEF2F2',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginTop: Spacing.md,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorText: {
    fontSize: 14,
    color: Colors.error,
  },
});
