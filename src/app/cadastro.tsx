import { View, Text, KeyboardAvoidingView, TouchableOpacity, Alert, Platform, StyleSheet, ScrollView } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '@/store/authStore';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { Colors, Spacing } from '@/constants/colors';

export default function CadastroScreen() {
  const router = useRouter();
  const { cadastrar, isAuthenticated } = useAuthStore();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    if (isAuthenticated) router.replace('/grupos');
  }, [isAuthenticated, router]);

  async function handleCadastrar() {
    setCarregando(true);
    try {
      await cadastrar(nome, email, senha);
      router.replace('/grupos');
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao cadastrar');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <StatusBar style="auto" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.titulo}>Criar conta</Text>
          <Text style={styles.subtitulo}>Junte-se à competição de leitura</Text>
        </View>

        <View style={styles.form}>
          <Input
            label="Nome completo"
            placeholder="João da Silva"
            value={nome}
            onChangeText={setNome}
          />
          <Input
            label="E-mail"
            placeholder="seu@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Input
            label="Senha"
            placeholder="••••••••"
            value={senha}
            onChangeText={setSenha}
            secureTextEntry
          />
          <Button title="Criar conta" onPress={handleCadastrar} disabled={carregando} />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Já tem uma conta?</Text>
          <Link href="/">
            <TouchableOpacity style={styles.linkButton} onPress={() => router.push('/')}>
              <Text style={styles.linkText}>Faça login</Text>
            </TouchableOpacity>
          </Link>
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
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  titulo: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  subtitulo: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  form: {
    gap: Spacing.md,
  },
  footer: {
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  footerText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginRight: Spacing.xs,
  },
  linkButton: {},
  linkText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.accent,
  },
});
