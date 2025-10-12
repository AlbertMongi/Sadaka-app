// import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { useRouter } from 'expo-router';
// import { useCallback, useEffect, useRef, useState } from 'react';
// import {
//   ActivityIndicator,
//   Alert,
//   Animated,
//   Dimensions,
//   FlatList,
//   Image,
//   Modal,
//   Platform,
//   RefreshControl,
//   SafeAreaView,
//   ScrollView,
//   Share,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   TouchableWithoutFeedback,
//   View,
// } from 'react-native';
// import { BASE_URL } from '../apiConfig';

// const { width, height } = Dimensions.get('window');
// const GOLD = '#E18731';
// const FALLBACK_IMAGE = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTb_oySS2-AZYC97VkAwMB1NKY1Wm1qHy_CeQ&s';

// const SkeletonLoader = ({ style }) => {
//   const animatedValue = useRef(new Animated.Value(0)).current;

//   useEffect(() => {
//     const animation = Animated.loop(
//       Animated.sequence([
//         Animated.timing(animatedValue, {
//           toValue: 1,
//           duration: 1000,
//           useNativeDriver: true,
//         }),
//         Animated.timing(animatedValue, {
//           toValue: 0,
//           duration: 1000,
//           useNativeDriver: true,
//         }),
//       ])
//     );
//     animation.start();
//     return () => animation.stop();
//   }, [animatedValue]);

//   const backgroundColor = animatedValue.interpolate({
//     inputRange: [0, 1],
//     outputRange: ['#e0e0e0', '#f5f5f5'],
//   });

//   return <Animated.View style={[style, { backgroundColor }]} />;
// };

// const ScriptureSkeleton = () => (
//   <View style={styles.scriptureContainer}>
//     <SkeletonLoader style={[styles.smallImageContainer, { marginRight: 12 }]} />
//     <View style={styles.wordCard}>
//       <SkeletonLoader style={[styles.wordImage, { borderRadius: 10 }]} />
//     </View>
//   </View>
// );

// const SermonsSkeleton = () => (
//   <View style={{ paddingHorizontal: 16, marginTop: 8, flexDirection: 'row' }}>
//     {[1, 2, 3].map((_, index) => (
//       <SkeletonLoader
//         key={index}
//         style={[styles.sermonCard, { marginRight: 16 }]}
//       />
//     ))}
//   </View>
// );

// const EventsSkeleton = () => (
//   <View style={{ paddingHorizontal: 16, marginTop: 8 }}>
//     {[1, 2].map((_, index) => (
//       <View key={index} style={styles.eventCardVertical}>
//         <SkeletonLoader style={[styles.eventImageVertical, { marginRight: 12 }]} />
//         <View style={styles.eventInfoVertical}>
//           <SkeletonLoader style={{ width: '80%', height: 16, marginBottom: 6 }} />
//           <SkeletonLoader style={{ width: '60%', height: 14, marginBottom: 4 }} />
//           <SkeletonLoader style={{ width: '70%', height: 12 }} />
//         </View>
//       </View>
//     ))}
//   </View>
// );

// export default function HomeScreen() {
//   const router = useRouter();
//   const scrollRef = useRef(null);

//   const [language, setLanguage] = useState('en');
//   const [user, setUser] = useState(null);
//   const [scriptures, setScriptures] = useState([]);
//   const [currentScriptureIndex, setCurrentScriptureIndex] = useState(0);
//   const [sermons, setSermons] = useState([]);
//   const [events, setEvents] = useState([]);
//   const [loadingScripture, setLoadingScripture] = useState(true);
//   const [loadingSermons, setLoadingSermons] = useState(true);
//   const [loadingEvents, setLoadingEvents] = useState(true);
//   const [loadingCommunities, setLoadingCommunities] = useState(true);
//   const [isSwitchingCommunity, setIsSwitchingCommunity] = useState(false);
//   const [joinedCommunities, setJoinedCommunities] = useState([]);
//   const [selectedCommunityId, setSelectedCommunityId] = useState(null);
//   const [dropdownVisible, setDropdownVisible] = useState(false);
//   const [likes, setLikes] = useState({});
//   const [likedStatus, setLikedStatus] = useState({});
//   const [refreshing, setRefreshing] = useState(false);
//   const [greeting, setGreeting] = useState('');

//   const fadeAnim = useRef(new Animated.Value(0)).current;
//   const slideAnim = useRef(new Animated.Value(50)).current;
//   const scriptureAnims = useRef([]);
//   const sermonAnims = useRef([]);
//   const eventAnims = useRef([]);

//   const labels = {
//     en: { 
//       sermons: 'Sermons', 
//       events: 'Upcoming Events',
//       quickActions: 'Quick Actions',
//       offering: 'Offering',
//       payTithe: 'Pay Tithe',
//       donation: 'Bible quiz',
//       bible: 'Bible',
//       church: 'Updates',
//       other: 'Other'
//     },
//     sw: { 
//       sermons: 'Mahubiri', 
//       events: 'Matukio Yanayokuja',
//       quickActions: 'Vitendo vya Haraka',
//     },
//   };

//   const toggleLanguage = () => setLanguage((prev) => (prev === 'en' ? 'sw' : 'en'));

//   async function fetchWithToken(url, options = {}) {
//     try {
//       const token = await AsyncStorage.getItem('userToken');
//       if (!token) {
//         throw new Error('No authentication token found. Please log in again.');
//       }

//       const res = await fetch(url, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//           'Content-Type': 'application/json',
//           ...options.headers,
//         },
//         ...options,
//       });

//       if (!res.ok) {
//         throw new Error(`HTTP error! status: ${res.status}`);
//       }

//       const contentType = res.headers.get('content-type');
//       if (contentType && contentType.includes('application/json')) {
//         return await res.json();
//       } else {
//         throw new Error('Invalid response format: Expected JSON');
//       }
//     } catch (error) {
//       throw error;
//     }
//   }

//   const getCacheKey = (type) => `home_${type}_${selectedCommunityId || 'no_community'}`;

//   const loadCachedData = async () => {
//     try {
//       const cachedScriptures = await AsyncStorage.getItem(getCacheKey('scriptures'));
//       if (cachedScriptures) {
//         const parsedScriptures = JSON.parse(cachedScriptures);
//         setScriptures(parsedScriptures);
//         setCurrentScriptureIndex(0);
//         scriptureAnims.current = parsedScriptures.map(() => ({
//           fade: new Animated.Value(0),
//           scale: new Animated.Value(0.8),
//         }));
//         const initialLikes = {};
//         const initialLikedStatus = {};
//         parsedScriptures.forEach((scripture) => {
//           initialLikes[scripture.id] = scripture.likes;
//           initialLikedStatus[scripture.id] = scripture.liked;
//         });
//         setLikes(initialLikes);
//         setLikedStatus(initialLikedStatus);
//       }

//       if (selectedCommunityId) {
//         const cachedSermons = await AsyncStorage.getItem(getCacheKey('sermons'));
//         if (cachedSermons) {
//           const parsedSermons = JSON.parse(cachedSermons);
//           setSermons(parsedSermons);
//           sermonAnims.current = parsedSermons.map(() => ({
//             fade: new Animated.Value(0),
//             slide: new Animated.Value(30),
//           }));
//         }

//         const cachedEvents = await AsyncStorage.getItem(getCacheKey('events'));
//         if (cachedEvents) {
//           const parsedEvents = JSON.parse(cachedEvents);
//           setEvents(parsedEvents);
//           eventAnims.current = parsedEvents.map(() => ({
//             fade: new Animated.Value(0),
//             slide: new Animated.Value(30),
//           }));
//         }
//       }

//       return !!(cachedScriptures && (!selectedCommunityId || (cachedSermons && cachedEvents)));
//     } catch (error) {
//       console.error('Error loading cached data:', error);
//       return false;
//     }
//   };

//   const cacheData = async () => {
//     try {
//       if (scriptures.length > 0) await AsyncStorage.setItem(getCacheKey('scriptures'), JSON.stringify(scriptures));
//       if (selectedCommunityId && sermons.length > 0) await AsyncStorage.setItem(getCacheKey('sermons'), JSON.stringify(sermons));
//       if (selectedCommunityId && events.length > 0) await AsyncStorage.setItem(getCacheKey('events'), JSON.stringify(events));
//     } catch (error) {
//       console.error('Error caching data:', error);
//     }
//   };

//   const fetchJoinedCommunities = async () => {
//     setLoadingCommunities(true);
//     try {
//       const res = await fetchWithToken(`${BASE_URL}/communities/joined`);
//       if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
//         const formattedCommunities = res.data.map((c) => ({
//           id: c.id.toString(),
//           name: c.name || 'Unnamed Community',
//           description: c.description || 'No description available',
//           image: c.logo || FALLBACK_IMAGE,
//           memberCount: c.members !== undefined ? c.members : c.memberCount || 0,
//         }));
//         setJoinedCommunities(formattedCommunities);

//         // Load last selected community ID from AsyncStorage
//         const storedCommunityId = await AsyncStorage.getItem('selectedCommunityId');
//         const initialId = storedCommunityId && formattedCommunities.some(c => c.id === storedCommunityId)
//           ? storedCommunityId
//           : formattedCommunities[0].id;

//         setSelectedCommunityId(initialId);
//         await AsyncStorage.setItem('selectedCommunityId', initialId.toString());
//       } else {
//         setJoinedCommunities([]);
//         setSelectedCommunityId(null);
//         await AsyncStorage.removeItem('selectedCommunityId');
//       }
//     } catch (error) {
//       console.error('Error fetching communities:', error);
//       setJoinedCommunities([]);
//       setSelectedCommunityId(null);
//       await AsyncStorage.removeItem('selectedCommunityId');
//     } finally {
//       setLoadingCommunities(false);
//     }
//   };

//   const fetchData = async (forceFetch = false) => {
//     if (!forceFetch && !isSwitchingCommunity) {
//       const hasCache = await loadCachedData();
//       if (hasCache) {
//         setLoadingScripture(false);
//         setLoadingSermons(false);
//         setLoadingEvents(false);
//         animateSections();
//         return;
//       }
//     }

//     setLoadingScripture(true);
//     try {
//       let scriptureUrl = `${BASE_URL}/scriptures/user/`;
//       if (selectedCommunityId) {
//         scriptureUrl += `${selectedCommunityId}`;
      
//       }

//       const scriptureRes = await fetchWithToken(scriptureUrl);

//       if (scriptureRes?.success && Array.isArray(scriptureRes.data)) {
//         const scriptureData = scriptureRes.data.map((apiScripture) => ({
//           id: apiScripture.id,
//           label: apiScripture.label || "Verse of the Day",
//           verse_reference: apiScripture.name,
//           verse_text: apiScripture.description,
//           imageUrl: apiScripture.photo || FALLBACK_IMAGE,
//           communityId: apiScripture.communityId,
//           likes: apiScripture.likes || 0,
//           liked: apiScripture.liked || false,
//         }));
//         setScriptures(scriptureData);

//         const initialLikes = {};
//         const initialLikedStatus = {};
//         scriptureData.forEach((scripture) => {
//           initialLikes[scripture.id] = scripture.likes;
//           initialLikedStatus[scripture.id] = scripture.liked;
//         });
//         setLikes(initialLikes);
//         setLikedStatus(initialLikedStatus);

//         scriptureAnims.current = scriptureData.map(() => ({
//           fade: new Animated.Value(0),
//           scale: new Animated.Value(0.8),
//         }));
//         setCurrentScriptureIndex(0);
//       } else {
//         setScriptures([]);
//         scriptureAnims.current = [];
//       }
//     } catch (error) {
//       console.error('Error fetching scriptures:', error);
//       setScriptures([]);
//       scriptureAnims.current = [];
//     } finally {
//       setLoadingScripture(false);
//     }

//     if (selectedCommunityId) {
//       setLoadingSermons(true);
//       try {
//         const sermonsUrl = `${BASE_URL}/sermons/user/${selectedCommunityId}`;
//         const sermonsRes = await fetchWithToken(sermonsUrl);

