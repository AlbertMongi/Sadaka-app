// import { Ionicons } from '@expo/vector-icons';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { useRouter } from 'expo-router';
// import { useEffect, useRef, useState } from 'react';
// import {
//   Animated,
//   Modal,
//   SafeAreaView,
//   ScrollView,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
//   Alert,
//   Dimensions,
// } from 'react-native';
// import { BASE_URL } from '../apiConfig';

// const { height } = Dimensions.get('window');
// const GOLD = '#E18731';
// const MAX_RETRIES = 2;
// const RETRY_DELAY = 1000;

// // Skeleton Pulse
// const SkeletonPulse = ({ style }) => {
//   const opacity = useRef(new Animated.Value(0.3)).current;
//   const animation = useRef(null);

//   useEffect(() => {
//     animation.current = Animated.loop(
//       Animated.sequence([
//         Animated.timing(opacity, { toValue: 1, duration: 600, useNativeDriver: true }),
//         Animated.timing(opacity, { toValue: 0.3, duration: 600, useNativeDriver: true }),
//       ])
//     );
//     animation.current.start();
//     return () => animation.current?.stop();
//   }, [opacity]);

//   return <Animated.View style={[{ opacity }, style, { backgroundColor: '#E5E7EB' }]} />;
// };

// const HeaderSkeleton = () => (
//   <View style={styles.fixedHeader}>
//     <SkeletonPulse style={styles.placeholderTextBig} />
//   </View>
// );

// const MenuGroupSkeleton = () => (
//   <View style={styles.groupContainer}>
//     {[1, 2, 3].map((_, i) => (
//       <View key={i} style={styles.menuItem}>
//         <SkeletonPulse style={styles.placeholderIcon} />
//         <SkeletonPulse style={styles.placeholderText} />
//         <SkeletonPulse style={styles.placeholderIcon} />
//       </View>
//     ))}
//   </View>
// );

// const MorePage = () => {
//   const router = useRouter();
//   const fadeAnim = useRef(new Animated.Value(0)).current;
//   const [isLoading, setIsLoading] = useState(true);
//   const [themeModalVisible, setThemeModalVisible] = useState(false);
//   const slideAnim = useRef(new Animated.Value(height)).current;

//   const menuGroups = [
//     [
//       { title: 'Contribution History', icon: 'document-text-outline', screen: '../history' },
//       { title: 'Nearby Communities', icon: 'location-outline', screen: '../NearbyCommunity' },
//       { title: 'My Communities', icon: 'people-outline', screen: '../CommunityScreen' },
//     ],
//     [
//       { title: 'Events', icon: 'calendar-outline', screen: 'EventScreen' },
//       { title: 'Campaigns', icon: 'megaphone-outline', screen: '../campaigns' },
//       { title: 'Saved', icon: 'bookmark-outline', screen: '../saved' },
//     ],
//     [
//       { title: 'Payment Method', icon: 'card-outline', screen: '' },
//       { title: 'Security', icon: 'lock-closed-outline', screen: '' },
//       { title: 'Help Centre', icon: 'help-circle-outline', screen: '../HelpCentre' },
//     ],
//     [
//       { title: 'Change Language', icon: 'globe-outline', screen: '' },
//       { title: 'Themes', icon: 'color-palette-outline', screen: null, onPress: () => setThemeModalVisible(true) },
//       { title: 'Privacy & Policy', icon: 'shield-checkmark-outline', screen: '' },
//     ],
//   ];

//   const menuGroupAnims = useRef(
//     menuGroups.map(() => ({
//       fade: new Animated.Value(0),
//       slide: new Animated.Value(20),
//     }))
//   ).current;

//   const fetchWithToken = async (url, options = {}, retries = MAX_RETRIES) => {
//     try {
//       const token = await AsyncStorage.getItem('userToken');
//       if (!token) throw new Error('No token');

//       const res = await fetch(url, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//           'Content-Type': 'application/json',
//           ...options.headers,
//         },
//         ...options,
//       });

