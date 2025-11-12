// import React, { useEffect, useState, useRef } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   FlatList,
//   Image,
//   StyleSheet,
//   TouchableOpacity,
//   SafeAreaView,
//   KeyboardAvoidingView,
//   Platform,
//   ActivityIndicator,
//   Animated,
//   Alert,
//   RefreshControl,
// } from 'react-native';
// import { Ionicons } from '@expo/vector-icons';
// import { useNavigation } from '@react-navigation/native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { BASE_URL } from '../apiConfig';

// const GOLD = '#E18731';

// function formatDate(dateString) {
//   const dateObj = new Date(dateString);
//   const day = dateObj.getDate().toString().padStart(2, '0');
//   const month = dateObj.toLocaleString('default', { month: 'short' });
//   const hours = dateObj.getHours();
//   const minutes = dateObj.getMinutes().toString().padStart(2, '0');
//   const ampm = hours >= 12 ? 'PM' : 'AM';
//   const hour12 = hours % 12 === 0 ? 12 : hours % 12;
//   const time = `${hour12.toString()}:${minutes} ${ampm}`;
//   return { day, month, time };
// }

// export default function EventsScreen() {
//   const navigation = useNavigation();
//   const [searchTerm, setSearchTerm] = useState('');
//   const [activeTab, setActiveTab] = useState('my');
//   const [allEvents, setAllEvents] = useState([]);
//   const [myEvents, setMyEvents] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const fadeAnim = useRef(new Animated.Value(0)).current;
//   const slideAnim = useRef(new Animated.Value(50)).current;
//   const eventAnims = useRef([]);
//   const [error, setError] = useState(null);
//   const [token, setToken] = useState(null);

//   const fetchAllEvents = async (savedToken) => {
//     try {
//       if (!savedToken) {
//         throw new Error('No token found');
//       }
//       const storedCommunityId = await AsyncStorage.getItem('selectedCommunityId');
//       // Construct URL without communityId if it is null or undefined
//       const url = storedCommunityId
//         ? `${BASE_URL}/events/user/${storedCommunityId}`
//         : `${BASE_URL}/events/user/`;
//       const response = await fetch(url, {
//         headers: {
//           Authorization: `Bearer ${savedToken}`,
//         },
//       });
//       const json = await response.json();

//       if (json.success && Array.isArray(json.data)) {
//         const enriched = json.data.map((evt) => {
//           const { day, month, time } = formatDate(evt.eventDate);
//           const locationText = `${evt.street}, ${evt.district}, ${evt.region}`;
//           return {
//             id: evt.id,
//             title: evt.name,
//             description: evt.description,
//             location: locationText,
//             day,
//             month,
//             time,
//             image:
//               evt.imageUrl ||
//               'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTb_oySS2-AZYC97VkAwMB1NKY1Wm1qHy_CeQ&s',
//           };
//         });
//         setAllEvents(enriched);
//         return enriched;
//       } else {
//         console.error('Invalid API response for all events:', json);
        
//         setError('No events yet. Join a community to discover fellowships, worship nights, and special services near you.');
//         return [];
//       }
//     } catch (err) {
//       console.error('Fetch all events error:', err);
//       setError('Failed to fetch all events');
//       return [];
//     }
//   };

//   const fetchMyEvents = async (savedToken) => {
//     try {
//       if (!savedToken) {
//         throw new Error('No token found');
//       }
//       const storedCommunityId = await AsyncStorage.getItem('selectedCommunityId');
//       // Construct URL without communityId if it is null or undefined
//       const url = storedCommunityId
//         ? `${BASE_URL}/events/confirmed/${storedCommunityId}`
//         : `${BASE_URL}/events/confirmed/`;
//       const response = await fetch(url, {
//         headers: {
//           Authorization: `Bearer ${savedToken}`,
//         },
//       });
//       const json = await response.json();

//       if (json.success && Array.isArray(json.data)) {
//         const enriched = json.data.map((evt) => {
//           const { day, month, time } = formatDate(evt.eventDate);
//           const locationText = `${evt.street}, ${evt.district}, ${evt.region}`;
//           return {
//             id: evt.id,
//             title: evt.name,
//             description: evt.description,
//             location: locationText,
//             day,
//             month,
//             time,
//             image:
//               evt.imageUrl ||
//               'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTb_oySS2-AZYC97VkAwMB1NKY1Wm1qHy_CeQ&s',
//           };
//         });
//         setMyEvents(enriched);
//         return enriched;
//       } else {
//         console.error('Invalid API response for my events:', json);
//         setError('Invalid response from server');
//         return [];
//       }
//     } catch (err) {
//       console.error('Fetch my events error:', err);
//       setError('Failed to fetch my events');
//       return [];
//     }
//   };

//   const fetchEvents = async () => {
//     setLoading(true);
//     try {
//       const savedToken = await AsyncStorage.getItem('userToken');
//       setToken(savedToken);
//       if (!savedToken) {
//         throw new Error('No token found');
//       }

//       const [allEventsData, myEventsData] = await Promise.all([
//         fetchAllEvents(savedToken),
//         fetchMyEvents(savedToken),
//       ]);
//       eventAnims.current = [...allEventsData, ...myEventsData].map(() => ({
//         fade: new Animated.Value(0),
//         slide: new Animated.Value(30),
//         vowButton: new Animated.Value(1),
//       }));
//       animateEvents();
//     } catch (err) {
//       console.error('Fetch events error:', err);
//       setError('Failed to fetch events');
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   };

//   useEffect(() => {
//     fetchEvents();
//     Animated.parallel([
//       Animated.timing(fadeAnim, {
//         toValue: 1,
//         duration: 800,
//         useNativeDriver: true,
//       }),
//       Animated.timing(slideAnim, {
//         toValue: 0,
//         duration: 800,
//         useNativeDriver: true,
//       }),
//     ]).start();
//   }, []);

//   const animateEvents = () => {
//     const animations = eventAnims.current.map((anim, index) =>
//       Animated.sequence([
//         Animated.delay(index * 300),
//         Animated.parallel([
//           Animated.timing(anim.fade, {
//             toValue: 1,
//             duration: 500,
//             useNativeDriver: true,
//           }),
//           Animated.timing(anim.slide, {
//             toValue: 0,
//             duration: 500,
//             useNativeDriver: true,
//           }),
//         ]),
//       ])
//     );
//     Animated.parallel(animations).start();
//   };

