// Record Screen — Camera recording with session management
import { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  Animated,
  Easing,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import { useAuthStore } from '../../store/authStore';
import { createSession, endSession, uploadSessionVideo } from '../../services/sessionService';
import { useRouter } from 'expo-router';

type RecordingState = 'idle' | 'recording' | 'uploading';

function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const mins = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const secs = (totalSeconds % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
}

export default function RecordScreen() {
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [micPermission, requestMicPermission] = useMicrophonePermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [state, setState] = useState<RecordingState>('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionStartedAt, setSessionStartedAt] = useState<string | null>(null);

  const cameraRef = useRef<CameraView>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const { firebaseUser } = useAuthStore();
  const router = useRouter();

  // Pulsing animation for the record dot
  useEffect(() => {
    if (state === 'recording') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.3, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1.0, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [state]);

  // Elapsed timer
  useEffect(() => {
    if (state === 'recording') {
      timerRef.current = setInterval(() => setElapsed(e => e + 1000), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      if (state === 'idle') setElapsed(0);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [state]);

  const handleStartRecording = useCallback(async () => {
    if (!firebaseUser) return;
    if (!cameraRef.current) return;
    try {
      // Create the session doc in Firestore before we even start recording
      const startedAt = new Date().toISOString();
      const sid = await createSession(firebaseUser.uid);
      setSessionId(sid);
      setSessionStartedAt(startedAt);
      setState('recording');

      // Start recording — resolves when stopped
      const video = await cameraRef.current.recordAsync({ maxDuration: 3600 });
      if (!video?.uri) return;

      // Recording stopped — upload
      setState('uploading');
      await endSession(sid, startedAt);
      await uploadSessionVideo(sid, firebaseUser.uid, video.uri, (p) => setUploadProgress(p));

      setState('idle');
      router.push(`/session/${sid}`);
    } catch (err) {
      console.error(err);
      Alert.alert('Errore', 'Qualcosa è andato storto. Riprova.');
      setState('idle');
    }
  }, [firebaseUser, router]);

  const handleStopRecording = useCallback(() => {
    cameraRef.current?.stopRecording();
  }, []);

  // Permissions not loaded yet
  if (!cameraPermission || !micPermission) {
    return <View style={styles.container} />;
  }

  // No permission — request
  if (!cameraPermission.granted || !micPermission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionEmoji}>📹</Text>
        <Text style={styles.permissionTitle}>Accesso alla fotocamera</Text>
        <Text style={styles.permissionText}>
          TrackHoops ha bisogno di accedere alla fotocamera e al microfono per registrare le sessioni.
        </Text>
        <Pressable
          style={styles.permissionBtn}
          onPress={async () => {
            await requestCameraPermission();
            await requestMicPermission();
          }}
        >
          <Text style={styles.permissionBtnText}>Consenti accesso</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing={facing}
        mode="video"
      >
        {/* Top controls */}
        <View style={styles.topBar}>
          {state === 'recording' && (
            <View style={styles.recBadge}>
              <Animated.View style={[styles.recDot, { transform: [{ scale: pulseAnim }] }]} />
              <Text style={styles.recTime}>{formatDuration(elapsed)}</Text>
            </View>
          )}
          <Pressable style={styles.flipBtn} onPress={() => setFacing(f => f === 'back' ? 'front' : 'back')}>
            <Text style={styles.flipIcon}>🔄</Text>
          </Pressable>
        </View>

        {/* Bottom controls */}
        <View style={styles.bottomBar}>
          {state === 'idle' && (
            <Pressable style={styles.recordBtn} onPress={handleStartRecording}>
              <View style={styles.recordBtnInner} />
            </Pressable>
          )}
          {state === 'recording' && (
            <Pressable style={styles.stopBtn} onPress={handleStopRecording}>
              <View style={styles.stopBtnInner} />
            </Pressable>
          )}
          {state === 'uploading' && (
            <View style={styles.uploadingContainer}>
              <Text style={styles.uploadingText}>Caricamento {uploadProgress}%</Text>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${uploadProgress}%` as any }]} />
              </View>
            </View>
          )}

          <Text style={styles.hint}>
            {state === 'idle' ? 'Posiziona il telefono e premi REC' :
             state === 'recording' ? 'Premi per fermare la sessione' :
             'Salvataggio in corso...'}
          </Text>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 56,
    paddingHorizontal: 20,
  },
  recBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  recDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#FF4444' },
  recTime: { color: '#FFF', fontWeight: '700', fontSize: 15 },
  flipBtn: {
    backgroundColor: 'rgba(0,0,0,0.45)',
    padding: 10,
    borderRadius: 30,
    marginLeft: 'auto',
  },
  flipIcon: { fontSize: 22 },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 48,
    paddingHorizontal: 24,
    alignItems: 'center',
    gap: 16,
    backgroundColor: 'linear-gradient(transparent, rgba(0,0,0,0.6))',
  },
  recordBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordBtnInner: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#FF6B35' },
  stopBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stopBtnInner: { width: 36, height: 36, borderRadius: 6, backgroundColor: '#FF4444' },
  uploadingContainer: { width: '100%', alignItems: 'center', gap: 8 },
  uploadingText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
  progressBar: { width: '100%', height: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 3 },
  progressFill: { height: 6, backgroundColor: '#FF6B35', borderRadius: 3 },
  hint: { color: 'rgba(255,255,255,0.7)', fontSize: 13 },
  // Permission screen
  permissionContainer: {
    flex: 1,
    backgroundColor: '#0A0A0A',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  permissionEmoji: { fontSize: 56, marginBottom: 16 },
  permissionTitle: { fontSize: 22, fontWeight: '800', color: '#FFF', marginBottom: 12 },
  permissionText: { fontSize: 15, color: '#888', textAlign: 'center', marginBottom: 32, lineHeight: 22 },
  permissionBtn: {
    backgroundColor: '#FF6B35',
    paddingVertical: 14,
    paddingHorizontal: 36,
    borderRadius: 14,
  },
  permissionBtnText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
});
