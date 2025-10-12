import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const GOLD = '#FF8C00';
const DARK_GRAY = '#333333';

const EditProfileScreen = ({ navigation }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('');
  const [address, setAddress] = useState('');
  const [gender, setGender] = useState('');

  const handleSubmit = () => {
    console.log({ firstName, lastName, email, country, address, gender });
    navigation.navigate('Profile');
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      keyboardShouldPersistTaps="handled"
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.navigate('Profile')}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={28} color={GOLD} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Form */}
      <View style={styles.formContainer}>
        {/* First Name & Last Name */}
        <View style={styles.row}>
          <TextInput
            style={[styles.input, styles.halfInput, styles.rightMargin]}
            placeholder="First Name"
            placeholderTextColor="#999999"
            value={firstName}
            onChangeText={setFirstName}
            autoCapitalize="words"
          />
          <TextInput
            style={[styles.input, styles.halfInput, styles.leftMargin]}
            placeholder="Last Name"
            placeholderTextColor="#999999"
            value={lastName}
            onChangeText={setLastName}
            autoCapitalize="words"
          />
        </View>

        {/* Email */}
        <TextInput
          style={styles.input}
          placeholder="Enter your email"
          placeholderTextColor="#999999"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
        />

        {/* Country */}
        <TextInput
          style={styles.input}
          placeholder="Select Country"
          placeholderTextColor="#999999"
          value={country}
          onChangeText={setCountry}
        />

        {/* Address */}
        <TextInput
          style={styles.input}
          placeholder="Enter Address"
          placeholderTextColor="#999999"
          value={address}
          onChangeText={setAddress}
        />

        {/* Gender */}
        <TextInput
          style={styles.input}
          placeholder="Select Gender"
          placeholderTextColor="#999999"
          value={gender}
          onChangeText={setGender}
        />

        {/* Submit Button */}
        <TouchableOpacity
          style={styles.button}
          onPress={handleSubmit}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Submit</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 20,
    paddingHorizontal: 10,
  },
  backButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    fontFamily: Platform.select({
      ios: 'Roboto-Bold',
      android: 'Roboto',
      default: 'Roboto',
    }),
    color: DARK_GRAY,
    textAlign: 'center',
    flex: 1,
  },
  placeholder: {
    width: 44,
  },
  formContainer: {
    marginTop: 10,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 15,
    justifyContent: 'space-between',
  },
  input: {
    backgroundColor: '#F8F8F8',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    fontFamily: Platform.select({
      ios: 'Roboto-Regular',
      android: 'Roboto',
      default: 'Roboto',
    }),
    color: DARK_GRAY,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginBottom: 15,
  },
  halfInput: {
    flex: 1,
  },
  rightMargin: {
    marginRight: 7,
  },
  leftMargin: {
    marginLeft: 7,
  },
  button: {
    backgroundColor: GOLD,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 18,
    fontFamily: Platform.select({
      ios: 'Roboto-Bold',
      android: 'Roboto',
      default: 'Roboto',
    }),
  },
});

export default EditProfileScreen;