//   const filteredMyEvents = myEvents.filter((evt) =>
//     `${evt.title} ${evt.description} ${evt.location}`
//       .toLowerCase()
//       .includes(searchTerm.toLowerCase())
//   );
//   const filteredAllEvents = allEvents.filter((evt) =>
//     `${evt.title} ${evt.description} ${evt.location}`
//       .toLowerCase()
//       .includes(searchTerm.toLowerCase())
//   );

//   const handleTabPress = (tab) => {
//     setActiveTab(tab);
//     eventAnims.current.forEach((anim) => {
//       anim.fade.setValue(0);
//       anim.slide.setValue(30);
//     });
//     animateEvents();
//   };

//   const handleMakeVow = async (event, index) => {
//     Animated.sequence([
//       Animated.timing(eventAnims.current[index].vowButton, {
//         toValue: 0.9,
//         duration: 100,
//         useNativeDriver: true,
//       }),
//       Animated.timing(eventAnims.current[index].vowButton, {
//         toValue: 1,
//         duration: 100,
//         useNativeDriver: true,
//       }),
//     ]).start();

//     const vow = {
//       event_title: event.title,
//       event_date: `${event.day} ${event.month} ${event.time}`,
//       timestamp: new Date().toISOString(),
//     };

//     try {
//       const existingVows = await AsyncStorage.getItem('userEventVows');
//       const vows = existingVows ? JSON.parse(existingVows) : [];
//       vows.push(vow);
//       await AsyncStorage.setItem('userEventVows', JSON.stringify(vows));
//       Alert.alert(
//         'Vow Saved',
//         `Your vow for "${event.title}" has been saved.`
//       );
//     } catch (error) {
//       console.error('Error saving vow:', error);
//       Alert.alert('Error', 'Failed to save vow.');
//     }
//   };

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchEvents();
//   };

//   const renderEventCard = ({ item, index }) => (
//     <Animated.View
//       style={{
//         opacity: eventAnims.current[index]?.fade || 0,
//         transform: [{ translateY: eventAnims.current[index]?.slide || 30 }],
//       }}
//     >
//       <TouchableOpacity
//         style={styles.card}
//         activeOpacity={0.9}
//         onPress={() => navigation.navigate('EventDetailScreen', { id: item.id })}
//       >
//         <View style={styles.imageWrapper}>
//           <Image source={{ uri: item.image }} style={styles.image} />
//           <View style={styles.dateBadge}>
//             <Text style={styles.dateDay}>{item.day}</Text>
//             <Text style={styles.dateMonth}>{item.month}</Text>
//           </View>
//         </View>
//         <View style={styles.info}>
//           <Text style={styles.title}>{item.title}</Text>
//           <Text style={styles.dateInline}>{item.time}</Text>
//           <Text style={styles.location} numberOfLines={2}>
//             {item.location}
//           </Text>
//           {/* <Animated.View style={{ transform: [{ scale: eventAnims.current[index]?.vowButton || 1 }] }}>
//             <TouchableOpacity
//               style={styles.vowButton}
//               onPress={() => handleMakeVow(item, index)}
//             >
//               <Text style={styles.vowButtonText}>Make a Vow</Text>
//             </TouchableOpacity>
//           </Animated.View> */}
//         </View>
//       </TouchableOpacity>
//     </Animated.View>
//   );

//   const renderSkeletonCard = () => (
//     <View style={styles.card}>
//       <View style={styles.imageWrapper}>
//         <View style={[styles.image, { backgroundColor: '#e5e7eb' }]} />
//         <View style={styles.dateBadge}>
//           <View style={{ width: 20, height: 14, backgroundColor: '#e5e7eb', borderRadius: 2 }} />
//           <View style={{ width: 30, height: 10, backgroundColor: '#e5e7eb', borderRadius: 2, marginTop: 2 }} />
//         </View>
//       </View>
//       <View style={styles.info}>
//         <View style={{ width: '60%', height: 14, backgroundColor: '#e5e7eb', borderRadius: 4, marginBottom: 4 }} />
//         <View style={{ width: '40%', height: 12, backgroundColor: '#e5e7eb', borderRadius: 4, marginBottom: 2 }} />
//         <View style={{ width: '80%', height: 11, backgroundColor: '#e5e7eb', borderRadius: 4 }} />
//       </View>
//     </View>
//   );

//   return (
//     <SafeAreaView style={styles.safeContainer}>
//       <KeyboardAvoidingView
//         style={{ flex: 1 }}
//         behavior={Platform.OS === 'ios' ? 'padding' : undefined}
//       >
//         <Animated.View style={[styles.container, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
//           {/* Header */}
//           <Animated.View style={{ opacity: fadeAnim }}>
//             <View style={styles.header}>
//               <TouchableOpacity>
//               </TouchableOpacity>
//               <Text style={styles.headerText}>Events</Text>
//               <TouchableOpacity
//                 onPress={() => navigation.navigate('notification')}
//                 style={styles.iconButton}
//               >
//               </TouchableOpacity>
//             </View>
//           </Animated.View>

//           {/* Search */}
//           <Animated.View style={{ opacity: fadeAnim }}>
//             <View style={styles.searchContainer}>
//               <Ionicons name="search" size={18} color="#999" style={styles.searchIcon} />
//               <TextInput
//                 placeholder="Search for an event"
//                 placeholderTextColor="#999"
//                 value={searchTerm}
//                 onChangeText={setSearchTerm}
//                 style={styles.searchInput}
//                 clearButtonMode="while-editing"
//               />
//             </View>
//           </Animated.View>

//           {/* Tabs */}
//           <Animated.View style={{ opacity: fadeAnim }}>
//             <View style={styles.tabs}>
//               <TouchableOpacity onPress={() => handleTabPress('my')}>
//                 <Text
//                   style={[styles.tabText, activeTab === 'my' ? styles.activeTab : styles.inactiveTab]}
//                 >
//                   My Events
//                 </Text>
//               </TouchableOpacity>
//               <TouchableOpacity onPress={() => handleTabPress('all')}>
//                 <Text
//                   style={[styles.tabText, activeTab === 'all' ? styles.activeTab : styles.inactiveTab]}
//                 >
//                   All Events
//                 </Text>
//               </TouchableOpacity>
//             </View>
//           </Animated.View>

