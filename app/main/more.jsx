import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BASE_URL } from '../apiConfig';

// Constants
const GOLD = '#E18731';
const MAX_RETRIES = 2;
const RETRY_DELAY = 1000;

// Skeleton Loader Component
const SkeletonPulse = ({ style }) => {
  const opacity = useRef(new Animated.Value(0.3)).current;
  const animation = useRef(null);

  useEffect(() => {
    animation.current = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    );
    animation.current.start();

    return () => {
      if (animation.current) {
        animation.current.stop();
        opacity.stopAnimation();
      }
    };
  }, [opacity]);

  return (
    <Animated.View
      style={[{ opacity }, style, { backgroundColor: '#E1E9EE' }]}
    />
  );
};

const HeaderSkeleton = () => (
  <View style={styles.header}>
    <SkeletonPulse style={styles.placeholderIcon} />
    <SkeletonPulse style={styles.placeholderTextBig} />
    <SkeletonPulse style={styles.placeholderIcon} />
  </View>
);

const MenuGroupSkeleton = () => (
  <View style={styles.groupContainer}>
    {[1, 2, 3].map((_, index) => (
      <View key={index} style={styles.menuItem}>
        <SkeletonPulse style={styles.placeholderIcon} />
        <SkeletonPulse style={styles.placeholderText} />
        <SkeletonPulse style={styles.placeholderIcon} />
      </View>
    ))}
  </View>
);

const MorePage = () => {
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [isLoading, setIsLoading] = useState(true);

  const menuGroups = [
    [
      { title: 'Contribution History', icon: 'document-text', screen: '../history' },
      { title: 'Nearby Communities', icon: 'location', screen: '../NearbyCommunity' },
      { title: 'My Communities', icon: 'people', screen: '../CommunityScreen' },
    ],
    [
      { title: 'Events', icon: 'calendar', screen: 'EventScreen' },
      { title: 'Campaigns', icon: 'megaphone', screen: '' },
      { title: 'Saved', icon: 'bookmark', screen: '' },
    ],
    [
      { title: 'Payment Method', icon: 'card', screen: '' },
      { title: 'Security', icon: 'lock-closed', screen: '' },
      { title: 'Help Centre', icon: 'help-circle', screen: '' },
    ],
  ];

  // Animations for menu groups
  const menuGroupAnims = useRef(
    menuGroups.map((_, index) => ({
      fade: new Animated.Value(0),
      slide: new Animated.Value(30),
    }))
  ).current;

  // Labels for internationalization
  const labels = {
    title: 'More',
  };

  // Enhanced fetch with retry logic
  const fetchWithToken = async (url, options = {}, retries = MAX_RETRIES) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) {
        throw new Error('No authentication token found. Please log in again.');
      }

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!res.ok) {
        if (res.status === 401 && retries > 0) {
          await AsyncStorage.removeItem('userToken');
          throw new Error('Authentication token expired. Please log in again.');
        }
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await res.json();
        if (!data.success) {
          throw new Error(data.message || 'API request unsuccessful');
        }
        return data;
      } else {
        throw new Error('Invalid response format: Expected JSON');
      }
    } catch (error) {
      if (retries > 0) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY));
        return fetchWithToken(url, options, retries - 1);
      }
      throw error;
    }
  };

  // Fetch joined communities (simplified since dropdown is removed)
  const fetchJoinedCommunities = async () => {
    setIsLoading(true);
    try {
      await fetchWithToken(`${BASE_URL}/communities/joined`);
    } catch (error) {
      console.error('Error fetching communities:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Animate sections
  const animateSections = () => {
    const animations = menuGroupAnims.map((anim, index) =>
      Animated.sequence([
        Animated.delay(index * 300),
        Animated.parallel([
          Animated.timing(anim.fade, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(anim.slide, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
      ])
    );

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      ...animations,
    ]).start();
  };

  // Initialize component
  useEffect(() => {
    fetchJoinedCommunities();
  }, []);

  // Start animations when loading is complete
  useEffect(() => {
    if (!isLoading) {
      animateSections();
    }
  }, [isLoading]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.innerContainer}>
          <HeaderSkeleton />
          <MenuGroupSkeleton />
          <MenuGroupSkeleton />
          <MenuGroupSkeleton />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.innerContainer}>
        <Animated.View style={{ opacity: fadeAnim }}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === 'android' ? 80 : 20 }]}
          >
            <View style={styles.section}>
              <View style={styles.header}>
                <Text style={styles.headerText}>{labels.title}</Text>
              </View>
            </View>
            {menuGroups.map((group, groupIndex) => (
              <Animated.View
                key={groupIndex}
                style={{
                  opacity: menuGroupAnims[groupIndex]?.fade || 0,
                  transform: [{ translateY: menuGroupAnims[groupIndex]?.slide || 30 }],
                }}
              >
                <View style={styles.groupContainer}>
                  {group.map((item, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.menuItem}
                      onPress={() => router.push(item.screen)}
                    >
                      <View style={styles.iconContainer}>
                        <Ionicons name={item.icon} size={20} color="#666" />
                      </View>
                      <Text style={styles.menuText}>{item.title}</Text>
                      <View style={styles.iconContainer}>
                        <Ionicons name="chevron-forward" size={20} color="#666" />
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </Animated.View>
            ))}
          </ScrollView>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  innerContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    backgroundColor: '#fff',
    paddingTop: 0,
  },
  section: {
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    marginBottom: 10,
  },
  headerText: {
    fontSize: 20,
    color: '#222',
    fontFamily: 'GothamBold',
  },
  groupContainer: {
    backgroundColor: '#f5f5f5',
    marginVertical: 8,
    marginHorizontal: 10,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  iconContainer: {
    width: 30,
    alignItems: 'center',
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    fontFamily: 'GothamMedium',
  },
  placeholderIcon: {
    width: 20,
    height: 20,
    backgroundColor: '#E1E9EE',
    borderRadius: 10,
    marginHorizontal: 10,
  },
  placeholderText: {
    flex: 1,
    height: 16,
    backgroundColor: '#E1E9EE',
    borderRadius: 8,
  },
  placeholderTextBig: {
    flex: 1,
    height: 20,
    backgroundColor: '#E1E9EE',
    borderRadius: 8,
    marginHorizontal: 10,
  },
});

export default MorePage;