// import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { useRouter } from 'expo-router';
// import { useCallback, useEffect, useRef, useState } from 'react';
// import {
//   Alert,
//   Animated,
//   Dimensions,
//   FlatList,
//   Image,
//   Platform,
//   RefreshControl,
//   SafeAreaView,
//   ScrollView,
//   Share,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from 'react-native';
// import { BASE_URL } from '../apiConfig';

// // Constants
// const { width, height } = Dimensions.get('window');
// const GOLD = '#E18731';
// const FALLBACK_IMAGE = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTb_oySS2-AZYC97VkAwMB1NKY1Wm1qHy_CeQ&s';
// const MAX_RETRIES = 2;
// const RETRY_DELAY = 1000;

// // Skeleton Loader Component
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
//   <View style={{ paddingHorizontal: 16, marginTop: 4 }}>
//     <FlatList
//       data={[1, 2, 3]}
//       horizontal
//       showsHorizontalScrollIndicator={false}
//       keyExtractor={(item, index) => index.toString()}
//       renderItem={() => (
//         <SkeletonLoader
//           style={[styles.sermonItemSkeleton, { marginRight: 12 }]}
//         />
//       )}
//     />
//   </View>
// );

// const EventsSkeleton = () => (
//   <View style={{ paddingHorizontal: 16, marginTop: 4 }}>
//     {[1, 2, 3].map((_, index) => (
//       <SkeletonLoader
//         key={index}
//         style={[styles.eventCardSkeleton, { marginBottom: 16 }]}
//       />
//     ))}
//   </View>
// );

// // Utility Functions
// const formatDate = (dateString) => {
//   const dateObj = new Date(dateString);
//   if (isNaN(dateObj.getTime())) {
//     return { day: 'N/A', month: 'N/A', time: 'N/A' };
//   }
//   const day = dateObj.getDate().toString().padStart(2, '0');
//   const month = dateObj.toLocaleString('default', { month: 'short' });
//   const hours = dateObj.getHours();
//   const minutes = dateObj.getMinutes().toString().padStart(2, '0');
//   const ampm = hours >= 12 ? 'PM' : 'AM';
//   const hour12 = hours % 12 === 0 ? 12 : hours % 12;
//   const time = `${hour12}:${minutes} ${ampm}`;
//   return { day, month, time };
// };

// const HomeScreen = () => {
//   const router = useRouter();
//   const scrollRef = useRef(null);

//   // State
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
//   const [joinedCommunities, setJoinedCommunities] = useState([]);
//   const [selectedCommunityId, setSelectedCommunityId] = useState(null);
//   const [likes, setLikes] = useState({});
//   const [likedStatus, setLikedStatus] = useState({});
//   const [shares, setShares] = useState({});
//   const [refreshing, setRefreshing] = useState(false);
//   const [greeting, setGreeting] = useState('');
//   const [showMoreSermons, setShowMoreSermons] = useState(false);
//   const [showMoreEvents, setShowMoreEvents] = useState(false);

//   // Animations
//   const fadeAnim = useRef(new Animated.Value(0)).current;
//   const slideAnim = useRef(new Animated.Value(50)).current;
//   const scriptureAnims = useRef([]);
//   const sermonAnims = useRef([]);
//   const eventAnims = useRef([]);
//   const communityAnims = useRef([]);

//   // Labels for internationalization
//   const labels = {
//     en: {
//       scripture: 'Verse of the Day',
//       sermons: 'Sermons',
//       events: 'Bible Quiz',
//       community: 'Community',
//       donation: 'Bible Quiz',
//     },
//     sw: {
//       scripture: 'Neno la Leo',
//       sermons: 'Mahubiri',
//       events: 'Matukio Yanayokuja',
//       community: 'Jumuiya',
//       donation: 'Jaribio la Biblia',
//     },
//   };

//   // Toggle language
//   const toggleLanguage = () => setLanguage((prev) => (prev === 'en' ? 'sw' : 'en'));

//   // Enhanced fetch with retry logic
//   const fetchWithToken = async (url, options = {}, retries = MAX_RETRIES) => {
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
//         if (res.status === 401 && retries > 0) {
//           await AsyncStorage.removeItem('userToken');
//           throw new Error('Authentication token expired. Please log in again.');
//         }
//         throw new Error(`HTTP error! status: ${res.status}`);
//       }

//       const contentType = res.headers.get('content-type');
//       if (contentType && contentType.includes('application/json')) {
//         const data = await res.json();
//         if (!data.success) {
//           throw new Error(data.message || 'API request unsuccessful');
//         }
//         return data;
//       } else {
//         throw new Error('Invalid response format: Expected JSON');
//       }
//     } catch (error) {
//       if (retries > 0) {
//         await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY));
//         return fetchWithToken(url, options, retries - 1);
//       }
//       throw error;
//     }
//   };

//   // Cache key generator
//   const getCacheKey = (type) => `home_${type}_${selectedCommunityId || 'no_community'}`;

//   // Load cached data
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
//         const initialShares = {};
//         parsedScriptures.forEach((scripture) => {
//           initialLikes[scripture.id] = scripture.likes;
//           initialLikedStatus[scripture.id] = scripture.liked;
//           initialShares[scripture.id] = scripture.shares;
//         });
//         setLikes(initialLikes);
//         setLikedStatus(initialLikedStatus);
//         setShares(initialShares);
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
//       return false;
//     }
//   };

//   // Cache data
//   const cacheData = async () => {
//     try {
//       if (scriptures.length > 0) await AsyncStorage.setItem(getCacheKey('scriptures'), JSON.stringify(scriptures));
//       if (selectedCommunityId && sermons.length > 0) await AsyncStorage.setItem(getCacheKey('sermons'), JSON.stringify(sermons));
//       if (selectedCommunityId && events.length > 0) await AsyncStorage.setItem(getCacheKey('events'), JSON.stringify(events));
//     } catch (error) {
//     }
//   };

//   // Fetch joined communities
//   const fetchJoinedCommunities = async () => {
//     setLoadingCommunities(true);
//     try {
//       const res = await fetchWithToken(`${BASE_URL}/communities/joined`);
//       if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
//         const formattedCommunities = res.data.map((c) => ({
//           id: c.id.toString(),
//           name: c.name || 'Unnamed Community',
//           image: c.logo || FALLBACK_IMAGE,
//         }));
//         setJoinedCommunities(formattedCommunities);
//         communityAnims.current = formattedCommunities.map(() => ({
//           fade: new Animated.Value(0),
//           slide: new Animated.Value(30),
//         }));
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
//       setJoinedCommunities([]);
//       setSelectedCommunityId(null);
//       await AsyncStorage.removeItem('selectedCommunityId');
//     } finally {
//       setLoadingCommunities(false);
//     }
//   };

//   // Validate image URL
//   const isValidImageUrl = (url) => {
//     if (!url || typeof url !== 'string') return false;
//     return url.startsWith('http://') || url.startsWith('https://');
//   };

//   // Fetch data from API
//   const fetchData = async (forceFetch = false) => {
//     if (!selectedCommunityId) {
//       setScriptures([]);
//       setSermons([]);
//       setEvents([]);
//       setLoadingScripture(false);
//       setLoadingSermons(false);
//       setLoadingEvents(false);
//       return;
//     }

