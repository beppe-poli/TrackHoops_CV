// Strava-style Instagram Story Recap Card
// This component renders a beautiful, shareable card with session stats
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Session } from '../../models/types';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 48;
const CARD_HEIGHT = CARD_WIDTH * 1.78; // IG Story aspect ratio (9:16)

interface Props {
  session: Session;
  username: string;
}

function formatDuration(ms: number): string {
  const mins = Math.floor(ms / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('it-IT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export function IGStoryCard({ session, username }: Props) {
  const m = session.metrics;
  const pct = m?.shootingPercentage ?? 0;

  // Dynamic accent color based on shooting percentage
  const accentColor = pct >= 60 ? '#4ADE80' : pct >= 40 ? '#FF6B35' : '#FF4444';

  return (
    <View style={styles.card}>
      {/* Background gradient */}
      <View style={styles.bgGradient}>
        <View style={[styles.bgGradientInner, { backgroundColor: '#0A0A0A' }]} />
      </View>

      {/* Top: Branding */}
      <View style={styles.header}>
        <Text style={styles.logo}>🏀 TrackHoops</Text>
        <Text style={styles.date}>{formatDate(session.startedAt)}</Text>
      </View>

      {/* Center: Big shooting percentage */}
      <View style={styles.heroSection}>
        <Text style={[styles.heroPct, { color: accentColor }]}>
          {pct}
          <Text style={styles.heroPctSymbol}>%</Text>
        </Text>
        <Text style={styles.heroLabel}>SHOOTING ACCURACY</Text>

        {/* Shot breakdown */}
        <View style={styles.shotBar}>
          <View style={[styles.shotBarFill, { width: `${pct}%`, backgroundColor: accentColor }]} />
        </View>
        <View style={styles.shotBarLabels}>
          <Text style={styles.shotBarText}>0%</Text>
          <Text style={styles.shotBarText}>50%</Text>
          <Text style={styles.shotBarText}>100%</Text>
        </View>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{m?.totalShots ?? 0}</Text>
          <Text style={styles.statLabel}>TIRI TENTATI</Text>
        </View>
        <View style={[styles.statItem, styles.statItemMiddle]}>
          <Text style={[styles.statValue, { color: accentColor }]}>{m?.shotsMade ?? 0}</Text>
          <Text style={styles.statLabel}>CANESTRI</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{session.durationMs ? formatDuration(session.durationMs) : '--'}</Text>
          <Text style={styles.statLabel}>DURATA</Text>
        </View>
      </View>

      {/* Training type badge */}
      {m?.trainingType && (
        <View style={[styles.typeBadge, { borderColor: accentColor }]}>
          <Text style={[styles.typeText, { color: accentColor }]}>
            {m.trainingType.toUpperCase()}
          </Text>
        </View>
      )}

      {/* Highlights */}
      {m?.highlights && (
        <Text style={styles.highlights}>✨ {m.highlights}</Text>
      )}

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerUser}>@{username}</Text>
        <View style={styles.footerLine} />
        <Text style={styles.footerBrand}>tracked with TrackHoops 🏀</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 24,
    backgroundColor: '#0A0A0A',
    overflow: 'hidden',
    padding: 28,
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#1A1A1A',
  },
  bgGradient: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.4,
  },
  bgGradientInner: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    gap: 4,
  },
  logo: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: 1,
  },
  date: {
    fontSize: 13,
    color: '#666',
    textTransform: 'capitalize',
  },
  heroSection: {
    alignItems: 'center',
    gap: 8,
  },
  heroPct: {
    fontSize: 96,
    fontWeight: '900',
    letterSpacing: -4,
    lineHeight: 96,
  },
  heroPctSymbol: {
    fontSize: 42,
    fontWeight: '700',
  },
  heroLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#555',
    letterSpacing: 3,
  },
  shotBar: {
    width: '100%',
    height: 6,
    backgroundColor: '#1A1A1A',
    borderRadius: 3,
    marginTop: 12,
  },
  shotBarFill: {
    height: 6,
    borderRadius: 3,
  },
  shotBarLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  shotBarText: {
    fontSize: 9,
    color: '#444',
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 1,
  },
  statItem: {
    flex: 1,
    backgroundColor: '#111',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    gap: 4,
  },
  statItemMiddle: {
    marginHorizontal: 6,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFF',
  },
  statLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#666',
    letterSpacing: 0.5,
  },
  typeBadge: {
    alignSelf: 'center',
    borderWidth: 1.5,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 6,
  },
  typeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
  highlights: {
    fontSize: 13,
    color: '#888',
    textAlign: 'center',
    lineHeight: 19,
    fontStyle: 'italic',
  },
  footer: {
    alignItems: 'center',
    gap: 8,
  },
  footerUser: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFF',
  },
  footerLine: {
    width: 40,
    height: 1.5,
    backgroundColor: '#333',
  },
  footerBrand: {
    fontSize: 11,
    color: '#555',
    fontWeight: '600',
  },
});