//         if (sermonsRes?.success && Array.isArray(sermonsRes.data)) {
//           const sermonData = sermonsRes.data.map((sermon) => ({
//             id: sermon.id,
//             title: sermon.name,
//             imageUrl: sermon.photo || FALLBACK_IMAGE,
//           }));
//           setSermons(sermonData);
//           sermonAnims.current = sermonData.map(() => ({
//             fade: new Animated.Value(0),
//             slide: new Animated.Value(30),
//           }));
//         } else {
//           setSermons([]);
//           sermonAnims.current = [];
//         }
//       } catch (error) {
//         console.error('Error fetching sermons:', error);
//         setSermons([]);
//         sermonAnims.current = [];
//       } finally {
//         setLoadingSermons(false);
//       }

//       setLoadingEvents(true);
//       try {
//         const eventsUrl = `${BASE_URL}/events/upcoming/${selectedCommunityId}`;
//         const eventsRes = await fetchWithToken(eventsUrl);
//         if (eventsRes?.success && Array.isArray(eventsRes.data)) {
//           const eventData = eventsRes.data.map((event) => ({
//             id: event.id,
//             name: event.name,
//             eventDate: event.eventDate,
//             street: event.street,
//             district: event.district,
//             region: event.region,
//             imageUrl: event.imageUrl || FALLBACK_IMAGE,
//           }));
//           setEvents(eventData);
//           eventAnims.current = eventData.map(() => ({
//             fade: new Animated.Value(0),
//             slide: new Animated.Value(30),
//           }));
//         } else {
//           setEvents([]);
//           eventAnims.current = [];
//         }
//       } catch (error) {
//         console.error('Error fetching events:', error);
//         setEvents([]);
//         eventAnims.current = [];
//       } finally {
//         setLoadingEvents(false);
//       }
//     } else {
//       setSermons([]);
//       setEvents([]);
//       sermonAnims.current = [];
//       eventAnims.current = [];
//       setLoadingSermons(false);
//       setLoadingEvents(false);
//     }

//     await cacheData();
//     animateSections();
//     setIsSwitchingCommunity(false);
//   };

//   const handleRefresh = useCallback(async () => {
//     setRefreshing(true);
//     try {
//       await fetchJoinedCommunities();
//       await fetchData(true);
//     } catch (error) {
//       Alert.alert(
//         language === 'sw' ? 'Hitilafu' : 'Error',
//         language === 'sw'
//           ? 'Imeshindwa kusasisha data. Tafadhali jaribu tena.'
//           : 'Failed to refresh data. Please try again.'
//       );
//     } finally {
//       setRefreshing(false);
//     }
//   }, [language, selectedCommunityId]);

//   const animateSections = () => {
//     const animations = [];

//     scriptureAnims.current.forEach((anim) => {
//       animations.push(
//         Animated.parallel([
//           Animated.timing(anim.fade, {
//             toValue: 1,
//             duration: 600,
//             useNativeDriver: true,
//           }),
//           Animated.timing(anim.scale, {
//             toValue: 1,
//             duration: 600,
//             useNativeDriver: true,
//           }),
//         ])
//       );
//     });

//     sermonAnims.current.forEach((anim, index) => {
//       animations.push(
//         Animated.sequence([
//           Animated.delay(index * 100),
//           Animated.parallel([
//             Animated.timing(anim.fade, {
//               toValue: 1,
//               duration: 400,
//               useNativeDriver: true,
//             }),
//             Animated.timing(anim.slide, {
//               toValue: 0,
//               duration: 400,
//               useNativeDriver: true,
//             }),
//           ]),
//         ])
//       );
//     });

//     eventAnims.current.forEach((anim, index) => {
//       animations.push(
//         Animated.sequence([
//           Animated.delay(index * 200),
//           Animated.parallel([
//             Animated.timing(anim.fade, {
//               toValue: 1,
//               duration: 400,
//               useNativeDriver: true,
//             }),
//             Animated.timing(anim.slide, {
//               toValue: 0,
//               duration: 400,
//               useNativeDriver: true,
//             }),
//           ]),
//         ])
//       );
//     });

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
//       ...animations,
//     ]).start();
//   };

//   const getGreeting = async () => {
//     try {
//       const hour = new Date().getHours();
//       const firstName = (await AsyncStorage.getItem('FirstName')) || '';
//       let greetingText = '';

//       if (language === 'sw') {
//         if (hour < 12) greetingText = `HABARI ZA ASUBUHI${firstName ? ', ' + firstName.toUpperCase() : ''}`;
//         else if (hour < 18) greetingText = `HABARI ZA MCHANA${firstName ? ', ' + firstName.toUpperCase() : ''}`;
//         else greetingText = `HABARI ZA JIONI${firstName ? ', ' + firstName.toUpperCase() : ''}`;
//       } else {
//         if (hour < 12) greetingText = `GOOD MORNING${firstName ? ', ' + firstName.toUpperCase() : ''}`;
//         else if (hour < 17) greetingText = `GOOD AFTERNOON${firstName ? ', ' + firstName.toUpperCase() : ''}`;
//         else greetingText = `GOOD EVENING${firstName ? ', ' + firstName.toUpperCase() : ''}`;
//       }

//       setGreeting(greetingText);
//     } catch (error) {
//       setGreeting(language === 'sw' ? 'HABARI' : 'HELLO');
//     }
//   };

//   useEffect(() => {
//     const initialize = async () => {
//       try {
//         const userData = await AsyncStorage.getItem('userData');
//         if (userData) setUser(JSON.parse(userData));

//         // Load last selected community ID first
//         const storedCommunityId = await AsyncStorage.getItem('selectedCommunityId');

//         // Fetch communities
//         await fetchJoinedCommunities();

//         // If a stored community ID exists, set it and fetch its data
//         if (storedCommunityId && joinedCommunities.some(c => c.id === storedCommunityId)) {
//           setSelectedCommunityId(storedCommunityId);
//           setIsSwitchingCommunity(true);
//           // Clear all cache to ensure fresh data
//           try {
//             const keys = await AsyncStorage.getAllKeys();
//             const cacheKeys = keys.filter((key) => key.startsWith('home_'));
//             await AsyncStorage.multiRemove(cacheKeys);
//           } catch (error) {
//             console.error('Error clearing cache on init:', error);
//           }
//           await fetchData(true); // Force fetch fresh data
//         } else if (joinedCommunities.length > 0) {
//           // If no stored ID or it's invalid, select the first community
//           setSelectedCommunityId(joinedCommunities[0].id);
//           await AsyncStorage.setItem('selectedCommunityId', joinedCommunities[0].id.toString());
//           setIsSwitchingCommunity(true);
//           // Clear all cache to ensure fresh data
//           try {
//             const keys = await AsyncStorage.getAllKeys();
//             const cacheKeys = keys.filter((key) => key.startsWith('home_'));
//             await AsyncStorage.multiRemove(cacheKeys);
//           } catch (error) {
//             console.error('Error clearing cache on init:', error);
//           }
//           await fetchData(true); // Force fetch fresh data
//         }

//         await getGreeting();
//       } catch (error) {
//         console.error('Initialization error:', error);
//         setSelectedCommunityId(null);
//         await AsyncStorage.removeItem('selectedCommunityId');
//       }
//     };
//     initialize();

//     return () => {
//       scriptureAnims.current.forEach(anim => {
//         anim.fade.stopAnimation();
//         anim.scale.stopAnimation();
//       });
//       sermonAnims.current.forEach(anim => {
//         anim.fade.stopAnimation();
//         anim.slide.stopAnimation();
//       });
//       eventAnims.current.forEach(anim => {
//         anim.fade.stopAnimation();
//         anim.slide.stopAnimation();
//       });
//       fadeAnim.stopAnimation();
//       slideAnim.stopAnimation();
//     };
//   }, []);

//   useEffect(() => {
//     if (selectedCommunityId !== null) {
//       setIsSwitchingCommunity(true);
//       // Clear all cache to ensure fresh data
//       AsyncStorage.getAllKeys()
//         .then(keys => {
//           const cacheKeys = keys.filter(key => key.startsWith('home_'));
//           return AsyncStorage.multiRemove(cacheKeys);
//         })
//         .then(() => fetchData(true))
//         .catch(error => console.error('Error clearing cache on community change:', error))
//         .finally(() => setIsSwitchingCommunity(false));
//     }
//     getGreeting();
//   }, [selectedCommunityId, language]);

//   const onSelectCommunity = async (communityId) => {
//     setDropdownVisible(false);
//     if (communityId !== selectedCommunityId) {
//       setIsSwitchingCommunity(true);
//       setSelectedCommunityId(communityId);
//       await AsyncStorage.setItem('selectedCommunityId', communityId ? communityId.toString() : '');

//       // Reset all states to ensure fresh data
//       setScriptures([]);
//       setSermons([]);
//       setEvents([]);
//       setCurrentScriptureIndex(0);
//       setLikes({});
//       setLikedStatus({});
//       scriptureAnims.current = [];
//       sermonAnims.current = [];
//       eventAnims.current = [];

//       // Reset animations
//       fadeAnim.setValue(0);
//       slideAnim.setValue(50);

//       // Set loading states
//       setLoadingScripture(true);
//       setLoadingSermons(true);
//       setLoadingEvents(true);

//       // Clear all relevant cache entries
//       try {
//         const keys = await AsyncStorage.getAllKeys();
//         const cacheKeys = keys.filter((key) => key.startsWith('home_'));
//         await AsyncStorage.multiRemove(cacheKeys);
//       } catch (error) {
//         console.error('Error clearing cache:', error);
//       }

//       try {
//         await fetchData(true); // Force fetch fresh data
//         // Scroll to top after fetching new data
//         scrollRef.current?.scrollTo({ y: 0, animated: false });
//       } catch (error) {
//         console.error('Error fetching data for new community:', error);
//         Alert.alert(
//           language === 'sw' ? 'Hitilafu' : 'Error',
//           language === 'sw'
//             ? 'Imeshindwa kupakia data ya jumuiya mpya. Tafadhali jaribu tena.'
//             : 'Failed to load data for the new community. Please try again.'
//         );
//       } finally {
//         setIsSwitchingCommunity(false);
//       }
//     }
//   };

//   const handleNextScripture = useCallback(() => {
//     if (scriptures.length > 0) {
//       const nextIndex = currentScriptureIndex < scriptures.length - 1 ? currentScriptureIndex + 1 : 0;
//       setCurrentScriptureIndex(nextIndex);
//       Animated.parallel([
//         Animated.timing(scriptureAnims.current[nextIndex].fade, {
//           toValue: 1,
//           duration: 400,
//           useNativeDriver: true,
//         }),
//         Animated.timing(scriptureAnims.current[nextIndex].scale, {
//           toValue: 1,
//           duration: 400,
//           useNativeDriver: true,
//         }),
//       ]).start();
//     }
//   }, [scriptures.length, currentScriptureIndex]);

//   const handlePreviousScripture = useCallback(() => {
//     if (scriptures.length > 0) {
//       const prevIndex = currentScriptureIndex > 0 ? currentScriptureIndex - 1 : scriptures.length - 1;
//       setCurrentScriptureIndex(prevIndex);
//       Animated.parallel([
//         Animated.timing(scriptureAnims.current[prevIndex].fade, {
//           toValue: 1,
//           duration: 400,
//           useNativeDriver: true,
//         }),
//         Animated.timing(scriptureAnims.current[prevIndex].scale, {
//           toValue: 1,
//           duration: 400,
//           useNativeDriver: true,
//         }),
//       ]).start();
//     }
//   }, [scriptures.length, currentScriptureIndex]);

//   const handleLike = async () => {
//     const currentScripture = scriptures[currentScriptureIndex];
//     if (!currentScripture?.id) {
//       return;
//     }

//     const isCurrentlyLiked = likedStatus[currentScripture.id] || false;
//     const method = 'POST';
//     const previousLikes = likes[currentScripture.id] || 0;
//     const previousLikedStatus = isCurrentlyLiked;

