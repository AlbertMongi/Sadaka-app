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

const ORANGE = '#FF6B00';

const data = [
  {
    id: '1',
    date: 'Today',
    verse:
      'Then he said to his disciples, “The harvest is plentiful but the workers are few. Ask the Lord of the harvest, therefore, to send out workers into his harvest field.”',
    reference: 'Matthew 9:37-38 NIV',
  },
  {
    id: '2',
    date: 'Today',
    verse:
      'The Lord is close to the brokenhearted and saves those who are crushed in spirit.',
    reference: 'Psalms 34:18 NIV',
  },
  {
    id: '3',
    date: 'Yesterday',
    verse:
      'Then he said to his disciples, “The harvest is plentiful but the workers are few. Ask the Lord of the harvest, therefore, to send out workers into his harvest field.”',
    reference: 'Matthew 9:37-38 NIV',
  },
  {
    id: '4',
    date: 'Yesterday',
    verse:
      'The Lord is close to the brokenhearted and saves those who are crushed in spirit.',
    reference: 'Psalms 34:18 NIV',
  },
];

// Skeleton Loader component
const SkeletonLoader = ({ style }) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [animatedValue]);

  const backgroundColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['#e0e0e0', '#f5f5f5'],
  });

  return <Animated.View style={[style, { backgroundColor }]} />;
};

// Skeleton for Scripture Card
const CardSkeleton = () => (
  <View style={styles.card}>
    <View style={[styles.backgroundImage, { backgroundColor: '#000' }]}>
      <View style={styles.overlay}>
        <View style={styles.header}>
          <SkeletonLoader style={{ width: '30%', height: 16 }} />
          <SkeletonLoader style={{ width: 20, height: 20, borderRadius: 10 }} />
        </View>
        <View>
          <SkeletonLoader style={{ width: '90%', height: 16, marginTop: 10 }} />
          <SkeletonLoader style={{ width: '80%', height: 16, marginTop: 8 }} />
          <SkeletonLoader style={{ width: '85%', height: 16, marginTop: 8 }} />
          <SkeletonLoader style={{ width: '40%', height: 13, marginTop: 8 }} />
        </View>
        <SkeletonLoader style={[styles.shareButton, { width: 48, height: 36 }]} />
      </View>
    </View>
  </View>
);

export default function ScriptureScreen() {
  const router = useRouter();
  const viewRefs = useRef({});
  const [hidingForCapture, setHidingForCapture] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setLoading(false);
    }, 2000);
  }, []);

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

  const renderCard = (item) => {
    const refCallback = (ref) => {
      if (ref) {
        viewRefs.current[item.id] = ref;
      }
    };

    return (
      <View
        key={item.id}
        ref={refCallback}
        collapsable={false}
        style={styles.card}
      >
        <ImageBackground
          // source={require('../assets/images/onboarding1.jpg')}
          style={styles.backgroundImage}
          resizeMode="cover"
        >
          <View style={styles.overlay}>
            <View style={styles.header}>
              <Text style={styles.date}>{item.date}</Text>
              <TouchableOpacity accessibilityLabel="more">
                {/* <Ionicons name="ellipsis-vertical" size={20} color="#fff" /> */}
              </TouchableOpacity>
            </View>
            <View>
              <Text selectable style={styles.verse}>
                {item.verse}
              </Text>
              <Text style={styles.reference}>{item.reference}</Text>
            </View>
            {!hidingForCapture[item.id] && (
              <TouchableOpacity
                style={styles.shareButton}
                onPress={() => handleShare(item.id)}
                accessibilityLabel="Share scripture"
              >
                <Ionicons name="share-social-outline" size={20} color="#fff" />
              </TouchableOpacity>
            )}
          </View>
        </ImageBackground>
      </View>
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
          <Ionicons name="chevron-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.title}>Saved</Text>
        <View style={{ width: 36 }} />
      </View>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          [1, 2, 3, 4].map((_, index) => <CardSkeleton key={index} />)
        ) : (
          data.map(renderCard)
        )}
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
    backgroundColor: '#fff', // Ensure top bar has white background
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  scrollContent: {
    padding: 12,
    paddingBottom: 32,
    backgroundColor: '#fff',
  },
  card: {
    marginBottom: 18,
    borderRadius: 14,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    backgroundColor: '#000',
  },
  backgroundImage: {
    width: '100%',
    height: 240,
  },
  overlay: {
    flex: 1,
    padding: 14,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    textTransform: 'uppercase',
    fontFamily: 'GothamBold',
  },
  verse: {
    color: '#fff',
    fontSize: 16,
    lineHeight: 24,
    marginTop: 10,
    fontFamily: 'GothamBold',
  },
  reference: {
    color: '#fff',
    fontSize: 13,
    fontStyle: 'italic',
    marginTop: 8,
    fontFamily: 'GothamMedium',
  },
  shareButton: {
    alignSelf: 'flex-end',
    marginTop: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: ORANGE,
    borderRadius: 8,
  },
});