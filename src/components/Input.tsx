import { TextInput, Text, StyleSheet, View } from 'react-native';
import { Colors, Spacing, BorderRadius } from '@/constants/colors';

interface InputProps {
  label: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: any;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  multiline?: boolean;
  error?: string;
}

export function Input({ label, placeholder, value, onChangeText, secureTextEntry, keyboardType, autoCapitalize, multiline, error }: InputProps) {
  const styles = StyleSheet.create({
    container: {
      marginBottom: Spacing.md,
    },
    label: {
      fontSize: 14,
      fontWeight: '600' as const,
      color: Colors.text,
      marginBottom: Spacing.xs,
    },
    input: {
      backgroundColor: Colors.surface,
      borderWidth: 1,
      borderColor: Colors.border,
      borderRadius: BorderRadius.md,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.md,
      fontSize: 16,
      color: Colors.text,
      minHeight: 48,
    },
    inputError: {
      borderColor: Colors.error,
    },
    error: {
      fontSize: 12,
      color: Colors.error,
      marginTop: Spacing.xs,
    },
  });

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        style={[styles.input, error && styles.inputError]}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry || false}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize ?? "none"}
        autoCorrect={false}
        multiline={multiline}
      />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}
