// import React, { useEffect, useState } from 'react';
// import { useLocalSearchParams, useRouter } from 'expo-router';
// import {
//   View,
//   Text,
//   StyleSheet,
//   Image,
//   ActivityIndicator,
//   Animated,
//   ScrollView,
//   Dimensions,
//   TouchableOpacity,
// } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { Ionicons } from '@expo/vector-icons';
// import { Share } from 'react-native';
// import { BASE_URL } from './apiConfig'; // ✅ Adjust path as needed

// const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
// const GOLD = '#FF8C00';
// const FALLBACK_IMAGE = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTb_oySS2-AZYC97VkAwMB1NKY1Wm1qHy_CeQ&s';

// export default function SermonDetailScreen() {
//   const { id } = useLocalSearchParams();
//   const router = useRouter();

//   const [sermon, setSermon] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [isLiked, setIsLiked] = useState(false);
//   // const [likeCount, setLikeCount] = useState(0);
//   const scrollY = React.useRef(new Animated.Value(0)).current;
//   const dropUpAnim = React.useRef(new Animated.Value(SCREEN_HEIGHT)).current;

//   async function fetchWithToken(url, options = {}) {
//     try {
//       const token = await AsyncStorage.getItem('userToken');
//       if (!token) throw new Error('No token found');

//       const headers = {
//         Authorization: `Bearer ${token}`,
//         ...(options.body ? { 'Content-Type': 'application/json' } : {}),
//       };

//       const res = await fetch(url, {
//         ...options,
//         headers,
//       });

//       // if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
//       return await res.json();
//     } catch (error) {
//       console.error('Fetch error:', error);
//       return null;
//     }
//   }

//   useEffect(() => {
//     if (!id) return;

//     const loadSermon = async () => {
//       const res = await fetchWithToken(`${BASE_URL}/sermons/${id}`);
//       if (res?.success && res.data) setSermon(res.data);
//       else setSermon(null);
//       setLoading(false);
//     };

//     const loadLikes = async () => {
//       const res = await fetchWithToken(`${BASE_URL}/likes?sermon_id=${id}`);
//       if (res?.success && res.data) {
//         setIsLiked(res.data.liked);
//         // setLikeCount(res.data.count);
//       }
//     };

//     loadSermon();
//     loadLikes();

//     // Animate drop-up
//     Animated.timing(dropUpAnim, {
//       toValue: 0,
//       duration: 800,
//       useNativeDriver: true,
//     }).start();
//   }, [id]);

//   const handleLike = async () => {
//     const previousLiked = isLiked;
//     // const previousCount = likeCount;

//     setIsLiked(!isLiked);
//     // setLikeCount(likeCount + (!isLiked ? 1 : -1));

//     const res = await fetchWithToken(`${BASE_URL}/likes/sermon/${id}`, {
//       method: 'POST',
//       body: JSON.stringify({ sermon_id: id }),
//     });

//     if (res?.success && res.data) {
//       setIsLiked(res.data.liked);
//       // setLikeCount(res.data.count);
//     } else {
//       setIsLiked(previousLiked);
//       // setLikeCount(previousCount);
//     }
//   };

//   const handleShare = async () => {
//     try {
//       await Share.share({
//         message: `Check out this sermon: ${sermon.name}\n\n${sermon.description || 'No description provided.'}`,
//         title: sermon.name,
//       });
//     } catch (error) {
//       console.error('Share error:', error);
//     }
//   };

//   if (loading) {
//     return (
//       <View style={styles.centered}>
//         <ActivityIndicator size="large" color={GOLD} />
//       </View>
//     );
//   }

//   if (!sermon) {
//     return (
//       <View style={styles.centered}>
//         <Text style={styles.errorText}>Sermon not found.</Text>
//       </View>
//     );
//   }

//   const imageScale = scrollY.interpolate({
//     inputRange: [-100, 0],
//     outputRange: [1.2, 1],
//     extrapolate: 'clamp',
//   });

//   return (
//     <View style={styles.container}>
//       {/* Back Arrow Header */}
//       <View style={styles.headerContainer}>
//         <TouchableOpacity onPress={() => router.back()}>
//           <Ionicons name="chevron-back" size={24} color=''/>
//         </TouchableOpacity>
//       </View>

