import { View, Text, TouchableOpacity, TextInput, StyleSheet, ScrollView } from 'react-native';
import { useState } from 'react';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/colors';
import { Post, Comentario } from '@/types';
import { usePostStore } from '@/store/postStore';
import { useAuthStore } from '@/store/authStore';
import { format } from 'date-fns';

interface PostCardProps {
  post: Post;
  autorNome: string;
}

function getInitials(nome: string): string {
  return nome
    .split(' ')
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function PostCard({ post, autorNome }: PostCardProps) {
  const { curtirPost, adicionarComentario } = usePostStore();
  const { usuario } = useAuthStore();
  const [comentarioTexto, setComentarioTexto] = useState('');
  const [comentariosAbertos, setComentariosAbertos] = useState(false);

  const jaCurtiu = post.curtidas.includes(usuario?.id ?? '');
  const initials = getInitials(autorNome);

  function handleLike() {
    if (!usuario) return;
    curtirPost(post.id, usuario.id);
  }

  function handleAdicionarComentario() {
    if (!usuario || !comentarioTexto.trim()) return;
    adicionarComentario(post.id, { texto: comentarioTexto.trim(), usuarioId: usuario.id });
    setComentarioTexto('');
    setComentariosAbertos(true);
  }

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.autorNome}>{autorNome}</Text>
          <Text style={styles.data}>
            {format(new Date(post.criadoEm), 'dd/MM/yyyy')}
          </Text>
        </View>
      </View>

      <Text style={styles.texto}>{post.texto}</Text>

      <View style={styles.acoes}>
        <TouchableOpacity
          style={[styles.botaoAcao, jaCurtiu && styles.botaoAcaoAtivo]}
          onPress={handleLike}
          activeOpacity={0.8}
        >
          <Text style={[styles.textoAcao, jaCurtiu && { color: Colors.accent }]}>
            {jaCurtiu ? '❤️' : '🤍'} {post.curtidas.length}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.botaoAcao}
          onPress={() => setComentariosAbertos(!comentariosAbertos)}
          activeOpacity={0.8}
        >
          <Text style={styles.textoAcao}>
            💬 {post.comentarios.length}
          </Text>
        </TouchableOpacity>
      </View>

      {comentariosAbertos && (
        <View style={styles.comentariosContainer}>
          <ScrollView
            style={styles.comentariosScroll}
            showsVerticalScrollIndicator={false}
          >
            {post.comentarios.map((comentario: Comentario) => (
              <View key={comentario.id} style={styles.comentarioItem}>
                <Text style={styles.comentarioTexto}>{comentario.texto}</Text>
              </View>
            ))}
          </ScrollView>

          <View style={styles.novoComentarioContainer}>
            <TextInput
              style={styles.novoComentarioInput}
              placeholder="Escreva um comentário..."
              value={comentarioTexto}
              onChangeText={setComentarioTexto}
            />
            <TouchableOpacity
              style={[
                styles.botaoEnviar,
                !comentarioTexto.trim() && styles.botaoEnviarDesativado,
              ]}
              onPress={handleAdicionarComentario}
              activeOpacity={0.8}
            >
              <Text style={styles.botaoEnviarTexto}>Enviar</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </Card>
  );
}

function Card({ children, style }: { children?: any; style?: any }) {
  return (
    <View style={[styles.cardBase, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
  cardBase: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.accentDark,
  },
  headerInfo: {
    flex: 1,
  },
  autorNome: {
    ...Typography.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text,
  },
  data: {
    ...Typography.xs,
    color: Colors.textMuted,
  },
  texto: {
    ...Typography.md,
    color: Colors.text,
    marginBottom: Spacing.md,
    lineHeight: 22,
  },
  acoes: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  botaoAcao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.xs,
  },
  botaoAcaoAtivo: {
    // active state handled via text color
  },
  textoAcao: {
    ...Typography.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textSecondary,
  },
  comentariosContainer: {
    marginTop: Spacing.md,
  },
  comentariosScroll: {
    maxHeight: 150,
    marginBottom: Spacing.sm,
  },
  comentarioItem: {
    paddingVertical: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  comentarioTexto: {
    ...Typography.sm,
    color: Colors.text,
  },
  novoComentarioContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  novoComentarioInput: {
    flex: 1,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: 14,
    color: Colors.text,
  },
  botaoEnviar: {
    backgroundColor: Colors.accent,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    justifyContent: 'center',
  },
  botaoEnviarDesativado: {
    backgroundColor: Colors.borderLight,
  },
  botaoEnviarTexto: {
    color: Colors.white,
    fontWeight: Typography.fontWeight.semibold,
    fontSize: 14,
  },
});