//       if (!res.ok) {
//         if (res.status === 401 && retries > 0) {
//           await AsyncStorage.removeItem('userToken');
//           throw new Error('Session expired');
//         }
//         throw new Error(`HTTP ${res.status}`);
//       }

//       const contentType = res.headers.get('content-type');
//       if (contentType?.includes('application/json')) {
//         const data = await res.json();
//         if (!data.success) throw new Error(data.message || 'Failed');
//         return data;
//       } else {
//         throw new Error('Expected JSON');
//       }
//     } catch (error) {
//       if (retries > 0) {
//         await new Promise((r) => setTimeout(r, RETRY_DELAY));
//         return fetchWithToken(url, options, retries - 1);
//       }
//       throw error;
//     }
//   };

//   const fetchJoinedCommunities = async () => {
//     setIsLoading(true);
//     try {
//       await fetchWithToken(`${BASE_URL}/communities/joined`);
//     } catch (error) {
//       console.error('Error:', error);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const animateSections = () => {
//     const animations = menuGroupAnims.map((anim, i) =>
//       Animated.sequence([
//         Animated.delay(i * 100),
//         Animated.parallel([
//           Animated.timing(anim.fade, { toValue: 1, duration: 400, useNativeDriver: true }),
//           Animated.timing(anim.slide, { toValue: 0, duration: 400, useNativeDriver: true }),
//         ]),
//       ])
//     );

//     Animated.parallel([
//       Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
//       ...animations,
//     ]).start();
//   };

//   useEffect(() => {
//     fetchJoinedCommunities();
//   }, []);

//   useEffect(() => {
//     if (!isLoading) animateSections();
//   }, [isLoading]);

//   const handleLogout = async () => {
//     Alert.alert(
//       'Logout',
//       'Are you sure you want to log out?',
//       [
//         { text: 'Cancel', style: 'cancel' },
//         {
//           text: 'Logout',
//           style: 'destructive',
//           onPress: async () => {
//             await AsyncStorage.removeItem('userToken');
//             router.replace('/login');
//           },
//         },
//       ]
//     );
//   };

//   const openThemeModal = () => {
//     setThemeModalVisible(true);
//     Animated.timing(slideAnim, {
//       toValue: 0,
//       duration: 300,
//       useNativeDriver: true,
//     }).start();
//   };

//   const closeThemeModal = () => {
//     Animated.timing(slideAnim, {
//       toValue: height,
//       duration: 300,
//       useNativeDriver: true,
//     }).start(() => setThemeModalVisible(false));
//   };

//   if (isLoading) {
//     return (
//       <SafeAreaView style={styles.safeArea}>
//         <HeaderSkeleton />
//         <ScrollView style={styles.scrollView}>
//           <MenuGroupSkeleton />
//           <MenuGroupSkeleton />
//           <MenuGroupSkeleton />
//           <MenuGroupSkeleton />
//         </ScrollView>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.safeArea}>
//       {/* Fixed Header */}
//       <View style={styles.fixedHeader}>
//         <Text style={styles.headerText}>More</Text>
//       </View>

//       {/* Scrollable Content */}
//       <Animated.View style={{ opacity: fadeAnim, flex: 1 }}>
//         <ScrollView
//           showsVerticalScrollIndicator={false}
//           contentContainerStyle={styles.scrollContent}
//         >
//           {/* Menu Groups */}
//           {menuGroups.map((group, groupIndex) => (
//             <Animated.View
//               key={groupIndex}
//               style={{
//                 opacity: menuGroupAnims[groupIndex].fade,
//                 transform: [{ translateY: menuGroupAnims[groupIndex].slide }],
//                 marginBottom: 20,
//               }}
//             >
//               <View style={styles.groupContainer}>
//                 {group.map((item, index) => (
//                   <TouchableOpacity
//                     key={index}
//                     style={[
//                       styles.menuItem,
//                       index === group.length - 1 && styles.lastMenuItem,
//                     ]}
//                     onPress={() => {
//                       if (item.onPress) item.onPress();
//                       else if (item.screen) router.push(item.screen);
//                     }}
//                     disabled={!item.screen && !item.onPress}
//                   >
//                     {/* Left Icon - Perfectly centered with text */}
//                     <View style={styles.iconWrapper}>
//                       <Ionicons name={item.icon} size={22} color={GOLD} />
//                     </View>

