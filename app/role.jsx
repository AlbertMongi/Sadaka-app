import { FontAwesome, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons, MaterialIcons } from "@expo/vector-icons";

const GOLD = '#FFA500';

const ChooseRoleScreen = () => {
  const navigation = useNavigation();

  // Save role in AsyncStorage
  const saveRole = async (role) => {
    try {
      await AsyncStorage.setItem('userRole', role);
      console.log('Role saved:', role);
    } catch (error) {
      console.error('Error saving role:', error);
    }
  };

  const handlePersonPress = async () => {
    await saveRole('ROLE_USER');
    navigation.navigate('register');
  };

  const handleChurchPress = async () => {
    await saveRole('ROLE_COMMUNITY_ADMIN');
    navigation.navigate('ChurchRegister');
  };

  return (
    <View style={styles.container}>
      {/* Logo at the top of the screen */}
      <Image
        source={require('../assets/images/Sadaka App Logo.png')} 
        style={styles.logo}
        resizeMode="contain"
      />

      {/* Back Arrow */}
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
       <Ionicons name="chevron-back" size={24} color="#000" />
      </TouchableOpacity>

      <View style={styles.box}>
        <Text style={styles.title}>Choose Your Role</Text>

        {/* User Role */}
        <TouchableOpacity style={styles.roleContainer} onPress={handlePersonPress}>
          <View style={styles.circle}>
            <FontAwesome name="user-plus" size={30} color="#FFF" />
          </View>
          <Text style={styles.roleText}>User</Text>
        </TouchableOpacity>

        {/* Church Role */}
        <TouchableOpacity style={styles.roleContainer} onPress={handleChurchPress}>
          <View style={styles.circle}>
            <MaterialCommunityIcons name="church-outline" size={35} color="#FFF" />
          </View>
          <Text style={styles.roleText}>Church</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
    alignItems: 'center',
    paddingTop: 10,
  },
  logo: {
    width: 120,   // reduced size
    height: 120,  // reduced size
    marginTop: 10,
    marginBottom: 10,
  },
  backButton: {
    position: 'absolute',
    top: 20,
    left: 15,
    zIndex: 10,
    padding: 8,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  box: {
    width: 320,
    padding: 25,
    borderWidth: 1.5,
    borderColor: GOLD,
    borderRadius: 25,
    alignItems: 'center',
    backgroundColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#000',
    fontFamily: 'GothamBold',
    textAlign: 'center',
    marginBottom: 15,
  },
  roleContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  circle: {
    width: 75,
    height: 75,
    borderRadius: 40,
    backgroundColor: GOLD,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
  },
  roleText: {
    color: '#000',
    fontSize: 20,
    fontFamily: 'GothamBold',
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default ChooseRoleScreen;