//       <Animated.ScrollView
//         style={styles.scroll}
//         contentContainerStyle={styles.scrollContent}
//         showsVerticalScrollIndicator={false}
//         onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
//           useNativeDriver: true,
//         })}
//         scrollEventThrottle={16}
//       >
//         {/* Full-Screen Image */}
//         <Animated.View style={[styles.imageContainer, { transform: [{ scale: imageScale }] }]}>
//           <Image
//             source={{ uri: sermon.photo || FALLBACK_IMAGE }}
//             style={styles.image}
//             resizeMode="cover"
//           />
//         </Animated.View>

//         {/* Drop-Up Info Section */}
//         <Animated.View style={[styles.infoContainer, { transform: [{ translateY: dropUpAnim }] }]}>
//           <Text style={styles.headerTitle}>{sermon.name}</Text>
//           <Text style={styles.infoText}>
//             {sermon.description || 'No description provided.'}
//           </Text>
//           <View style={styles.actionContainer}>
//             <TouchableOpacity style={styles.actionButton} onPress={handleLike}>
//               <Ionicons
//                 name={isLiked ? 'heart' : 'heart-outline'}
//                 size={24}
//                 color={isLiked ? 'red' : GOLD}
//               />
//               {/* <Text style={styles.actionText}>{likeCount}</Text> */}
//             </TouchableOpacity>
//             <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
//               <Ionicons name="share-outline" size={24} color={GOLD} />
//               <Text style={styles.actionText}>Share</Text>
//             </TouchableOpacity>
//           </View>
//         </Animated.View>
//       </Animated.ScrollView>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#fff' },
//   scroll: { flex: 1 },
//   scrollContent: { paddingBottom: 120 },
//   centered: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     paddingHorizontal: 20,
//   },
//   errorText: {
//     color: 'red',
//     fontSize: 16,
//     textAlign: 'center',
//     fontFamily: 'GothamMedium',
//   },
//   headerContainer: {
//     position: 'absolute',
//     top: 16,
//     left: 16,
//     zIndex: 10,
//     padding: 8,
//     backgroundColor: 'rgba(255,255,255,0.95)',
//     borderRadius: 12,
//   },
//   imageContainer: {
//     width: SCREEN_WIDTH,
//     height: SCREEN_HEIGHT * 0.55,
//     overflow: 'hidden',
//   },
//   image: { width: '100%', height: '100%' },
//   infoContainer: {
//     padding: 24,
//     backgroundColor: '#fff',
//     borderTopLeftRadius: 32,
//     borderTopRightRadius: 32,
//     marginTop: -32,
//     shadowColor: '#000',
//     shadowOpacity: 0.1,
//     shadowOffset: { width: 0, height: -2 },
//     shadowRadius: 8,
//     elevation: 5,
//   },
//   headerTitle: {
//     fontSize: 22,
//     fontWeight: '700',
//     color: '#111',
//     marginBottom: 8,
//     fontFamily: 'GothamBold',
//   },
//   infoText: {
//     fontSize: 15,
//     color: '#333',
//     lineHeight: 24,
//     fontFamily: 'GothamRegular',
//     marginBottom: 16,
//   },
//   actionContainer: {
//     flexDirection: 'row',
//     justifyContent: 'flex-start',
//     marginTop: 16,
//   },
//   actionButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginRight: 24,
//   },
//   actionText: {
//     fontSize: 14,
//     color: '#333',
//     marginLeft: 8,
//     fontFamily: 'GothamRegular',
//   },
// });

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Dimensions,
  ActivityIndicator,
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from './apiConfig';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ORANGE = '#FF6B00';
const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1350&q=80';
const IMAGE_HORIZONTAL_PADDING = 16;

