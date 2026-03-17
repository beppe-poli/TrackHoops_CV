// Sign-Up Screen — TrackHoops 2.0
import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';

export default function SignUpScreen() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const { register, isLoading, error, clearError } = useAuthStore();
  const router = useRouter();

  const handleRegister = async () => {
    if (!username || !email || !password || !confirm) {
      Alert.alert('Campi mancanti', 'Compila tutti i campi per continuare.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Password', 'Le due password non coincidono.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Password', 'La password deve avere almeno 6 caratteri.');
      return;
    }
    await register(email, password, username);
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.emoji}>🏀</Text>
          <Text style={styles.title}>Crea il tuo profilo</Text>
          <Text style={styles.subtitle}>Benvenuto nella community dei ballers</Text>
        </View>

        {/* Error */}
        {error ? (
          <Pressable style={styles.errorBanner} onPress={clearError}>
            <Text style={styles.errorText}>{error}</Text>
            <Text style={styles.errorDismiss}>✕</Text>
          </Pressable>
        ) : null}

        {/* Form */}
        <View style={styles.form}>
          <Input
            label="USERNAME"
            placeholder="Il tuo nome da baller"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            textContentType="username"
          />
          <Input
            label="EMAIL"
            placeholder="lebron@nba.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            textContentType="emailAddress"
            autoComplete="email"
          />
          <Input
            label="PASSWORD"
            placeholder="Min. 6 caratteri"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            secureToggle
            textContentType="newPassword"
          />
          <Input
            label="CONFERMA PASSWORD"
            placeholder="Ripeti la password"
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry
            secureToggle
            textContentType="newPassword"
          />

          <Button
            label="Crea account"
            onPress={handleRegister}
            loading={isLoading}
            style={styles.btn}
          />
        </View>

        {/* Login Link */}
        <Pressable style={styles.loginLink} onPress={() => router.back()}>
          <Text style={styles.loginText}>
            Hai già un account? <Text style={styles.loginCta}>Accedi</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#0A0A0A' },
  container: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 48 },
  header: { alignItems: 'center', marginBottom: 36 },
  emoji: { fontSize: 48, marginBottom: 10 },
  title: { fontSize: 26, fontWeight: '800', color: '#FFF' },
  subtitle: { fontSize: 14, color: '#666', marginTop: 4 },
  errorBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#2A1010',
    borderWidth: 1,
    borderColor: '#FF4444',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  errorText: { color: '#FF6B6B', flex: 1, fontSize: 14 },
  errorDismiss: { color: '#FF4444', fontWeight: '700', marginLeft: 8 },
  form: { marginBottom: 24 },
  btn: { marginTop: 8 },
  loginLink: { alignItems: 'center' },
  loginText: { color: '#666', fontSize: 14 },
  loginCta: { color: '#FF6B35', fontWeight: '700' },
});