//     if (!forceFetch) {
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
//       const scriptureUrl = `${BASE_URL}/scriptures/user/${selectedCommunityId}`;
//       const scriptureRes = await fetchWithToken(scriptureUrl);
//       if (scriptureRes?.success && Array.isArray(scriptureRes.data)) {
//         const scriptureData = scriptureRes.data.map((apiScripture) => ({
//           id: apiScripture.id.toString(),
//           label: apiScripture.label || 'Verse of the Day',
//           verse_reference: apiScripture.name || '',
//           verse_text: apiScripture.description || '',
//           imageUrl: isValidImageUrl(apiScripture.photo) ? apiScripture.photo : FALLBACK_IMAGE,
//           communityId: apiScripture.communityId?.toString() || '',
//           likes: apiScripture.likes || 0,
//           liked: apiScripture.liked || false,
//           shares: apiScripture.shares || 0,
//         }));
//         setScriptures(scriptureData);
//         const initialLikes = {};
//         const initialLikedStatus = {};
//         const initialShares = {};
//         scriptureData.forEach((scripture) => {
//           initialLikes[scripture.id] = scripture.likes;
//           initialLikedStatus[scripture.id] = scripture.liked;
//           initialShares[scripture.id] = scripture.shares;
//         });
//         setLikes(initialLikes);
//         setLikedStatus(initialLikedStatus);
//         setShares(initialShares);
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
//       setScriptures([]);
//       scriptureAnims.current = [];
//     } finally {
//       setLoadingScripture(false);
//     }

//     setLoadingSermons(true);
//     try {
//       const sermonsUrl = `${BASE_URL}/sermons/user/${selectedCommunityId}`;
//       const sermonsRes = await fetchWithToken(sermonsUrl);
//       if (sermonsRes?.success && Array.isArray(sermonsRes.data)) {
//         const sermonData = sermonsRes.data.map((sermon) => ({
//           id: sermon.id.toString(),
//           title: sermon.name || '',
//           imageUrl: isValidImageUrl(sermon.photo) ? sermon.photo : FALLBACK_IMAGE,
//         }));
//         setSermons(sermonData);
//         sermonAnims.current = sermonData.map(() => ({
//           fade: new Animated.Value(0),
//           slide: new Animated.Value(30),
//         }));
//       } else {
//         setSermons([]);
//         sermonAnims.current = [];
//       }
//     } catch (error) {
//       setSermons([]);
//       sermonAnims.current = [];
//     } finally {
//       setLoadingSermons(false);
//     }

//     setLoadingEvents(true);
//     try {
//       const eventsUrl = `${BASE_URL}/events/upcoming/${selectedCommunityId}`;
//       const eventsRes = await fetchWithToken(eventsUrl);
//       if (eventsRes?.success && Array.isArray(eventsRes.data)) {
//         const eventData = eventsRes.data.map((event) => ({
//           id: event.id.toString(),
//           title: event.name || '',
//           description: event.description || '',
//           eventDate: event.eventDate || '',
//           street: event.street || '',
//           district: event.district || '',
//           region: event.region || '',
//           location: `${event.street || ''}, ${event.district || ''}, ${event.region || ''}`,
//           image: isValidImageUrl(event.imageUrl) ? event.imageUrl : FALLBACK_IMAGE,
//           ...formatDate(event.eventDate),
//         }));
//         setEvents(eventData);
//         eventAnims.current = eventData.map(() => ({
//           fade: new Animated.Value(0),
//           slide: new Animated.Value(30),
//         }));
//       } else {
//         setEvents([]);
//         eventAnims.current = [];
//       }
//     } catch (error) {
//       setEvents([]);
//       eventAnims.current = [];
//     } finally {
//       setLoadingEvents(false);
//     }

//     await cacheData();
//     animateSections();
//   };

//   // Debounced refresh handler
//   const debounce = (func, delay) => {
//     let timeoutId;
//     return (...args) => {
//       clearTimeout(timeoutId);
//       timeoutId = setTimeout(() => func(...args), delay);
//     };
//   };

//   const handleRefresh = useCallback(
//     debounce(async () => {
//       setRefreshing(true);
//       try {
//         await AsyncStorage.removeItem(getCacheKey('scriptures'));
//         await AsyncStorage.removeItem(getCacheKey('sermons'));
//         await AsyncStorage.removeItem(getCacheKey('events'));
//         await fetchData(true);
//       } catch (error) {
//       } finally {
//         setRefreshing(false);
//       }
//     }, 500),
//     [language, selectedCommunityId]
//   );

//   // Animate sections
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
//           Animated.delay(index * 300),
//           Animated.parallel([
//             Animated.timing(anim.fade, {
//               toValue: 1,
//               duration: 500,
//               useNativeDriver: true,
//             }),
//             Animated.timing(anim.slide, {
//               toValue: 0,
//               duration: 500,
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

//   // Get greeting based on time of day
//   const getGreeting = async () => {
//     try {
//       const hour = new Date().getHours();
//       const firstNameRaw = (await AsyncStorage.getItem('FirstName')) || '';
//       const firstName = firstNameRaw.charAt(0).toUpperCase() + firstNameRaw.slice(1).toLowerCase();

//       let greetingText = '';
//       if (language === 'sw') {
//         if (hour < 12) {
//           greetingText = `HABARI ZA ASUBUHI${firstName ? ', ' + firstName : ''}`;
//         } else if (hour < 18) {
//           greetingText = `HABARI ZA MCHANA${firstName ? ', ' + firstName : ''}`;
//         } else {
//           greetingText = `HABARI ZA JIONI${firstName ? ', ' + firstName : ''}`;
//         }
//       } else {
//         if (hour < 12) {
//           greetingText = `Good Morning${firstName ? ', ' + firstName : ''}!`;
//         } else if (hour < 17) {
//           greetingText = `Good Afternoon${firstName ? ', ' + firstName : ''}!`;
//         } else {
//           greetingText = `Good Evening${firstName ? ', ' + firstName : ''}!`;
//         }
//       }
//       setGreeting(greetingText);
//     } catch (error) {
//       setGreeting(language === 'sw' ? 'HABARI' : 'HELLO');
//     }
//   };

//   // Initialize component
//   useEffect(() => {
//     const initialize = async () => {
//       try {
//         const userData = await AsyncStorage.getItem('userData');
//         if (userData) setUser(JSON.parse(userData));
//         await fetchJoinedCommunities();
//         await getGreeting();
//       } catch (error) {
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

//   // Fetch data when community or language changes
//   useEffect(() => {
//     fetchData(true);
//     getGreeting();
//   }, [selectedCommunityId, language]);

//   // Handle community selection
//   const onSelectCommunity = async (communityId) => {
//     if (communityId !== selectedCommunityId) {
//       setSelectedCommunityId(communityId);
//       await AsyncStorage.setItem('selectedCommunityId', communityId ? communityId.toString() : '');
//       setScriptures([]);
//       setSermons([]);
//       setEvents([]);
//       setCurrentScriptureIndex(0);
//       scriptureAnims.current = [];
//       sermonAnims.current = [];
//       eventAnims.current = [];
//       setLikes({});
//       setLikedStatus({});
//       setShares({});
//       setLoadingScripture(true);
//       setLoadingSermons(true);
//       setLoadingEvents(true);
//       setShowMoreSermons(false);
//       setShowMoreEvents(false);
//     }
//   };

