import { View, Text, KeyboardAvoidingView, TouchableOpacity, Alert, Platform, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Header } from '@/components/Header';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { Colors, Spacing, BorderRadius } from '@/constants/colors';
import { useGrupoStore } from '@/store/grupoStore';
import { useAuthStore } from '@/store/authStore';

export default function EntrarGrupoScreen() {
  const router = useRouter();
  const { entrarGrupo, carregando, erro, limparErro } = useGrupoStore();
  const [codigo, setCodigo] = useState('');

  useEffect(() => {
    limparErro();
  }, [limparErro]);

  async function handleEntrarGrupo() {
    if (!codigo.trim()) return;
    try {
      await entrarGrupo(codigo.trim(), useAuthStore.getState().usuario);
      router.replace('/grupos');
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao entrar no grupo');
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <StatusBar style="auto" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Header title="Entrar no grupo" onBackPress={() => router.back()} />

        <View style={styles.form}>
          <Input
            label="Código de convite"
            placeholder="ABC123"
            value={codigo}
            onChangeText={setCodigo}
            autoCapitalize="characters"
          />
          <Button title="Entrar no grupo" onPress={handleEntrarGrupo} disabled={carregando || !codigo.trim()} />
        </View>

        {erro && (
          <View style={styles.error}>
            <Text style={styles.errorText}>{erro}</Text>
          </View>
        )}

        <View style={styles.hint}>
          <Text style={styles.hintText}>
            Peça o código de convite ao criador do grupo para participar da competição.
          </Text>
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
  hint: {
    marginTop: Spacing.lg,
    alignItems: 'center',
  },
  hintText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: Spacing.sm,
  },
});