//           {/* Event List */}
//           <View style={{ flex: 1 }}>
//             {loading ? (
//               <FlatList
//                 data={[1, 2, 3]} // Render 3 skeleton cards
//                 keyExtractor={(item) => `skeleton-${item}`}
//                 showsVerticalScrollIndicator={false}
//                 contentContainerStyle={{ paddingBottom: 40, paddingTop: 8 }}
//                 renderItem={renderSkeletonCard}
//               />
//             ) : error ? (
//               <View style={styles.errorContainer}>
//                 <Text style={styles.errorText}>{error}</Text>
//                 <TouchableOpacity onPress={onRefresh} style={styles.retryButton}>
//                   <Text style={styles.retryButtonText}>Retry</Text>
//                 </TouchableOpacity>
//               </View>
              
//             ) : (
//               <View style={{ flex: 1 }}>
//                 {activeTab === 'my' ? (
//                   <FlatList
//                     data={filteredMyEvents}
//                     keyExtractor={(item) => item.id.toString()}
//                     showsVerticalScrollIndicator={false}
//                     contentContainerStyle={{ paddingBottom: 40, paddingTop: 8 }}
//                     ListEmptyComponent={<Text style={styles.noResults}>No events yet. Join a community to discover fellowships, worship nights, and special services near you.</Text>}
//                     renderItem={renderEventCard}
//                     refreshControl={
//                       <RefreshControl
//                         refreshing={refreshing}
//                         onRefresh={onRefresh}
//                         tintColor={GOLD}
//                         colors={[GOLD]}
//                       />
//                     }
//                   />
//                 ) : (
//                   <FlatList
//                     data={filteredAllEvents}
//                     keyExtractor={(item) => item.id.toString()}
//                     showsVerticalScrollIndicator={false}
//                     contentContainerStyle={{ paddingBottom: 40, paddingTop: 8 }}
//                     ListEmptyComponent={<Text style={styles.noResults}>No events yet. Join a community to discover fellowships, worship nights, and special services near you.</Text>}
//                     renderItem={renderEventCard}
//                     refreshControl={
//                       <RefreshControl
//                         refreshing={refreshing}
//                         onRefresh={onRefresh}
//                         tintColor={GOLD}
//                         colors={[GOLD]}
//                       />
//                     }
//                   />
//                 )}
//               </View>
//             )}
//           </View>
//         </Animated.View>
//       </KeyboardAvoidingView>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   safeContainer: { flex: 1, backgroundColor: '#fff' },
//   container: { flex: 1, paddingHorizontal: 16, paddingTop: Platform.OS === 'ios' ? -100 : 30 },
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     marginBottom: 16,
//   },
//   headerText: { 
//     fontSize: 18, 
//     color: '#222', 
//     fontFamily: 'GothamBold',
//   },
//   iconButton: { padding: 6 },
//   searchContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#FAFAFA',
//     borderRadius: 12,
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderWidth: 1,
//     borderColor: GOLD,
//     marginBottom: 12,
//   },
//   searchIcon: { marginRight: 8 },
//   searchInput: { 
//     flex: 1, 
//     fontSize: 14, 
//     color: '#222', 
//     paddingVertical: 0, 
//     fontFamily: 'GothamRegular',
//   },
//   tabs: { flexDirection: 'row', justifyContent: 'center', marginBottom: 10 },
//   tabText: { 
//     fontSize: 14, 
//     marginHorizontal: 16, 
//     fontFamily: 'GothamMedium',
//   },
//   activeTab: { color: GOLD, borderBottomWidth: 2, borderColor: GOLD, paddingBottom: 4 },
//   inactiveTab: { color: '#888', paddingBottom: 4 },
//   noResults: { 
//     textAlign: 'center', 
//     marginTop: 28, 
//     color: '#999', 
//     fontSize: 13, 
//     fontFamily: 'GothamRegular',
//   },
//   card: {
//     flexDirection: 'row',
//     backgroundColor: '#fff',
//     borderRadius: 12,
//     padding: 12,
//     marginBottom: 14,
//     alignItems: 'center',
//   },
//   imageWrapper: {
//     width: 110,
//     height: 80,
//     borderRadius: 8,
//     overflow: 'hidden',
//     marginRight: 16,
//     position: 'relative',
//   },
//   image: {
//     width: '100%',
//     height: '100%',
//   },
//   dateBadge: {
//     position: 'absolute',
//     bottom: 6,
//     left: 6,
//     backgroundColor: '#000000cc',
//     paddingVertical: 2,
//     paddingHorizontal: 6,
//     borderRadius: 4,
//     alignItems: 'center',
//   },
//   dateDay: {
//     color: '#fff',
//     fontSize: 14,
//     textAlign: 'center',
//     fontFamily: 'GothamBold',
//   },
//   dateMonth: {
//     color: '#fff',
//     fontSize: 10,
//     textAlign: 'center',
//     textTransform: 'uppercase',
//     marginTop: 0,
//     fontFamily: 'GothamBold',
//   },
//   info: {
//     flex: 1,
//   },
//   title: {
//     fontSize: 14,
//     color: '#1c1414',
//     marginBottom: 4,
//     fontFamily: 'GothamMedium',
//   },
//   dateInline: {
//     color: GOLD,
//     fontSize: 12,
//     marginBottom: 2,
//     fontFamily: 'GothamBold',
//   },
//   location: {
//     fontSize: 11,
//     color: '#777',
//     fontFamily: 'GothamRegular',
//   },
//   vowButton: {
//     marginTop: 6,
//     backgroundColor: GOLD,
//     paddingVertical: 6,
//     paddingHorizontal: 12,
//     borderRadius: 6,
//     alignSelf: 'flex-start',
//   },
//   vowButtonText: {
//     color: '#fff',
//     fontSize: 12,
//     textAlign: 'center',
//     fontFamily: 'GothamBold',
//   },
//   errorContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   errorText: {
//     fontSize: 16,
//     color: '#ff3333',
//     marginBottom: 16,
//     fontFamily: 'GothamRegular',
//   },
//   retryButton: {
//     backgroundColor: GOLD,
//     paddingVertical: 10,
//     paddingHorizontal: 20,
//     borderRadius: 8,
//   },
//   retryButtonText: {
//     color: '#fff',
//     fontSize: 14,
//     fontFamily: 'GothamBold',
//   },
// });