//   // Handle scripture navigation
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

//   // Handle like action
//   const handleLike = async () => {
//     const currentScripture = scriptures[currentScriptureIndex];
//     if (!currentScripture?.id) return;

//     const isCurrentlyLiked = likedStatus[currentScripture.id] || false;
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
//         method: 'POST',
//       });

//       if (!response?.success) {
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
//     }
//   };

//   // Handle share action
//   const handleShare = async () => {
//     try {
//       const currentScripture = scriptures[currentScriptureIndex];
//       if (!currentScripture) return;
//       const shareOptions = {
//         message: `${currentScripture.verse_text}\n\n${currentScripture.verse_reference}\nwww.sadaka.com`,
//       };
//       await Share.share(shareOptions);
//       setShares((prev) => ({
//         ...prev,
//         [currentScripture.id]: (prev[currentScripture.id] || 0) + 1,
//       }));
//       setScriptures((prev) =>
//         prev.map((scripture) =>
//           scripture.id === currentScripture.id
//             ? { ...scripture, shares: (scripture.shares || 0) + 1 }
//             : scripture
//         )
//       );

//       await fetchWithToken(`${BASE_URL}/shares/scripture/${currentScripture.id}`, {
//         method: 'POST',
//       });
//     } catch (error) {
//     }
//   };

//   // Handle quick actions
//   const handleQuickAction = (route) => {
//     try {
//       router.push(route);
//     } catch (error) {
//     }
//   };

//   // Event Card Component
//   const EventCard = ({ event, index }) => {
//     const [imageError, setImageError] = useState(false);
//     const [imageLoading, setImageLoading] = useState(true);

//     return (
//       <Animated.View
//         style={{
//           opacity: eventAnims.current[index]?.fade || 0,
//           transform: [{ translateY: eventAnims.current[index]?.slide || 30 }],
//         }}
//       >
//         <TouchableOpacity
//           style={styles.eventCard}
//           activeOpacity={0.9}
//           onPress={() =>
//             router.push({
//               pathname: '/EventDetailScreen',
//               params: { id: event.id },
//             })
//           }
//         >
//           <View style={styles.eventImageContainer}>
//             {imageLoading && (
//               <SkeletonLoader style={[styles.eventImage, { position: 'absolute' }]} />
//             )}
//             <Image
//               source={{ uri: imageError ? FALLBACK_IMAGE : event.image }}
//               style={styles.eventImage}
//               resizeMode="cover"
//               onLoadStart={() => setImageLoading(true)}
//               onLoadEnd={() => setImageLoading(false)}
//               onError={() => {
//                 setImageError(true);
//                 setImageLoading(false);
//               }}
//             />
//             <View style={styles.eventDateBadge}>
//               <Text style={styles.eventDateDay}>{event.day}</Text>
//               <Text style={styles.eventDateMonth}>{event.month}</Text>
//             </View>
//           </View>
//           <View style={styles.eventDetails}>
//             <Text style={styles.eventTitle}>{event.title}</Text>
//             <Text style={styles.eventTime}>{event.time}</Text>
//             <Text style={styles.eventLocation} numberOfLines={1}>
//               {event.location}
//             </Text>
//             <TouchableOpacity style={styles.eventJoinButton}>
//               <Text style={styles.eventJoinText}>Join Now</Text>
//             </TouchableOpacity>
//           </View>
//         </TouchableOpacity>
//       </Animated.View>
//     );
//   };

//   // Sermon Card Component
//   const SermonCard = ({ sermon, index }) => {
//     const [imageError, setImageError] = useState(false);
//     const [imageLoading, setImageLoading] = useState(true);

//     return (
//       <Animated.View
//         style={{
//           opacity: sermonAnims.current[index]?.fade || 0,
//           transform: [{ translateY: sermonAnims.current[index]?.slide || 30 }],
//         }}
//       >
//         <TouchableOpacity
//           style={[styles.sermonItem, { marginRight: 12 }]}
//           activeOpacity={0.8}
//           onPress={() =>
//             router.push({
//               pathname: '/sermon',
//               params: { id: sermon.id },
//             })
//           }
//         >
//           <View style={styles.sermonImageContainer}>
//             {imageLoading && (
//               <SkeletonLoader style={[styles.sermonImage, { position: 'absolute' }]} />
//             )}
//             <Image
//               source={{ uri: imageError ? FALLBACK_IMAGE : sermon.imageUrl }}
//               style={styles.sermonImage}
//               resizeMode="cover"
//               onLoadStart={() => setImageLoading(true)}
//               onLoadEnd={() => setImageLoading(false)}
//               onError={() => {
//                 setImageError(true);
//                 setImageLoading(false);
//               }}
//             />
//             <View style={styles.sermonImageOverlay}>
//               <Text style={styles.sermonTitle}>{sermon.title}</Text>
//             </View>
//           </View>
//         </TouchableOpacity>
//       </Animated.View>
//     );
//   };

//   // Render logic
//   const displayedSermons = showMoreSermons ? sermons : sermons.slice(0, 3);
//   const displayedEvents = showMoreEvents ? events : events.slice(0, 3);
//   const topics = [
//     {
//       icon: 'cash-outline',
//       text: language === 'sw' ? 'Tuma Pesa' : 'Uplifting',
//       route: 'sermonDescription',
//     },
//     {
//       icon: 'hand-heart-outline',
//       text: language === 'sw' ? 'Tuma Pesa' : 'Blessings',
//       route: '/main/contribution',
//     },

//     {
//       icon: 'cash-outline',
//       text: language === 'sw' ? 'Tuma Pesa' : 'Celebration',
//       route: '/main/contribution',
//     },
//     {
//       icon: 'hand-heart-outline',
//       text: language === 'sw' ? 'Tuma Pesa' : 'Sacrifice',
//       route: '/main/contribution',
//     },
//     {
//       icon: 'hand-heart-outline',
//       text: language === 'sw' ? 'Tuma Pesa' : 'Healing',
//       route: '/main/contribution',
//     },
//   ];

