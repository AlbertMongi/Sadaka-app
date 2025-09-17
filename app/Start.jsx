import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View, SafeAreaView } from 'react-native';

export default function GetStarted() {
  const router = useRouter();

  const handleLogin = () => {
    router.push('/login');
  };

  const handleSignUp = () => {
    router.push('/register');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Let Get started</Text>
        <Text style={styles.subtitle}>Choose an option to continue</Text>
      </View>

      <View style={styles.form}>
        <TouchableOpacity
          style={styles.button}
          onPress={handleLogin}
        >
          <Text style={styles.buttonText}>Login</Text>
          <Ionicons
            name="log-in-outline"
            size={18}
            color="#fff"
            style={{ marginLeft: 6 }}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.signUpButton]}
          onPress={handleSignUp}
        >
          <Text style={[styles.buttonText, styles.signUpButtonText]}>Sign Up</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    marginBottom: 30,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FF8C00', // Matches Login page title color
  },
  subtitle: {
    fontSize: 13,
    color: '#666', // Matches Login page subtitle color
    marginTop: 6,
  },
  form: {
    width: '100%',
    alignItems: 'center',
  },
  button: {
    flexDirection: 'row',
    width: '80%',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    backgroundColor: '#FF8C00', // Matches Login page button color
  },
  signUpButton: {
    backgroundColor: '#fff', // White background for Sign Up button
    borderWidth: 1,
    borderColor: '#FF8C00', // Orange border to match theme
  },
  buttonText: {
    color: '#fff', // White text for Login button
    fontWeight: '600',
    fontSize: 16,
  },
  signUpButtonText: {
    color: '#FF8C00', // Orange text for Sign Up button
  },
});