//     setLikes((prev) => ({
//       ...prev,
//       [currentScripture.id]: isCurrentlyLiked ? previousLikes - 1 : previousLikes + 1,
//     }));
//     setLikedStatus((prev) => ({
//       ...prev,
//       [currentScripture.id]: !isCurrentlyLiked,
//     }));
//     setScriptures((prev) =>
//       prev.map((scripture) =>
//         scripture.id === currentScripture.id
//           ? {
//               ...scripture,
//               liked: !isCurrentlyLiked,
//               likes: isCurrentlyLiked ? previousLikes - 1 : previousLikes + 1,
//             }
//           : scripture
//       )
//     );

//     try {
//       const response = await fetchWithToken(`${BASE_URL}/likes/scripture/${currentScripture.id}`, {
//         method,
//       });

//       if (!response?.success) {
//         setLikes((prev) => ({
//           ...prev,
//           [currentScripture.id]: previousLikes,
//         }));
//         setLikedStatus((prev) => ({
//           ...prev,
//           [currentScripture.id]: previousLikedStatus,
//         }));
//         setScriptures((prev) =>
//           prev.map((scripture) =>
//             scripture.id === currentScripture.id
//               ? { ...scripture, liked: previousLikedStatus, likes: previousLikes }
//               : scripture
//           )
//         );
//         Alert.alert(
//           language === 'sw' ? 'Hitilafu' : 'Error',
//           language === 'sw'
//             ? 'Imeshindwa kupenda au kuondoa like kwa maandiko. Tafadhali jaribu tena.'
//             : 'Failed to like/unlike scripture. Please try again.'
//         );
//       }
//     } catch (error) {
//       setLikes((prev) => ({
//         ...prev,
//         [currentScripture.id]: previousLikes,
//       }));
//       setLikedStatus((prev) => ({
//         ...prev,
//         [currentScripture.id]: previousLikedStatus,
//       }));
//       setScriptures((prev) =>
//         prev.map((scripture) =>
//           scripture.id === currentScripture.id
//             ? { ...scripture, liked: previousLikedStatus, likes: previousLikes }
//             : scripture
//         )
//       );
//       Alert.alert(
//         language === 'sw' ? 'Hitilafu' : 'Error',
//         language === 'sw'
//           ? error.message === 'No authentication token found. Please log in again.'
//             ? 'Tafadhali ingia tena ili kupenda au kuondoa like kwa maandiko.'
//             : 'Imeshindwa kupenda au kuondoa like kwa maandiko. Tafadhali jaribu tena.'
//           : error.message === 'No authentication token found. Please log in again.'
//           ? 'Please log in again to like/unlike the scripture.'
//           : 'Failed to like/unlike scripture. Please try again.'
//       );
//     }
//   };

//   const handleShare = async () => {
//     try {
//       const currentScripture = scriptures[currentScriptureIndex];
//       const shareOptions = {
//         message: `${currentScripture?.verse_text}\n\n${currentScripture?.verse_reference}\nwww.sadaka.com`,
//       };
//       await Share.share(shareOptions);
//     } catch (error) {
//       Alert.alert(
//         language === 'sw' ? 'Hitilafu' : 'Error',
//         language === 'sw'
//           ? 'Imeshindwa kushiriki maandiko. Tafadhali jaribu tena.'
//           : 'Failed to share scripture. Please try again.'
//       );
//     }
//   };

//   const handleQuickAction = (route) => {
//     try {
//       router.push(route);
//     } catch (error) {
//       Alert.alert(
//         language === 'sw' ? 'Hitilafu' : 'Error',
//         language === 'sw'
//           ? 'Imeshindwa kuelekeza kwenye ukurasa. Tafadhali jaribu tena.'
//           : 'Failed to navigate to the page. Please try again.'
//       );
//     }
//   };

//   const CommunityDropdown = () => (
//     <>
//       <TouchableOpacity
//         onPress={() => setDropdownVisible(!dropdownVisible)}
//         style={styles.dropdownToggle}
//       >
//         <Text style={styles.dropdownText}>
//           {selectedCommunityId
//             ? joinedCommunities.find((c) => c.id === selectedCommunityId)?.name || 'Select Community'
//             : language === 'sw' ? 'Hakuna Jumuiya' : 'No community'}
//         </Text>
//         <Ionicons
//           name={dropdownVisible ? 'chevron-up-outline' : 'chevron-down-outline'}
//           size={18}
//           color={GOLD}
//         />
//       </TouchableOpacity>

//       <Modal
//         transparent
//         visible={dropdownVisible}
//         animationType="fade"
//         onRequestClose={() => setDropdownVisible(false)}
//       >
//         <TouchableWithoutFeedback onPress={() => setDropdownVisible(false)}>
//           <View style={styles.modalOverlay} />
//         </TouchableWithoutFeedback>

//         <View style={styles.dropdownListContainer}>
//           <FlatList
//             data={joinedCommunities}
//             keyExtractor={(item) => (item.id ? item.id.toString() : 'no_community')}
//             renderItem={({ item }) => (
//               <TouchableOpacity
//                 style={[
//                   styles.dropdownItem,
//                   item.id === selectedCommunityId && styles.dropdownItemSelected,
//                 ]}
//                 onPress={() => onSelectCommunity(item.id)}
//               >
//                 <Text
//                   style={[
//                     styles.dropdownItemText,
//                     item.id === selectedCommunityId ? styles.dropdownItemTextSelected : null,
//                   ]}
//                 >
//                   {item.name}
//                 </Text>
//               </TouchableOpacity>
//             )}
//           />
//         </View>
//       </Modal>
//     </>
//   );

//   const FullPageSkeleton = () => (
//     <ScrollView
//       showsVerticalScrollIndicator={false}
//       contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === 'android' ? 80 : 20 }]}
//     >
//       <View style={styles.section}>
//         <ScriptureSkeleton />
//       </View>
//       <View style={styles.section}>
//         <SkeletonLoader style={{ width: '40%', height: 16, marginHorizontal: 16, marginBottom: 6 }} />
//         <View style={styles.quickActionsContainer}>
//           {[1, 2, 3, 4, 5, 6].map((_, index) => (
//             <SkeletonLoader
//               key={index}
//               style={[styles.quickActionButton, { marginBottom: 8 }]}
//             />
//           ))}
//         </View>
//       </View>
//       <View style={styles.section}>
//         <SkeletonLoader style={{ width: '40%', height: 16, marginHorizontal: 16, marginBottom: 6 }} />
//         <SermonsSkeleton />
//       </View>
//       <View style={[styles.section, { paddingBottom: 20 }]}>
//         <SkeletonLoader style={{ width: '40%', height: 16, marginHorizontal: 16, marginBottom: 6 }} />
//         <EventsSkeleton />
//       </View>
//     </ScrollView>
//   );

//   return (
//     <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
//       <View style={{ flex: 1, backgroundColor: '#fff' }}>
//         <View style={styles.fixedHeader}>
//           <View style={styles.navBar}>
//             <View style={styles.tabs}>
//               <Text style={[styles.tabText, styles.tabActive]}>{labels[language].scripture}</Text>
//               <View style={styles.profileDropdownContainer}>
//                 <MaterialCommunityIcons name="church" size={24} color={GOLD} />
//                 {loadingCommunities ? (
//                   <ActivityIndicator size="small" color={GOLD} />
//                 ) : (
//                   <CommunityDropdown />
//                 )}
//               </View>
//             </View>
//             <View style={styles.icons}>
//               <TouchableOpacity onPress={toggleLanguage} style={styles.iconTouchable}>
//                 <Ionicons name="globe-outline" size={20} color={GOLD} />
//               </TouchableOpacity>
//               <TouchableOpacity
//                 onPress={() => router.push('/notification')}
//                 style={styles.iconTouchable}
//               >
//                 <Ionicons name="notifications-outline" size={20} color={GOLD} />
//               </TouchableOpacity>
//             </View>
//           </View>
//           <View style={styles.greetingRow}>
//             <Ionicons name="sunny-outline" size={16} color="#888" />
//             <Text style={styles.greetingText}>{greeting}</Text>
//           </View>
//         </View>

//         {isSwitchingCommunity || loadingCommunities ? (
//           <FullPageSkeleton />
//         ) : (
//           <Animated.View style={[styles.container, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
//             <ScrollView
//               showsVerticalScrollIndicator={false}
//               contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === 'android' ? 80 : 20 }]}
//               ref={scrollRef}
//               refreshControl={
//                 <RefreshControl
//                   refreshing={refreshing}
//                   onRefresh={handleRefresh}
//                   colors={[GOLD]}
//                   tintColor={GOLD}
//                   title="Refreshing..."
//                   titleColor={GOLD}
//                 />
//               }
//             >
//               <View style={styles.section}>
//                 {loadingScripture ? (
//                   <ScriptureSkeleton />
//                 ) : scriptures.length > 0 ? (
//                   <View style={styles.scriptureContainer}>
//                     <View style={styles.smallImageContainer}>
//                       <FlatList
//                         data={scriptures}
//                         keyExtractor={(item, index) => index.toString()}
//                         horizontal
//                         pagingEnabled
//                         showsHorizontalScrollIndicator={false}
//                         onMomentumScrollEnd={(event) => {
//                           const index = Math.round(event.nativeEvent.contentOffset.x / 60);
//                           if (index >= 0 && index < scriptures.length) {
//                             setCurrentScriptureIndex(index);
//                             Animated.parallel([
//                               Animated.timing(scriptureAnims.current[index].fade, {
//                                 toValue: 1,
//                                 duration: 400,
//                                 useNativeDriver: true,
//                               }),
//                               Animated.timing(scriptureAnims.current[index].scale, {
//                                 toValue: 1,
//                                 duration: 400,
//                                 useNativeDriver: true,
//                               }),
//                             ]).start();
//                           }
//                         }}
//                         renderItem={({ item, index }) => (
//                           <Animated.View
//                             style={{
//                               opacity: scriptureAnims.current[index]?.fade || 0,
//                               transform: [{ scale: scriptureAnims.current[index]?.scale || 0.8 }],
//                             }}
//                           >
//                             <View style={styles.smallImageItem}>
//                               <Image
//                                 source={{ uri: item.imageUrl || FALLBACK_IMAGE }}
//                                 style={styles.smallImage}
//                                 resizeMode="cover"
//                               />
//                               <View style={styles.smallImageOverlay}>
//                                 <Text style={styles.smallVerseText}>{item.verse_reference.toUpperCase()}</Text>
//                               </View>
//                             </View>
//                           </Animated.View>
//                         )}
//                       />
//                     </View>

//                     <Animated.View
//                       style={{
//                         flex: 1,
//                         opacity: scriptureAnims.current[currentScriptureIndex]?.fade || 0,
//                         transform: [{ scale: scriptureAnims.current[currentScriptureIndex]?.scale || 0.8 }],
//                       }}
//                     >
//                       <View style={styles.wordCard}>
//                         <Image
//                           source={{ uri: scriptures[currentScriptureIndex]?.imageUrl || FALLBACK_IMAGE }}
//                           style={styles.wordImage}
//                           resizeMode="cover"
//                           onError={(e) => console.log('Scripture image error:', e.nativeEvent.error)}
//                         />
//                         <View style={styles.wordOverlay} />
//                         <View style={styles.wordContent}>
//                           <Text style={styles.verseText}>{scriptures[currentScriptureIndex]?.verse_text}</Text>
//                           <Text style={styles.verseReference}>{scriptures[currentScriptureIndex]?.verse_reference}</Text>
//                         </View>
//                         <View style={styles.actionButtons}>
//                           {scriptures.length > 1 && (
//                             <>
//                               <TouchableOpacity onPress={handlePreviousScripture} style={styles.navButton}>
//                                 <Ionicons name="chevron-back-outline" size={24} color="#fff" />
//                               </TouchableOpacity>
//                               <TouchableOpacity onPress={handleNextScripture} style={styles.navButton}>
//                                 <Ionicons name="chevron-forward-outline" size={24} color="#fff" />
//                               </TouchableOpacity>
//                             </>
//                           )}
//                           <View style={styles.socialButtons}>
//                             <View style={styles.socialButtonContainer}>
//                               <TouchableOpacity onPress={handleLike} style={styles.socialButton}>
//                                 <Ionicons
//                                   name={likedStatus[scriptures[currentScriptureIndex]?.id] ? 'heart' : 'heart-outline'}
//                                   size={24}
//                                   color={likedStatus[scriptures[currentScriptureIndex]?.id] ? '#E18731' : '#fff'}
//                                 />
//                               </TouchableOpacity>
//                               <Text style={styles.likeCount}>
//                                 {likes[scriptures[currentScriptureIndex]?.id] || 0}
//                               </Text>
//                             </View>
//                             <TouchableOpacity onPress={handleShare} style={styles.socialButton}>
//                               <Ionicons name="share-outline" size={24} color="#E18731" />
//                             </TouchableOpacity>
//                           </View>
//                         </View>
//                       </View>
//                     </Animated.View>
//                   </View>
//                 ) : (
//                   <Text style={{ paddingHorizontal: 16, color: '#666', fontFamily: 'GothamRegular' }}>
//                     {language === 'sw' ? 'Hakuna maandiko yanayopatikana.' : 'No scripture found.'}
//                   </Text>
//                 )}
//               </View>