//   return (
//     <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
//       <View style={{ flex: 1, backgroundColor: '#fff' }}>
//         <Animated.View style={[styles.container, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
//           <ScrollView
//             showsVerticalScrollIndicator={false}
//             contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === 'android' ? 80 : 20 }]}
//             ref={scrollRef}
//             refreshControl={
//               <RefreshControl
//                 refreshing={refreshing}
//                 onRefresh={handleRefresh}
//                 colors={[GOLD]}
//                 tintColor={GOLD}
//                 title="Refreshing..."
//                 titleColor={GOLD}
//               />
//             }
//           >
//             <View style={styles.section}>
//               <Text style={styles.sectionTitle}>{labels[language].scripture}</Text>
//               {loadingScripture ? (
//                 <ScriptureSkeleton />
//               ) : scriptures.length > 0 ? (
//                 <View style={styles.scriptureContainer}>
//                   <View style={styles.smallImageContainer}>
//                     <FlatList
//                       data={scriptures}
//                       keyExtractor={(item, index) => index.toString()}
//                       horizontal
//                       pagingEnabled
//                       showsHorizontalScrollIndicator={false}
//                       onMomentumScrollEnd={(event) => {
//                         const index = Math.round(event.nativeEvent.contentOffset.x / 60);
//                         if (index >= 0 && index < scriptures.length) {
//                           setCurrentScriptureIndex(index);
//                           Animated.parallel([
//                             Animated.timing(scriptureAnims.current[index].fade, {
//                               toValue: 1,
//                               duration: 400,
//                               useNativeDriver: true,
//                             }),
//                             Animated.timing(scriptureAnims.current[index].scale, {
//                               toValue: 1,
//                               duration: 400,
//                               useNativeDriver: true,
//                             }),
//                           ]).start();
//                         }
//                       }}
//                       renderItem={({ item, index }) => (
//                         <Animated.View
//                           style={{
//                             opacity: scriptureAnims.current[index]?.fade || 0,
//                             transform: [{ scale: scriptureAnims.current[index]?.scale || 0.8 }],
//                           }}
//                         >
//                           <View style={styles.smallImageItem}>
//                             <Image
//                               source={{ uri: item.imageUrl || FALLBACK_IMAGE }}
//                               style={styles.smallImage}
//                               resizeMode="cover"
//                             />
//                             <View style={styles.smallImageOverlay}>
//                               <Text style={styles.smallVerseText}>{item.verse_reference.toUpperCase()}</Text>
//                             </View>
//                           </View>
//                         </Animated.View>
//                       )}
//                     />
//                   </View>

//                   <Animated.View
//                     style={{
//                       flex: 1,
//                       opacity: scriptureAnims.current[currentScriptureIndex]?.fade || 0,
//                       transform: [{ scale: scriptureAnims.current[currentScriptureIndex]?.scale || 0.8 }],
//                     }}
//                   >
//                     <View style={styles.wordCard}>
//                       <Image
//                         source={{ uri: scriptures[currentScriptureIndex]?.imageUrl || FALLBACK_IMAGE }}
//                         style={styles.wordImage}
//                         resizeMode="cover"
//                         onError={(e) => console.log('Scripture image error:', e.nativeEvent.error)}
//                       />
//                       <View style={styles.wordOverlay} />
//                       <View style={styles.wordContent}>
//                         <Text style={styles.verseText}>{scriptures[currentScriptureIndex]?.verse_text}</Text>
//                         <Text style={styles.verseReference}>{scriptures[currentScriptureIndex]?.verse_reference}</Text>
//                       </View>
//                       <View style={styles.actionButtons}>
//                         {scriptures.length > 1 && (
//                           <>
//                             <TouchableOpacity onPress={handlePreviousScripture} style={styles.navButton}>
//                               <Ionicons name="chevron-back-outline" size={24} color="#fff" />
//                             </TouchableOpacity>
//                             <TouchableOpacity onPress={handleNextScripture} style={styles.navButton}>
//                               <Ionicons name="chevron-forward-outline" size={24} color="#fff" />
//                             </TouchableOpacity>
//                           </>
//                         )}
//                         <View style={styles.socialButtons}>
//                           <View style={styles.socialButtonContainer}>
//                             <TouchableOpacity onPress={handleLike} style={styles.socialButton}>
//                               <Ionicons
//                                 name={likedStatus[scriptures[currentScriptureIndex]?.id] ? 'heart' : 'heart-outline'}
//                                 size={24}
//                                 color={likedStatus[scriptures[currentScriptureIndex]?.id] ? '#E18731' : '#fff'}
//                               />
//                             </TouchableOpacity>
//                             <Text style={styles.likeCount}>
//                               {likes[scriptures[currentScriptureIndex]?.id] || 0}
//                             </Text>
//                           </View>
//                           <View style={styles.socialButtonContainer}>
//                             <TouchableOpacity onPress={handleShare} style={styles.socialButton}>
//                               <Ionicons name="share-outline" size={24} color="#E18731" />
//                             </TouchableOpacity>
//                             <Text style={styles.likeCount}>
//                               {shares[scriptures[currentScriptureIndex]?.id] || 0}
//                             </Text>
//                           </View>
//                         </View>
//                       </View>
//                     </View>
//                   </Animated.View>
//                 </View>
//               ) : (
//                 <Text style={{ paddingHorizontal: 16, color: '#666' }}>
//                   {language === 'sw' ? 'Hakuna maandiko yanayopatikana.' : 'No scripture found.'}
//                 </Text>
//               )}
//             </View>

//             <View style={styles.section}>
//               <Text style={styles.sectionTitle}>Topics</Text>
//               <FlatList
//                 data={topics}
//                 horizontal
//                 showsHorizontalScrollIndicator={false}
//                 keyExtractor={(item, index) => index.toString()}
//                 renderItem={({ item }) => (
//                   <TouchableOpacity
//                     style={styles.quickActionButton}
//                     onPress={() => handleQuickAction(item.route)}
//                   >
//                     {item.icon.startsWith('cash') ? (
//                       <Ionicons name={item.icon} size={24} color="#D9D9D9" />
//                     ) : (
//                       <MaterialCommunityIcons name={item.icon} size={24} color="#D9D9D9" />
//                     )}
//                     <Text style={styles.quickActionText}>{item.text}</Text>
//                   </TouchableOpacity>
//                 )}
//                 contentContainerStyle={styles.topicsContainer}
//               />
//             </View>

//             <View style={styles.section}>
//               <Text style={styles.sectionTitle}>{labels[language].sermons}</Text>
//               {loadingSermons ? (
//                 <SermonsSkeleton />
//               ) : sermons.length > 0 ? (
//                 <View style={{ paddingHorizontal: 16, marginTop: 4 }}>
//                   <FlatList
//                     data={displayedSermons}
//                     horizontal
//                     showsHorizontalScrollIndicator={false}
//                     keyExtractor={(item) => item.id.toString()}
//                     renderItem={({ item, index }) => (
//                       <SermonCard sermon={item} index={index} />
//                     )}
//                   />
//                   {sermons.length > 3 && !showMoreSermons && (
//                     <TouchableOpacity onPress={() => setShowMoreSermons(true)} style={styles.viewMoreButton}>
//                       <Text style={styles.viewMoreText}>View More</Text>
//                     </TouchableOpacity>
//                   )}
//                 </View>
//               ) : (
//                 <Text style={{ textAlign: 'center', fontFamily: 'GothamRegular' }}>
//                   {language === 'sw'
//                     ? 'Hakuna mahubiri yanayopatikana.'
//                     : 'Looks like there are no sermons yet. Connect with your church community to access reflections.'}
//                 </Text>
//               )}
//             </View>

