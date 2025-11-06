import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  Platform,
  findNodeHandle,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { useRouter } from 'expo-router';

const BUTTON_COLOR = '#E18731'; // Warm orange
const CARD_OVERLAY = 'rgba(0, 0, 0, 0.7)'; // Dark semi-transparent overlay

const data = [
  {
    id: '1',
    date: 'Today',
    title: 'Community Food Drive',
    description:
      'Join us in collecting non-perishable food items to support local families in need. Drop-off points available at all church locations.',
    organizer: 'Hope Community Church',
  },
  {
    id: '2',
    date: 'Today',
    title: 'Youth Outreach Program',
    description:
      'Volunteer for our youth mentorship initiative to inspire and guide the next generation. Training provided!',
    organizer: 'Faith United',
  },
  {
    id: '3',
    date: 'Yesterday',
    title: 'Charity Run 2025',
    description:
      'Run or walk in our annual 5K to raise funds for clean water projects. Register today!',
    organizer: 'Grace Fellowship',
  },
  {
    id: '4',
    date: 'Yesterday',
    title: 'Prayer and Worship Night',
    description:
      'Come together for an evening of prayer and music to uplift our community in faith.',
    organizer: 'Peace Covenant Church',
  },
];

export default function CampaignsScreen() {
  const router = useRouter();
  const viewRefs = useRef({});
  const [hidingForCapture, setHidingForCapture] = useState({});
  const scaleAnims = useRef(data.reduce((acc, item) => ({ ...acc, [item.id]: new Animated.Value(1) }), {})).current;
  const [isLoading, setIsLoading] = useState(true);
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  // Simulate loading delay for skeleton
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2000); // 2-second delay
    return () => clearTimeout(timer);
  }, []);

  // Shimmer animation for skeleton
  useEffect(() => {
    Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      })
    ).start();
  }, [shimmerAnim]);

  const handleShare = async (id) => {
    try {
      setHidingForCapture((s) => ({ ...s, [id]: true }));
      await new Promise((resolve) => requestAnimationFrame(resolve));

      const target = viewRefs.current[id];
      if (!target) throw new Error('Capture target not found');

      const node = typeof target === 'number' ? target : findNodeHandle(target) || target;

      const uri = await captureRef(node, {
        format: 'png',
        quality: 1,
      });

      setHidingForCapture((s) => ({ ...s, [id]: false }));

      const available = await Sharing.isAvailableAsync();
      if (!available) {
        Alert.alert('Sharing not available on this device');
        return;
      }

      await Sharing.shareAsync(uri);
    } catch (err) {
      setHidingForCapture((s) => ({ ...s, [id]: false }));
      console.error('Share error:', err);
      Alert.alert('Could not share', err.message || 'An error occurred while sharing.');
    }
  };

  const handlePressIn = (id) => {
    Animated.spring(scaleAnims[id], {
      toValue: 0.98,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = (id) => {
    Animated.spring(scaleAnims[id], {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const renderSkeletonCard = (index) => (
    <View key={`skeleton-${index}`} style={styles.card}>
      <View style={[styles.overlay, { backgroundColor: CARD_OVERLAY }]}>
        <View style={styles.header}>
          <Animated.View
            style={[
              styles.skeletonText,
              styles.skeletonDate,
              {
                opacity: shimmerAnim.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0.4, 0.8, 0.4],
                }),
              },
            ]}
          />
        </View>
        <View style={styles.content}>
          <Animated.View
            style={[
              styles.skeletonText,
              styles.skeletonTitle,
              {
                opacity: shimmerAnim.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0.4, 0.8, 0.4],
                }),
              },
            ]}
          />
          <Animated.View
            style={[
              styles.skeletonText,
              styles.skeletonDescription,
              {
                opacity: shimmerAnim.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0.4, 0.8, 0.4],
                }),
              },
            ]}
          />
          <Animated.View
            style={[
              styles.skeletonText,
              styles.skeletonOrganizer,
              {
                opacity: shimmerAnim.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0.4, 0.8, 0.4],
                }),
              },
            ]}
          />
        </View>
      </View>
    </View>
  );

  const renderCard = (item) => {
    const refCallback = (ref) => {
      if (ref) {
        viewRefs.current[item.id] = ref;
      }
    };

    return (
      <Animated.View
        key={item.id}
        style={[styles.card, { transform: [{ scale: scaleAnims[item.id] }] }]}
      >
        <View ref={refCallback} collapsable={false}>
          <ImageBackground
            // source={require('../assets/images/campaign1.jpg')}
            style={styles.backgroundImage}
            resizeMode="cover"
          >
            <View style={[styles.overlay, { backgroundColor: CARD_OVERLAY }]}>
              <View style={styles.header}>
                <Text style={styles.date}>{item.date}</Text>
                <TouchableOpacity accessibilityLabel={`More options for ${item.title}`}>
                  <Ionicons name="ellipsis-vertical" size={24} color="#fff" />
                </TouchableOpacity>
              </View>

              <View style={styles.content}>
                <Text selectable style={styles.titleText}>
                  {item.title}
                </Text>
                <Text selectable style={styles.description}>
                  {item.description}
                </Text>
                <Text style={styles.organizer}>{item.organizer}</Text>
              </View>

              {!hidingForCapture[item.id] && (
                <TouchableOpacity
                  style={styles.shareButton}
                  onPress={() => handleShare(item.id)}
                  onPressIn={() => handlePressIn(item.id)}
                  onPressOut={() => handlePressOut(item.id)}
                  accessibilityLabel={`Share ${item.title} campaign`}
                >
                  <Ionicons name="share-social-outline" size={22} color="#fff" />
                </TouchableOpacity>
              )}
            </View>
          </ImageBackground>
        </View>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            try {
              router.back();
            } catch {
              router.push('/more');
            }
          }}
          accessibilityLabel="Go back"
        >
          <Ionicons name="chevron-back" size={26} color="#333" />
        </TouchableOpacity>

        <Text style={styles.title}>Campaigns</Text>

        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {isLoading
          ? Array(4)
              .fill()
              .map((_, index) => renderSkeletonCard(index))
          : data.map(renderCard)}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  topBar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    backgroundColor: '#fff',
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#333',
    fontFamily: 'GothamBold', // Modern, rounded font
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  card: {
    marginBottom: 24,
    borderRadius: 24, // Larger radius for modern look
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    backgroundColor: '#fff',
  },
  backgroundImage: {
    width: '100%',
    height: 260,
  },
  overlay: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    color: '#fff',
    fontSize: 14, 
    fontWeight: '600',
    textTransform: 'uppercase',
    fontFamily: 'GothamMedium',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
  },
  titleText: {
    color: '#fff',
    fontSize: 17, 
    fontWeight: '700',
    lineHeight: 30,
    textAlign: 'center',
    fontFamily: 'GothamBold',
  },
  description: {
    color: '#fff',
    fontSize: 14, 
    lineHeight: 24,
    marginTop: 10,
    textAlign: 'center',
    fontFamily: 'GothamRegular',
  },
  organizer: {
    color: '#fff',
    fontSize: 10, 
    fontStyle: 'italic',
    marginTop: 10,
    textAlign: 'center',
    fontFamily: 'GothamMedium',
  },
  shareButton: {
    alignSelf: 'flex-end',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: BUTTON_COLOR, // #E18731
    borderRadius: 10, // Slightly larger for modern look
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  skeletonText: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
  },
  skeletonDate: {
    width: 80,
    height: 16,
  },
  skeletonTitle: {
    width: '80%',
    height: 24,
    marginBottom: 12,
  },
  skeletonDescription: {
    width: '90%',
    height: 48,
    marginBottom: 12,
  },
  skeletonOrganizer: {
    width: '60%',
    height: 14,
  },
});