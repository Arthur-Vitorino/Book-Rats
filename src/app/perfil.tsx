import { View, Text, Alert, Modal, TouchableOpacity, StyleSheet, ScrollView, Animated, LayoutAnimation, Platform, UIManager } from 'react-native';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StatusBar } from 'expo-status-bar';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}
import { Header } from '@/components/Header';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/colors';
import { useAuthStore } from '@/store/authStore';
import { useLeituraStore } from '@/store/leituraStore';
import { useGrupoStore } from '@/store/grupoStore';
import { format } from 'date-fns';

export default function PerfilScreen() {
  const router = useRouter();
  const {
    usuario,
    logout,
    metaLeituraMensal,
    definirMetaLeitura,
    atualizarPerfil,
  } = useAuthStore();
  const { leituras, carregarLeiturasUsuario } = useLeituraStore();
  const { grupos, carregarGrupos } = useGrupoStore();

  useEffect(() => {
    if (usuario) {
      carregarLeiturasUsuario(usuario.id);
      carregarGrupos(usuario.id);
    }
  }, [usuario, carregarLeiturasUsuario, carregarGrupos]);

  const fadeAnim = useMemo(() => new Animated.Value(0), []);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  const stats = useMemo(() => {
    const totalPaginas = leituras.reduce((sum: number, l: { paginas: number }) => sum + l.paginas, 0);
    const totalMinutos = leituras.reduce((sum: number, l: { minutos: number }) => sum + l.minutos, 0);
    const totalLivros = new Set(leituras.map((l: { livro: string }) => l.livro)).size;
    const leiturasMes = leituras.filter((l: { data: string }) => {
      const dataLeitura = new Date(l.data);
      const agora = new Date();
      return (
        dataLeitura.getMonth() === agora.getMonth() &&
        dataLeitura.getFullYear() === agora.getFullYear()
      );
    });
    const paginasMes = leiturasMes.reduce((sum: number, l: { paginas: number }) => sum + l.paginas, 0);

    const diasComLeitura = new Set(leituras.map((l) => l.data)).size;
    const mediaDiaria = diasComLeitura > 0 ? totalPaginas / diasComLeitura : 0;

    return {
      totalPaginas,
      totalLivros,
      totalMinutos,
      totalGrupos: grupos.length,
      mediaDiaria: Math.round(mediaDiaria * 10) / 10,
      leiturasMes: leiturasMes.length,
      paginasMes,
    };
  }, [leituras, grupos]);

  const leiturasOrdenadas = useMemo(() => {
    return [...leituras].sort(
      (a, b) => new Date(b.data).getTime() - new Date(a.data).getTime()
    );
  }, [leituras]);

  const [modalMeta, setModalMeta] = useState(false);
  const [metaValor, setMetaValor] = useState<string>(String(metaLeituraMensal));

  const progresso =
    metaLeituraMensal > 0 ? Math.min((stats.paginasMes / metaLeituraMensal) * 100, 100) : 0;

  function abrirMeta() {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setMetaValor(String(metaLeituraMensal));
    setModalMeta(true);
  }

  function fecharMeta() {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setModalMeta(false);
  }

  function salvarMeta() {
    const valor = Number(metaValor);
    if (!Number.isInteger(valor) || valor < 0) {
      Alert.alert('Erro', 'Informe um número válido de páginas.');
      return;
    }
    definirMetaLeitura(valor);
    setModalMeta(false);
  }

  const [editarPerfilAberto, setEditarPerfilAberto] = useState(false);
  const [nomeEdit, setNomeEdit] = useState<string>(usuario?.nome ?? '');
  const [emailEdit, setEmailEdit] = useState<string>(usuario?.email ?? '');
  const [senhaEdit, setSenhaEdit] = useState<string>('');

  function abrirEditarPerfil() {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setNomeEdit(usuario?.nome ?? '');
    setEmailEdit(usuario?.email ?? '');
    setSenhaEdit('');
    setEditarPerfilAberto(true);
  }

  function fecharEditarPerfil() {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setEditarPerfilAberto(false);
  }

  async function salvarEditarPerfil() {
    if (!usuario) return;
    if (!nomeEdit || !emailEdit) {
      Alert.alert('Erro', 'Nome e e-mail são obrigatórios.');
      return;
    }
    try {
      await atualizarPerfil({
        nome: nomeEdit,
        email: emailEdit,
        ...(senhaEdit ? { senha: senhaEdit } : {}),
      });
      fecharEditarPerfil();
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao atualizar perfil');
    }
  }

  function handleLogout() {
    Alert.alert(
      'Sair',
      'Tem certeza que deseja sair da sua conta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Sair', onPress: () => { logout(); router.replace('/'); } },
      ]
    );
  }

  if (!usuario) {
    return null;
  }

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <StatusBar style="auto" />
      <Header title="Perfil" onBackPress={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.headerCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{usuario.nome.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.nome}>{usuario.nome}</Text>
          <Text style={styles.email}>{usuario.email}</Text>
          <Text style={styles.pontosPerfil}>
            {usuario.pontos} pontos
          </Text>
          <Text style={styles.dataCadastro}>
            Membro desde {format(new Date(usuario.dataCadastro), 'dd/MM/yyyy')}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Estatísticas</Text>

        <View style={styles.statsGrid}>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Páginas totais</Text>
            <Text style={styles.statValue}>{String(stats.totalPaginas)}</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Livros</Text>
            <Text style={styles.statValue}>{String(stats.totalLivros)}</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Minutos lidos</Text>
            <Text style={styles.statValue}>{String(stats.totalMinutos)}</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Grupos</Text>
            <Text style={styles.statValue}>{String(stats.totalGrupos)}</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Leituras este mês</Text>
            <Text style={styles.statValue}>{String(stats.leiturasMes)}</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Média por dia</Text>
            <Text style={styles.statValue}>{String(stats.mediaDiaria)}</Text>
          </Card>
        </View>

        <Text style={styles.sectionTitle}>Minhas Leituras</Text>

        {leiturasOrdenadas.length === 0 ? (
          <View style={styles.emptyReadings}>
            <Text style={styles.emptyReadingsText}>
              Nenhuma leitura registrada ainda.
            </Text>
          </View>
        ) : (
          leiturasOrdenadas.map((leitura) => (
            <View key={leitura.id} style={styles.readingCard}>
              <View style={styles.readingInfo}>
                <Text style={styles.readingBook}>{leitura.livro}</Text>
                <Text style={styles.readingMeta}>
                  {leitura.paginas} páginas • {leitura.minutos} min
                </Text>
                <Text style={styles.readingDate}>
                  {format(new Date(leitura.data), 'dd/MM/yyyy')}
                </Text>
              </View>
            </View>
          ))
        )}

        <Text style={styles.sectionTitle}>Meta de leitura mensal</Text>

        <View style={styles.metaCard}>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Meta mensal</Text>
            <Text style={styles.metaValor}>
              {String(metaLeituraMensal)} páginas
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progresso}%` }]} />
          </View>
          <Text style={styles.progressText}>
            {progresso}% concluído ({String(stats.paginasMes)} páginas)
          </Text>
          <Button
            title={metaLeituraMensal > 0 ? 'Editar meta' : 'Definir meta'}
            onPress={abrirMeta}
            variant="outline"
          />
        </View>

        <Text style={styles.sectionTitle}>Opções</Text>

        <Button title="Editar perfil" onPress={abrirEditarPerfil} />
        <Button title="Sair" onPress={handleLogout} variant="outline" />

        <View style={styles.footer}>
          <Text style={styles.footerText}>Leitura App - Competição de leitura</Text>
        </View>

        <Modal
          visible={modalMeta}
          transparent={true}
          animationType="slide"
          onRequestClose={fecharMeta}
        >
          <TouchableOpacity style={styles.modalOverlay} onPress={fecharMeta}>
            <TouchableOpacity style={styles.modalBox} onPress={() => {}}>
              <Text style={styles.modalTitulo}>Definir meta mensal</Text>
              <Input
                label="Páginas por mês"
                placeholder="Ex: 50"
                value={metaValor}
                onChangeText={setMetaValor}
                keyboardType="numeric"
              />
              <View style={styles.modalBotoes}>
                <Button title="Cancelar" onPress={fecharMeta} variant="outline" />
                <Button title="Salvar" onPress={salvarMeta} />
              </View>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>

        <Modal
          visible={editarPerfilAberto}
          transparent={true}
          animationType="slide"
          onRequestClose={fecharEditarPerfil}
        >
          <TouchableOpacity style={styles.modalOverlay} onPress={fecharEditarPerfil}>
            <TouchableOpacity style={styles.modalBox} onPress={() => {}}>
              <Text style={styles.modalTitulo}>Editar perfil</Text>
              <Input label="Nome" value={nomeEdit} onChangeText={setNomeEdit} />
              <Input label="E-mail" value={emailEdit} onChangeText={setEmailEdit} />
              <Input
                label="Nova senha"
                value={senhaEdit}
                onChangeText={setSenhaEdit}
                secureTextEntry
              />
              <View style={styles.modalBotoes}>
                <Button title="Cancelar" onPress={fecharEditarPerfil} variant="outline" />
                <Button title="Salvar" onPress={salvarEditarPerfil} />
              </View>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>
      </ScrollView>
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
  headerCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  avatarText: {
    fontSize: 32,
    color: Colors.white,
    fontWeight: '700',
  },
  nome: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  email: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  pontosPerfil: {
    fontSize: 16,
    color: Colors.accent,
    fontWeight: '700',
    marginTop: Spacing.xs,
  },
  dataCadastro: {
    fontSize: 14,
    color: Colors.accent,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.md,
    marginTop: Spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    alignItems: 'center',
  },
  statLabel: {
    ...Typography.xs,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textMuted,
    marginBottom: Spacing.xs,
    textAlign: 'center',
  },
  statValue: {
    ...Typography['2xl'],
    fontWeight: Typography.fontWeight.extrabold,
    color: Colors.text,
    textAlign: 'center',
  },
  readingCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  readingInfo: {
    flex: 1,
  },
  readingBook: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  readingMeta: {
    fontSize: 14,
    color: Colors.accent,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  readingDate: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  emptyReadings: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  emptyReadingsText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  metaCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  metaLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  metaValor: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.accent,
  },
  progressTrack: {
    backgroundColor: Colors.border,
    borderRadius: 4,
    height: 8,
    marginBottom: Spacing.xs,
    overflow: 'hidden',
  },
  progressFill: {
    backgroundColor: Colors.accent,
    height: 8,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.md,
  },
  modalBox: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    width: '80%',
    maxWidth: 300,
  },
  modalTitulo: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  modalBotoes: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  footer: {
    alignItems: 'center',
    marginTop: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  footerText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
});