//                     {/* Title - Same line */}
//                     <View style={styles.textContainer}>
//                       <Text style={styles.menuTitle}>{item.title}</Text>
//                     </View>

//                     {/* Right Chevron */}
//                     <View style={styles.chevronWrapper}>
//                       <Ionicons name="chevron-forward" size={20} color="#666" />
//                     </View>
//                   </TouchableOpacity>
//                 ))}
//               </View>
//             </Animated.View>
//           ))}

//           {/* Logout Button */}
//           <View style={styles.logoutSection}>
//             <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
//               <Ionicons name="log-out-outline" size={22} color="#fff" />
//               <Text style={styles.logoutText}>Log Out</Text>
//             </TouchableOpacity>
//           </View>

//           <View style={{ height: 40 }} />
//         </ScrollView>
//       </Animated.View>

//       {/* Theme Modal */}
//       <Modal transparent visible={themeModalVisible} onRequestClose={closeThemeModal}>
//         <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={closeThemeModal}>
//           <Animated.View style={[styles.modalContent, { transform: [{ translateY: slideAnim }] }]}>
//             <View style={styles.modalHandle} />
//             <Text style={styles.modalTitle}>Choose Theme</Text>
//             {['Light', 'Dark', 'System'].map((theme) => (
//               <TouchableOpacity
//                 key={theme}
//                 style={styles.themeOption}
//                 onPress={() => {
//                   Alert.alert('Theme', `${theme} selected`);
//                   closeThemeModal();
//                 }}
//               >
//                 <Text style={styles.themeText}>{theme}</Text>
//                 <Ionicons name="checkmark" size={20} color={GOLD} />
//               </TouchableOpacity>
//             ))}
//           </Animated.View>
//         </TouchableOpacity>
//       </Modal>
//     </SafeAreaView>
//   );
// };

// const styles = StyleSheet.create({
//   safeArea: {
//     flex: 1,
//     backgroundColor: '#fff',
//   },
//   fixedHeader: {
//     paddingVertical: 12,
//     justifyContent: 'center',
//     alignItems: 'center',
    
//   },
//   headerText: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     color: '#222',
//     fontFamily: 'GothamBold',
//   },
//   scrollView: {
//     flex: 1,
//   },
//   scrollContent: {
//     padding: 16,
//   },
//   groupContainer: {
//     backgroundColor: '#fff',
//     borderRadius: 12,
//     overflow: 'hidden',
//     elevation: 2,
//   },
//   menuItem: {
//     flexDirection: 'row',
//     alignItems: 'center',      // ← Perfect vertical centering
//     justifyContent: 'flex-start',
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     borderBottomWidth: 1,
//     borderBottomColor: '#EEE',
//   },
//   lastMenuItem: {
//     borderBottomWidth: 0,
//   },
//   iconWrapper: {
//     width: 36,
//     alignItems: 'center',
//     justifyContent: 'center',  // ← Centers icon in its space
//   },
//   textContainer: {
//     flex: 1,
//     marginLeft: 12,
//   },
//   menuTitle: {
//     fontSize: 15,
//     color: '#222',
//     fontFamily: 'GothamMedium',
//   },
//   chevronWrapper: {
//     width: 36,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   logoutSection: {
//     marginTop: 20,
//   },
//   logoutButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: GOLD,
//     paddingVertical: 16,
//     borderRadius: 16,
//     elevation: 2,
//   },
//   logoutText: {
//     color: '#fff',
//     fontSize: 16,
//     fontWeight: '600',
//     marginLeft: 8,
//     fontFamily: 'GothamBold',
//   },

