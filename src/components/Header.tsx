import { StyleSheet, Text, View, Pressable } from 'react-native';
import { ArrowLeft, Menu } from 'lucide-react-native';
import { Colors, Spacing } from '@/constants/colors';

interface HeaderProps {
  title: string;
  onBackPress?: () => void;
  showMenu?: boolean;
  onMenuPress?: () => void;
}

export function Header({ title, onBackPress, showMenu = false, onMenuPress }: HeaderProps) {
  return (
    <View style={styles.container}>
      {onBackPress ? (
        <Pressable style={styles.iconButton} onPress={onBackPress}>
          <ArrowLeft size={20} />
        </Pressable>
      ) : null}

      <Text style={styles.title}>{title}</Text>

      {showMenu && onMenuPress ? (
        <Pressable style={styles.iconButton} onPress={onMenuPress}>
          <Menu size={20} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  iconButton: {
    padding: Spacing.xs,
  },
});