//               <View style={styles.section}>
//                 <Text style={styles.sectionTitle}>{labels[language].quickActions}</Text>
//                 <View style={styles.quickActionsContainer}>
//                   {/* <TouchableOpacity
//                     style={[styles.quickActionButton, styles.firstQuickActionButton]}
//                     onPress={() => handleQuickAction('main/contribution')}
//                   >
//                     <Ionicons name="cash-outline" size={24} color="#fff" />
//                     <Text style={[styles.quickActionText, styles.firstQuickActionText]}>
//                       {labels[language].offering}
//                     </Text>
//                   </TouchableOpacity> */}
//                     <TouchableOpacity
//                     style={styles.quickActionButton}
//                     onPress={() => handleQuickAction('/main/contribution')}
//                   >
//                      <Ionicons name="cash-outline" size={24} color="#000" />
//                     <Text style={styles.quickActionText}>
//                       {labels[language].payTithe}
//                     </Text>
//                   </TouchableOpacity>
//                   <TouchableOpacity
//                     style={styles.quickActionButton}
//                     onPress={() => handleQuickAction('/main/contribution')}
//                   >
//                     <MaterialCommunityIcons name="hand-heart-outline" size={24} color="#000" />
//                     <Text style={styles.quickActionText}>
//                       {labels[language].payTithe}
//                     </Text>
//                   </TouchableOpacity>
//                   <TouchableOpacity
//                     style={styles.quickActionButton}
//                     onPress={() => handleQuickAction('')}
//                   >
//                   <MaterialCommunityIcons name="book-open-page-variant" size={24} color="#000" />
//                     <Text style={styles.quickActionText}>
//                       {labels[language].donation}
//                     </Text>
//                   </TouchableOpacity>
//                   {/* <TouchableOpacity
//                     style={styles.quickActionButton}
//                     onPress={() => handleQuickAction('')}
//                   >
//                     <MaterialCommunityIcons name="book-open-page-variant" size={24} color="#000" />
//                     <Text style={styles.quickActionText}>
//                       {labels[language].bible}
//                     </Text>
//                   </TouchableOpacity>
//                   <TouchableOpacity
//                     style={styles.quickActionButton}
//                     onPress={() => handleQuickAction('')}
//                   >
//                     <MaterialCommunityIcons name="bell" size={24} color="#000" />
//                     <Text style={styles.quickActionText}>
//                       {labels[language].church}
//                     </Text>
//                   </TouchableOpacity>
//                   <TouchableOpacity
//                     style={styles.quickActionButton}
//                     onPress={() => handleQuickAction('')}
//                   >
//                     <MaterialCommunityIcons name="dots-vertical" size={24} color="#000" />
//                     <Text style={styles.quickActionText}>
//                       {labels[language].other}
//                     </Text>
//                   </TouchableOpacity> */}
//                 </View>
//               </View>

//               <View style={styles.section}>
//                 <Text style={styles.sectionTitle}>{labels[language].sermons}</Text>
//                 {loadingSermons ? (
//                   <SermonsSkeleton />
//                 ) : sermons.length > 0 ? (
//                   <ScrollView
//                     horizontal
//                     showsHorizontalScrollIndicator={false}
//                     contentContainerStyle={{ paddingHorizontal: 16, marginTop: 8 }}
//                   >
//                     {sermons.map((sermon, index) => (
//                       <Animated.View
//                         key={sermon.id}
//                         style={{
//                           opacity: sermonAnims.current[index]?.fade || 0,
//                           transform: [{ translateX: sermonAnims.current[index]?.slide || 30 }],
//                         }}
//                       >
//                         <TouchableOpacity
//                           style={styles.sermonCard}
//                           activeOpacity={0.8}
//                           onPress={() =>
//                             router.push({
//                               pathname: '/sermon',
//                               params: { id: sermon.id },
//                             })
//                           }
//                         >
//                           <Image
//                             source={{ uri: sermon.imageUrl }}
//                             style={styles.sermonImage}
//                             resizeMode="cover"
//                             onError={(e) => console.log(`Sermon image error (${sermon.title}):`, e.nativeEvent.error)}
//                           />
//                           <View style={styles.sermonOverlay}>
//                             <Text style={styles.sermonTitle}>{sermon.title}</Text>
//                             <Text style={styles.sermonDescription} numberOfLines={2}>{sermon.description}</Text>
//                           </View>
//                         </TouchableOpacity>
//                       </Animated.View>
//                     ))}
//                   </ScrollView>
//                 ) : (
//                   <Text style={{ textAlign: 'center', fontFamily: 'GothamRegular' }}>
//                     {language === 'sw' ? 'Hakuna mahubiri yanayopatikana.' : 'Looks like there are no sermons yet. Connect with your church community to access messages and reflections.'}
//                   </Text>
//                 )}
//               </View>

//               <View style={[styles.section, { paddingBottom: 20 }]}>
//                 <Text style={styles.sectionTitle}>{labels[language].events}</Text>
//                 {loadingEvents ? (
//                   <EventsSkeleton />
//                 ) : events.length > 0 ? (
//                   <View style={{ paddingHorizontal: 16, marginTop: 8 }}>
//                     {events.map((event, index) => (
//                       <Animated.View
//                         key={event.id}
//                         style={{
//                           opacity: eventAnims.current[index]?.fade || 0,
//                           transform: [{ translateY: eventAnims.current[index]?.slide || 30 }],
//                         }}
//                       >
//                         <TouchableOpacity
//                           style={styles.eventCardVertical}
//                           activeOpacity={0.8}
//                           onPress={() =>
//                             router.push({
//                               pathname: '/EventDetailScreen',
//                               params: { id: event.id },
//                             })
//                           }
//                         >
//                           <Image
//                             source={{ uri: event.imageUrl }}
//                             style={styles.eventImageVertical}
//                             resizeMode="cover"
//                             onError={(e) => console.log(`Event image error (${event.name || 'Unnamed'}):`, e.nativeEvent.error)}
//                           />
//                           <View style={styles.eventInfoVertical}>
//                             <Text style={styles.eventName}>{event.name || 'Unnamed Event'}</Text>
//                             <Text style={styles.eventTime}>
//                               {event.eventDate
//                                 ? new Date(event.eventDate).toLocaleString(undefined, {
//                                     weekday: 'short',
//                                     month: 'short',
//                                     day: 'numeric',
//                                     hour: '2-digit',
//                                     minute: '2-digit',
//                                     hour12: true,
//                                   })
//                                 : 'Time not specified'}
//                             </Text>
//                             <Text style={styles.eventLocation}>
//                               {[
//                                 event.street,
//                                 event.district,
//                                 event.region,
//                               ]
//                                 .filter(Boolean)
//                                 .join(', ') || 'No location'}
//                             </Text>
//                             <Text style={styles.eventDescription} numberOfLines={2}>{event.description || ''}</Text>
//                           </View>
//                         </TouchableOpacity>
//                       </Animated.View>
//                     ))}
//                   </View>
//                 ) : (
//                   <Text style={{ textAlign: 'center', fontFamily: 'GothamRegular' }}>
//                     {language === 'sw' ? 'Hakuna matukio yanayopatikana.' : 'No events yet. Join a community to discover fellowships, worship nights, and special services near you.'}
//                   </Text>
//                 )}
//               </View>
//             </ScrollView>
//           </Animated.View>
//         )}
//       </View>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { 
//     flex: 1, 
//     backgroundColor: '#fff' 
//   },
//   fixedHeader: {
//     backgroundColor: '#fff',
//     paddingHorizontal: 16,
//     paddingBottom: 8,
//     position: 'absolute',
//     top: 0,
//     left: 0,
//     right: 0,
//     zIndex: 10,
//   },
//   navBar: { 
//     flexDirection: 'row', 
//     justifyContent: 'space-between', 
//     alignItems: 'center' 
//   },
//   tabs: { 
//     flexDirection: 'row', 
//     alignItems: 'center' 
//   },
//   tabText: { 
//     fontSize: 14, 
//     marginRight: 4, 
//     fontFamily: 'GothamBold' 
//   },
//   tabActive: { 
//     color: GOLD 
//   },
//   icons: { 
//     flexDirection: 'row', 
//     alignItems: 'center' 
//   },
//   iconTouchable: { 
//     marginRight: 12, 
//     padding: 4, 
//     borderRadius: 6 
//   },
//   greetingRow: { 
//     flexDirection: 'row', 
//     alignItems: 'center', 
//     marginTop: 6 
//   },
//   greetingText: { 
//     fontSize: 12, 
//     color: '#E18731', 
//     marginLeft: 6, 
//     fontFamily: 'GothamBold' 
//   },
//   profileDropdownContainer: { 
//     flexDirection: 'row', 
//     alignItems: 'center' 
//   },
//   dropdownToggle: { 
//     flexDirection: 'row', 
//     alignItems: 'center', 
//     marginLeft: 6, 
//     paddingHorizontal: 8, 
//     paddingVertical: 4, 
//     borderWidth: 1, 
//     borderColor: GOLD, 
//     borderRadius: 6 
//   },
//   dropdownText: { 
//     fontSize: 12, 
//     color: GOLD, 
//     marginRight: 4, 
//     fontFamily: 'GothamBold' 
//   },
//   modalOverlay: { 
//     flex: 1, 
//     backgroundColor: 'rgba(0,0,0,0.3)' 
//   },
//   dropdownListContainer: { 
//     position: 'absolute', 
//     top: 110, 
//     right: 16, 
//     width: 200, 
//     backgroundColor: '#fff', 
//     borderRadius: 8, 
//     maxHeight: 250, 
//     shadowColor: '#000', 
//     shadowOffset: { width: 0, height: 6 }, 
//     shadowOpacity: 0.15, 
//     shadowRadius: 10, 
//     elevation: 10 
//   },
//   dropdownItem: { 
//     paddingVertical: 12, 
//     paddingHorizontal: 16 
//   },
//   dropdownItemSelected: { 
//     backgroundColor: GOLD 
//   },
//   dropdownItemText: { 
//     fontSize: 14, 
//     color: '#222', 
//     fontFamily: 'GothamRegular' 
//   },
//   dropdownItemTextSelected: { 
//     color: '#FFFFFF', 
//     fontFamily: 'GothamBold' 
//   },
//   scrollContent: {
//     backgroundColor: '#fff',
//     minHeight: height + 100,
//     paddingTop: 60,
//   },
//   section: { 
//     marginBottom: 20,
//     backgroundColor: '#fff' 
//   },
//   sectionTitle: { 
//     fontSize: 15, 
//     color: '#222', 
//     paddingHorizontal: 16, 
//     fontFamily: 'GothamBold' 
//   },
//   scriptureContainer: { 
//     flexDirection: 'row', 
//     marginHorizontal: 16, 
//     alignItems: 'center', 
//     paddingVertical: 10,
//   },
//   shadowWrapper: {
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.3,
//     shadowRadius: 4.65,
//     elevation: 8,
//     backgroundColor: '#fff',
//     borderRadius: 8,
//   },
//   smallImageContainer: { 
//     width: 60, 
//     height: 250, 
//     borderRadius: 10, 
//     overflow: 'hidden', 
//     marginRight: 12 
//   },
//   smallImageItem: { 
//     width: 60, 
//     height: 250, 
//     position: 'relative', 
//     justifyContent: 'center', 
//     alignItems: 'center' 
//   },
//   smallImage: { 
//     width: '100%', 
//     height: '100%', 
//     position: 'absolute' 
//   },
//   smallImageOverlay: { 
//     ...StyleSheet.absoluteFillObject, 
//     backgroundColor: 'rgba(0,0,0,0.6)', 
//     borderRadius: 10, 
//     justifyContent: 'center', 
//     alignItems: 'center' 
//   },
//   smallVerseText: {
//     position: 'absolute',
//     top: '50%',
//     left: '50%',
//     transform: [{ translateX: -100 }, { translateY: -25 }, { rotate: '-90deg' }],
//     color: '#fff',
//     fontSize: 20,
//     fontWeight: '900',
//     textAlign: 'center',
//     width: 230,
//     height: 50,
//     includeFontPadding: false,
//     textTransform: 'uppercase',
//     fontFamily: 'GothamBold',
//   },
//   wordCard: { 
//     flex: 1, 
//     height: 250, 
//     overflow: 'hidden', 
//     backgroundColor: '#fff', 
//     position: 'relative' 
//   },
//   wordImage: { 
//     width: '100%', 
//     height: '100%', 
//     borderRadius: 10, 
//     position: 'absolute', 
//     top: 0, 
//     left: 0 
//   },
//   wordOverlay: { 
//     ...StyleSheet.absoluteFillObject, 
//     backgroundColor: 'rgba(0,0,0,0.4)', 
//     borderRadius: 10, 
//     justifyContent: 'center', 
//     alignItems: 'center'
//   },
//   wordContent: { 
//     flex: 1, 
//     justifyContent: 'center', 
//     alignItems: 'center', 
//     padding: 15, 
//     position: 'relative' 
//   },
//   verseText: { 
//     color: '#fff', 
//     fontSize: 15, 
//     lineHeight: 24, 
//     textAlign: 'center', 
//     fontFamily: 'GothamMedium', 
//     fontWeight: '500' 
//   },
//   verseReference: {
//     color: '#fff',
//     fontSize: 13,
//     marginTop: 8,
//     textAlign: 'center',
//     fontFamily: 'GothamBold',
//   },
//   sermonCard: { 
//     width: 110, 
//     height: 80, 
//     borderRadius: 12, 
//     marginRight: 16, 
//     overflow: 'hidden', 
//   },
//   sermonImage: { 
//     width: '100%', 
//     height: '100%', 
//     position: 'absolute' 
//   },
//   sermonOverlay: { 
//     flex: 3, 
//     backgroundColor: 'rgba(0,0,0,0.5)', 
//     justifyContent: 'center', 
//     paddingHorizontal: 6, 
//     paddingBottom: 6 
//   },
//   sermonTitle: { 
//     color: '#fff', 
//     fontSize: 11, 
//     fontWeight: '500',
//     textAlign: 'center', 
//     fontFamily: 'GothamBold',
//   },
//   sermonDescription: { 
//     color: '#fff', 
//     fontSize: 9, 
//     marginTop: 2, 
//     fontFamily: 'GothamBold' 
//   },
//   eventCardVertical: { 
//     flexDirection: 'row', 
//     alignItems: 'center', 
//     backgroundColor: '#fff', 
//     borderRadius: 8, 
//     padding: 8, 
//     marginBottom: 8, 
//   },
//   eventImageVertical: { 
//     width: 110, 
//     height: 80, 
//     borderRadius: 8, 
//     marginRight: 12, 
//     backgroundColor: '#eee' 
//   },
//   eventInfoVertical: { 
//     flex: 1, 
//     paddingHorizontal: 12, 
//     paddingVertical: 5, 
//     justifyContent: 'center' 
//   },
//   eventName: { 
//     fontSize: 13, 
//     color: '#222', 
//     fontFamily: 'GothamBold' 
//   },
//   eventTime: { 
//     fontSize: 12, 
//     color: GOLD, 
//     marginTop: 2, 
//     fontFamily: 'GothamBold' 
//   },
//   eventLocation: { 
//     fontSize: 11, 
//     color: '#666', 
//     marginTop: 2, 
//     fontFamily: 'GothamRegular' 
//   },
//   eventDescription: {
//     fontSize: 11,
//     color: '#666',
//     marginTop: 2,
//     fontFamily: 'GothamRegular',
//   },
//   actionButtons: { 
//     position: 'absolute', 
//     bottom: 10, 
//     left: 10, 
//     right: 10, 
//     flexDirection: 'row', 
//     justifyContent: 'space-between', 
//     alignItems: 'center' 
//   },
//   navButton: { 
//     backgroundColor: 'rgba(0,0,0,0.5)', 
//     borderRadius: 20, 
//     padding: 5 
//   },
//   socialButtons: { 
//     flexDirection: 'row', 
//     justifyContent: 'center', 
//     flex: 1, 
//     alignItems: 'center' 
//   },
//   socialButtonContainer: { 
//     flexDirection: 'row', 
//     alignItems: 'center', 
//     marginHorizontal: 5 
//   },
//   socialButton: { 
//     padding: 5 
//   },
//   likeCount: { 
//     color: '#fff', 
//     fontSize: 12, 
//     marginLeft: 5, 
//     fontFamily: 'GothamRegular' 
//   },
//   quickActionsContainer: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     justifyContent: 'space-between',
//     paddingHorizontal: 16,
//     marginTop: 6,
//   },
//   quickActionButton: {
//     width: '30%',
//     backgroundColor: '#fff',
//     borderWidth: 1,
//     borderColor: '#E18731',
//     borderRadius: 8,
//     padding: 6,
//     alignItems: 'center',
//     marginBottom: 8,
//   },
//   firstQuickActionButton: {
//     backgroundColor: '#E18731',
//   },
//   quickActionText: {
//     fontSize: 12,
//     color: '#222',
//     textAlign: 'center',
//     fontFamily: 'GothamRegular',
//     marginTop: 4,
//   },
//   firstQuickActionText: {
//     color: '#fff',
//   },
// });