//             <View style={[styles.section, { paddingBottom: 20 }]}>
//               <Text style={styles.sectionTitle}>{labels[language].events}</Text>
//               {loadingEvents ? (
//                 <EventsSkeleton />
//               ) : events.length > 0 ? (
//                 <View style={{ paddingHorizontal: 16, marginTop: 4 }}>
//                   <FlatList
//                     data={displayedEvents}
//                     horizontal
//                     showsHorizontalScrollIndicator={false}
//                     keyExtractor={(item) => item.id.toString()}
//                     renderItem={({ item, index }) => (
//                       <EventCard key={item.id} event={item} index={index} />
//                     )}
//                   />
//                   {events.length > 3 && !showMoreEvents && (
//                     <TouchableOpacity onPress={() => setShowMoreEvents(true)} style={styles.viewMoreButton}>
//                       <Text style={styles.viewMoreText}>View More</Text>
//                     </TouchableOpacity>
//                   )}
//                 </View>
//               ) : (
//                 <Text style={{ textAlign: 'center', fontFamily: 'GothamRegular' }}>
//                   {language === 'sw'
//                     ? 'Hakuna matukio yanayopatikana.'
//                     : 'No events yet. Join a community to discover fellowships, worship nights, and special services near you.'}
//                 </Text>
//               )}
//             </View>
//           </ScrollView>
//         </Animated.View>
//       </View>
//     </SafeAreaView>
//   );
// };

// // Styles
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff',
//   },
//   scrollContent: {
//     backgroundColor: '#fff',
//     minHeight: height + 100,
//     paddingTop: 0,
//   },
//   section: {
//     marginBottom: 12,
//     backgroundColor: '#fff',
//   },
//   sectionTitle: {
//     fontSize: 15,
//     color: '#222',
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     fontFamily: 'GothamBold',
//   },
//   scriptureContainer: {
//     flexDirection: 'row',
//     marginHorizontal: 10,
//     alignItems: 'center',
//     paddingVertical: 6,
//   },
//   smallImageContainer: {
//     width: 60,
//     height: 260,
//     borderRadius: 10,
//     overflow: 'hidden',
//     marginRight: 8,
//   },
//   smallImageItem: {
//     width: 60,
//     height: 260,
//     position: 'relative',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   smallImage: {
//     width: '100%',
//     height: '100%',
//     position: 'absolute',
//   },
//   smallImageOverlay: {
//     ...StyleSheet.absoluteFillObject,
//     backgroundColor: 'rgba(0,0,0,0.6)',
//     borderRadius: 10,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   smallVerseText: {
//     position: 'absolute',
//     top: '50%',
//     left: '50%',
//     transform: [{ translateX: -100 }, { translateY: -25 }, { rotate: '-90deg' }],
//     color: '#fff',
//     fontSize: 18,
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
//     height: 260,
//     overflow: 'hidden',
//     backgroundColor: '#fff',
//     position: 'relative',
//   },
//   wordImage: {
//     width: '100%',
//     height: '100%',
//     borderRadius: 10,
//     position: 'absolute',
//     top: 0,
//     left: 0,
//   },
//   wordOverlay: {
//     ...StyleSheet.absoluteFillObject,
//     backgroundColor: 'rgba(0,0,0,0.4)',
//     borderRadius: 10,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   wordContent: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 8,
//     position: 'relative',
//   },
//   verseText: {
//     color: '#fff',
//     fontSize: 14,
//     lineHeight: 20,
//     textAlign: 'center',
//     fontFamily: 'GothamMedium',
//     fontWeight: '500',
//   },
//   verseReference: {
//     color: '#fff',
//     fontSize: 12,
//     marginTop: 6,
//     textAlign: 'center',
//     fontFamily: 'GothamBold',
//   },
//   sermonItem: {
//     width: width * 0.3,
//   },
//   sermonImageContainer: {
//     width: 110,
//     height: 80,
//     borderRadius: 12,
//     marginRight: 16,
//     overflow: 'hidden',
//   },
//   sermonImage: {
//     width: '100%',
//     height: '100%',
//     position: 'absolute',
//   },
//   sermonImageOverlay: {
//     ...StyleSheet.absoluteFillObject,
//     backgroundColor: 'rgba(0,0,0,0.4)',
//     justifyContent: 'flex-end',
//     alignItems: 'flex-start',
//     padding: 6,
//   },
//   sermonTitle: {
//     color: '#fff',
//     fontSize: 11,
//     fontWeight: '500',
//     textAlign: 'center',
//     justifyContent: 'center',
//     alignItems: 'center',
//     fontFamily: 'GothamBold',
//   },
//   sermonItemSkeleton: {
//     width: width * 0.6,
//     height: 50,
//     width: 50,
//     borderRadius: 10,
//   },
//   eventCard: {
//     flexDirection: 'row',
//     backgroundColor: '#fff',
//     borderRadius: 15,
//     padding: 10,
//     marginBottom: 12,
//     alignItems: 'center',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 8,
//     elevation: 5,
//     backgroundColor: '#F9F9F9',
//   },
//   eventImageContainer: {
//     width: 120,
//     height: 90,
//     borderRadius: 12,
//     overflow: 'hidden',
//     marginRight: 12,
//     position: 'relative',
//   },
//   eventImage: {
//     width: '100%',
//     height: '100%',
//   },
//   eventDateBadge: {
//     position: 'absolute',
//     top: 8,
//     left: 8,
//     backgroundColor: 'rgba(225, 135, 49, 0.9)',
//     padding: 6,
//     borderRadius: 8,
//     alignItems: 'center',
//   },
//   eventDateDay: {
//     color: '#fff',
//     fontSize: 16,
//     fontFamily: 'GothamBold',
//   },
//   eventDateMonth: {
//     color: '#fff',
//     fontSize: 10,
//     textTransform: 'uppercase',
//     fontFamily: 'GothamRegular',
//   },
//   eventDetails: {
//     flex: 1,
//   },
//   eventTitle: {
//     fontSize: 16,
//     color: '#1A1A1A',
//     fontFamily: 'GothamBold',
//     marginBottom: 4,
//   },
//   eventTime: {
//     color: GOLD,
//     fontSize: 12,
//     fontFamily: 'GothamMedium',
//     marginBottom: 2,
//   },
//   eventLocation: {
//     fontSize: 11,
//     color: '#666',
//     fontFamily: 'GothamRegular',
//   },
//   eventJoinButton: {
//     backgroundColor: GOLD,
//     paddingVertical: 4,
//     paddingHorizontal: 12,
//     borderRadius: 10,
//     marginTop: 6,
//     alignSelf: 'flex-start',
//   },
//   eventJoinText: {
//     color: '#fff',
//     fontSize: 12,
//     fontFamily: 'GothamBold',
//   },
//   eventCardSkeleton: {
//     flexDirection: 'row',
//     backgroundColor: '#fff',
//     borderRadius: 15,
//     padding: 10,
//     marginBottom: 12,
//     alignItems: 'center',
//     width: width * 0.9,
//   },
//   actionButtons: {
//     position: 'absolute',
//     bottom: 8,
//     left: 8,
//     right: 8,
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//   },
//   navButton: {
//     backgroundColor: 'rgba(0,0,0,0.5)',
//     borderRadius: 20,
//     padding: 4,
//   },
//   socialButtons: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     flex: 1,
//     alignItems: 'center',
//   },
//   socialButtonContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginHorizontal: 4,
//   },
//   socialButton: {
//     padding: 4,
//   },
//   likeCount: {
//     color: '#fff',
//     fontSize: 11,
//     marginLeft: 4,
//     fontFamily: 'GothamRegular',
//   },
//   topicsContainer: {
//     paddingHorizontal: 10,
//     marginTop: 4,
//   },
//   quickActionButton: {
//     width: 100,
//     backgroundColor: '#FDF4E7',
//     borderWidth: 1,
//     borderColor: '#FDF4E7',
//     borderRadius: 8,
//     padding: 6,
//     alignItems: 'center',
//     marginRight: 8,
//   },
//   quickActionText: {
//     fontSize: 12,
//     color: '#222',
//     textAlign: 'center',
//     fontFamily: 'GothamRegular',
//     marginTop: 4,
//   },
//   viewMoreButton: {
//     alignItems: 'center',
//     paddingVertical: 6,
//   },
//   viewMoreText: {
//     color: GOLD,
//     fontSize: 13,
//     fontFamily: 'GothamBold',
//   },
// });

