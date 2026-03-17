// Profile Screen — placeholder for Wave 2
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useAuthStore } from '../../store/authStore';

export default function ProfileScreen() {
  const { profile, logout } = useAuthStore();

  return (
    <View style={styles.container}>
      <Text style={styles.avatar}>🏀</Text>
      <Text style={styles.username}>{profile?.username || 'Player'}</Text>
      <Text style={styles.email}>{profile?.email || ''}</Text>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{profile?.globalStats?.totalSessions || 0}</Text>
          <Text style={styles.statLabel}>Sessioni</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{profile?.globalStats?.allTimeShotsMade || 0}</Text>
          <Text style={styles.statLabel}>Canestri</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{profile?.globalStats?.allTimeShootingPct || 0}%</Text>
          <Text style={styles.statLabel}>% Tiro</Text>
        </View>
      </View>

      <Pressable style={styles.logoutBtn} onPress={logout}>
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: 20,
  },
  avatar: {
    fontSize: 64,
    marginBottom: 12,
  },
  username: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFF',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: '#666',
    marginBottom: 32,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 40,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#161616',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#222',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FF6B35',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#888',
    fontWeight: '600',
  },
  logoutBtn: {
    backgroundColor: '#1A1A1A',
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  logoutText: {
    color: '#FF4444',
    fontWeight: '700',
    fontSize: 15,
  },
});