//   // Modal
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0,0,0,0.5)',
//     justifyContent: 'flex-end',
//   },
//   modalContent: {
//     backgroundColor: '#fff',
//     borderTopLeftRadius: 20,
//     borderTopRightRadius: 20,
//     paddingTop: 12,
//     paddingHorizontal: 20,
//     paddingBottom: 40,
//   },
//   modalHandle: {
//     width: 40,
//     height: 5,
//     backgroundColor: '#DDD',
//     borderRadius: 3,
//     alignSelf: 'center',
//     marginBottom: 16,
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontFamily: 'GothamBold',
//     color: '#222',
//     marginBottom: 16,
//   },
//   themeOption: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     paddingVertical: 14,
//     borderBottomWidth: 1,
//     borderBottomColor: '#EEE',
//   },
//   themeText: {
//     fontSize: 16,
//     color: '#222',
//     fontFamily: 'GothamMedium',
//   },

//   // Skeleton
//   placeholderIcon: {
//     width: 22,
//     height: 22,
//     borderRadius: 11,
//   },
//   placeholderText: {
//     flex: 1,
//     height: 16,
//     borderRadius: 8,
//   },
//   placeholderTextBig: {
//     height: 28,
//     width: '40%',
//     borderRadius: 14,
//     alignSelf: 'center',
//   },
// });

// export default MorePage;


import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
  Dimensions,
} from 'react-native';
import { BASE_URL } from '../apiConfig';

const { height } = Dimensions.get('window');
const GOLD = '#E18731';
const MAX_RETRIES = 2;
const RETRY_DELAY = 1000;