// export default HomeScreen;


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

// Utility Functions
const formatDate = (dateString) => {
  const dateObj = new Date(dateString);
  if (isNaN(dateObj.getTime())) {
    return { day: 'N/A', month: 'N/A', time: 'N/A' };
  }
  const day = dateObj.getDate().toString().padStart(2, '0');
  const month = dateObj.toLocaleString('default', { month: 'short' });
  const hours = dateObj.getHours();
  const minutes = dateObj.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  const time = `${hour12}:${minutes} ${ampm}`;
  return { day, month, time };
};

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

  // Labels for internationalization
  const labels = {
    en: {
      scripture: 'Verse of the Day',
      sermons: 'Sermons',
      churchActivity: 'Bible quiz',
      community: 'Community',
    },
    sw: {
      scripture: 'Neno la Leo',
      sermons: 'Mahubiri',
      churchActivity: 'Shughuli za Kanisa',
      community: 'Jumuiya',
    },
  };

  // Toggle language
  const toggleLanguage = () => setLanguage((prev) => (prev === 'en' ? 'sw' : 'en'));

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

  // Cache key generator
  const getCacheKey = (type) => `home_${type}_${selectedCommunityId || 'no_community'}`;

  // Load cached data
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
        const initialShares = {};
        parsedScriptures.forEach((scripture) => {
          initialLikes[scripture.id] = scripture.likes;
          initialLikedStatus[scripture.id] = scripture.liked;
          initialShares[scripture.id] = scripture.shares;
        });
        setLikes(initialLikes);
        setLikedStatus(initialLikedStatus);
        setShares(initialShares);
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
      }

      return !!(cachedScriptures && (!selectedCommunityId || cachedSermons));
    } catch (error) {
      return false;
    }
  };

  // Cache data
  const cacheData = async () => {
    try {
      if (scriptures.length > 0) await AsyncStorage.setItem(getCacheKey('scriptures'), JSON.stringify(scriptures));
      if (selectedCommunityId && sermons.length > 0) await AsyncStorage.setItem(getCacheKey('sermons'), JSON.stringify(sermons));
    } catch (error) {
    }
  };

  // Fetch joined communities
  const fetchJoinedCommunities = async () => {
    setLoadingCommunities(true);
    try {
      const res = await fetchWithToken(`${BASE_URL}/communities/joined`);
      if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
        const formattedCommunities = res.data.map((c) => ({
          id: c.id.toString(),
          name: c.name || 'Unnamed Community',
          image: c.logo || FALLBACK_IMAGE,
        }));
        setJoinedCommunities(formattedCommunities);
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
      setJoinedCommunities([]);
      setSelectedCommunityId(null);
      await AsyncStorage.removeItem('selectedCommunityId');
    } finally {
      setLoadingCommunities(false);
    }
  };

  // Validate image URL
  const isValidImageUrl = (url) => {
    if (!url || typeof url !== 'string') return false;
    return url.startsWith('http://') || url.startsWith('https://');
  };

  // Fetch data from API
  const fetchData = async (forceFetch = false) => {
    if (!selectedCommunityId) {
      setScriptures([]);
      setSermons([]);
      setLoadingScripture(false);
      setLoadingSermons(false);
      setIsInitialLoading(false);
      return;
    }

    if (!forceFetch) {
      const hasCache = await loadCachedData();
      if (hasCache) {
        setLoadingScripture(false);
        setLoadingSermons(false);
        setIsInitialLoading(false);
        animateSections();
        return;
      }
    }

    setLoadingScripture(true);
    try {
      const scriptureUrl = `${BASE_URL}/scriptures/user/${selectedCommunityId}`;
      const scriptureRes = await fetchWithToken(scriptureUrl);
      if (scriptureRes?.success && Array.isArray(scriptureRes.data)) {
        const scriptureData = scriptureRes.data.map((apiScripture) => ({
          id: apiScripture.id.toString(),
          label: apiScripture.label || 'Verse of the Day',
          verse_reference: apiScripture.name || '',
          verse_text: apiScripture.description || '',
          imageUrl: isValidImageUrl(apiScripture.photo) ? apiScripture.photo : FALLBACK_IMAGE,
          communityId: apiScripture.communityId?.toString() || '',
          likes: apiScripture.likes || 0,
          liked: apiScripture.liked || false,
          shares: apiScripture.shares || 0,
        }));
        setScriptures(scriptureData);
        const initialLikes = {};
        const initialLikedStatus = {};
        const initialShares = {};
        scriptureData.forEach((scripture) => {
          initialLikes[scripture.id] = scripture.likes;
          initialLikedStatus[scripture.id] = scripture.liked;
          initialShares[scripture.id] = scripture.shares;
        });
        setLikes(initialLikes);
        setLikedStatus(initialLikedStatus);
        setShares(initialShares);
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
      setScriptures([]);
      scriptureAnims.current = [];
    } finally {
      setLoadingScripture(false);
    }

    setLoadingSermons(true);
    try {
      const sermonsUrl = `${BASE_URL}/sermons/user/${selectedCommunityId}`;
      const sermonsRes = await fetchWithToken(sermonsUrl);
      if (sermonsRes?.success && Array.isArray(sermonsRes.data)) {
        const sermonData = sermonsRes.data.map((sermon) => ({
          id: sermon.id.toString(),
          title: sermon.name || '',
          imageUrl: isValidImageUrl(sermon.photo) ? sermon.photo : FALLBACK_IMAGE,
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
      setSermons([]);
      sermonAnims.current = [];
    } finally {
      setLoadingSermons(false);
    }

    await cacheData();
    setIsInitialLoading(false);
    animateSections();
  };

  // Debounced refresh handler
  const debounce = (func, delay) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  };

  const onRefresh = useCallback(
    debounce(async () => {
      setRefreshing(true);
      setLoadingScripture(true);
      setLoadingSermons(true);
      setIsInitialLoading(true);
      try {
        await AsyncStorage.removeItem(getCacheKey('scriptures'));
        await AsyncStorage.removeItem(getCacheKey('sermons'));
        await fetchData(true);
      } catch (error) {
      } finally {
        setRefreshing(false);
      }
    }, 500),
    [language, selectedCommunityId]
  );

  // Animate sections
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

    activityAnims.current.forEach((anim, index) => {
      animations.push(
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
    });

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      ...animations,
    ]).start();
  };

  // Get greeting based on time of day
  const getGreeting = async () => {
    try {
      const hour = new Date().getHours();
      const firstNameRaw = (await AsyncStorage.getItem('FirstName')) || '';
      const firstName = firstNameRaw.charAt(0).toUpperCase() + firstNameRaw.slice(1).toLowerCase();

      let greetingText = '';
      if (language === 'sw') {
        if (hour < 12) {
          greetingText = `HABARI ZA ASUBUHI${firstName ? ', ' + firstName : ''}`;
        } else if (hour < 18) {
          greetingText = `HABARI ZA MCHANA${firstName ? ', ' + firstName : ''}`;
        } else {
          greetingText = `HABARI ZA JIONI${firstName ? ', ' + firstName : ''}`;
        }
      } else {
        if (hour < 12) {
          greetingText = `Good Morning${firstName ? ', ' + firstName : ''}!`;
        } else if (hour < 17) {
          greetingText = `Good Afternoon${firstName ? ', ' + firstName : ''}!`;
        } else {
          greetingText = `Good Evening${firstName ? ', ' + firstName : ''}!`;
        }
      }
      setGreeting(greetingText);
    } catch (error) {
      setGreeting(language === 'sw' ? 'HABARI' : 'HELLO');
    }
  };

  // Initialize component
  useEffect(() => {
    const initialize = async () => {
      try {
        const userData = await AsyncStorage.getItem('userData');
        if (userData) setUser(JSON.parse(userData));
        await fetchJoinedCommunities();
        await getGreeting();
      } catch (error) {
      } finally {
        setIsInitialLoading(false);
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
      activityAnims.current.forEach(anim => {
        anim.fade.stopAnimation();
        anim.slide.stopAnimation();
      });
      fadeAnim.stopAnimation();
    };
  }, []);

  // Fetch data when community or language changes
  useEffect(() => {
    if (!loadingCommunities) {
      fetchData(true);
      getGreeting();
    }
  }, [selectedCommunityId, language, loadingCommunities]);

  // Handle community selection
  const onSelectCommunity = async (communityId) => {
    if (communityId !== selectedCommunityId) {
      setSelectedCommunityId(communityId);
      await AsyncStorage.setItem('selectedCommunityId', communityId ? communityId.toString() : '');
      setScriptures([]);
      setSermons([]);
      setCurrentScriptureIndex(0);
      scriptureAnims.current = [];
      sermonAnims.current = [];
      setLikes({});
      setLikedStatus({});
      setShares({});
      setLoadingScripture(true);
      setLoadingSermons(true);
      setShowMoreSermons(false);
      setIsInitialLoading(true);
    }
  };

  // Handle scripture navigation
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

  // Handle like action
  const handleLike = async () => {
    const currentScripture = scriptures[currentScriptureIndex];
    if (!currentScripture?.id) return;

    const isCurrentlyLiked = likedStatus[currentScripture.id] || false;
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
        method: 'POST',
      });

      if (!response?.success) {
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
    }
  };

  // Handle share action
  const handleShare = async () => {
    try {
      const currentScripture = scriptures[currentScriptureIndex];
      if (!currentScripture) return;
      const shareOptions = {
        message: `${currentScripture.verse_text}\n\n${currentScripture.verse_reference}\nwww.sadaka.com`,
      };
      await Share.share(shareOptions);
      setShares((prev) => ({
        ...prev,
        [currentScripture.id]: (prev[currentScripture.id] || 0) + 1,
      }));
      setScriptures((prev) =>
        prev.map((scripture) =>
          scripture.id === currentScripture.id
            ? { ...scripture, shares: (scripture.shares || 0) + 1 }
            : scripture
        )
      );

      await fetchWithToken(`${BASE_URL}/shares/scripture/${currentScripture.id}`, {
        method: 'POST',
      });
    } catch (error) {
    }
  };

  // Handle quick actions
  const handleQuickAction = (route) => {
    try {
      router.push(route);
    } catch (error) {
    }
  };

  // Sermon Card Component
  const SermonCard = ({ sermon, index }) => {
    const [imageError, setImageError] = useState(false);
    const [imageLoading, setImageLoading] = useState(true);

    return (
      <Animated.View
        style={{
          opacity: sermonAnims.current[index]?.fade || 0,
          transform: [{ translateY: sermonAnims.current[index]?.slide || 30 }],
        }}
      >
        <TouchableOpacity
          style={[styles.sermonItem, { marginRight: 12 }]}
          activeOpacity={0.8}
          onPress={() =>
            router.push({
              pathname: '/sermon',
              params: { id: sermon.id },
            })
          }
        >
          <View style={styles.sermonImageContainer}>
            {imageLoading && (
              <SkeletonPulse style={[styles.sermonImage, { position: 'absolute' }]} />
            )}
            <Image
              source={{ uri: imageError ? FALLBACK_IMAGE : sermon.imageUrl }}
              style={styles.sermonImage}
              resizeMode="cover"
              onLoadStart={() => setImageLoading(true)}
              onLoadEnd={() => setImageLoading(false)}
              onError={() => {
                setImageError(true);
                setImageLoading(false);
              }}
            />
            <View style={styles.sermonImageOverlay}>
              <Text style={styles.sermonTitle}>{sermon.title}</Text>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  // Church Activity Card Component
  const ChurchActivityCard = ({ title, subtitle, route, index, hasImage = false }) => (
    <Animated.View
      style={{
        opacity: activityAnims.current[index]?.fade || 0,
        transform: [{ translateY: activityAnims.current[index]?.slide || 30 }],
      }}
    >
      <TouchableOpacity
        style={styles.card}
        onPress={() => handleQuickAction(route)}
      >
        {hasImage && (
          <Image
            source={{ uri: FALLBACK_IMAGE }}
            style={styles.eventImage}
          />
        )}
        <View style={{ flex: 1 }}>
          <Text style={styles.eventTitle}>{title}</Text>
          <Text style={styles.eventSub}>{subtitle}</Text>
          <TouchableOpacity
            style={styles.calendarBtn}
            onPress={() => handleQuickAction('bible-quize/screens/WelcomeScreen')}
          >
            <Text style={styles.calendarText}>Take Quiz</Text>
          </TouchableOpacity>
        </View>
        <Ionicons name="chevron-forward-outline" size={20} color="#333" />
      </TouchableOpacity>
    </Animated.View>
  );

  // Render logic
  const displayedSermons = showMoreSermons ? sermons : sermons.slice(0, 3);
  const topics = [
    {
      icon: 'cash-outline',
      text: language === 'sw' ? 'Tuma Pesa' : 'Uplifting',
      route: 'sermonDescription',
    },
    {
      icon: 'hand-heart-outline',
      text: language === 'sw' ? 'Tuma Pesa' : 'Blessings',
      route: '/main/contribution',
    },
    {
      icon: 'cash-outline',
      text: language === 'sw' ? 'Tuma Pesa' : 'Celebration',
      route: '/main/contribution',
    },
    {
      icon: 'hand-heart-outline',
      text: language === 'sw' ? 'Tuma Pesa' : 'Sacrifice',
      route: '/main/contribution',
    },
    {
      icon: 'hand-heart-outline',
      text: language === 'sw' ? 'Tuma Pesa' : 'Healing',
      route: '/main/contribution',
    },
  ];

  if (isInitialLoading || loadingCommunities) {
    return <FullPageSkeleton />;
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <View style={{ flex: 1, backgroundColor: '#fff' }}>
        <Animated.View style={{ opacity: fadeAnim }}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === 'android' ? 80 : 20 }]}
            ref={scrollRef}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[GOLD]}
                tintColor={GOLD}
                title="Refreshing..."
                titleColor={GOLD}
              />
            }
          >
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{labels[language].scripture}</Text>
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
                          <View style={styles.socialButtonContainer}>
                            <TouchableOpacity onPress={handleShare} style={styles.socialButton}>
                              <Ionicons name="share-outline" size={24} color="#E18731" />
                            </TouchableOpacity>
                            <Text style={styles.likeCount}>
                              {shares[scriptures[currentScriptureIndex]?.id] || 0}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  </Animated.View>
                </View>
              ) : (
                <Text style={{ paddingHorizontal: 16, color: '#666' }}>
                  {language === 'sw' ? 'Hakuna maandiko yanayopatikana.' : 'No scripture found.'}
                </Text>
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Topics</Text>
              <FlatList
                data={topics}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.quickActionButton}
                    onPress={() => handleQuickAction(item.route)}
                  >
                    {item.icon.startsWith('cash') ? (
                      <Ionicons name={item.icon} size={24} color="#D9D9D9" />
                    ) : (
                      <MaterialCommunityIcons name={item.icon} size={24} color="#D9D9D9" />
                    )}
                    <Text style={styles.quickActionText}>{item.text}</Text>
                  </TouchableOpacity>
                )}
                contentContainerStyle={styles.topicsContainer}
              />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{labels[language].sermons}</Text>
              {loadingSermons ? (
                <SermonsSkeleton />
              ) : sermons.length > 0 ? (
                <View style={{ paddingHorizontal: 16, marginTop: 4 }}>
                  <FlatList
                    data={displayedSermons}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item, index }) => (
                      <SermonCard sermon={item} index={index} />
                    )}
                  />
                  {sermons.length > 3 && !showMoreSermons && (
                    <TouchableOpacity onPress={() => setShowMoreSermons(true)} style={styles.viewMoreButton}>
                      <Text style={styles.viewMoreText}>View More</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ) : (
                <Text style={{ textAlign: 'center', fontFamily: 'GothamRegular' }}>
                  {language === 'sw'
                    ? 'Hakuna mahubiri yanayopatikana.'
                    : 'Looks like there are no sermons yet. Connect with your church community to access reflections.'}
                </Text>
              )}
            </View>

            <View style={[styles.section, { paddingBottom: 20 }]}>
              <Text style={styles.sectionTitle}>{labels[language].churchActivity}</Text>
              <View style={{ paddingHorizontal: 16, marginTop: 4 }}>
                <ChurchActivityCard
                    title="Youth Ministry Fundraiser"
                  subtitle="Community Campaign: TZS 25,000 of 1 Billion raised"
                  route="/events/youth-fundraiser"
                  index={1}
                  hasImage={false}
                />
                <ChurchActivityCard
                  // title="Youth Ministry Fundraiser"
                  // subtitle="Community Campaign: TZS 25,000 of 1 Billion raised"
                  // route="/events/youth-fundraiser"
                  // index={1}
                  // hasImage={false}
                />
              </View>
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
};

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    backgroundColor: '#fff',
    minHeight: height + 100,
    paddingTop: 0,
  },
  section: {
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  sectionTitle: {
    fontSize: 15,
    color: '#222',
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontFamily: 'GothamBold',
  },
  scriptureContainer: {
    flexDirection: 'row',
    marginHorizontal: 10,
    alignItems: 'center',
    paddingVertical: 6,
  },
  smallImageContainer: {
    width: 60,
    height: 260,
    borderRadius: 10,
    overflow: 'hidden',
    marginRight: 8,
  },
  smallImageItem: {
    width: 60,
    height: 260,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  smallImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  smallImageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  smallVerseText: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -100 }, { translateY: -25 }, { rotate: '-90deg' }],
    color: '#fff',
    fontSize: 18,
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
    height: 260,
    overflow: 'hidden',
    backgroundColor: '#fff',
    position: 'relative',
  },
  wordImage: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
    position: 'absolute',
    top: 0,
    left: 0,
  },
  wordOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  wordContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
    position: 'relative',
  },
  verseText: {
    color: '#fff',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    fontFamily: 'GothamMedium',
    fontWeight: '500',
  },
  verseReference: {
    color: '#fff',
    fontSize: 12,
    marginTop: 6,
    textAlign: 'center',
    fontFamily: 'GothamBold',
  },
  sermonItem: {
    width: width * 0.3,
  },
  sermonImageContainer: {
    width: 110,
    height: 80,
    borderRadius: 12,
    marginRight: 16,
    overflow: 'hidden',
  },
  sermonImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  sermonImageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
    alignItems: 'flex-start',
    padding: 6,
  },
  sermonTitle: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: 'GothamBold',
  },
  sermonItemSkeleton: {
    width: width * 0.3,
    height: 80,
    borderRadius: 12,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    marginBottom: 10,
    padding: 8,
    elevation: 2,
    alignItems: 'center',
  },
  eventImage: {
    width: 130,
    height: 80,
    borderRadius: 10,
    marginRight: 8,
  },
  eventTitle: {
    fontWeight: 'bold',
    fontSize: 14,
    fontFamily: 'GothamMedium',
  },
  eventSub: {
    fontSize: 12,
    color: '#555',
    fontFamily: 'GothamRegular',
  },
  calendarBtn: {
    marginTop: 5,
    backgroundColor: '#FF9F0D',
    borderRadius: 5,
    padding: 5,
    alignSelf: 'flex-start',
  },
  calendarText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: 'GothamRegular',
  },
  actionButtons: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navButton: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    padding: 4,
  },
  socialButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    flex: 1,
    alignItems: 'center',
  },
  socialButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  socialButton: {
    padding: 4,
  },
  likeCount: {
    color: '#fff',
    fontSize: 11,
    marginLeft: 4,
    fontFamily: 'GothamRegular',
  },
  topicsContainer: {
    paddingHorizontal: 10,
    marginTop: 4,
  },
  quickActionButton: {
    width: 100,
    backgroundColor: '#FDF4E7',
    borderWidth: 1,
    borderColor: '#FDF4E7',
    borderRadius: 8,
    padding: 6,
    alignItems: 'center',
    marginRight: 8,
  },
  quickActionText: {
    fontSize: 12,
    color: '#222',
    textAlign: 'center',
    fontFamily: 'GothamRegular',
    marginTop: 4,
  },
  viewMoreButton: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  viewMoreText: {
    color: GOLD,
    fontSize: 13,
    fontFamily: 'GothamBold',
  },
});

export default HomeScreen;