import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  Platform,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { BASE_URL } from '../apiConfig';

// Constants
const { width, height } = Dimensions.get('window');
const GOLD = '#E18731';
const FALLBACK_IMAGE = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTb_oySS2-AZYC97VkAwMB1NKY1Wm1qHy_CeQ&s';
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

const ScriptureSkeleton = () => (
  <View style={styles.scriptureContainer}>
    <SkeletonPulse style={[styles.smallImageContainer, { marginRight: 12 }]} />
    <View style={styles.wordCard}>
      <SkeletonPulse style={[styles.wordImage, { borderRadius: 10 }]} />
    </View>
  </View>
);

const SermonsSkeleton = () => (
  <View style={{ paddingHorizontal: 16, marginTop: 4 }}>
    <FlatList
      data={[1, 2, 3]}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyExtractor={(item, index) => index.toString()}
      renderItem={() => (
        <SkeletonPulse
          style={[styles.sermonItemSkeleton, { marginRight: 12 }]}
        />
      )}
    />
  </View>
);

const ChurchActivitySkeleton = () => (
  <View style={{ paddingHorizontal: 16, marginTop: 4 }}>
    {[1, 2].map((_, index) => (
      <SkeletonPulse
        key={index}
        style={[styles.card, { marginBottom: 10 }]}
      />
    ))}
  </View>
);

// Full Page Skeleton
const FullPageSkeleton = () => (
  <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === 'android' ? 80 : 20 }]}
      >
        <View style={styles.section}>
          <SkeletonPulse style={{ width: 150, height: 20, margin: 10, borderRadius: 4 }} />
          <SkeletonPulse style={{ width: '90%', height: 40, margin: 10, borderRadius: 6 }} />
        </View>
        <View style={styles.section}>
          <SkeletonPulse style={{ width: 150, height: 20, margin: 10, borderRadius: 4 }} />
          <ScriptureSkeleton />
        </View>
        <View style={styles.section}>
          <SkeletonPulse style={{ width: 150, height: 20, margin: 10, borderRadius: 4 }} />
          <View style={styles.topicsContainer}>
            <FlatList
              data={[1, 2, 3, 4, 5]}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item, index) => index.toString()}
              renderItem={() => (
                <SkeletonPulse style={[styles.quickActionButton, { marginRight: 8 }]} />
              )}
            />
          </View>
        </View>
        <View style={styles.section}>
          <SkeletonPulse style={{ width: 150, height: 20, margin: 10, borderRadius: 4 }} />
          <SermonsSkeleton />
        </View>
        <View style={[styles.section, { paddingBottom: 20 }]}>
          <SkeletonPulse style={{ width: 150, height: 20, margin: 10, borderRadius: 4 }} />
          <ChurchActivitySkeleton />
        </View>
      </ScrollView>
    </View>
  </SafeAreaView>
);

// EMPTY STATE – MATCHES WalletScreen
const EmptyState = ({ icon, title, subtitle }) => (
  <View style={styles.emptyContainer}>
    <Ionicons name={icon} size={48} color={GOLD} />
    <Text style={styles.emptyTitle}>{title}</Text>
    <Text style={styles.emptySubtitle}>{subtitle}</Text>
  </View>
);

