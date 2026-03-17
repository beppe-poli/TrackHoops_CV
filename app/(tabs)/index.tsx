// Home Screen — Real sessions feed with Firestore data
import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { getUserSessions } from '../../services/sessionService';
import { Session } from '../../models/types';

function SessionCard({ session, onPress }: { session: Session; onPress: () => void }) {
  const statusColor = {
    pending: '#888',
    analyzing: '#FF6B35',
    completed: '#4ADE80',
    failed: '#FF4444',
  }[session.analysisStatus];

  const statusLabel = {
    pending: 'In attesa',
    analyzing: '🤖 Analisi AI...',
    completed: '✅ Pronto',
    failed: '❌ Errore analisi',
  }[session.analysisStatus];

  const durationMs = session.durationMs || 0;
  const mins = Math.floor(durationMs / 60000);

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.cardLeft}>
        <Text style={styles.cardDate}>
          {new Date(session.startedAt).toLocaleDateString('it-IT', {
            weekday: 'short', day: 'numeric', month: 'short',
          })}
        </Text>
        <Text style={styles.cardDuration}>{mins > 0 ? `${mins} min` : 'Sessione'}</Text>
        {session.metrics && (
          <Text style={styles.cardMetrics}>
            {session.metrics.shotsMade}/{session.metrics.totalShots} 🏀  {session.metrics.shootingPercentage}%
          </Text>
        )}
      </View>
      <View style={[styles.statusBadge, { borderColor: statusColor }]}>
        <Text style={[styles.statusText, { color: statusColor }]}>{statusLabel}</Text>
      </View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const { firebaseUser, profile } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!firebaseUser) return;
    getUserSessions(firebaseUser.uid)
      .then(setSessions)
      .finally(() => setLoading(false));
  }, [firebaseUser]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Ciao, {profile?.username || 'Baller'} 👋</Text>
          <Text style={styles.subtitle}>
            {sessions.length > 0
              ? `${sessions.length} session${sessions.length === 1 ? 'e' : 'i'} registrate`
              : 'Nessuna sessione ancora'}
          </Text>
        </View>
      </View>

      {/* Sessions List */}
      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator color="#FF6B35" />
        </View>
      ) : sessions.length === 0 ? (
        <Pressable style={styles.emptyCard} onPress={() => router.push('/(tabs)/record')}>
          <Text style={styles.emptyEmoji}>📹</Text>
          <Text style={styles.emptyTitle}>Registra la tua prima sessione!</Text>
          <Text style={styles.emptyHint}>Tocca qui o vai nel tab Record ↓</Text>
        </Pressable>
      ) : (
        <FlatList
          data={sessions}
          keyExtractor={(s) => s.id}
          renderItem={({ item }) => (
            <SessionCard
              session={item}
              onPress={() => router.push(`/session/${item.id}`)}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0A' },
  header: {
    paddingTop: 64,
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderColor: '#181818',
  },
  greeting: { fontSize: 26, fontWeight: '800', color: '#FFF' },
  subtitle: { fontSize: 14, color: '#666', marginTop: 2 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16, gap: 12 },
  card: {
    backgroundColor: '#111',
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E1E1E',
  },
  cardLeft: { gap: 4 },
  cardDate: { fontSize: 13, color: '#888', textTransform: 'capitalize' },
  cardDuration: { fontSize: 18, fontWeight: '800', color: '#FFF' },
  cardMetrics: { fontSize: 13, color: '#FF6B35', fontWeight: '600' },
  statusBadge: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  statusText: { fontSize: 12, fontWeight: '700' },
  emptyCard: {
    margin: 20,
    marginTop: 48,
    backgroundColor: '#111',
    borderRadius: 20,
    padding: 40,
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#222',
  },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#FFF', textAlign: 'center' },
  emptyHint: { fontSize: 13, color: '#666' },
});
