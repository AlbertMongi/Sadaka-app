import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { FontAwesome } from '@expo/vector-icons';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
const GOLD = '#E18731';
const ChooseRoleScreen = () => {
  const navigation = useNavigation();

  const handlePersonPress = () => {
    navigation.navigate('login');
  };

  const handleChurchPress = () => {
    navigation.navigate('Church');
  };

  return (
    <View style={styles.container}>
      {/* Back Arrow */}
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <FontAwesome name="arrow-left" size={20} color="#FFA500" />
      </TouchableOpacity>

      <Image
        source={require('../assets/images/Sadaka App Logo.png')} // Replace with your logo path
        style={styles.logo}
        resizeMode="contain"
      />

      <View style={styles.box}>
        {/* Title at the top of the box */}
        <Text style={styles.title}>Choose Your Role</Text>

        <TouchableOpacity style={styles.circle} onPress={handlePersonPress}>
          <FontAwesome name="user" size={30} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.roleText}>User</Text>

        <TouchableOpacity style={styles.circle} onPress={handleChurchPress}>
          {/* <FontAwesome name="home" size={30} color="#FFF" /> */}
                 <MaterialCommunityIcons name="church" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.roleText}>Church</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
    alignItems: 'center',
    paddingTop: 0, // Start at the very top
  },
  backButton: {
    position: 'absolute',
    top: 20, // Closer to the top
    left: 15,
    zIndex: 10,
    padding: 8, // Small padding for touch area
    backgroundColor: '#fff', // Subtle background for cuteness
    borderRadius: 12, // Rounded for softer look
  },
  logo: {
    width: 150, // Smaller logo for a daintier feel
    height: 150,
    marginTop: 10, // Minimal top margin
    marginBottom: 10,
  },
  box: {
    width: 350, // Slightly smaller box
    padding: 20,
     // Reduced padding for compactness
    borderWidth: 1.5, // Thinner border for delicacy
    borderColor: '#FFA500',
    borderRadius: 25, // Softer, rounder corners
    alignItems: 'center',
    backgroundColor: '#FFF', // White background for cleanliness
    shadowColor: '#000', // Subtle shadow for depth
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3, // Android shadow
  },
  title: {
    fontSize: 22, // Slightly smaller for cuteness
    fontWeight: '600', // Softer than bold
    color: '#000',
    fontFamily: 'PoppinsBold', // Assuming a semi-bold font for friendliness
    marginBottom: 15, // Reduced spacing
    textAlign: 'center',
  },
  circle: {
    width: 80, // Smaller circles for a playful look
    height: 80,
    borderRadius: 60, // Fully rounded
    backgroundColor: '#FFA500',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 8, // Tighter spacing
    shadowColor: '#000', // Subtle shadow for buttons
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
  },
  roleText: {
    marginTop: 5, // Minimal spacing
    color: '#000',
    fontSize: 16, // Smaller for a softer look
    fontFamily: 'PoppinsRegular',
    textAlign: 'center',
  },
});

export default ChooseRoleScreen;