const HomeScreen = () => {
  const router = useRouter();
  const scrollRef = useRef(null);

  // State
  const [language, setLanguage] = useState('en');
  const [user, setUser] = useState(null);
  const [scriptures, setScriptures] = useState([]);
  const [currentScriptureIndex, setCurrentScriptureIndex] = useState(0);
  const [sermons, setSermons] = useState([]);
  const [loadingScripture, setLoadingScripture] = useState(true);
  const [loadingSermons, setLoadingSermons] = useState(true);
  const [loadingCommunities, setLoadingCommunities] = useState(true);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [joinedCommunities, setJoinedCommunities] = useState([]);
  const [selectedCommunityId, setSelectedCommunityId] = useState(null);
  const [likes, setLikes] = useState({});
  const [likedStatus, setLikedStatus] = useState({});
  const [shares, setShares] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const [greeting, setGreeting] = useState('');
  const [showMoreSermons, setShowMoreSermons] = useState(false);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scriptureAnims = useRef([]);
  const sermonAnims = useRef([]);
  const activityAnims = useRef([
    { fade: new Animated.Value(0), slide: new Animated.Value(30) },
    { fade: new Animated.Value(0), slide: new Animated.Value(30) },
  ]);

  // Labels
  const labels = {
    en: {
      scripture: 'Verse of the Day',
      sermons: 'Sermons',
      churchActivity: 'Bible quiz',
      noScripture: 'No verse available',
      noScriptureSub: 'Check back later for today\'s verse.',
      noSermons: 'No sermons available',
      noSermonsSub: 'Connect with your church community to access reflections.',
    },
    sw: {
      scripture: 'Neno la Leo',
      sermons: 'Mahubiri',
      churchActivity: 'Shughuli za Kanisa',
      noScripture: 'Hakuna maandiko yanayopatikana',
      noScriptureSub: 'Rudi baadaye kwa neno la leo.',
      noSermons: 'Hakuna mahubiri yanayopatikana',
      noSermonsSub: 'Ungana na jumuiya yako ya kanisa ili kupata tafakari.',
    },
  };

  const toggleLanguage = () => setLanguage(prev => (prev === 'en' ? 'sw' : 'en'));

  // Fetch with retry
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
          throw new Error('Token expired');
        }
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      if (!data.success) throw new Error(data.message || 'API error');
      return data;
    } catch (error) {
      if (retries > 0) {
        await new Promise(r => setTimeout(r, RETRY_DELAY));
        return fetchWithToken(url, options, retries - 1);
      }
      throw error;
    }
  };

  const getCacheKey = (type) => `home_${type}_${selectedCommunityId || 'none'}`;

  const loadCachedData = async () => {
    try {
      const cachedScriptures = await AsyncStorage.getItem(getCacheKey('scriptures'));
      if (cachedScriptures) {
        const parsed = JSON.parse(cachedScriptures);
        setScriptures(parsed);
        setCurrentScriptureIndex(0);
        scriptureAnims.current = parsed.map(() => ({
          fade: new Animated.Value(0),
          scale: new Animated.Value(0.8),
        }));
        const likesObj = {}, likedObj = {}, sharesObj = {};
        parsed.forEach(s => {
          likesObj[s.id] = s.likes;
          likedObj[s.id] = s.liked;
          sharesObj[s.id] = s.shares;
        });
        setLikes(likesObj);
        setLikedStatus(likedObj);
        setShares(sharesObj);
      }

      if (selectedCommunityId) {
        const cachedSermons = await AsyncStorage.getItem(getCacheKey('sermons'));
        if (cachedSermons) {
          const parsed = JSON.parse(cachedSermons);
          setSermons(parsed);
          sermonAnims.current = parsed.map(() => ({
            fade: new Animated.Value(0),
            slide: new Animated.Value(30),
          }));
        }
      }

      return !!(cachedScriptures && (!selectedCommunityId || await AsyncStorage.getItem(getCacheKey('sermons'))));
    } catch {
      return false;
    }
  };

  const cacheData = async () => {
    try {
      if (scriptures.length > 0) await AsyncStorage.setItem(getCacheKey('scriptures'), JSON.stringify(scriptures));
      if (selectedCommunityId && sermons.length > 0) await AsyncStorage.setItem(getCacheKey('sermons'), JSON.stringify(sermons));
    } catch {}
  };

  const fetchJoinedCommunities = async () => {
    setLoadingCommunities(true);
    try {
      const res = await fetchWithToken(`${BASE_URL}/communities/joined`);
      if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
        const communities = res.data.map(c => ({
          id: c.id.toString(),
          name: c.name || 'Unnamed',
          image: c.logo || FALLBACK_IMAGE,
        }));
        setJoinedCommunities(communities);
        const stored = await AsyncStorage.getItem('selectedCommunityId');
        const id = stored && communities.some(c => c.id === stored) ? stored : communities[0].id;
        setSelectedCommunityId(id);
        await AsyncStorage.setItem('selectedCommunityId', id);
      } else {
        setJoinedCommunities([]);
        setSelectedCommunityId(null);
        await AsyncStorage.removeItem('selectedCommunityId');
      }
    } catch {
      setJoinedCommunities([]);
      setSelectedCommunityId(null);
    } finally {
      setLoadingCommunities(false);
    }
  };

  const isValidImageUrl = (url) => url && typeof url === 'string' && (url.startsWith('http://') || url.startsWith('https://'));

  const fetchData = async (force = false) => {
    if (!selectedCommunityId) {
      setScriptures([]);
      setSermons([]);
      setLoadingScripture(false);
      setLoadingSermons(false);
      setIsInitialLoading(false);
      return;
    }

    setLoadingScripture(true);
    setLoadingSermons(true);
    setIsInitialLoading(true);

    if (!force) {
      const cached = await loadCachedData();
      if (cached) {
        setLoadingScripture(false);
        setLoadingSermons(false);
        setIsInitialLoading(false);
        animateSections();
        return;
      }
    }

    try {
      const res = await fetchWithToken(`${BASE_URL}/scriptures/user/${selectedCommunityId}`);
      if (res?.success && Array.isArray(res.data)) {
        const data = res.data.map(s => ({
          id: s.id.toString(),
          verse_reference: s.name || '',
          verse_text: s.description || '',
          imageUrl: isValidImageUrl(s.photo) ? s.photo : FALLBACK_IMAGE,
          likes: s.likes || 0,
          liked: s.liked || false,
          shares: s.shares || 0,
        }));
        setScriptures(data);
        const likesObj = {}, likedObj = {}, sharesObj = {};
        data.forEach(s => {
          likesObj[s.id] = s.likes;
          likedObj[s.id] = s.liked;
          sharesObj[s.id] = s.shares;
        });
        setLikes(likesObj);
        setLikedStatus(likedObj);
        setShares(sharesObj);
        scriptureAnims.current = data.map(() => ({
          fade: new Animated.Value(0),
          scale: new Animated.Value(0.8),
        }));
        setCurrentScriptureIndex(0);
      } else {
        setScriptures([]);
      }
    } catch {
      setScriptures([]);
    } finally {
      setLoadingScripture(false);
    }

    try {
      const res = await fetchWithToken(`${BASE_URL}/sermons/user/${selectedCommunityId}`);
      if (res?.success && Array.isArray(res.data)) {
        const data = res.data.map(s => ({
          id: s.id.toString(),
          title: s.name || '',
          imageUrl: isValidImageUrl(s.photo) ? s.photo : FALLBACK_IMAGE,
        }));
        setSermons(data);
        sermonAnims.current = data.map(() => ({
          fade: new Animated.Value(0),
          slide: new Animated.Value(30),
        }));
      } else {
        setSermons([]);
      }
    } catch {
      setSermons([]);
    } finally {
      setLoadingSermons(false);
    }

    await cacheData();
    setIsInitialLoading(false);
    animateSections();
  };

  const debounce = (func, delay) => {
    let id;
    return (...args) => {
      clearTimeout(id);
      id = setTimeout(() => func(...args), delay);
    };
  };

  const onRefresh = useCallback(
    debounce(async () => {
      setRefreshing(true);
      try {
        await AsyncStorage.removeItem(getCacheKey('scriptures'));
        await AsyncStorage.removeItem(getCacheKey('sermons'));
        await fetchData(true);
      } finally {
        setRefreshing(false);
      }
    }, 500),
    [selectedCommunityId]
  );

  // FIXED: Animated.timing(fadeAnim, ...)
  const animateSections = () => {
    const animations = [];

    scriptureAnims.current.forEach(anim => {
      animations.push(
        Animated.parallel([
          Animated.timing(anim.fade, { toValue: 1, duration: 600, useNativeDriver: true }),
          Animated.timing(anim.scale, { toValue: 1, duration: 600, useNativeDriver: true }),
        ])
      );
    });

    sermonAnims.current.forEach((anim, i) => {
      animations.push(
        Animated.sequence([
          Animated.delay(i * 100),
          Animated.parallel([
            Animated.timing(anim.fade, { toValue: 1, duration: 400, useNativeDriver: true }),
            Animated.timing(anim.slide, { toValue: 0, duration: 400, useNativeDriver: true }),
          ]),
        ])
      );
    });

    activityAnims.current.forEach((anim, i) => {
      animations.push(
        Animated.sequence([
          Animated.delay(i * 300),
          Animated.parallel([
            Animated.timing(anim.fade, { toValue: 1, duration: 500, useNativeDriver: true }),
            Animated.timing(anim.slide, { toValue: 0, duration: 500, useNativeDriver: true }),
          ]),
        ])
      );
    });

    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ...animations,
    ]).start();
  };

  const getGreeting = async () => {
    try {
      const hour = new Date().getHours();
      const firstName = ((await AsyncStorage.getItem('FirstName')) || '').charAt(0).toUpperCase() +
                       ((await AsyncStorage.getItem('FirstName')) || '').slice(1).toLowerCase();

      let text = '';
      if (language === 'sw') {
        text = hour < 12 ? `HABARI ZA ASUBUHI${firstName ? ', ' + firstName : ''}` :
               hour < 18 ? `HABARI ZA MCHANA${firstName ? ', ' + firstName : ''}` :
               `HABARI ZA JIONI${firstName ? ', ' + firstName : ''}`;
      } else {
        text = hour < 12 ? `Good Morning${firstName ? ', ' + firstName : ''}!` :
               hour < 17 ? `Good Afternoon${firstName ? ', ' + firstName : ''}!` :
               `Good Evening${firstName ? ', ' + firstName : ''}!`;
      }
      setGreeting(text);
    } catch {
      setGreeting(language === 'sw' ? 'HABARI' : 'HELLO');
    }
  };

  useEffect(() => {
    const init = async () => {
      const userData = await AsyncStorage.getItem('userData');
      if (userData) setUser(JSON.parse(userData));
      await fetchJoinedCommunities();
      await getGreeting();
    };
    init();

    return () => {
      scriptureAnims.current.forEach(a => { a.fade.stopAnimation(); a.scale.stopAnimation(); });
      sermonAnims.current.forEach(a => { a.fade.stopAnimation(); a.slide.stopAnimation(); });
      activityAnims.current.forEach(a => { a.fade.stopAnimation(); a.slide.stopAnimation(); });
      fadeAnim.stopAnimation();
    };
  }, []);

  useEffect(() => {
    if (!loadingCommunities && selectedCommunityId) {
      fetchData(true);
      getGreeting();
    }
  }, [selectedCommunityId, language, loadingCommunities]);

  const onSelectCommunity = async (id) => {
    if (id === selectedCommunityId) return;
    setSelectedCommunityId(id);
    setScriptures([]); setSermons([]); setCurrentScriptureIndex(0);
    setLikes({}); setLikedStatus({}); setShares({});
    scriptureAnims.current = []; sermonAnims.current = [];
    fadeAnim.setValue(0);
    if (selectedCommunityId) {
      await AsyncStorage.removeItem(getCacheKey('scriptures'));
      await AsyncStorage.removeItem(getCacheKey('sermons'));
    }
    await AsyncStorage.setItem('selectedCommunityId', id || '');
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    await fetchData(true);
  };

  const handleNextScripture = useCallback(() => {
    if (!scriptures.length) return;
    const next = currentScriptureIndex < scriptures.length - 1 ? currentScriptureIndex + 1 : 0;
    setCurrentScriptureIndex(next);
    Animated.parallel([
      Animated.timing(scriptureAnims.current[next].fade, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(scriptureAnims.current[next].scale, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, [scriptures.length, currentScriptureIndex]);

  const handlePreviousScripture = useCallback(() => {
    if (!scriptures.length) return;
    const prev = currentScriptureIndex > 0 ? currentScriptureIndex - 1 : scriptures.length - 1;
    setCurrentScriptureIndex(prev);
    Animated.parallel([
      Animated.timing(scriptureAnims.current[prev].fade, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(scriptureAnims.current[prev].scale, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, [scriptures.length, currentScriptureIndex]);

  const handleLike = async () => {
    const s = scriptures[currentScriptureIndex];
    if (!s?.id) return;
    const wasLiked = likedStatus[s.id] || false;
    const prevLikes = likes[s.id] || 0;

    setLikes(p => ({ ...p, [s.id]: wasLiked ? prevLikes - 1 : prevLikes + 1 }));
    setLikedStatus(p => ({ ...p, [s.id]: !wasLiked }));
    setScriptures(p => p.map(item => item.id === s.id ? { ...item, liked: !wasLiked, likes: wasLiked ? prevLikes - 1 : prevLikes + 1 } : item));

    try {
      await fetchWithToken(`${BASE_URL}/likes/scripture/${s.id}`, { method: 'POST' });
    } catch {
      setLikes(p => ({ ...p, [s.id]: prevLikes }));
      setLikedStatus(p => ({ ...p, [s.id]: wasLiked }));
    }
  };

  const handleShare = async () => {
    const s = scriptures[currentScriptureIndex];
    if (!s) return;
    try {
      await Share.share({ message: `${s.verse_text}\n\n${s.verse_reference}\nwww.sadaka.com` });
      setShares(p => ({ ...p, [s.id]: (p[s.id] || 0) + 1 }));
      setScriptures(p => p.map(item => item.id === s.id ? { ...item, shares: (item.shares || 0) + 1 } : item));
      await fetchWithToken(`${BASE_URL}/shares/scripture/${s.id}`, { method: 'POST' });
    } catch {}
  };

  const handleQuickAction = (route) => router.push(route);

  const SermonCard = ({ sermon, index }) => {
    const [error, setError] = useState(false);
    const [loading, setLoading] = useState(true);
    return (
      <Animated.View style={{ opacity: sermonAnims.current[index]?.fade || 0, transform: [{ translateY: sermonAnims.current[index]?.slide || 30 }] }}>
        <TouchableOpacity style={[styles.sermonItem, { marginRight: 12 }]} onPress={() => router.push({ pathname: '/sermon', params: { id: sermon.id } })}>
          <View style={styles.sermonImageContainer}>
            {loading && <SkeletonPulse style={[styles.sermonImage, { position: 'absolute' }]} />}
            <Image
              source={{ uri: error ? FALLBACK_IMAGE : sermon.imageUrl }}
              style={styles.sermonImage}
              onLoadStart={() => setLoading(true)}
              onLoadEnd={() => setLoading(false)}
              onError={() => { setError(true); setLoading(false); }}
            />
            <View style={styles.sermonImageOverlay}>
              <Text style={styles.sermonTitle}>{sermon.title}</Text>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const ChurchActivityCard = ({ title, subtitle, route, index }) => (
    <Animated.View style={{ opacity: activityAnims.current[index]?.fade || 0, transform: [{ translateY: activityAnims.current[index]?.slide || 30 }] }}>
      <TouchableOpacity style={styles.card} onPress={() => handleQuickAction(route)}>
        <View style={{ flex: 1 }}>
          <Text style={styles.eventTitle}>{title}</Text>
          <Text style={styles.eventSub}>{subtitle}</Text>
          <TouchableOpacity style={styles.calendarBtn} onPress={() => handleQuickAction('bible-quize/screens/WelcomeScreen')}>
            <Text style={styles.calendarText}>Take Quiz</Text>
          </TouchableOpacity>
        </View>
        <Ionicons name="chevron-forward-outline" size={20} color="#333" />
      </TouchableOpacity>
    </Animated.View>
  );

  const displayedSermons = showMoreSermons ? sermons : sermons.slice(0, 3);
  const topics = [
    { text: language === 'sw' ? 'Tuma Pesa' : 'Uplifting', icon: 'human-handsup', route: 'sermonDescription' },
    { text: language === 'sw' ? 'Tuma Pesa' : 'Blessings', icon: 'hands-pray', route: 'sermonDescription' },
    { text: language === 'sw' ? 'Tuma Pesa' : 'Sacrifice', icon: 'cross', route: 'sermonDescription' },
    { text: language === 'sw' ? 'Tuma Pesa' : 'Healing', icon: 'heart-plus', route: 'sermonDescription' },
    { text: language === 'sw' ? 'Tuma Pesa' : 'Celebration', icon: 'party-popper', route: 'sermonDescription' },
  ];

  if (isInitialLoading || loadingCommunities || refreshing) return <FullPageSkeleton />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <View style={{ flex: 1 }}>
        <Animated.View style={{ opacity: fadeAnim }}>
          <ScrollView
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === 'android' ? 80 : 20 }]}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[GOLD]} tintColor={GOLD} />}
          >
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{labels[language].scripture}</Text>
              {loadingScripture ? <ScriptureSkeleton /> : scriptures.length > 0 ? (
                <View style={styles.scriptureContainer}>
                  <View style={styles.smallImageContainer}>
                    <FlatList
                      data={scriptures}
                      horizontal
                      pagingEnabled
                      showsHorizontalScrollIndicator={false}
                      onMomentumScrollEnd={e => {
                        const i = Math.round(e.nativeEvent.contentOffset.x / 60);
                        if (i >= 0 && i < scriptures.length) {
                          setCurrentScriptureIndex(i);
                          Animated.parallel([
                            Animated.timing(scriptureAnims.current[i].fade, { toValue: 1, duration: 400, useNativeDriver: true }),
                            Animated.timing(scriptureAnims.current[i].scale, { toValue: 1, duration: 400, useNativeDriver: true }),
                          ]).start();
                        }
                      }}
                      renderItem={({ item, index }) => (
                        <Animated.View style={{ opacity: scriptureAnims.current[index]?.fade || 0, transform: [{ scale: scriptureAnims.current[index]?.scale || 0.8 }] }}>
                          <View style={styles.smallImageItem}>
                            <Image source={{ uri: item.imageUrl }} style={styles.smallImage} />
                            <View style={styles.smallImageOverlay}>
                              <Text style={styles.smallVerseText}>{item.verse_reference.toUpperCase()}</Text>
                            </View>
                          </View>
                        </Animated.View>
                      )}
                    />
                  </View>
                  <Animated.View style={{ flex: 1, opacity: scriptureAnims.current[currentScriptureIndex]?.fade || 0, transform: [{ scale: scriptureAnims.current[currentScriptureIndex]?.scale || 0.8 }] }}>
                    <View style={styles.wordCard}>
                      <Image source={{ uri: scriptures[currentScriptureIndex]?.imageUrl || FALLBACK_IMAGE }} style={styles.wordImage} />
                      <View style={styles.wordOverlay} />
                      <View style={styles.wordContent}>
                        <Text style={styles.verseText}>{scriptures[currentScriptureIndex]?.verse_text}</Text>
                        <Text style={styles.verseReference}>{scriptures[currentScriptureIndex]?.verse_reference}</Text>
                      </View>
                      <View style={styles.actionButtons}>
                        {scriptures.length > 1 && (
                          <>
                            <TouchableOpacity onPress={handlePreviousScripture} style={styles.navButton}><Ionicons name="chevron-back-outline" size={24} color="#fff" /></TouchableOpacity>
                            <TouchableOpacity onPress={handleNextScripture} style={styles.navButton}><Ionicons name="chevron-forward-outline" size={24} color="#fff" /></TouchableOpacity>
                          </>
                        )}
                        <View style={styles.socialButtons}>
                          <View style={styles.socialButtonContainer}>
                            <TouchableOpacity onPress={handleLike} style={styles.socialButton}>
                              <Ionicons name={likedStatus[scriptures[currentScriptureIndex]?.id] ? 'heart' : 'heart-outline'} size={24} color={likedStatus[scriptures[currentScriptureIndex]?.id] ? GOLD : '#fff'} />
                            </TouchableOpacity>
                            <Text style={styles.likeCount}>{likes[scriptures[currentScriptureIndex]?.id] || 0}</Text>
                          </View>
                          <View style={styles.socialButtonContainer}>
                            <TouchableOpacity onPress={handleShare} style={styles.socialButton}>
                              <Ionicons name="share-outline" size={24} color={GOLD} />
                            </TouchableOpacity>
                            <Text style={styles.likeCount}>{shares[scriptures[currentScriptureIndex]?.id] || 0}</Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  </Animated.View>
                </View>
              ) : (
                <EmptyState icon="book-outline" title={labels[language].noScripture} subtitle={labels[language].noScriptureSub} />
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Topics</Text>
              <FlatList
                data={topics}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.topicsContainer}
                renderItem={({ item }) => (
                  <TouchableOpacity style={styles.quickActionButton} onPress={() => handleQuickAction(item.route)}>
                    <MaterialCommunityIcons name={item.icon} size={24} color="#D9D9D9" />
                    <Text style={styles.quickActionText}>{item.text}</Text>
                  </TouchableOpacity>
                )}
              />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{labels[language].sermons}</Text>
              {loadingSermons ? <SermonsSkeleton /> : sermons.length > 0 ? (
                <View style={{ paddingHorizontal: 16, marginTop: 4 }}>
                  <FlatList
                    data={displayedSermons}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    renderItem={({ item, index }) => <SermonCard sermon={item} index={index} />}
                  />
                  {sermons.length > 3 && !showMoreSermons && (
                    <TouchableOpacity onPress={() => setShowMoreSermons(true)} style={styles.viewMoreButton}>
                      <Text style={styles.viewMoreText}>View More</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ) : (
                <EmptyState icon="mic-outline" title={labels[language].noSermons} subtitle={labels[language].noSermonsSub} />
              )}
            </View>

            <View style={[styles.section, { paddingBottom: 20 }]}>
              <Text style={styles.sectionTitle}>{labels[language].churchActivity}</Text>
              <View style={{ paddingHorizontal: 16, marginTop: 4 }}>
                <ChurchActivityCard title="Bible Quiz of the day" subtitle="Who built the ark?" route="/events/bible-study" index={1} />
              </View>
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { backgroundColor: '#fff', minHeight: height + 100, paddingTop: Platform.OS === 'android' ? 40 : 2 },
  section: { marginBottom: 12, backgroundColor: '#fff' },
  sectionTitle: { fontSize: 15, color: '#222', paddingHorizontal: 10, paddingVertical: 6, fontFamily: 'GothamBold' },
  scriptureContainer: { flexDirection: 'row', marginHorizontal: 10, alignItems: 'center', paddingVertical: 6 },
  smallImageContainer: { width: 60, height: 260, borderRadius: 10, overflow: 'hidden', marginRight: 8 },
  smallImageItem: { width: 60, height: 260, position: 'relative' },
  smallImage: { width: '100%', height: '100%', position: 'absolute' },
  smallImageOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  smallVerseText: { position: 'absolute', top: '50%', left: '50%', transform: [{ translateX: -100 }, { translateY: -25 }, { rotate: '-90deg' }], color: '#fff', fontSize: 18, fontWeight: '900', width: 230, height: 50, fontFamily: 'GothamBold', textTransform: 'uppercase' },
  wordCard: { flex: 1, height: 260, overflow: 'hidden', backgroundColor: '#fff', position: 'relative' },
  wordImage: { width: '100%', height: '100%', borderRadius: 10, position: 'absolute' },
  wordOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 10 },
  wordContent: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 8 },
  verseText: { color: '#fff', fontSize: 14, lineHeight: 20, textAlign: 'center', fontFamily: 'GothamMedium' },
  verseReference: { color: '#fff', fontSize: 12, marginTop: 6, textAlign: 'center', fontFamily: 'GothamBold' },
  sermonItem: { width: width * 0.3 },
  sermonImageContainer: { width: 110, height: 80, borderRadius: 12, marginRight: 16, overflow: 'hidden' },
  sermonImage: { width: '100%', height: '100%', position: 'absolute' },
  sermonImageOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end', padding: 6 },
  sermonTitle: { color: '#fff', fontSize: 11, fontFamily: 'GothamBold' },
  sermonItemSkeleton: { width: width * 0.3, height: 80, borderRadius: 12 },
  card: { flexDirection: 'row', backgroundColor: '#f5f5f5', borderRadius: 10, marginBottom: 10, padding: 8, elevation: 2, alignItems: 'center' },
  eventTitle: { fontWeight: 'bold', fontSize: 14, fontFamily: 'GothamMedium' },
  eventSub: { fontSize: 12, color: '#555', fontFamily: 'GothamRegular' },
  calendarBtn: { marginTop: 5, backgroundColor: '#FF9F0D', borderRadius: 5, padding: 5, alignSelf: 'flex-start' },
  calendarText: { color: '#fff', fontSize: 12, fontFamily: 'GothamRegular' },
  actionButtons: { position: 'absolute', bottom: 8, left: 8, right: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  navButton: { backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 20, padding: 4 },
  socialButtons: { flexDirection: 'row', flex: 1, justifyContent: 'center', alignItems: 'center' },
  socialButtonContainer: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 4 },
  socialButton: { padding: 4 },
  likeCount: { color: '#fff', fontSize: 11, marginLeft: 4, fontFamily: 'GothamRegular' },
  topicsContainer: { paddingHorizontal: 10, marginTop: 4 },
  quickActionButton: { width: 100, backgroundColor: '#FDF4E7', borderRadius: 8, padding: 6, alignItems: 'center', marginRight: 8 },
  quickActionText: { fontSize: 12, color: '#222', textAlign: 'center', fontFamily: 'GothamRegular', marginTop: 4 },
  viewMoreButton: { alignItems: 'center', paddingVertical: 6 },
  viewMoreText: { color: GOLD, fontSize: 13, fontFamily: 'GothamBold' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 30, paddingHorizontal: 30 },
  emptyTitle: { marginTop: 12, fontSize: 15, fontWeight: '600', color: GOLD, fontFamily: 'GothamBold' },
  emptySubtitle: { marginTop: 6, fontSize: 12, color: '#555', textAlign: 'center', fontFamily: 'GothamRegular' },
});

export default HomeScreen;