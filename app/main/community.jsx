// app/main/community.jsx
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useMemo,
} from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
  SafeAreaView,
  Animated,
  RefreshControl,
  StatusBar,
  Dimensions,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Video, ResizeMode } from 'expo-av';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';

// CONFIG
import { BASE_URL } from '../apiConfig';
const ORANGE = '#E18731';
const FALLBACK = 'https://via.placeholder.com/400x225/cccccc/666666.png?text=No+Thumbnail';
const MAX_RETRIES = 2;
const RETRY_DELAY = 1000;
const { width, height } = Dimensions.get('window');

// ──────────────────────────────────────────────────────────────
// SKELETON PULSE
// ──────────────────────────────────────────────────────────────
const SkeletonPulse = ({ style }) => {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 600, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [opacity]);

  return <Animated.View style={[{ opacity }, style, { backgroundColor: '#E5E7EB' }]} />;
};

const VideoCardSkeleton = () => (
  <View style={s.videoCard}>
    <SkeletonPulse style={s.thumbSkeleton} />
    <View style={s.contentSkeleton}>
      <SkeletonPulse style={s.titleSkeleton} />
      <SkeletonPulse style={s.descSkeleton} />
      <SkeletonPulse style={s.viewsSkeleton} />
    </View>
  </View>
);

// ──────────────────────────────────────────────────────────────
// EMPTY STATE — CENTERED, ICON SIZE 48, SAME AS HomeScreen
// ──────────────────────────────────────────────────────────────
const EmptyState = () => (
  <View style={s.emptyContainer}>
    <Ionicons name="tv-outline" size={48} color={ORANGE} />
    <Text style={s.emptyTitle}>No live videos</Text>
    <Text style={s.emptySubtitle}>Check back later for live videos and teachings from your community.</Text>
  </View>
);

