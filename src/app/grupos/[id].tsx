import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Header } from '@/components/Header';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Card } from '@/components/Card';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/colors';
import { useGrupoStore, DEFAULT_CONFIGURACAO_PONTOS } from '@/store/grupoStore';
import { useLeituraStore } from '@/store/leituraStore';
import { MembroGrupo, TipoPontuacao, ConfiguracaoPontos } from '@/types';

export default function GrupoDetalheScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const {
  grupoSelecionado,
  carregando,
  carregarGrupoPorId,
  limparErro,
  definirMetodoPontuacao,
  definirConfiguracaoPontos,
} = useGrupoStore();
  const { carregarLeiturasGrupo, limparLeituras, obterRankingGrupo } = useLeituraStore();
    const [ranking, setRanking] = useState<MembroGrupo[]>([]);
  const [configRascunho, setConfigRascunho] = useState<ConfiguracaoPontos | null>(null);
  const [metodoRascunho, setMetodoRascunho] = useState<TipoPontuacao | null>(null);
  const [configEditando, setConfigEditando] = useState(false);

  useEffect(() => {
    limparErro();
    limparLeituras();
    if (id) {
      carregarGrupoPorId(id);
      carregarLeiturasGrupo(id).then(() => {
        obterRankingGrupo(id).then(setRanking);
      });
    }
    return () => limparLeituras();
  }, [id, carregarGrupoPorId, carregarLeiturasGrupo, limparErro, limparLeituras, obterRankingGrupo]);

  const METODOS_PONTUACAO: TipoPontuacao[] = ['paginas', 'minutos', 'livros', 'leituras', 'dias'];

  const configEdit = configRascunho ?? grupoSelecionado?.configuracaoPontos ?? DEFAULT_CONFIGURACAO_PONTOS;
  const metodoEdit = metodoRascunho ?? grupoSelecionado?.metodoPontuacao ?? 'paginas';

  function handleCancelarConfig() {
    setConfigRascunho(null);
    setMetodoRascunho(null);
    setConfigEditando(false);
  }

  async function handleSalvarConfig() {
    await definirConfiguracaoPontos(configEdit);
    await definirMetodoPontuacao(metodoEdit);
    setConfigRascunho(null);
    setMetodoRascunho(null);
    setConfigEditando(false);
  }

  if (carregando && !grupoSelecionado) {
    return (
      <View style={styles.container}>
        <StatusBar style="auto" />
        <Header title="Grupo" />
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Carregando grupo...</Text>
        </View>
      </View>
    );
  }

  const grupo = grupoSelecionado;
  if (!grupo || !id) {
    return (
      <View style={styles.container}>
        <StatusBar style="auto" />
        <Header title="Grupo" />
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Grupo não encontrado.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      <Header
        title={grupo.nome}
        onBackPress={() => router.back()}
        showMenu
        onMenuPress={() => router.push('/perfil')}
      />
      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollContent}>
        <View style={styles.headerInfo}>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Descrição</Text>
            <Text style={styles.infoValue}>{grupo.descricao}</Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Código de convite</Text>
            <Text style={styles.infoValue}>{grupo.codigoConvite}</Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Membros</Text>
            <Text style={styles.infoValue}>{grupo.membros.length}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Ranking do grupo</Text>
            <Text style={styles.metodoLabel}>
              Ordenado por: {metodoPontuacaoLabel(grupo.metodoPontuacao)}
            </Text>
          </View>
          {ranking.length > 0 ? (
            <>
              {ranking.map((item, index) => (
                <TouchableOpacity
                  key={item.usuarioId}
                  style={styles.rankingItem}
                >
                  <Text style={styles.rankingPosicao}>{index + 1}º</Text>
                  <Text style={styles.rankingNome}>{item.nome}</Text>
                  <Text style={styles.rankingTotal}>
                    {item.pontos} pts • {item.totalPaginas} páginas • {item.totalMinutos} min • {item.totalLivros} livros
                  </Text>
                </TouchableOpacity>
              ))}
            </>
          ) : (
            <Text style={styles.emptyText}>
              Nenhuma leitura registrada neste grupo ainda.
            </Text>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Configuração de pontuação</Text>
            {configEditando ? (
              <TouchableOpacity style={styles.cancelEditButton} onPress={handleCancelarConfig}>
                <Text style={styles.cancelEditText}>Cancelar</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.editConfigButton} onPress={() => setConfigEditando(true)}>
                <Text style={styles.editConfigText}>Editar configuração</Text>
              </TouchableOpacity>
            )}
          </View>

          <Card style={styles.configCard}>
            {!configEditando ? (
              <>
                <View style={styles.configRow}>
                  <Text style={styles.configLabel}>Método de pontuação</Text>
                  <Text style={styles.configValue}>
                    {metodoPontuacaoLabel(grupo.metodoPontuacao)}
                  </Text>
                </View>
                <View style={styles.configRow}>
                  <Text style={styles.configLabel}>Pontos por leitura</Text>
                  <Text style={styles.configValue}>
                    {grupo.configuracaoPontos.pontosPorLeitura}
                  </Text>
                </View>
                <View style={styles.configRow}>
                  <Text style={styles.configLabel}>Pontos por página</Text>
                  <Text style={styles.configValue}>
                    {grupo.configuracaoPontos.pontosPorPagina}
                  </Text>
                </View>
                <View style={styles.configRow}>
                  <Text style={styles.configLabel}>Pontos por livro novo</Text>
                  <Text style={styles.configValue}>
                    {grupo.configuracaoPontos.pontosPorLivroNovo}
                  </Text>
                </View>
                <View style={styles.configRow}>
                  <Text style={styles.configLabel}>Bônus streak diário</Text>
                  <Text style={styles.configValue}>
                    {grupo.configuracaoPontos.bonusStreakDiario}
                  </Text>
                </View>
              </>
            ) : (
              <>
                <Text style={styles.configLabel}>Método de pontuação</Text>
                <View style={styles.metodoOptions}>
                  {METODOS_PONTUACAO.map((m) => (
                    <TouchableOpacity
                      key={m}
                      style={[
                        styles.metodoOption,
                        metodoEdit === m && styles.metodoOptionSelected,
                      ]}
                      onPress={() => setMetodoRascunho(m)}
                    >
                      <Text style={[
                        styles.metodoOptionText,
                        metodoEdit === m && styles.metodoOptionTextSelected,
                      ]}>
                        {metodoPontuacaoLabel(m)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={styles.inputsGroup}>
                  <View style={styles.inputRow}>
                    <Text style={styles.inputLabel}>Pontos por leitura</Text>
                    <Input label=""
                      keyboardType="numeric"
                      value={String(configEdit.pontosPorLeitura)}
                      onChangeText={(t) =>
                        setConfigRascunho({ ...configEdit, pontosPorLeitura: Number(t) || 0 })
                      }
                    />
                  </View>
                  <View style={styles.inputRow}>
                    <Text style={styles.inputLabel}>Pontos por página</Text>
                    <Input label=""
                      keyboardType="numeric"
                      value={String(configEdit.pontosPorPagina)}
                      onChangeText={(t) =>
                        setConfigRascunho({ ...configEdit, pontosPorPagina: Number(t) || 0 })
                      }
                    />
                  </View>
                  <View style={styles.inputRow}>
                    <Text style={styles.inputLabel}>Pontos por livro novo</Text>
                    <Input label=""
                      keyboardType="numeric"
                      value={String(configEdit.pontosPorLivroNovo)}
                      onChangeText={(t) =>
                        setConfigRascunho({ ...configEdit, pontosPorLivroNovo: Number(t) || 0 })
                      }
                    />
                  </View>
                  <View style={styles.inputRow}>
                    <Text style={styles.inputLabel}>Bônus streak diário</Text>
                    <Input label=""
                      keyboardType="numeric"
                      value={String(configEdit.bonusStreakDiario)}
                      onChangeText={(t) =>
                        setConfigRascunho({ ...configEdit, bonusStreakDiario: Number(t) || 0 })
                      }
                    />
                  </View>
                </View>

                <Button
                  title="Salvar configuração"
                  onPress={handleSalvarConfig}
                />
              </>
            )}
          </Card>
        </View>

        <View style={styles.acoes}>
          <Button
            title="Registrar leitura"
            onPress={() => router.push(`/leitura/novo?grupoId=${id}`)}
            variant="primary"
          />
        </View>
      </ScrollView>
    </View>
  );
}

function metodoPontuacaoLabel(metodo: TipoPontuacao): string {
  const labels: Record<TipoPontuacao, string> = {
    paginas: 'Páginas',
    minutos: 'Minutos',
    livros: 'Livros',
    leituras: 'Leituras',
    dias: 'Dias ativos',
  };
  return labels[metodo];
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
  headerInfo: {
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  infoBox: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    ...Typography.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  metodoLabel: {
    ...Typography.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textSecondary,
  },
  rankingItem: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  rankingPosicao: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.accent,
    marginRight: Spacing.md,
    minWidth: 24,
  },
  rankingNome: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    flex: 1,
  },
  rankingTotal: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  acoes: {
    paddingTop: Spacing.md,
  },

  configCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
  },
  configRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  configLabel: {
    ...Typography.sm,
    color: Colors.textSecondary,
  },
  configValue: {
    ...Typography.md,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text,
  },
  inputsGroup: {
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  inputLabel: {
    ...Typography.sm,
    color: Colors.textSecondary,
    flex: 2,
  },
  metodoOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  metodoOption: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  metodoOptionSelected: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accentLight,
  },
  metodoOptionText: {
    fontSize: 14,
    color: Colors.text,
  },
  metodoOptionTextSelected: {
    color: Colors.accent,
    fontWeight: '700',
  },
  editConfigButton: {
    paddingVertical: Spacing.xs,
  },
  cancelEditButton: {
    paddingVertical: Spacing.xs,
  },
  editConfigText: {
    fontSize: 14,
    color: Colors.accent,
    fontWeight: '600',
  },
  cancelEditText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
});
