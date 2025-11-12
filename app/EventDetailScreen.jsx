import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  SafeAreaView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  Modal,
  Animated,
  Easing,
} from 'react-native';
import { BASE_URL } from './apiConfig';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const ORANGE = '#FF6B00';
const GOLD = '#FF9F0D';
const FALLBACK_IMAGE =
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTb_oySS2-AZYC97VkAwMB1NKY1Wm1qHy_CeQ&s';
const IMAGE_HORIZONTAL_PADDING = 16;

// ──────────────────────────────────────────────────────────────
// BOTTOM SHEET SUCCESS MODAL
// ──────────────────────────────────────────────────────────────
const SuccessBottomSheet = ({ visible, message, onClose }) => {
  const translateY = useRef(new Animated.Value(300)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(translateY, {
        toValue: 0,
        duration: 400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();

      const timer = setTimeout(() => {
        closeSheet();
      }, 2000);
      return () => clearTimeout(timer);
    } else {
      translateY.setValue(300);
    }
  }, [visible]);

  const closeSheet = () => {
    Animated.timing(translateY, {
      toValue: 300,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      onClose();
    });
  };

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={closeSheet}>
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={closeSheet}
      >
        <Animated.View
          style={[
            styles.bottomSheet,
            {
              transform: [{ translateY }],
            },
          ]}
        >
          <View style={styles.sheetContent}>
            <View style={styles.successIconContainer}>
              <Ionicons name="checkmark-circle" size={48} color={GOLD} />
            </View>
            <Text style={styles.sheetTitle}>Success!</Text>
            <Text style={styles.sheetMessage}>{message}</Text>
          </View>
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
};

export default function EventDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const [eventData, setEventData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Bottom Sheet State
  const [sheetVisible, setSheetVisible] = useState(false);
  const [sheetMessage, setSheetMessage] = useState('');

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

  // ── NOTIFY ATTENDANCE WITH BOTTOM SHEET ─────────────────────
  const handleNotifyAttendance = async () => {
    if (!eventId || isProcessing) return;

    setIsProcessing(true);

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
        const willAttend = json.data.attended;
        setEventData((prev) => ({
          ...prev,
          attended: willAttend,
        }));

        // Show bottom sheet
        setSheetMessage(
          willAttend
            ? 'You have confirmed your attendance!'
            : 'Attendance cancelled.'
        );
        setSheetVisible(true);
      }
    } catch (err) {
      if (err.message.includes('Unauthorized')) {
        navigation.navigate('GetStarted');
      }
    } finally {
      setIsProcessing(false);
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
      {/* TOP BAR */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.navigate('main', { screen: 'events' })}
        >
          <Ionicons name="chevron-back" size={24} color="#000" />
        </TouchableOpacity>

        <Text style={styles.mainTitle}>{eventData.name}</Text>

        <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
          <Ionicons name="arrow-up" size={22} color="#000" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HERO IMAGE */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: eventData.imageUrl }}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <View style={styles.imageOverlay} />
        </View>

        {/* LOCATION & DATE */}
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

        {/* ACTION BUTTONS */}
        <View style={styles.buttonContainer}>
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[
                styles.actionBtn,
                isProcessing && styles.disabledBtn,
              ]}
              onPress={handleNotifyAttendance}
              disabled={isProcessing}
            >
              <Ionicons
                name={
                  eventData.attended
                    ? 'close-circle-outline'
                    : 'checkmark-circle-outline'
                }
                size={20}
                color={ORANGE}
              />
              <Text style={styles.actionText}>
                {eventData.attended ? 'Cancel' : 'Attend'}
              </Text>
              {isProcessing && (
                <ActivityIndicator
                  size="small"
                  color={ORANGE}
                  style={{ marginLeft: 8 }}
                />
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtn} onPress={handleShare}>
              <Ionicons name="share-social-outline" size={20} color={ORANGE} />
              <Text style={styles.actionText}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* DESCRIPTION */}
        <Text style={styles.description}>
          {eventData.description || 'No description provided.'}
        </Text>
      </ScrollView>

      {/* SUCCESS BOTTOM SHEET */}
      <SuccessBottomSheet
        visible={sheetVisible}
        message={sheetMessage}
        onClose={() => setSheetVisible(false)}
      />
    </SafeAreaView>
  );
}

// ──────────────────────────────────────────────────────────────
// STYLES
// ──────────────────────────────────────────────────────────────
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
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
  },
  mainTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111',
    fontFamily: 'GothamBold',
    flex: 1,
    textAlign: 'center',
    marginRight: 36,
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
    borderRadius: 16,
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
  disabledBtn: {
    opacity: 0.7,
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

  // ── BOTTOM SHEET ──
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
  },
  sheetContent: {
    alignItems: 'center',
  },
  successIconContainer: {
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#222',
    marginBottom: 8,
    fontFamily: 'GothamBold',
  },
  sheetMessage: {
    fontSize: 15,
    color: '#555',
    textAlign: 'center',
    lineHeight: 22,
    fontFamily: 'GothamMedium',
  },
});