const MorePage = () => {
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [themeModalVisible, setThemeModalVisible] = useState(false);
  const slideAnim = useRef(new Animated.Value(height)).current;

  const menuGroups = [
    [
      { title: 'Contribution History', icon: 'document-text-outline', screen: '../history' },
      { title: 'Nearby Communities', icon: 'location-outline', screen: '../NearbyCommunity' },
      { title: 'My Communities', icon: 'people-outline', screen: '../CommunityScreen' },
    ],
    [
      { title: 'Events', icon: 'calendar-outline', screen: 'EventScreen' },
      { title: 'Campaigns', icon: 'megaphone-outline', screen: '../campaigns' },
      { title: 'Saved', icon: 'bookmark-outline', screen: '../saved' },
    ],
    [
      { title: 'Payment Method', icon: 'card-outline', screen: '' },
      { title: 'Security', icon: 'lock-closed-outline', screen: '' },
      { title: 'Help Centre', icon: 'help-circle-outline', screen: '../HelpCentre' },
    ],
    [
      { title: 'Change Language', icon: 'globe-outline', screen: '' },
      { title: 'Themes', icon: 'color-palette-outline', screen: null, onPress: () => setThemeModalVisible(true) },
      { title: 'Privacy & Policy', icon: 'shield-checkmark-outline', screen: '' },
    ],
  ];

  const menuGroupAnims = useRef(
    menuGroups.map(() => ({
      fade: new Animated.Value(0),
      slide: new Animated.Value(20),
    }))
  ).current;

  const fetchWithToken = async (url, options = {}, retries = MAX_RETRIES) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) throw new Error('No token');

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
          throw new Error('Session expired');
        }
        throw new Error(`HTTP ${res.status}`);
      }

      const contentType = res.headers.get('content-type');
      if (contentType?.includes('application/json')) {
        const data = await res.json();
        if (!data.success) throw new Error(data.message || 'Failed');
        return data;
      } else {
        throw new Error('Expected JSON');
      }
    } catch (error) {
      if (retries > 0) {
        await new Promise((r) => setTimeout(r, RETRY_DELAY));
        return fetchWithToken(url, options, retries - 1);
      }
      throw error;
    }
  };

  const fetchJoinedCommunities = async () => {
    try {
      await fetchWithToken(`${BASE_URL}/communities/joined`);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const animateSections = () => {
    const animations = menuGroupAnims.map((anim, i) =>
      Animated.sequence([
        Animated.delay(i * 100),
        Animated.parallel([
          Animated.timing(anim.fade, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(anim.slide, { toValue: 0, duration: 400, useNativeDriver: true }),
        ]),
      ])
    );

    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      ...animations,
    ]).start();
  };

  useEffect(() => {
    fetchJoinedCommunities().then(() => animateSections());
  }, []);

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem('userToken');
            router.replace('/login');
          },
        },
      ]
    );
  };

  const openThemeModal = () => {
    setThemeModalVisible(true);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const closeThemeModal = () => {
    Animated.timing(slideAnim, {
      toValue: height,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setThemeModalVisible(false));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Fixed Header */}
      <View style={styles.fixedHeader}>
        <Text style={styles.headerText}>More</Text>
      </View>

      {/* Scrollable Content */}
      <Animated.View style={{ opacity: fadeAnim, flex: 1 }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Menu Groups */}
          {menuGroups.map((group, groupIndex) => (
            <Animated.View
              key={groupIndex}
              style={{
                opacity: menuGroupAnims[groupIndex].fade,
                transform: [{ translateY: menuGroupAnims[groupIndex].slide }],
                marginBottom: 20,
              }}
            >
              <View style={styles.groupContainer}>
                {group.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.menuItem,
                      index === group.length - 1 && styles.lastMenuItem,
                    ]}
                    onPress={() => {
                      if (item.onPress) item.onPress();
                      else if (item.screen) router.push(item.screen);
                    }}
                    disabled={!item.screen && !item.onPress}
                  >
                    <View style={styles.iconWrapper}>
                      <Ionicons name={item.icon} size={22} color={GOLD} />
                    </View>
                    <View style={styles.textContainer}>
                      <Text style={styles.menuTitle}>{item.title}</Text>
                    </View>
                    <View style={styles.chevronWrapper}>
                      <Ionicons name="chevron-forward" size={20} color="#666" />
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </Animated.View>
          ))}

          {/* Logout Button */}
          <View style={styles.logoutSection}>
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={22} color="#fff" />
              <Text style={styles.logoutText}>Log Out</Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </Animated.View>

      {/* Theme Modal */}
      <Modal transparent visible={themeModalVisible} onRequestClose={closeThemeModal}>
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={closeThemeModal}>
          <Animated.View style={[styles.modalContent, { transform: [{ translateY: slideAnim }] }]}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Choose Theme</Text>
            {['Light', 'Dark', 'System'].map((theme) => (
              <TouchableOpacity
                key={theme}
                style={styles.themeOption}
                onPress={() => {
                  Alert.alert('Theme', `${theme} selected`);
                  closeThemeModal();
                }}
              >
                <Text style={styles.themeText}>{theme}</Text>
                <Ionicons name="checkmark" size={20} color={GOLD} />
              </TouchableOpacity>
            ))}
          </Animated.View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  fixedHeader: {
    paddingVertical: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#222',
    fontFamily: 'GothamBold',
  },
  scrollContent: { padding: 16 },
  groupContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  lastMenuItem: { borderBottomWidth: 0 },
  iconWrapper: { width: 36, alignItems: 'center', justifyContent: 'center' },
  textContainer: { flex: 1, marginLeft: 12 },
  menuTitle: { fontSize: 15, color: '#222', fontFamily: 'GothamMedium' },
  chevronWrapper: { width: 36, alignItems: 'center', justifyContent: 'center' },
  logoutSection: { marginTop: 20 },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: GOLD,
    paddingVertical: 16,
    borderRadius: 16,
    elevation: 2,
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
    fontFamily: 'GothamBold',
  },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 12,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  modalHandle: {
    width: 40,
    height: 5,
    backgroundColor: '#DDD',
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: 'GothamBold',
    color: '#222',
    marginBottom: 16,
  },
  themeOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  themeText: { fontSize: 16, color: '#222', fontFamily: 'GothamMedium' },
});

export default MorePage;
