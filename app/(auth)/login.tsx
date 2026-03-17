// Login Screen — TrackHoops 2.0
import { useState, useEffect } from 'react';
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

// Only import Google auth if we have credentials
const GOOGLE_WEB_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
const hasGoogleConfig = !!GOOGLE_WEB_ID && GOOGLE_WEB_ID !== 'your_web_client_id.googleusercontent.com';

let useGoogleAuth: () => { request: any; response: any; promptAsync: () => void };

if (hasGoogleConfig) {
  // Dynamic imports to avoid crashes when credentials aren't set
  const WebBrowser = require('expo-web-browser');
  const Google = require('expo-auth-session/providers/google');
  WebBrowser.maybeCompleteAuthSession();

  useGoogleAuth = () => {
    const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
      clientId: GOOGLE_WEB_ID,
      iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
      androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
    });
    return { request, response, promptAsync };
  };
} else {
  useGoogleAuth = () => ({ request: null, response: null, promptAsync: () => {} });
}

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, loginWithGoogle, isLoading, error, clearError } = useAuthStore();
  const router = useRouter();
  const { request, response, promptAsync } = useGoogleAuth();

  useEffect(() => {
    if (response?.type === 'success') {
      const { id_token } = response.params;
      loginWithGoogle(id_token);
    }
  }, [response]);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Campi mancanti', 'Inserisci email e password.');
      return;
    }
    await login(email, password);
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
          <Text style={styles.logo}>🏀</Text>
          <Text style={styles.title}>TrackHoops</Text>
          <Text style={styles.subtitle}>Lo Strava del Basket</Text>
        </View>

        {/* Error Banner */}
        {error ? (
          <Pressable style={styles.errorBanner} onPress={clearError}>
            <Text style={styles.errorText}>{error}</Text>
            <Text style={styles.errorDismiss}>✕</Text>
          </Pressable>
        ) : null}

        {/* Form */}
        <View style={styles.form}>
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
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            secureToggle
            textContentType="password"
          />

          <Button
            label="Accedi"
            onPress={handleLogin}
            loading={isLoading}
            style={styles.mainBtn}
          />
        </View>

        {/* Divider */}
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>oppure</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Google Sign-In */}
        <Pressable
          style={[styles.googleBtn, (!request || isLoading) && { opacity: 0.5 }]}
          onPress={() => promptAsync()}
          disabled={!request || isLoading}
        >
          <Text style={styles.googleIcon}>G</Text>
          <Text style={styles.googleLabel}>Continua con Google</Text>
        </Pressable>

        {/* Sign Up Link */}
        <Pressable style={styles.signUpLink} onPress={() => router.push('/(auth)/sign-up')}>
          <Text style={styles.signUpText}>
            Non hai un account?{' '}
            <Text style={styles.signUpCta}>Registrati</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#0A0A0A' },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 48,
  },
  header: { alignItems: 'center', marginBottom: 40 },
  logo: { fontSize: 56, marginBottom: 8 },
  title: { fontSize: 32, fontWeight: '900', color: '#FFF', letterSpacing: -0.5 },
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
  mainBtn: { marginTop: 8 },
  divider: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#222' },
  dividerText: { color: '#555', marginHorizontal: 12, fontSize: 13 },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
    borderRadius: 14,
    height: 52,
    marginBottom: 32,
    gap: 10,
  },
  googleIcon: {
    fontSize: 18,
    fontWeight: '900',
    color: '#EA4335',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  googleLabel: { fontSize: 16, fontWeight: '700', color: '#111' },
  signUpLink: { alignItems: 'center' },
  signUpText: { color: '#666', fontSize: 14 },
  signUpCta: { color: '#FF6B35', fontWeight: '700' },
});
