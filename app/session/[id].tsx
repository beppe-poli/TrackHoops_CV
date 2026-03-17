// Session Detail Screen — AI analysis status + IG Story share
import { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { Session } from '../../models/types';
import { listenToSession } from '../../services/sessionService';
import { IGStoryCard } from '../../components/features/IGStoryCard';
import { useAuthStore } from '../../store/authStore';

function formatDuration(ms: number): string {
  const mins = Math.floor(ms / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  return `${mins}m ${secs}s`;
}

export default function SessionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [session, setSession] = useState<Session | null>(null);
  const { profile } = useAuthStore();
  const router = useRouter();
  const storyCardRef = useRef<View>(null);

  useEffect(() => {
    if (!id) return;
    const unsub = listenToSession(id, setSession);
    return unsub;
  }, [id]);

  const handleShareToIG = async () => {
    try {
      if (!storyCardRef.current) return;

      const uri = await captureRef(storyCardRef, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
      });

      const canShare = await Sharing.isAvailableAsync();
      if (!canShare) {
        Alert.alert('Condivisione non disponibile', 'Questo dispositivo non supporta la condivisione.');
        return;
      }

      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: 'Condividi il tuo allenamento 🏀',
        UTI: 'public.png',
      });
    } catch (error) {
      console.error('Share error:', error);
      Alert.alert('Errore', 'Non sono riuscito a generare la story. Riprova!');
    }
  };

  if (!session) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color="#FF6B35" size="large" />
      </View>
    );
  }

  const isAnalyzing = session.analysisStatus === 'analyzing' || session.analysisStatus === 'pending';
  const isComplete = session.analysisStatus === 'completed';
  const hasFailed = session.analysisStatus === 'failed';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Back */}
      <Pressable onPress={() => router.replace('/(tabs)')} style={styles.backBtn}>
        <Text style={styles.backText}>← Home</Text>
      </Pressable>

      <Text style={styles.title}>🏀 Sessione</Text>
      <Text style={styles.date}>
        {new Date(session.startedAt).toLocaleDateString('it-IT', {
          weekday: 'long', day: 'numeric', month: 'long',
        })}
      </Text>

      {/* Duration */}
      {session.durationMs && (
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>⏱ Durata</Text>
          <Text style={styles.statValue}>{formatDuration(session.durationMs)}</Text>
        </View>
      )}

      {/* AI Status — Analyzing */}
      {isAnalyzing && (
        <View style={styles.analysisCard}>
          <ActivityIndicator color="#FF6B35" size="large" />
          <Text style={styles.analysisTitle}>🤖 Analisi in corso...</Text>
          <Text style={styles.analysisSub}>
            L'AI sta guardando il tuo video e calcolando le statistiche
          </Text>
          <View style={styles.dotsRow}>
            <Text style={styles.dot}>⏳</Text>
            <Text style={styles.dotText}>Download video → Analisi AI → Risultati</Text>
          </View>
        </View>
      )}

      {/* AI Status — Failed */}
      {hasFailed && (
        <View style={styles.analysisCard}>
          <Text style={styles.failIcon}>❌</Text>
          <Text style={styles.analysisTitle}>Analisi fallita</Text>
          <Text style={styles.analysisSub}>{session.analysisError || 'Riprova più tardi'}</Text>
        </View>
      )}

      {/* AI Status — Completed: Show IG Story Card */}
      {isComplete && session.metrics && (
        <>
          {/* Capturable Story Card */}
          <View style={styles.storyWrapper}>
            <View ref={storyCardRef} collapsable={false}>
              <IGStoryCard
                session={session}
                username={profile?.username || 'Player'}
              />
            </View>
          </View>

          {/* Share Button */}
          <Pressable style={styles.shareBtn} onPress={handleShareToIG}>
            <Text style={styles.shareBtnText}>📸 Condividi nelle Storie</Text>
          </Pressable>

          <Text style={styles.shareHint}>
            Salva l'immagine o condividila direttamente su Instagram, WhatsApp, Telegram...
          </Text>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0A0A0A' },
  container: { flex: 1, backgroundColor: '#0A0A0A' },
  content: { padding: 24, paddingTop: 56, alignItems: 'center' },
  backBtn: { alignSelf: 'flex-start', marginBottom: 24 },
  backText: { color: '#FF6B35', fontWeight: '700', fontSize: 15 },
  title: { fontSize: 30, fontWeight: '900', color: '#FFF', marginBottom: 4 },
  date: { fontSize: 14, color: '#666', marginBottom: 28, textTransform: 'capitalize' },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: '#1A1A1A',
    marginBottom: 8,
  },
  statLabel: { fontSize: 15, color: '#888' },
  statValue: { fontSize: 15, color: '#FFF', fontWeight: '700' },
  analysisCard: {
    marginTop: 24,
    width: '100%',
    backgroundColor: '#111',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#1E1E1E',
  },
  analysisTitle: { fontSize: 18, fontWeight: '800', color: '#FFF' },
  analysisSub: { fontSize: 14, color: '#666', textAlign: 'center' },
  failIcon: { fontSize: 40 },
  dotsRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  dot: { fontSize: 16 },
  dotText: { fontSize: 12, color: '#555' },
  storyWrapper: {
    marginTop: 16,
    marginBottom: 20,
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
  },
  shareBtn: {
    backgroundColor: '#FF6B35',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 16,
    width: '100%',
    alignItems: 'center',
    marginBottom: 8,
  },
  shareBtnText: { color: '#FFF', fontWeight: '800', fontSize: 17 },
  shareHint: { fontSize: 12, color: '#555', textAlign: 'center', marginBottom: 32 },
});