import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  FlatList,
  Image,
  Modal,
  Platform,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { BASE_URL } from '../apiConfig';

const { width, height } = Dimensions.get('window');
const GOLD = '#E18731';
const FALLBACK_IMAGE = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTb_oySS2-AZYC97VkAwMB1NKY1Wm1qHy_CeQ&s';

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

const ScriptureSkeleton = () => (
  <View style={styles.scriptureContainer}>
    <SkeletonLoader style={[styles.smallImageContainer, { marginRight: 12 }]} />
    <View style={styles.wordCard}>
      <SkeletonLoader style={[styles.wordImage, { borderRadius: 10 }]} />
    </View>
  </View>
);

const SermonsSkeleton = () => (
  <View style={{ paddingHorizontal: 16, marginTop: 8, flexDirection: 'row' }}>
    {[1, 2, 3].map((_, index) => (
      <SkeletonLoader
        key={index}
        style={[styles.sermonCard, { marginRight: 16 }]}
      />
    ))}
  </View>
);

const EventsSkeleton = () => (
  <View style={{ paddingHorizontal: 16, marginTop: 8 }}>
    {[1, 2].map((_, index) => (
      <View key={index} style={styles.eventCardVertical}>
        <SkeletonLoader style={[styles.eventImageVertical, { marginRight: 12 }]} />
        <View style={styles.eventInfoVertical}>
          <SkeletonLoader style={{ width: '80%', height: 16, marginBottom: 6 }} />
          <SkeletonLoader style={{ width: '60%', height: 14, marginBottom: 4 }} />
          <SkeletonLoader style={{ width: '70%', height: 12 }} />
        </View>
      </View>
    ))}
  </View>
);

