import { View, Text, TouchableOpacity, Alert, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Header } from '@/components/Header';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Colors, Spacing, BorderRadius } from '@/constants/colors';
import { usePostStore } from '@/store/postStore';
import { useAuthStore } from '@/store/authStore';

type TipoPost = 'leitura' | 'geral';

export default function NovoPostScreen() {
  const router = useRouter();
  const { criarPost, carregando } = usePostStore();
  const { usuario } = useAuthStore();

  const [texto, setTexto] = useState('');
  const [tipo, setTipo] = useState<TipoPost>('geral');

  async function handleCriarPost() {
    if (!usuario) {
      Alert.alert('Erro', 'Usuário não autenticado.');
      return;
    }

    if (!texto.trim()) {
      Alert.alert('Erro', 'Escreva algo antes de publicar.');
      return;
    }

    try {
      await criarPost({ texto, tipo, usuarioId: usuario.id });
      router.replace('/feed');
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao criar post');
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <StatusBar style="auto" />
      <Header title="Novo post" onBackPress={() => router.back()} />

      <View style={styles.form}>
        <Input
          label="O que você está lendo ou compartilhando?"
          placeholder="Escreva seu post aqui..."
          value={texto}
          onChangeText={setTexto}
          multiline
        />

        <View style={styles.tipoSection}>
          <Text style={styles.tipoLabel}>Tipo</Text>
          <View style={styles.tipoOptions}>
            <TouchableOpacity
              style={[
                styles.tipoOption,
                tipo === 'geral' && styles.tipoOptionSelected,
              ]}
              onPress={() => setTipo('geral')}
            >
              <Text style={[styles.tipoOptionText, tipo === 'geral' && styles.tipoOptionTextSelected]}>
                Geral
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.tipoOption,
                tipo === 'leitura' && styles.tipoOptionSelected,
              ]}
              onPress={() => setTipo('leitura')}
            >
              <Text style={[styles.tipoOptionText, tipo === 'leitura' && styles.tipoOptionTextSelected]}>
                Leitura
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <Button title="Publicar" onPress={handleCriarPost} disabled={carregando} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  form: {
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  tipoSection: {
    gap: Spacing.sm,
  },
  tipoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  tipoOptions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  tipoOption: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipoOptionSelected: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accentLight,
  },
  tipoOptionText: {
    fontSize: 14,
    color: Colors.text,
  },
  tipoOptionTextSelected: {
    color: Colors.accent,
    fontWeight: '700',
  },
});