export default function PlanInfoScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  async function fetchWithToken(url, options = {}) {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) throw new Error('No token found');

      const headers = {
        Authorization: `Bearer ${token}`,
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      };

      const res = await fetch(url, { ...options, headers });
      return await res.json();
    } catch (error) {
      console.error('Fetch error:', error);
      return null;
    }
  }

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    const loadPlan = async () => {
      const res = await fetchWithToken(`${BASE_URL}/sermons/${id}`);

      if (res?.success && res.data) {
        const { name, description, photo, likes, liked } = res.data;

        setPlan({
          title: name,
          description,
          image: photo || FALLBACK_IMAGE,
        });
        setIsLiked(liked);
        setLikeCount(likes);
      } else {
        setPlan(null);
      }
      setLoading(false);
    };

    loadPlan();
  }, [id]);

  const handleLike = async () => {
    const prevLiked = isLiked;
    const prevCount = likeCount;

    // Optimistic UI
    setIsLiked(!isLiked);
    setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);

    const res = await fetchWithToken(`${BASE_URL}/likes/sermon/${id}`, {
      method: 'POST',
      body: JSON.stringify({ sermon_id: id }),
    });

    if (!res?.success) {
      setIsLiked(prevLiked);
      setLikeCount(prevCount);
    } else {
      setIsLiked(res.data.liked);
      setLikeCount(res.data.count);
    }
  };

  const handleShare = async () => {
    if (!plan) return;

    try {
      await Share.share({
        message: `${plan.title}\n\n${plan.description}`,
        title: plan.title,
      });
    } catch (error) {
      console.error('Share failed:', error);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={ORANGE} />
        </View>
      </SafeAreaView>
    );
  }

  if (!plan) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <Text style={styles.errorText}>Sermon not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color="#000" />
          {/* <Text style={styles.backText}>Healing</Text> */}
        </TouchableOpacity>

          <Text style={styles.mainTitle}>{plan.title}</Text>

        <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
          <Ionicons name="arrow-up" size={20} color="#000" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Image – with padding */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: plan.image }}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <View style={styles.imageOverlay}>
            {/* <Text style={styles.overlayTitle}>{plan.title}</Text> */}
          </View>
        </View>

        {/* Title */}
        {/* <Text style={styles.mainTitle}>{plan.title}</Text> */}

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.startButton}>
            <Text style={styles.startButtonText}>Save for later</Text>
          </TouchableOpacity>

          {/* Like & Share Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.actionBtn} onPress={handleLike}>
              <Ionicons
                name={isLiked ? 'heart' : 'heart-outline'}
                size={20}
                color={isLiked ? 'red' : ORANGE}
              />
              <Text style={[styles.actionText, { color: isLiked ? 'red' : ORANGE }]}>
                {likeCount}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtn} onPress={handleShare}>
              <Ionicons name="share-social-outline" size={20} color={ORANGE} />
              <Text style={styles.actionText}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Description */}
        <Text style={styles.description}>{plan.description}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: 'red',
    fontFamily: 'GothamMedium',
  },
  topBar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    // borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backText: {
    fontSize: 16,
    color: '#000',
    marginLeft: 4,
    fontWeight: '600',
    fontFamily: 'GothamMedium',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontFamily: 'GothamBold',
  },
  shareButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  imageContainer: {
    position: 'relative',
    width: SCREEN_WIDTH - 2 * IMAGE_HORIZONTAL_PADDING,
    height: 240,
    marginHorizontal: IMAGE_HORIZONTAL_PADDING,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
    padding: 16,
    borderRadius: 16,
  },
  overlayTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
    fontFamily: 'GothamBold',
  },
  mainTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111',
    paddingHorizontal: 16,
    marginBottom: 4,
    fontFamily: 'GothamBold',
  },
  buttonContainer: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  startButton: {
    backgroundColor: '#000',
    paddingVertical: 16,
    borderRadius: 28,
    alignItems: 'center',
    marginBottom: 16,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'GothamBold',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
    paddingVertical: 14,
    borderRadius: 20,
    marginHorizontal: 6,
  },
  actionText: {
    fontSize: 14,
    marginLeft: 8,
    fontWeight: '600',
    fontFamily: 'GothamBold',
  },
  description: {
    fontSize: 15,
    color: '#333',
    lineHeight: 23,
    paddingHorizontal: 16,
    fontFamily: 'GothamMedium',
  },
});