// ──────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ──────────────────────────────────────────────────────────────
export default function LiveTeachingsScreen() {
  const router = useRouter();

  // ── STATE ───────────────────────────────────────────────────
  const [token, setToken] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [modalVisible, setModalVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const videoRefs = useRef({});
  const fadeAnims = useRef([]);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(height)).current;
  const scrollRef = useRef(null);

  // ── LOAD TOKEN ───────────────────────────────────────────────
  useEffect(() => {
    const loadToken = async () => {
      try {
        const t = await AsyncStorage.getItem('userToken');
        if (!t) router.replace('/login');
        else setToken(t);
      } catch (e) {
        console.error('Token error:', e);
        router.replace('/login');
      }
    };
    loadToken();
  }, [router]);

  // ── PULSE FOR LIVE ───────────────────────────────────────────
  useEffect(() => {
    const hasLive = videos.some(v => v.isLive);
    if (hasLive) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.6, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    } else {
      pulseAnim.setValue(1);
      return undefined;
    }
  }, [videos, pulseAnim]);

  // ── FETCH WITH RETRY ─────────────────────────────────────────
  const fetchWithToken = async (url, options = {}, retries = MAX_RETRIES) => {
    for (let i = 0; i <= retries; i++) {
      try {
        const t = await AsyncStorage.getItem('userToken');
        if (!t) throw new Error('No token');

        const res = await fetch(url, {
          headers: {
            Authorization: `Bearer ${t}`,
            'Content-Type': 'application/json',
            ...options.headers,
          },
          ...options,
        });

        if (!res.ok) {
          if (res.status === 401) {
            await AsyncStorage.removeItem('userToken');
            router.replace('/login');
            return null;
          }
          throw new Error(`HTTP ${res.status}`);
        }

        const contentType = res.headers.get('content-type');
        if (contentType?.includes('application/json')) {
          const data = await res.json();
          if (!data.success) throw new Error(data.message || 'API error');
          return data;
        }
        throw new Error('Invalid response');
      } catch (err) {
        if (i === retries) throw err;
        await new Promise(r => setTimeout(r, RETRY_DELAY * (i + 1)));
      }
    }
  };

  // ── FETCH VIDEOS ─────────────────────────────────────────────
  const fetchVideos = useCallback(async (force = false) => {
    if (!token) {
      setLoading(false);
      return;
    }

    if (!force) setLoading(true);
    else setRefreshing(true);

    try {
      const res = await fetchWithToken(`${BASE_URL}/live`);
      if (!res) {
        setVideos([]);
        return;
      }

      const raw = Array.isArray(res.data) ? res.data : [];
      const formatted = raw.map(item => ({
        id: item.id?.toString() || Math.random().toString(),
        title: item.title || 'Untitled',
        description: item.description || 'No description available.',
        views: item.viewers ?? 0,
        thumbnail: item.thumbnail || FALLBACK,
        videoUrl: item.hlsPlaybackUrl || '',
        isLive: item.status?.toLowerCase() === 'live' && !item.endedAt,
        sessionId: item.id,
      }));

      // Cleanup old
      fadeAnims.current.forEach(anim => {
        anim.fade.stopAnimation();
        anim.slide.stopAnimation();
      });
      fadeAnims.current = [];

      Object.values(videoRefs.current).forEach(ref => {
        if (ref) ref.unloadAsync().catch(() => {});
      });
      videoRefs.current = {};

      setVideos(formatted);

      const newAnims = formatted.map(() => ({
        fade: new Animated.Value(0),
        slide: new Animated.Value(20),
      }));
      fadeAnims.current = newAnims;

      animateIn();
    } catch (e) {
      setVideos([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  // ── INITIAL LOAD ─────────────────────────────────────────────
  useEffect(() => {
    if (token) fetchVideos();
  }, [token, fetchVideos]);

  // ── ANIMATE IN ───────────────────────────────────────────────
  const animateIn = () => {
    const anims = fadeAnims.current.map((anim, i) =>
      Animated.sequence([
        Animated.delay(i * 80),
        Animated.parallel([
          Animated.timing(anim.fade, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(anim.slide, { toValue: 0, duration: 400, useNativeDriver: true }),
        ]),
      ])
    );
    Animated.stagger(60, anims).start();
  };

  // ── PLAY VIDEO ───────────────────────────────────────────────
  const playVideo = async (item, index) => {
    if (!item.videoUrl) return;

    Haptics.selectionAsync().catch(() => {});
    setCurrentIndex(index);
    setModalVisible(true);
    setIsPlaying(true);

    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 350,
      useNativeDriver: true,
    }).start();

    if (item.sessionId) {
      fetchWithToken(`${BASE_URL}/live/watch/${item.sessionId}`, { method: 'POST' }).catch(() => {});
    }
  };

  // ── CLOSE MODAL ──────────────────────────────────────────────
  const closeModal = () => {
    if (currentIndex >= 0 && videoRefs.current[currentIndex]) {
      videoRefs.current[currentIndex].pauseAsync().catch(() => {});
    }

    Animated.timing(slideAnim, {
      toValue: height,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setModalVisible(false);
      setIsPlaying(false);
      setCurrentIndex(-1);
      Object.values(videoRefs.current).forEach(ref => {
        if (ref) ref.unloadAsync().catch(() => {});
      });
    });
  };

  // ── PLAYBACK STATUS ──────────────────────────────────────────
  const onPlaybackStatusUpdate = (status, index) => {
    if (status.didJustFinish && !videos[index]?.isLive && videos.length > 1) {
      const nextIndex = (index + 1) % videos.length;
      setCurrentIndex(nextIndex);
      videoRefs.current[nextIndex]?.playAsync().catch(() => {});
    }
  };

  // ── REFRESH ──────────────────────────────────────────────────
  const onRefresh = useCallback(() => {
    fetchVideos(true);
  }, [fetchVideos]);

  // ── RENDER ITEM ──────────────────────────────────────────────
  const renderItem = ({ item, index }) => {
    const anim = fadeAnims.current[index] || { fade: new Animated.Value(1), slide: new Animated.Value(0) };

    return (
      <Animated.View
        style={{
          opacity: anim.fade,
          transform: [{ translateY: anim.slide }],
        }}
      >
        <TouchableOpacity style={s.videoCard} onPress={() => playVideo(item, index)} activeOpacity={0.9}>
          <View style={s.thumbContainer}>
            <Image source={{ uri: item.thumbnail }} style={s.thumb} resizeMode="cover" />
            <View style={s.playOverlay}>
              <Ionicons name="play-circle" size={64} color="rgba(255,255,255,0.95)" />
            </View>
            {item.isLive && (
              <View style={s.liveBadge}>
                <Text style={s.liveText}>LIVE</Text>
              </View>
            )}
          </View>
          <View style={s.content}>
            <Text style={s.title} numberOfLines={2}>{item.title}</Text>
            <Text style={s.description} numberOfLines={3}>{item.description}</Text>
            <View style={s.footer}>
              <View style={s.viewsRow}>
                <Ionicons name="eye-outline" size={16} color="#666" />
                <Text style={s.viewsText}>
                  {(item.views ?? 0).toLocaleString()} views
                </Text>
              </View>
              {item.isLive && (
                <View style={s.liveDot}>
                  <Animated.View
                    style={[
                      s.pulseRing,
                      {
                        transform: [{ scale: pulseAnim }],
                        opacity: pulseAnim.interpolate({
                          inputRange: [1, 1.6],
                          outputRange: [0.6, 0],
                        }),
                      },
                    ]}
                  />
                  <Ionicons name="radio" size={12} color="#fff" />
                </View>
              )}
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const skeletons = useMemo(() => [...Array(3)].map((_, i) => <VideoCardSkeleton key={i} />), []);

  // ── CLEANUP ON UNMOUNT ───────────────────────────────────────
  useEffect(() => {
    return () => {
      fadeAnims.current.forEach(anim => {
        anim.fade.stopAnimation();
        anim.slide.stopAnimation();
      });
      pulseAnim.stopAnimation();
      Object.values(videoRefs.current).forEach(ref => {
        if (ref) ref.unloadAsync().catch(() => {});
      });
    };
  }, []);

  // ── RENDER ───────────────────────────────────────────────────
  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* HEADER */}
      <View style={s.header}>
        <Text style={s.headerTitle}>Live & Videos</Text>
      </View>

      {/* VIDEO LIST */}
      <FlatList
        ref={scrollRef}
        data={videos}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={s.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[ORANGE]}
            tintColor={ORANGE}
          />
        }
        ListEmptyComponent={loading ? null : <EmptyState />}
        ListHeaderComponent={loading && videos.length === 0 ? <View>{skeletons}</View> : null}
        showsVerticalScrollIndicator={false}
      />

      {/* MODAL PLAYER */}
      <Modal visible={modalVisible} transparent animationType="none">
        <Animated.View
          style={[
            s.modalContainer,
            { transform: [{ translateY: slideAnim }] },
          ]}
        >
          <TouchableOpacity style={s.modalBackdrop} activeOpacity={1} onPress={closeModal} />
          <View style={s.playerWrapper}>
            <TouchableOpacity style={s.closeBtn} onPress={closeModal}>
              <Ionicons name="close" size={28} color="#fff" />
            </TouchableOpacity>

            {currentIndex >= 0 && videos[currentIndex] && (
              <>
                <Video
                  key={videos[currentIndex].id}
                  ref={ref => {
                    if (ref) videoRefs.current[currentIndex] = ref;
                  }}
                  source={{ uri: videos[currentIndex].videoUrl }}
                  style={s.fullVideo}
                  resizeMode={ResizeMode.CONTAIN}
                  useNativeControls
                  shouldPlay={isPlaying}
                  isLooping={false}
                  onPlaybackStatusUpdate={status => onPlaybackStatusUpdate(status, currentIndex)}
                />
                {videos[currentIndex].isLive && (
                  <View style={s.modalLiveBadge}>
                    <Text style={s.liveText}>LIVE</Text>
                  </View>
                )}
                <View style={s.playerInfo}>
                  <Text style={s.playerTitle} numberOfLines={1}>
                    {videos[currentIndex].title || 'Untitled'}
                  </Text>
                  <Text style={s.playerViews}>
                    {(videos[currentIndex].views ?? 0).toLocaleString()} views
                  </Text>
                </View>
              </>
            )}
          </View>
        </Animated.View>
      </Modal>
    </SafeAreaView>
  );
}

// ──────────────────────────────────────────────────────────────
// STYLES — EMPTY STATE 100% MATCHES HomeScreen
// ──────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  header: {
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  list: { padding: 16 },
  videoCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  thumbContainer: { position: 'relative', height: 200 },
  thumb: { width: '100%', height: '100%' },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  liveBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: ORANGE,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  liveText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  content: { padding: 16 },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111',
    marginBottom: 6,
  },
  description: {
    fontSize: 13,
    color: '#555',
    lineHeight: 18,
    marginBottom: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  viewsRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  viewsText: { fontSize: 12, color: '#666' },
  liveDot: {
    position: 'relative',
    width: 28,
    height: 28,
    backgroundColor: ORANGE,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: ORANGE,
  },

  // SKELETON
  thumbSkeleton: { height: 200, borderRadius: 16 },
  contentSkeleton: { padding: 16 },
  titleSkeleton: { height: 16, width: '80%', borderRadius: 4, marginBottom: 8 },
  descSkeleton: { height: 12, width: '100%', borderRadius: 4, marginBottom: 6 },
  viewsSkeleton: { height: 12, width: '40%', borderRadius: 4 },

  // ── EMPTY STATE: CENTERED, SIZE 48, SAME AS HomeScreen ──
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: height * 0.6,
    paddingVertical: 30,
    paddingHorizontal: 30,
  },
  emptyTitle: {
    marginTop: 12,
    fontSize: 15,
    fontWeight: '600',
    color: ORANGE,
    fontFamily: 'GothamBold',
  },
  emptySubtitle: {
    marginTop: 6,
    fontSize: 12,
    color: '#555',
    textAlign: 'center',
    fontFamily: 'GothamRegular',
  },

  // MODAL
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  playerWrapper: {
    height: height * 0.7,
    backgroundColor: '#000',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  closeBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    padding: 6,
  },
  fullVideo: { width: '100%', height: '100%' },
  modalLiveBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: ORANGE,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  playerInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  playerTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  playerViews: {
    color: '#ddd',
    fontSize: 12,
    marginTop: 2,
  },
});