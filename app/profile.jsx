// app/profile.jsx
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Switch,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  ScrollView,
  Platform,
  Modal,
  Animated,
  Dimensions,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { BASE_URL } from './apiConfig';
import { fetchBase64Image } from './fetchBase64Image';

const { height } = Dimensions.get('window');
const GOLD = '#E18731';
const FALLBACK_IMAGE =
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTb_oySS2-AZYC97VkAwMB1NKY1Wm1qHy_CeQ&s';

const ProfileScreen = () => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [churchUpdate, setChurchUpdate] = useState(true);
  const [liveStream, setLiveStream] = useState(true);

  const [user, setUser] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    phoneNo: '',
    email: '',
    accountVerified: false,
    profileImage: FALLBACK_IMAGE,
    profile_photo_filename: null,
  });

  const [showSuccessSheet, setShowSuccessSheet] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState('');
  const sheetAnim = useRef(new Animated.Value(height)).current;

  const openSheet = () => {
    setShowSuccessSheet(true);
    Animated.timing(sheetAnim, { toValue: 0, duration: 350, useNativeDriver: true }).start();
  };

  const closeSheet = () => {
    Animated.timing(sheetAnim, { toValue: height, duration: 300, useNativeDriver: true }).start(() => {
      setShowSuccessSheet(false);
    });
  };

  // ================================================
  // 1. FETCH PROFILE
  // ================================================
  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError(false);
      const token = await AsyncStorage.getItem('userToken');
      if (!token) throw new Error('Please log in again');

      const res = await fetch(`${BASE_URL}/users/profile`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const json = await res.json();

      if (json.success && json.data) {
        const d = json.data;

        setUser((prev) => ({
          ...prev,
          firstName: d.firstName || '',
          middleName: d.middleName || '',
          lastName: d.lastName || '',
          phoneNo: d.phoneNo || '',
          email: d.email || '',
          accountVerified: !!d.accountVerified,
          profile_photo_filename: d.profile_photo || null,
          profileImage: FALLBACK_IMAGE,
        }));

        if (d.profile_photo) {
          const imageUri = await fetchBase64Image(d.profile_photo);
          setUser((prev) => ({ ...prev, profileImage: imageUri }));
          await AsyncStorage.setItem('ProfileImage', imageUri);
        }
      } else {
        throw new Error(json.message || 'Failed to load profile');
      }
    } catch (err) {
      console.error('Profile fetch error:', err);
      setError(true);
      Alert.alert('Error', err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  // ================================================
  // 2. UPLOAD PROFILE PICTURE – 100% WORKING (NO 'as any')
  // ================================================
  const uploadProfilePicture = async (localUri) => {
    if (!localUri) {
      Alert.alert('Error', 'No image selected.');
      return;
    }

    try {
      setUploading(true);
      const token = await AsyncStorage.getItem('userToken');
      if (!token) throw new Error('Authentication missing');

      const formData = new FormData();

      const fileName = localUri.split('/').pop() || `profile_${Date.now()}.jpg`;
      const fileType = fileName.toLowerCase().includes('.png') ? 'image/png' : 'image/jpeg';
      const uri = Platform.OS === 'ios' ? localUri.replace('file://', '') : localUri;

      // PURE JAVASCRIPT – NO TYPESCRIPT, NO 'as any'
      formData.append('image', {
        uri: uri,
        name: fileName,
        type: fileType,
      });

      const response = await fetch(`${BASE_URL}/users/profile/picture`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
          // DO NOT SET Content-Type – React Native adds boundary
        },
        body: formData,
      });

      const json = await response.json();

      if (json.success && json.data?.profile_photo) {
        const filename = json.data.profile_photo;
        const imageUri = await fetchBase64Image(filename);

        setUser((prev) => ({
          ...prev,
          profileImage: imageUri,
          profile_photo_filename: filename,
        }));
        await AsyncStorage.setItem('ProfileImage', imageUri);
        setUploadedImageUrl(imageUri);
        openSheet();
        setTimeout(closeSheet, 3000);
      } else {
        throw new Error(json.message || 'Upload failed');
      }
    } catch (err) {
      console.error('Upload failed:', err);
      Alert.alert('Upload Failed', err.message || 'Could not update picture');

      const saved = await AsyncStorage.getItem('ProfileImage');
      if (saved) {
        setUser((prev) => ({ ...prev, profileImage: saved }));
      }
    } finally {
      setUploading(false);
    }
  };

  // ================================================
  // 3. IMAGE PICKER
  // ================================================
  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please allow gallery access.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled && result.assets?.[0]?.uri) {
        const uri = result.assets[0].uri;
        setUser((prev) => ({ ...prev, profileImage: uri }));
        await AsyncStorage.setItem('ProfileImage', uri);
        await uploadProfilePicture(uri);
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  // ================================================
  // 4. INITIAL LOAD
  // ================================================
  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const img = await AsyncStorage.getItem('ProfileImage');
        if (img && !user.profile_photo_filename) {
          setUser((prev) => ({ ...prev, profileImage: img }));
        }
      } catch (err) {
        console.warn('Failed to load cached image');
      }
    })();
  }, []);

  // ================================================
  // 5. HELPERS
  // ================================================
  const fullName = [user.firstName, user.middleName, user.lastName]
    .filter(Boolean)
    .join(' ')
    .trim() || 'User';

  const ContactInfo = () => {
    const hasPhone = !!user.phoneNo;
    const hasEmail = !!user.email;
    if (!hasPhone && !hasEmail) return null;

    return (
      <View style={styles.contactRow}>
        {hasPhone && (
          <View style={styles.contactItem}>
            <Ionicons name="call-outline" size={14} color="#666" />
            <Text style={styles.contactText}>{user.phoneNo}</Text>
          </View>
        )}
        {hasEmail && (
          <View style={[styles.contactItem, hasPhone && styles.contactItemWithSeparator]}>
            <Ionicons name="mail-outline" size={14} color="#666" />
            <Text style={styles.contactText}>{user.email}</Text>
          </View>
        )}
      </View>
    );
  };

  // ================================================
  // RENDER
  // ================================================
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profile</Text>
          <View style={{ width: 24 }} />
        </View>

        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color={GOLD} />
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        ) : error ? (
          <View style={styles.error}>
            <Ionicons name="alert-circle-outline" size={48} color="#CC0000" />
            <Text style={styles.errorText}>Failed to load profile</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={fetchProfile}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.profileHeader}>
              <View style={styles.imageWrapper}>
                <Image
                  source={{ uri: user.profileImage }}
                  style={styles.avatar}
                  defaultSource={{ uri: FALLBACK_IMAGE }}
                />
                <TouchableOpacity style={styles.editBtn} onPress={pickImage} disabled={uploading}>
                  {uploading ? (
                    <ActivityIndicator size={14} color="#fff" />
                  ) : (
                    <Ionicons name="pencil" size={16} color="#fff" />
                  )}
                </TouchableOpacity>
              </View>

              <Text style={styles.name}>{fullName}</Text>
              <ContactInfo />
              {user.accountVerified && (
                <View style={styles.verifiedBadge}>
                  <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                  <Text style={styles.verifiedText}>Verified Account</Text>
                </View>
              )}
            </View>

            <View style={styles.group}>
              <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('EditProfile')}>
                <View style={styles.iconWrapper}>
                  <Ionicons name="person-outline" size={22} color={GOLD} />
                </View>
                <Text style={styles.menuText}>Edit Profile Information</Text>
                <Ionicons name="chevron-forward" size={20} color="#666" />
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('ChangePasswordScreen')}>
                <View style={styles.iconWrapper}>
                  <Ionicons name="key-outline" size={22} color={GOLD} />
                </View>
                <Text style={styles.menuText}>Change Password</Text>
                <Ionicons name="chevron-forward" size={20} color="#666" />
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('NearbyCommunity')}>
                <View style={styles.iconWrapper}>
                  <Ionicons name="location-outline" size={22} color={GOLD} />
                </View>
                <Text style={styles.menuText}>Nearby Communities</Text>
                <Ionicons name="chevron-forward" size={20} color="#666" />
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('ChangeCommunityScreen')}>
                <View style={styles.iconWrapper}>
                  <Ionicons name="swap-horizontal-outline" size={22} color={GOLD} />
                </View>
                <Text style={styles.menuText}>Change Community</Text>
                <Ionicons name="chevron-forward" size={20} color="#666" />
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('paymentMethod')}>
                <View style={styles.iconWrapper}>
                  <Ionicons name="card-outline" size={22} color={GOLD} />
                </View>
                <Text style={styles.menuText}>Payment Settings</Text>
                <Ionicons name="chevron-forward" size={20} color="#666" />
              </TouchableOpacity>
            </View>

            <View style={styles.group}>
              <View style={styles.toggleItem}>
                <View style={styles.iconWrapper}>
                  <Ionicons name="notifications-outline" size={22} color={GOLD} />
                </View>
                <Text style={styles.menuText}>Church Updates Alerts</Text>
                <Switch
                  trackColor={{ false: '#ddd', true: GOLD }}
                  thumbColor="#fff"
                  value={churchUpdate}
                  onValueChange={setChurchUpdate}
                />
              </View>

              <View style={styles.toggleItem}>
                <View style={styles.iconWrapper}>
                  <Ionicons name="videocam-outline" size={22} color={GOLD} />
                </View>
                <Text style={styles.menuText}>Live Stream Alerts</Text>
                <Switch
                  trackColor={{ false: '#ddd', true: GOLD }}
                  thumbColor="#fff"
                  value={liveStream}
                  onValueChange={setLiveStream}
                />
              </View>
            </View>
          </>
        )}
      </ScrollView>

      <Modal transparent visible={showSuccessSheet} onRequestClose={closeSheet}>
        <TouchableWithoutFeedback onPress={closeSheet}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <Animated.View style={[styles.sheet, { transform: [{ translateY: sheetAnim }] }]}>
                <View style={styles.sheetHandle} />
                <Text style={styles.sheetTitle}>Profile Picture Updated!</Text>
                {uploadedImageUrl ? (
                  <View style={styles.updatedData}>
                    <Image source={{ uri: uploadedImageUrl }} style={styles.previewImage} resizeMode="cover" />
                  </View>
                ) : null}
                <TouchableOpacity style={styles.doneBtn} onPress={closeSheet}>
                  <Text style={styles.doneText}>Done</Text>
                </TouchableOpacity>
              </Animated.View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { padding: 16 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Platform.OS === 'android' ? 20 : -25,
    paddingHorizontal: 4,
  },
  headerTitle: { fontSize: 20, fontFamily: 'GothamBold', color: '#222' },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 100 },
  loadingText: { marginTop: 12, fontSize: 16, color: '#666', fontFamily: 'GothamMedium' },
  error: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
  errorText: { marginTop: 12, fontSize: 16, color: '#CC0000', fontFamily: 'GothamMedium', textAlign: 'center' },
  retryBtn: { marginTop: 16, backgroundColor: GOLD, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 8 },
  retryText: { color: '#fff', fontFamily: 'GothamBold' },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
    marginBottom: 16,
  },
  imageWrapper: { position: 'relative', marginBottom: 12 },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: GOLD },
  editBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: GOLD,
    borderRadius: 20,
    padding: 6,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  name: { fontSize: 20, fontFamily: 'GothamBold', color: '#222', marginBottom: 6 },
  contactRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginTop: 4 },
  contactItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  contactItemWithSeparator: { paddingLeft: 12, borderLeftWidth: 1, borderLeftColor: '#ddd' },
  contactText: { fontSize: 14, color: '#666', fontFamily: 'GothamMedium' },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginTop: 10,
  },
  verifiedText: { marginLeft: 4, color: '#4CAF50', fontSize: 13, fontFamily: 'GothamMedium' },
  group: { backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden', marginBottom: 16 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  toggleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  iconWrapper: { width: 36, alignItems: 'center' },
  menuText: { flex: 1, marginLeft: 12, fontSize: 15, color: '#222', fontFamily: 'GothamMedium' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 16,
    paddingHorizontal: 24,
    paddingBottom: 32,
    maxHeight: height * 0.7,
  },
  sheetHandle: { width: 40, height: 5, backgroundColor: '#ddd', borderRadius: 3, alignSelf: 'center', marginBottom: 16 },
  sheetTitle: { fontSize: 19, fontFamily: 'GothamBold', color: '#222', textAlign: 'center', marginBottom: 20 },
  updatedData: { marginBottom: 24, alignItems: 'center' },
  previewImage: { width: 120, height: 120, borderRadius: 60, borderWidth: 3, borderColor: GOLD, marginBottom: 16 },
  doneBtn: { backgroundColor: GOLD, paddingVertical: 16, borderRadius: 30, alignItems: 'center' },
  doneText: { color: '#fff', fontSize: 16, fontFamily: 'GothamBold' },
});

export default ProfileScreen;