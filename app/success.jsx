
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons'; // Ionicons for checkmark

const VerifiedScreen = () => {
  return (
    <View style={styles.container}>
      <View style={styles.checkmarkContainer}>
        <Icon name="checkmark-circle" size={60} color="#E18731" /> 
      </View>
      <Text style={styles.title}>Verified</Text>
      <Text style={styles.message}>
        Your community has been successfully registered.
      </Text>
      <Text style={styles.message}>
        Give us a few days for verification. You will be notified via email.
      </Text>
      <TouchableOpacity style={styles.button} onPress={() => console.log('Proceeding to Dashboard')}>
        <Text style={styles.buttonText}>Proceed To Dashboard</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#ffffff',
  },
  checkmarkContainer: {
    backgroundColor: '#E6F4EA',
    borderRadius: 60,
    padding: 20,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4, // for Android shadow
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#E18731',
    marginBottom: 15,
    fontFamily: 'GothamBold',
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    color: '#4B5563',
    marginBottom: 10,
    fontFamily: 'GothamBook',
    lineHeight: 22,
  },
  button: {
    backgroundColor: '#E18731',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 30,
    marginTop: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'GothamBold',
  },
});

export default VerifiedScreen;