export default function HomeScreen() {
  const router = useRouter();
  const scrollRef = useRef(null);

  const [language, setLanguage] = useState('en');
  const [user, setUser] = useState(null);
  const [scriptures, setScriptures] = useState([]);
  const [currentScriptureIndex, setCurrentScriptureIndex] = useState(0);
  const [sermons, setSermons] = useState([]);
  const [events, setEvents] = useState([]);
  const [loadingScripture, setLoadingScripture] = useState(true);
  const [loadingSermons, setLoadingSermons] = useState(true);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingCommunities, setLoadingCommunities] = useState(true);
  const [isSwitchingCommunity, setIsSwitchingCommunity] = useState(false);
  const [joinedCommunities, setJoinedCommunities] = useState([]);
  const [selectedCommunityId, setSelectedCommunityId] = useState(null);
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [likes, setLikes] = useState({});
  const [likedStatus, setLikedStatus] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const [greeting, setGreeting] = useState('');

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scriptureAnims = useRef([]);
  const sermonAnims = useRef([]);
  const eventAnims = useRef([]);

  const labels = {
    en: { 
      sermons: 'Sermons', 
      events: 'Upcoming Events',
      quickActions: 'Quick Actions',
      offering: 'Offering',
      payTithe: 'Pay Tithe',
      donation: 'Bible quiz',
      bible: 'Bible',
      church: 'Updates',
      other: 'Other',
      noCommunityMessage: 'Join a community to discover fellowships, worship nights, and special services near you.'
    },
    sw: { 
      sermons: 'Mahubiri', 
      events: 'Matukio Yanayokuja',
      quickActions: 'Vitendo vya Haraka',
      offering: 'Sadaka',
      payTithe: 'Toa Zaka',
      donation: 'Jaribio la Biblia',
      bible: 'Biblia',
      church: 'Masasisho',
      other: 'Nyingine',
      noCommunityMessage: 'Jiunge na jumuiya ili kuona mahubiri na matukio.'
    },
  };

  const toggleLanguage = () => setLanguage((prev) => (prev === 'en' ? 'sw' : 'en'));

  async function fetchWithToken(url, options = {}) {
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
        // throw new Error(`HTTP error! status: ${res.status}`);
      }

      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await res.json();
      } else {
        // throw new Error('Invalid response format: Expected JSON');
      }
    } catch (error) {
      throw error;
    }
  }

  const getCacheKey = (type) => `home_${type}_${selectedCommunityId || 'no_community'}`;

  const loadCachedData = async () => {
    try {
      const cachedScriptures = await AsyncStorage.getItem(getCacheKey('scriptures'));
      if (cachedScriptures) {
        const parsedScriptures = JSON.parse(cachedScriptures);
        setScriptures(parsedScriptures);
        setCurrentScriptureIndex(0);
        scriptureAnims.current = parsedScriptures.map(() => ({
          fade: new Animated.Value(0),
          scale: new Animated.Value(0.8),
        }));
        const initialLikes = {};
        const initialLikedStatus = {};
        parsedScriptures.forEach((scripture) => {
          initialLikes[scripture.id] = scripture.likes;
          initialLikedStatus[scripture.id] = scripture.liked;
        });
        setLikes(initialLikes);
        setLikedStatus(initialLikedStatus);
      }

      if (selectedCommunityId) {
        const cachedSermons = await AsyncStorage.getItem(getCacheKey('sermons'));
        if (cachedSermons) {
          const parsedSermons = JSON.parse(cachedSermons);
          setSermons(parsedSermons);
          sermonAnims.current = parsedSermons.map(() => ({
            fade: new Animated.Value(0),
            slide: new Animated.Value(30),
          }));
        }

        const cachedEvents = await AsyncStorage.getItem(getCacheKey('events'));
        if (cachedEvents) {
          const parsedEvents = JSON.parse(cachedEvents);
          setEvents(parsedEvents);
          eventAnims.current = parsedEvents.map(() => ({
            fade: new Animated.Value(0),
            slide: new Animated.Value(30),
          }));
        }
      }

      return !!(cachedScriptures && (!selectedCommunityId || (cachedSermons && cachedEvents)));
    } catch (error) {
      // console.error('Error loading cached data:', error);
      return false;
    }
  };

  const cacheData = async () => {
    try {
      if (scriptures.length > 0) await AsyncStorage.setItem(getCacheKey('scriptures'), JSON.stringify(scriptures));
      if (selectedCommunityId && sermons.length > 0) await AsyncStorage.setItem(getCacheKey('sermons'), JSON.stringify(sermons));
      if (selectedCommunityId && events.length > 0) await AsyncStorage.setItem(getCacheKey('events'), JSON.stringify(events));
    } catch (error) {
      // console.error('Error caching data:', error);
    }
  };

  const fetchJoinedCommunities = async () => {
    setLoadingCommunities(true);
    try {
      const res = await fetchWithToken(`${BASE_URL}/communities/joined`);
      if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
        const formattedCommunities = res.data.map((c) => ({
          id: c.id.toString(),
          name: c.name || 'Unnamed Community',
          description: c.description || 'No description available',
          image: c.logo || FALLBACK_IMAGE,
          memberCount: c.members !== undefined ? c.members : c.memberCount || 0,
        }));
        setJoinedCommunities(formattedCommunities);

        // Load last selected community ID from AsyncStorage
        const storedCommunityId = await AsyncStorage.getItem('selectedCommunityId');
        const initialId = storedCommunityId && formattedCommunities.some(c => c.id === storedCommunityId)
          ? storedCommunityId
          : formattedCommunities[0].id;

        setSelectedCommunityId(initialId);
        await AsyncStorage.setItem('selectedCommunityId', initialId.toString());
      } else {
        setJoinedCommunities([]);
        setSelectedCommunityId(null);
        await AsyncStorage.removeItem('selectedCommunityId');
      }
    } catch (error) {
      // console.error('Error fetching communities:', error);
      setJoinedCommunities([]);
      setSelectedCommunityId(null);
      await AsyncStorage.removeItem('selectedCommunityId');
    } finally {
      setLoadingCommunities(false);
    }
  };

  const fetchData = async (forceFetch = false) => {
    if (!forceFetch && !isSwitchingCommunity) {
      const hasCache = await loadCachedData();
      if (hasCache) {
        setLoadingScripture(false);
        setLoadingSermons(false);
        setLoadingEvents(false);
        animateSections();
        return;
      }
    }

    setLoadingScripture(true);
    try {
      // Fetch scriptures without communityId if none is selected
      const scriptureUrl = `${BASE_URL}/scriptures/user/${selectedCommunityId ? `${selectedCommunityId}` : ''}`;
      const scriptureRes = await fetchWithToken(scriptureUrl);

      if (scriptureRes?.success && Array.isArray(scriptureRes.data)) {
        const scriptureData = scriptureRes.data.map((apiScripture) => ({
          id: apiScripture.id,
          label: apiScripture.label || "Verse of the Day",
          verse_reference: apiScripture.name,
          verse_text: apiScripture.description,
          imageUrl: apiScripture.photo || FALLBACK_IMAGE,
          communityId: apiScripture.communityId,
          likes: apiScripture.likes || 0,
          liked: apiScripture.liked || false,
        }));
        setScriptures(scriptureData);

        const initialLikes = {};
        const initialLikedStatus = {};
        scriptureData.forEach((scripture) => {
          initialLikes[scripture.id] = scripture.likes;
          initialLikedStatus[scripture.id] = scripture.liked;
        });
        setLikes(initialLikes);
        setLikedStatus(initialLikedStatus);

        scriptureAnims.current = scriptureData.map(() => ({
          fade: new Animated.Value(0),
          scale: new Animated.Value(0.8),
        }));
        setCurrentScriptureIndex(0);
      } else {
        setScriptures([]);
        scriptureAnims.current = [];
      }
    } catch (error) {
      // console.error('Error fetching scriptures:', error);
      setScriptures([]);
      scriptureAnims.current = [];
    } finally {
      setLoadingScripture(false);
    }

    if (selectedCommunityId) {
      setLoadingSermons(true);
      try {
        const sermonsUrl = `${BASE_URL}/sermons/user/${selectedCommunityId}`;
        const sermonsRes = await fetchWithToken(sermonsUrl);

        if (sermonsRes?.success && Array.isArray(sermonsRes.data)) {
          const sermonData = sermonsRes.data.map((sermon) => ({
            id: sermon.id,
            title: sermon.name,
            imageUrl: sermon.photo || FALLBACK_IMAGE,
          }));
          setSermons(sermonData);
          sermonAnims.current = sermonData.map(() => ({
            fade: new Animated.Value(0),
            slide: new Animated.Value(30),
          }));
        } else {
          setSermons([]);
          sermonAnims.current = [];
        }
      } catch (error) {
        // console.error('Error fetching sermons:', error);
        setSermons([]);
        sermonAnims.current = [];
      } finally {
        setLoadingSermons(false);
      }

      setLoadingEvents(true);
      try {
        const eventsUrl = `${BASE_URL}/events/upcoming/${selectedCommunityId}`;
        const eventsRes = await fetchWithToken(eventsUrl);
        if (eventsRes?.success && Array.isArray(eventsRes.data)) {
          const eventData = eventsRes.data.map((event) => ({
            id: event.id,
            name: event.name,
            eventDate: event.eventDate,
            street: event.street,
            district: event.district,
            region: event.region,
            imageUrl: event.imageUrl || FALLBACK_IMAGE,
          }));
          setEvents(eventData);
          eventAnims.current = eventData.map(() => ({
            fade: new Animated.Value(0),
            slide: new Animated.Value(30),
          }));
        } else {
          setEvents([]);
          eventAnims.current = [];
        }
      } catch (error) {
        // console.error('Error fetching events:', error);
        setEvents([]);
        eventAnims.current = [];
      } finally {
        setLoadingEvents(false);
      }
    } else {
      setSermons([]);
      setEvents([]);
      sermonAnims.current = [];
      eventAnims.current = [];
      setLoadingSermons(false);
      setLoadingEvents(false);
    }

    await cacheData();
    animateSections();
    setIsSwitchingCommunity(false);
  };

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchJoinedCommunities();
      await fetchData(true);
    } catch (error) {
      Alert.alert(
        language === 'sw' ? 'Hitilafu' : 'Error',
        language === 'sw'
          ? 'Imeshindwa kusasisha data. Tafadhali jaribu tena.'
          : 'Failed to refresh data. Please try again.'
      );
    } finally {
      setRefreshing(false);
    }
  }, [language, selectedCommunityId]);

  const animateSections = () => {
    const animations = [];

    scriptureAnims.current.forEach((anim) => {
      animations.push(
        Animated.parallel([
          Animated.timing(anim.fade, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(anim.scale, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      );
    });

    sermonAnims.current.forEach((anim, index) => {
      animations.push(
        Animated.sequence([
          Animated.delay(index * 100),
          Animated.parallel([
            Animated.timing(anim.fade, {
              toValue: 1,
              duration: 400,
              useNativeDriver: true,
            }),
            Animated.timing(anim.slide, {
              toValue: 0,
              duration: 400,
              useNativeDriver: true,
            }),
          ]),
        ])
      );
    });

    eventAnims.current.forEach((anim, index) => {
      animations.push(
        Animated.sequence([
          Animated.delay(index * 200),
          Animated.parallel([
            Animated.timing(anim.fade, {
              toValue: 1,
              duration: 400,
              useNativeDriver: true,
            }),
            Animated.timing(anim.slide, {
              toValue: 0,
              duration: 400,
              useNativeDriver: true,
            }),
          ]),
        ])
      );
    });

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      ...animations,
    ]).start();
  };

  const getGreeting = async () => {
    try {
      const hour = new Date().getHours();
      const firstName = (await AsyncStorage.getItem('FirstName')) || '';
      let greetingText = '';

      if (language === 'sw') {
        if (hour < 12) greetingText = `HABARI ZA ASUBUHI${firstName ? ', ' + firstName.toUpperCase() : ''}`;
        else if (hour < 18) greetingText = `HABARI ZA MCHANA${firstName ? ', ' + firstName.toUpperCase() : ''}`;
        else greetingText = `HABARI ZA JIONI${firstName ? ', ' + firstName.toUpperCase() : ''}`;
      } else {
        if (hour < 12) greetingText = `GOOD MORNING${firstName ? ', ' + firstName.toUpperCase() : ''}`;
        else if (hour < 17) greetingText = `GOOD AFTERNOON${firstName ? ', ' + firstName.toUpperCase() : ''}`;
        else greetingText = `GOOD EVENING${firstName ? ', ' + firstName.toUpperCase() : ''}`;
      }

      setGreeting(greetingText);
    } catch (error) {
      setGreeting(language === 'sw' ? 'HABARI' : 'HELLO');
    }
  };

  useEffect(() => {
    const initialize = async () => {
      try {
        const userData = await AsyncStorage.getItem('userData');
        if (userData) setUser(JSON.parse(userData));

        await fetchJoinedCommunities();
        await fetchData(true); // Always fetch fresh data on initialization
        await getGreeting();
      } catch (error) {
        console.error('Initialization error:', error);
        setSelectedCommunityId(null);
        await AsyncStorage.removeItem('selectedCommunityId');
      }
    };
    initialize();

    return () => {
      scriptureAnims.current.forEach(anim => {
        anim.fade.stopAnimation();
        anim.scale.stopAnimation();
      });
      sermonAnims.current.forEach(anim => {
        anim.fade.stopAnimation();
        anim.slide.stopAnimation();
      });
      eventAnims.current.forEach(anim => {
        anim.fade.stopAnimation();
        anim.slide.stopAnimation();
      });
      fadeAnim.stopAnimation();
      slideAnim.stopAnimation();
    };
  }, []);

  useEffect(() => {
    if (selectedCommunityId !== null) {
      setIsSwitchingCommunity(true);
      AsyncStorage.getAllKeys()
        .then(keys => {
          const cacheKeys = keys.filter(key => key.startsWith('home_'));
          return AsyncStorage.multiRemove(cacheKeys);
        })
        .then(() => fetchData(true))
        .catch(error => console.error('Error clearing cache on community change:', error))
        .finally(() => setIsSwitchingCommunity(false));
    }
    getGreeting();
  }, [selectedCommunityId, language]);

  const onSelectCommunity = async (communityId) => {
    setDropdownVisible(false);
    if (communityId !== selectedCommunityId) {
      setIsSwitchingCommunity(true);
      setSelectedCommunityId(communityId);
      await AsyncStorage.setItem('selectedCommunityId', communityId ? communityId.toString() : '');

      setScriptures([]);
      setSermons([]);
      setEvents([]);
      setCurrentScriptureIndex(0);
      setLikes({});
      setLikedStatus({});
      scriptureAnims.current = [];
      sermonAnims.current = [];
      eventAnims.current = [];

      fadeAnim.setValue(0);
      slideAnim.setValue(50);

      setLoadingScripture(true);
      setLoadingSermons(true);
      setLoadingEvents(true);

      try {
        const keys = await AsyncStorage.getAllKeys();
        const cacheKeys = keys.filter((key) => key.startsWith('home_'));
        await AsyncStorage.multiRemove(cacheKeys);
      } catch (error) {
        // console.error('Error clearing cache:', error);
      }

      try {
        await fetchData(true);
        scrollRef.current?.scrollTo({ y: 0, animated: false });
      } catch (error) {
        // console.error('Error fetching data for new community:', error);
        Alert.alert(
          // language === 'sw' ? 'Hitilafu' : 'Error',
          // language === 'sw'
          //   ? 'Imeshindwa kupakia data ya jumuiya mpya. Tafadhali jaribu tena.'
          //   : 'Failed to load data for the new community. Please try again.'
        );
      } finally {
        setIsSwitchingCommunity(false);
      }
    }
  };

  const handleNextScripture = useCallback(() => {
    if (scriptures.length > 0) {
      const nextIndex = currentScriptureIndex < scriptures.length - 1 ? currentScriptureIndex + 1 : 0;
      setCurrentScriptureIndex(nextIndex);
      Animated.parallel([
        Animated.timing(scriptureAnims.current[nextIndex].fade, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(scriptureAnims.current[nextIndex].scale, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [scriptures.length, currentScriptureIndex]);

  const handlePreviousScripture = useCallback(() => {
    if (scriptures.length > 0) {
      const prevIndex = currentScriptureIndex > 0 ? currentScriptureIndex - 1 : scriptures.length - 1;
      setCurrentScriptureIndex(prevIndex);
      Animated.parallel([
        Animated.timing(scriptureAnims.current[prevIndex].fade, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(scriptureAnims.current[prevIndex].scale, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [scriptures.length, currentScriptureIndex]);

  const handleLike = async () => {
    const currentScripture = scriptures[currentScriptureIndex];
    if (!currentScripture?.id) {
      return;
    }

    const isCurrentlyLiked = likedStatus[currentScripture.id] || false;
    const method = 'POST';
    const previousLikes = likes[currentScripture.id] || 0;
    const previousLikedStatus = isCurrentlyLiked;

    setLikes((prev) => ({
      ...prev,
      [currentScripture.id]: isCurrentlyLiked ? previousLikes - 1 : previousLikes + 1,
    }));
    setLikedStatus((prev) => ({
      ...prev,
      [currentScripture.id]: !isCurrentlyLiked,
    }));
    setScriptures((prev) =>
      prev.map((scripture) =>
        scripture.id === currentScripture.id
          ? {
              ...scripture,
              liked: !isCurrentlyLiked,
              likes: isCurrentlyLiked ? previousLikes - 1 : previousLikes + 1,
            }
          : scripture
      )
    );

    try {
      const response = await fetchWithToken(`${BASE_URL}/likes/scripture/${currentScripture.id}`, {
        method,
      });

      if (!response?.success) {
        setLikes((prev) => ({
          ...prev,
          [currentScripture.id]: previousLikes,
        }));
        setLikedStatus((prev) => ({
          ...prev,
          [currentScripture.id]: previousLikedStatus,
        }));
        setScriptures((prev) =>
          prev.map((scripture) =>
            scripture.id === currentScripture.id
              ? { ...scripture, liked: previousLikedStatus, likes: previousLikes }
              : scripture
          )
        );
        Alert.alert(
          language === 'sw' ? 'Hitilafu' : 'Error',
          language === 'sw'
            ? 'Imeshindwa kupenda au kuondoa like kwa maandiko. Tafadhali jaribu tena.'
            : 'Failed to like/unlike scripture. Please try again.'
        );
      }
    } catch (error) {
      setLikes((prev) => ({
        ...prev,
        [currentScripture.id]: previousLikes,
      }));
      setLikedStatus((prev) => ({
        ...prev,
        [currentScripture.id]: previousLikedStatus,
      }));
      setScriptures((prev) =>
        prev.map((scripture) =>
          scripture.id === currentScripture.id
            ? { ...scripture, liked: previousLikedStatus, likes: previousLikes }
            : scripture
        )
      );
      Alert.alert(
        language === 'sw' ? 'Hitilafu' : 'Error',
        language === 'sw'
          ? error.message === 'No authentication token found. Please log in again.'
            ? 'Tafadhali ingia tena ili kupenda au kuondoa like kwa maandiko.'
            : 'Imeshindwa kupenda au kuondoa like kwa maandiko. Tafadhali jaribu tena.'
          : error.message === 'No authentication token found. Please log in again.'
          ? 'Please log in again to like/unlike the scripture.'
          : 'Failed to like/unlike scripture. Please try again.'
      );
    }
  };

  const handleShare = async () => {
    try {
      const currentScripture = scriptures[currentScriptureIndex];
      const shareOptions = {
        message: `${currentScripture?.verse_text}\n\n${currentScripture?.verse_reference}\nwww.sadaka.com`,
      };
      await Share.share(shareOptions);
    } catch (error) {
      Alert.alert(
        language === 'sw' ? 'Hitilafu' : 'Error',
        language === 'sw'
          ? 'Imeshindwa kushiriki maandiko. Tafadhali jaribu tena.'
          : 'Failed to share scripture. Please try again.'
      );
    }
  };

  const handleQuickAction = (route) => {
    try {
      router.push(route);
    } catch (error) {
      Alert.alert(
        language === 'sw' ? 'Hitilafu' : 'Error',
        language === 'sw'
          ? 'Imeshindwa kuelekeza kwenye ukurasa. Tafadhali jaribu tena.'
          : 'Failed to navigate to the page. Please try again.'
      );
    }
  };

  const CommunityDropdown = () => (
    <>
      <TouchableOpacity
        onPress={() => setDropdownVisible(!dropdownVisible)}
        style={styles.dropdownToggle}
      >
        <Text style={styles.dropdownText}>
          {selectedCommunityId
            ? joinedCommunities.find((c) => c.id === selectedCommunityId)?.name || 'Select Community'
            : language === 'sw' ? 'Hakuna Jumuiya' : 'No Community'}
        </Text>
        <Ionicons
          name={dropdownVisible ? 'chevron-up-outline' : 'chevron-down-outline'}
          size={18}
          color={GOLD}
        />
      </TouchableOpacity>

      <Modal
        transparent
        visible={dropdownVisible}
        animationType="fade"
        onRequestClose={() => setDropdownVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setDropdownVisible(false)}>
          <View style={styles.modalOverlay} />
        </TouchableWithoutFeedback>

        <View style={styles.dropdownListContainer}>
          <FlatList
            data={joinedCommunities}
            keyExtractor={(item) => (item.id ? item.id.toString() : 'no_community')}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.dropdownItem,
                  item.id === selectedCommunityId && styles.dropdownItemSelected,
                ]}
                onPress={() => onSelectCommunity(item.id)}
              >
                <Text
                  style={[
                    styles.dropdownItemText,
                    item.id === selectedCommunityId ? styles.dropdownItemTextSelected : null,
                  ]}
                >
                  {item.name}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      </Modal>
    </>
  );

  const FullPageSkeleton = () => (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === 'android' ? 80 : 20 }]}
    >
      <View style={styles.section}>
        <ScriptureSkeleton />
      </View>
      <View style={styles.section}>
        <SkeletonLoader style={{ width: '40%', height: 16, marginHorizontal: 16, marginBottom: 6 }} />
        <View style={styles.quickActionsContainer}>
          {[1, 2, 3].map((_, index) => (
            <SkeletonLoader
              key={index}
              style={[styles.quickActionButton, { marginBottom: 8 }]}
            />
          ))}
        </View>
      </View>
      <View style={styles.section}>
        <SkeletonLoader style={{ width: '40%', height: 16, marginHorizontal: 16, marginBottom: 6 }} />
        <SermonsSkeleton />
      </View>
      <View style={[styles.section, { paddingBottom: 20 }]}>
        <SkeletonLoader style={{ width: '40%', height: 16, marginHorizontal: 16, marginBottom: 6 }} />
        <EventsSkeleton />
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <View style={{ flex: 1, backgroundColor: '#fff' }}>
        <View style={styles.fixedHeader}>
          <View style={styles.navBar}>
            <View style={styles.tabs}>
              <Text style={[styles.tabText, styles.tabActive]}>{labels[language].scripture}</Text>
              <View style={styles.profileDropdownContainer}>
                <MaterialCommunityIcons name="church" size={24} color={GOLD} />
                {loadingCommunities ? (
                  <ActivityIndicator size="small" color={GOLD} />
                ) : (
                  <CommunityDropdown />
                )}
              </View>
            </View>
            <View style={styles.icons}>
              <TouchableOpacity onPress={toggleLanguage} style={styles.iconTouchable}>
                <Ionicons name="globe-outline" size={20} color={GOLD} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => router.push('/notification')}
                style={styles.iconTouchable}
              >
                <Ionicons name="notifications-outline" size={20} color={GOLD} />
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.greetingRow}>
            <Ionicons name="sunny-outline" size={16} color="#888" />
            <Text style={styles.greetingText}>{greeting}</Text>
          </View>
        </View>

        {isSwitchingCommunity || loadingCommunities ? (
          <FullPageSkeleton />
        ) : (
          <Animated.View style={[styles.container, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === 'android' ? 80 : 20 }]}
              ref={scrollRef}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={handleRefresh}
                  colors={[GOLD]}
                  tintColor={GOLD}
                  title="Refreshing..."
                  titleColor={GOLD}
                />
              }
            >
              <View style={styles.section}>
                {loadingScripture ? (
                  <ScriptureSkeleton />
                ) : scriptures.length > 0 ? (
                  <View style={styles.scriptureContainer}>
                    <View style={styles.smallImageContainer}>
                      <FlatList
                        data={scriptures}
                        keyExtractor={(item, index) => index.toString()}
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        onMomentumScrollEnd={(event) => {
                          const index = Math.round(event.nativeEvent.contentOffset.x / 60);
                          if (index >= 0 && index < scriptures.length) {
                            setCurrentScriptureIndex(index);
                            Animated.parallel([
                              Animated.timing(scriptureAnims.current[index].fade, {
                                toValue: 1,
                                duration: 400,
                                useNativeDriver: true,
                              }),
                              Animated.timing(scriptureAnims.current[index].scale, {
                                toValue: 1,
                                duration: 400,
                                useNativeDriver: true,
                              }),
                            ]).start();
                          }
                        }}
                        renderItem={({ item, index }) => (
                          <Animated.View
                            style={{
                              opacity: scriptureAnims.current[index]?.fade || 0,
                              transform: [{ scale: scriptureAnims.current[index]?.scale || 0.8 }],
                            }}
                          >
                            <View style={styles.smallImageItem}>
                              <Image
                                source={{ uri: item.imageUrl || FALLBACK_IMAGE }}
                                style={styles.smallImage}
                                resizeMode="cover"
                              />
                              <View style={styles.smallImageOverlay}>
                                <Text style={styles.smallVerseText}>{item.verse_reference.toUpperCase()}</Text>
                              </View>
                            </View>
                          </Animated.View>
                        )}
                      />
                    </View>

                    <Animated.View
                      style={{
                        flex: 1,
                        opacity: scriptureAnims.current[currentScriptureIndex]?.fade || 0,
                        transform: [{ scale: scriptureAnims.current[currentScriptureIndex]?.scale || 0.8 }],
                      }}
                    >
                      <View style={styles.wordCard}>
                        <Image
                          source={{ uri: scriptures[currentScriptureIndex]?.imageUrl || FALLBACK_IMAGE }}
                          style={styles.wordImage}
                          resizeMode="cover"
                          onError={(e) => console.log('Scripture image error:', e.nativeEvent.error)}
                        />
                        <View style={styles.wordOverlay} />
                        <View style={styles.wordContent}>
                          <Text style={styles.verseText}>{scriptures[currentScriptureIndex]?.verse_text}</Text>
                          <Text style={styles.verseReference}>{scriptures[currentScriptureIndex]?.verse_reference}</Text>
                        </View>
                        <View style={styles.actionButtons}>
                          {scriptures.length > 1 && (
                            <>
                              <TouchableOpacity onPress={handlePreviousScripture} style={styles.navButton}>
                                <Ionicons name="chevron-back-outline" size={24} color="#fff" />
                              </TouchableOpacity>
                              <TouchableOpacity onPress={handleNextScripture} style={styles.navButton}>
                                <Ionicons name="chevron-forward-outline" size={24} color="#fff" />
                              </TouchableOpacity>
                            </>
                          )}
                          <View style={styles.socialButtons}>
                            <View style={styles.socialButtonContainer}>
                              <TouchableOpacity onPress={handleLike} style={styles.socialButton}>
                                <Ionicons
                                  name={likedStatus[scriptures[currentScriptureIndex]?.id] ? 'heart' : 'heart-outline'}
                                  size={24}
                                  color={likedStatus[scriptures[currentScriptureIndex]?.id] ? '#E18731' : '#fff'}
                                />
                              </TouchableOpacity>
                              <Text style={styles.likeCount}>
                                {likes[scriptures[currentScriptureIndex]?.id] || 0}
                              </Text>
                            </View>
                            <TouchableOpacity onPress={handleShare} style={styles.socialButton}>
                              <Ionicons name="share-outline" size={24} color="#E18731" />
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    </Animated.View>
                  </View>
                ) : (
                  <Text style={{ paddingHorizontal: 16, color: '#666', fontFamily: 'GothamRegular' }}>
                    {language === 'sw' ? 'Hakuna maandiko yanayopatikana.' : 'No scripture found.'}
                  </Text>
                )}
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>{labels[language].quickActions}</Text>
                <View style={styles.quickActionsContainer}>
                  <TouchableOpacity
                    style={styles.quickActionButton}
                    onPress={() => handleQuickAction('/main/contribution')}
                  >
                    <Ionicons name="cash-outline" size={24} color="#000" />
                    <Text style={styles.quickActionText}>
                      {labels[language].offering}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.quickActionButton}
                    onPress={() => handleQuickAction('/main/contribution')}
                  >
                    <MaterialCommunityIcons name="hand-heart-outline" size={24} color="#000" />
                    <Text style={styles.quickActionText}>
                      {labels[language].payTithe}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.quickActionButton}
                    onPress={() => handleQuickAction('')}
                  >
                    <MaterialCommunityIcons name="book-open-page-variant" size={24} color="#000" />
                    <Text style={styles.quickActionText}>
                      {labels[language].donation}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>{labels[language].sermons}</Text>
                {loadingSermons ? (
                  <SermonsSkeleton />
                ) : selectedCommunityId && sermons.length > 0 ? (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingHorizontal: 16, marginTop: 8 }}
                  >
                    {sermons.map((sermon, index) => (
                      <Animated.View
                        key={sermon.id}
                        style={{
                          opacity: sermonAnims.current[index]?.fade || 0,
                          transform: [{ translateX: sermonAnims.current[index]?.slide || 30 }],
                        }}
                      >
                        <TouchableOpacity
                          style={styles.sermonCard}
                          activeOpacity={0.8}
                          onPress={() =>
                            router.push({
                              pathname: '/sermon',
                              params: { id: sermon.id },
                            })
                          }
                        >
                          <Image
                            source={{ uri: sermon.imageUrl }}
                            style={styles.sermonImage}
                            resizeMode="cover"
                            onError={(e) => console.log(`Sermon image error (${sermon.title}):`, e.nativeEvent.error)}
                          />
                          <View style={styles.sermonOverlay}>
                            <Text style={styles.sermonTitle}>{sermon.title}</Text>
                            <Text style={styles.sermonDescription} numberOfLines={2}>{sermon.description}</Text>
                          </View>
                        </TouchableOpacity>
                      </Animated.View>
                    ))}
                  </ScrollView>
                ) : (
                  <Text style={{ textAlign: 'center', fontFamily: 'GothamRegular' }}>
                    {selectedCommunityId
                      ? language === 'sw' ? 'Hakuna mahubiri yanayopatikana.' : 'Looks like there are no sermons yet.'
                      : labels[language].noCommunityMessage}
                  </Text>
                )}
              </View>

              <View style={[styles.section, { paddingBottom: 20 }]}>
                <Text style={styles.sectionTitle}>{labels[language].events}</Text>
                {loadingEvents ? (
                  <EventsSkeleton />
                ) : selectedCommunityId && events.length > 0 ? (
                  <View style={{ paddingHorizontal: 16, marginTop: 8 }}>
                    {events.map((event, index) => (
                      <Animated.View
                        key={event.id}
                        style={{
                          opacity: eventAnims.current[index]?.fade || 0,
                          transform: [{ translateY: eventAnims.current[index]?.slide || 30 }],
                        }}
                      >
                        <TouchableOpacity
                          style={styles.eventCardVertical}
                          activeOpacity={0.8}
                          onPress={() =>
                            router.push({
                              pathname: '/EventDetailScreen',
                              params: { id: event.id },
                            })
                          }
                        >
                          <Image
                            source={{ uri: event.imageUrl }}
                            style={styles.eventImageVertical}
                            resizeMode="cover"
                            onError={(e) => console.log(`Event image error (${event.name || 'Unnamed'}):`, e.nativeEvent.error)}
                          />
                          <View style={styles.eventInfoVertical}>
                            <Text style={styles.eventName}>{event.name || 'Unnamed Event'}</Text>
                            <Text style={styles.eventTime}>
                              {event.eventDate
                                ? new Date(event.eventDate).toLocaleString(undefined, {
                                    weekday: 'short',
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    hour12: true,
                                  })
                                : 'Time not specified'}
                            </Text>
                            <Text style={styles.eventLocation}>
                              {[
                                event.street,
                                event.district,
                                event.region,
                              ]
                                .filter(Boolean)
                                .join(', ') || 'No location'}
                            </Text>
                            <Text style={styles.eventDescription} numberOfLines={2}>{event.description || ''}</Text>
                          </View>
                        </TouchableOpacity>
                      </Animated.View>
                    ))}
                  </View>
                ) : (
                  <Text style={{ textAlign: 'center', fontFamily: 'GothamRegular' }}>
                    {selectedCommunityId
                      ? language === 'sw' ? 'Hakuna matukio yanayopatikana.' : 'No events yet.'
                      : labels[language].noCommunityMessage}
                  </Text>
                )}
              </View>
            </ScrollView>
          </Animated.View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#fff' 
  },
  fixedHeader: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingBottom: 8,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  navBar: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center' 
  },
  tabs: { 
    flexDirection: 'row', 
    alignItems: 'center' 
  },
  tabText: { 
    fontSize: 14, 
    marginRight: 4, 
    fontFamily: 'GothamBold' 
  },
  tabActive: { 
    color: GOLD 
  },
  icons: { 
    flexDirection: 'row', 
    alignItems: 'center' 
  },
  iconTouchable: { 
    marginRight: 12, 
    padding: 4, 
    borderRadius: 6 
  },
  greetingRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginTop: 6 
  },
  greetingText: { 
    fontSize: 12, 
    color: '#E18731', 
    marginLeft: 6, 
    fontFamily: 'GothamBold' 
  },
  profileDropdownContainer: { 
    flexDirection: 'row', 
    alignItems: 'center' 
  },
  dropdownToggle: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginLeft: 6, 
    paddingHorizontal: 8, 
    paddingVertical: 4, 
    borderWidth: 1, 
    borderColor: GOLD, 
    borderRadius: 6 
  },
  dropdownText: { 
    fontSize: 12, 
    color: GOLD, 
    marginRight: 4, 
    fontFamily: 'GothamBold' 
  },
  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.3)' 
  },
  dropdownListContainer: { 
    position: 'absolute', 
    top: 110, 
    right: 16, 
    width: 200, 
    backgroundColor: '#fff', 
    borderRadius: 8, 
    maxHeight: 250, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 6 }, 
    shadowOpacity: 0.15, 
    shadowRadius: 10, 
    elevation: 10 
  },
  dropdownItem: { 
    paddingVertical: 12, 
    paddingHorizontal: 16 
  },
  dropdownItemSelected: { 
    backgroundColor: GOLD 
  },
  dropdownItemText: { 
    fontSize: 14, 
    color: '#222', 
    fontFamily: 'GothamRegular' 
  },
  dropdownItemTextSelected: { 
    color: '#FFFFFF', 
    fontFamily: 'GothamBold' 
  },
  scrollContent: {
    backgroundColor: '#fff',
    minHeight: height + 100,
    paddingTop: 60,
  },
  section: { 
    marginBottom: 20,
    backgroundColor: '#fff' 
  },
  sectionTitle: { 
    fontSize: 15, 
    color: '#222', 
    paddingHorizontal: 16, 
    fontFamily: 'GothamBold' 
  },
  scriptureContainer: { 
    flexDirection: 'row', 
    marginHorizontal: 16, 
    alignItems: 'center', 
    paddingVertical: 10,
  },
  shadowWrapper: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
    backgroundColor: '#fff',
    borderRadius: 8,
  },
  smallImageContainer: { 
    width: 60, 
    height: 250, 
    borderRadius: 10, 
    overflow: 'hidden', 
    marginRight: 12 
  },
  smallImageItem: { 
    width: 60, 
    height: 250, 
    position: 'relative', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  smallImage: { 
    width: '100%', 
    height: '100%', 
    position: 'absolute' 
  },
  smallImageOverlay: { 
    ...StyleSheet.absoluteFillObject, 
    backgroundColor: 'rgba(0,0,0,0.6)', 
    borderRadius: 10, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  smallVerseText: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -100 }, { translateY: -25 }, { rotate: '-90deg' }],
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    width: 230,
    height: 50,
    includeFontPadding: false,
    textTransform: 'uppercase',
    fontFamily: 'GothamBold',
  },
  wordCard: { 
    flex: 1, 
    height: 250, 
    overflow: 'hidden', 
    backgroundColor: '#fff', 
    position: 'relative' 
  },
  wordImage: { 
    width: '100%', 
    height: '100%', 
    borderRadius: 10, 
    position: 'absolute', 
    top: 0, 
    left: 0 
  },
  wordOverlay: { 
    ...StyleSheet.absoluteFillObject, 
    backgroundColor: 'rgba(0,0,0,0.4)', 
    borderRadius: 10, 
    justifyContent: 'center', 
    alignItems: 'center'
  },
  wordContent: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 15, 
    position: 'relative' 
  },
  verseText: { 
    color: '#fff', 
    fontSize: 15, 
    lineHeight: 24, 
    textAlign: 'center', 
    fontFamily: 'GothamMedium', 
    fontWeight: '500' 
  },
  noCommunityMessage: {
    fontSize: 12,
    color: '#444', // softer than black, better readability
    textAlign: 'center',
    lineHeight: 30,
    marginHorizontal: 20,
    marginTop: 40,
    fontFamily: 'GothamMedium',
    backgroundColor: '#F9F9F9', // subtle background highlight
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#EEE',
    shadowColor: '#EEE',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2, // Android shadow
  },
  verseReference: {
    color: '#fff',
    fontSize: 13,
    marginTop: 8,
    textAlign: 'center',
    fontFamily: 'GothamBold',
  },
  sermonCard: { 
    width: 110, 
    height: 80, 
    borderRadius: 12, 
    marginRight: 16, 
    overflow: 'hidden', 
  },
  sermonImage: { 
    width: '100%', 
    height: '100%', 
    position: 'absolute' 
  },
  sermonOverlay: { 
    flex: 3, 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    justifyContent: 'center', 
    paddingHorizontal: 6, 
    paddingBottom: 6 
  },
  sermonTitle: { 
    color: '#fff', 
    fontSize: 11, 
    fontWeight: '500',
    textAlign: 'center', 
    fontFamily: 'GothamBold',
  },
  sermonDescription: { 
    color: '#fff', 
    fontSize: 9, 
    marginTop: 2, 
    fontFamily: 'GothamBold' 
  },
  eventCardVertical: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#fff', 
    borderRadius: 8, 
    padding: 8, 
    marginBottom: 8, 
  },
  eventImageVertical: { 
    width: 110, 
    height: 80, 
    borderRadius: 8, 
    marginRight: 12, 
    backgroundColor: '#eee' 
  },
  eventInfoVertical: { 
    flex: 1, 
    paddingHorizontal: 12, 
    paddingVertical: 5, 
    justifyContent: 'center' 
  },
  eventName: { 
    fontSize: 13, 
    color: '#222', 
    fontFamily: 'GothamBold' 
  },
  eventTime: { 
    fontSize: 12, 
    color: GOLD, 
    marginTop: 2, 
    fontFamily: 'GothamBold' 
  },
  eventLocation: { 
    fontSize: 11, 
    color: '#666', 
    marginTop: 2, 
    fontFamily: 'GothamRegular' 
  },
  eventDescription: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
    fontFamily: 'GothamRegular',
  },
  actionButtons: { 
    position: 'absolute', 
    bottom: 10, 
    left: 10, 
    right: 10, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center' 
  },
  navButton: { 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    borderRadius: 20, 
    padding: 5 
  },
  socialButtons: { 
    flexDirection: 'row', 
    justifyContent: 'center', 
    flex: 1, 
    alignItems: 'center' 
  },
  socialButtonContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginHorizontal: 5 
  },
  socialButton: { 
    padding: 5 
  },
  likeCount: { 
    color: '#fff', 
    fontSize: 12, 
    marginLeft: 5, 
    fontFamily: 'GothamRegular' 
  },
  quickActionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 6,
  },
  quickActionButton: {
    width: '30%',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E18731',
    borderRadius: 8,
    padding: 6,
    alignItems: 'center',
    marginBottom: 8,
  },
  quickActionText: {
    fontSize: 12,
    color: '#222',
    textAlign: 'center',
    fontFamily: 'GothamRegular',
    marginTop: 4,
  },
});