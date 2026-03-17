// components/ui/Input.tsx
// Reusable text input for auth forms
import { View, TextInput, Text, StyleSheet, TextInputProps, Pressable } from 'react-native';
import { useState } from 'react';

interface Props extends TextInputProps {
  label: string;
  error?: string;
  secureToggle?: boolean;
}

export function Input({ label, error, secureToggle, secureTextEntry, ...rest }: Props) {
  const [hidden, setHidden] = useState(secureTextEntry ?? false);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputRow, error ? styles.inputError : null]}>
        <TextInput
          {...rest}
          secureTextEntry={hidden}
          style={styles.input}
          placeholderTextColor="#555"
          autoCapitalize="none"
        />
        {secureToggle && (
          <Pressable onPress={() => setHidden(h => !h)} style={styles.toggle}>
            <Text style={styles.toggleText}>{hidden ? '👁️' : '🙈'}</Text>
          </Pressable>
        )}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: '#888', marginBottom: 6, letterSpacing: 0.4 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161616',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    paddingHorizontal: 14,
    height: 52,
  },
  input: { flex: 1, color: '#FFF', fontSize: 16 },
  inputError: { borderColor: '#FF4444' },
  toggle: { padding: 4 },
  toggleText: { fontSize: 18 },
  error: { color: '#FF4444', fontSize: 12, marginTop: 4, marginLeft: 4 },
});
