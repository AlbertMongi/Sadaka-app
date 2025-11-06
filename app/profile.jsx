import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Switch,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import jwtDecode from 'jwt-decode';
import * as ImagePicker from 'expo-image-picker';

const GOLD = '#FFA500';
const BLUE = '#00AEEF';
const FALLBACK_IMAGE =
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTb_oySS2-AZYC97VkAwMB1NKY1Wm1qHy_CeQ&s';

const ProfileScreen = () => {
  const navigation = useNavigation();
  const [hasNotification, setHasNotification] = useState(true);
  const [churchUpdate, setChurchUpdate] = useState(true);
  const [liveStream, setLiveStream] = useState(true);

  const [userInfo, setUserInfo] = useState({
    firstName: 'Coco',
    lastName: 'Mary',
    phoneNumber: '255 754 710 700',
    email: 'cmtumbuka@evmak.com',
    profileImage: FALLBACK_IMAGE,
  });

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const firstName = (await AsyncStorage.getItem('FirstName')) || 'User';
        const lastName = (await AsyncStorage.getItem('LastName')) || '';
        let phoneNumber = (await AsyncStorage.getItem('Phone')) || '';
        const email = (await AsyncStorage.getItem('Email')) || 'user@gmail.com';

        const token = await AsyncStorage.getItem('userToken');
        if (token && !phoneNumber) {
          try {
            const decoded = jwtDecode(token);
            phoneNumber = decoded.phoneNo || '';
          } catch {}
        }

        setUserInfo((prev) => ({
          ...prev,
          firstName,
          lastName,
          phoneNumber,
          email,
        }));
      } catch (error) {
        console.error('Failed to fetch user info:', error);
      }
    };

    fetchUserInfo();
  }, []);

  const fullName = `${userInfo.firstName} ${userInfo.lastName}`.trim();

  // 📸 Pick image from gallery
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission required',
        'We need gallery access to let you choose a profile picture.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1], // Square crop
      quality: 0.7,
    });

    if (!result.canceled) {
      const selectedImage = result.assets[0].uri;

      setUserInfo((prev) => ({
        ...prev,
        profileImage: selectedImage,
      }));

      // Save to AsyncStorage so it persists
      await AsyncStorage.setItem('ProfileImage', selectedImage);
    }
  };

  // Load profile image if saved
  useEffect(() => {
    (async () => {
      const savedImage = await AsyncStorage.getItem('ProfileImage');
      if (savedImage) {
        setUserInfo((prev) => ({
          ...prev,
          profileImage: savedImage,
        }));
      }
    })();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color="#000" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Profile</Text>

        <TouchableOpacity
          style={styles.bellContainer}
          onPress={() => navigation.navigate('notification')}
        >
          <Ionicons name="notifications-outline" size={24} color={GOLD} />
          {/* {hasNotification && <View style={styles.dot} />} */}
        </TouchableOpacity>
      </View>

      {/* Profile Section */}
      <View style={styles.profileContainer}>
        <View>
          <Image
            source={{ uri: userInfo.profileImage }}
            style={styles.profileImage}
          />
          <TouchableOpacity style={styles.editIcon} onPress={pickImage}>
            <Ionicons name="pencil" size={18} color="#000" />
          </TouchableOpacity>
        </View>

        <Text style={styles.nameText}>{fullName}</Text>
        <Text style={styles.contactText}>
          {userInfo.email} | {userInfo.phoneNumber}
        </Text>
      </View>

      {/* Account Settings */}
      <View style={styles.settingsContainer}>
        <Text style={styles.sectionTitle}>Account Settings</Text>

        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => navigation.navigate('EditProfile')}
        >
          <Text style={styles.settingText}>Edit Profile Information</Text>
          <Ionicons name="chevron-forward" size={20} color="#888" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => navigation.navigate('NearbyCommunity')}
        >
          <Text style={styles.settingText}>Nearby Community</Text>
          <Ionicons name="chevron-forward" size={20} color="#888" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => navigation.navigate('PaymentSetting')}
        >
          <Text style={styles.settingText}>Payment Setting</Text>
          <Ionicons name="chevron-forward" size={20} color="#888" />
        </TouchableOpacity>

        {/* Toggles */}
        <View style={styles.settingItem}>
          <Text style={styles.settingText}>Church Update</Text>
          <Switch
            trackColor={{ false: '#ccc', true: '#FF8C00' }}
            thumbColor="#fff"
            onValueChange={() => setChurchUpdate(!churchUpdate)}
            value={churchUpdate}
          />
        </View>

        <View style={styles.settingItem}>
          <Text style={styles.settingText}>Live Stream</Text>
          <Switch
            trackColor={{ false: '#ccc', true: '#FF8C00' }}
            thumbColor="#fff"
            onValueChange={() => setLiveStream(!liveStream)}
            value={liveStream}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    // borderBottomWidth: 1,
    // borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'GothamBold',
    color: '#000',
  },
  bellContainer: { position: 'relative' },
  dot: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#FF8C00',
  },

  profileContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: '#fff',
    marginVertical: 12,
    marginHorizontal: 16,
    borderRadius: 16,
    elevation: 2,
  },
  profileImage: {
    width: 110,
    height: 110,
    borderRadius: 55,
  },
  editIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 6,
    elevation: 3,
  },
  nameText: {
    fontSize: 18,
    fontFamily: 'GothamBold',
    color: '#000',
    marginTop: 12,
  },
  contactText: {
    fontSize: 14,
    fontFamily: 'GothamMedium',
    color: '#666',
    marginTop: 6,
    textAlign: 'center',
  },

  settingsContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    paddingVertical: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: 'GothamMedium',
    color: '#999',
    marginBottom: 8,
    paddingHorizontal: 20,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  settingText: {
    fontSize: 16,
    fontFamily: 'GothamMedium',
    color: '#111',
  },
});

export default ProfileScreen;