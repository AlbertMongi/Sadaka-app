import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  SafeAreaView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
} from 'react-native';
import { BASE_URL } from './apiConfig';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ORANGE = '#FF6B00';
const FALLBACK_IMAGE =
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTb_oySS2-AZYC97VkAwMB1NKY1Wm1qHy_CeQ&s';
const IMAGE_HORIZONTAL_PADDING = 16;

export default function EventDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const [eventData, setEventData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const eventId = route?.params?.id;

  useEffect(() => {
    if (!eventId || typeof eventId !== 'string') {
      setError('No valid event ID provided.');
      setLoading(false);
      navigation.navigate('main', { screen: 'events' });
      return;
    }

    const fetchEventDetails = async (retries = 3, delay = 1000) => {
      try {
        const token = await AsyncStorage.getItem('userToken');
        if (!token) return;

        for (let attempt = 1; attempt <= retries; attempt++) {
          try {
            const response = await fetch(`${BASE_URL}/events/${eventId}`, {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
            });

            const json = await response.json();

            if (json.code === 200 && json.success && json.data) {
              setEventData({
                ...json.data,
                imageUrl: json.data.imageUrl || FALLBACK_IMAGE,
              });
              return;
            }
          } catch (err) {
            if (attempt === retries) throw err;
            await new Promise((resolve) => setTimeout(resolve, delay));
          }
        }
      } catch (err) {
        setError(err.message || 'Failed to load event.');
      } finally {
        setLoading(false);
      }
    };

    fetchEventDetails();
  }, [eventId, navigation]);

  const handleNotifyAttendance = async () => {
    if (!eventId) return;

    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) {
        navigation.navigate('GetStarted');
        return;
      }

      const response = await fetch(`${BASE_URL}/events/notify/${eventId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      const json = await response.json();

      if (json.success && json.data && typeof json.data.attended === 'boolean') {
        setEventData((prev) => ({
          ...prev,
          attended: json.data.attended,
        }));
        Alert.alert(
          'Success',
          json.data.attended
            ? 'You have confirmed your attendance!'
            : 'Attendance cancelled.'
        );
      }
    } catch (err) {
      if (err.message.includes('Unauthorized')) {
        navigation.navigate('GetStarted');
      }
    }
  };

  const handleShare = async () => {
    if (!eventData) return;

    try {
      await Share.share({
        message: `Join me at ${eventData.name}! ${eventData.description} on ${new Date(eventData.eventDate).toLocaleDateString()}. Location: ${eventData.street}, ${eventData.district}, ${eventData.region}.`,
        title: eventData.name,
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

  if (error || !eventData) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <Text style={styles.errorText}>{error || 'Event not found.'}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('main', { screen: 'events' })}>
          <Ionicons name="chevron-back" size={24} color="#000" />
         
        </TouchableOpacity>

       <Text style={styles.mainTitle}>{eventData.name}</Text>

        <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
          <Ionicons name="arrow-up" size={20} color="#000" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Image with padding */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: eventData.imageUrl }}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <View style={styles.imageOverlay}>
            {/* <Text style={styles.overlayTitle}>{eventData.name}</Text> */}
          </View>
        </View>

        {/* Title */}
        {/* <Text style={styles.mainTitle}>{eventData.name}</Text> */}

        {/* Location & Date */}
        <View style={styles.detailRow}>
          <Ionicons name="location-outline" size={16} color={ORANGE} />
          <Text style={styles.detailText}>
            {`${eventData.street}, ${eventData.district}, ${eventData.region}`}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={16} color={ORANGE} />
          <Text style={styles.detailText}>
            {new Date(eventData.eventDate).toLocaleDateString(undefined, {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          {/* <TouchableOpacity style={styles.startButton} onPress={handleNotifyAttendance}>
            <Text style={styles.startButtonText}>
              {eventData.attended ? 'Cancel Attendance' : 'I Will Be There'}
            </Text>
          </TouchableOpacity> */}

          {/* Like & Share Buttons */}
          <View style={styles.actionButtons}>
             <TouchableOpacity style={styles.actionBtn} onPress={handleNotifyAttendance}>
              <Ionicons
                name={eventData.attended ? 'close-circle-outline' : 'checkmark-circle-outline'}
                size={20}
                color={ORANGE}
              />
              <Text style={styles.actionText}>
                {eventData.attended ? 'Cancel' : 'Attend'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={handleShare}>
              <Ionicons name="share-social-outline" size={20} color={ORANGE} />
              <Text style={styles.actionText}>Share</Text>
            </TouchableOpacity>

           
          </View>
        </View>

        {/* Description */}
        <Text style={styles.description}>{eventData.description || 'No description provided.'}</Text>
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
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    fontFamily: 'GothamMedium',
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
    color: ORANGE,
  },
  description: {
    fontSize: 15,
    color: '#333',
    lineHeight: 23,
    paddingHorizontal: 16,
    fontFamily: 'GothamMedium',
  },
});