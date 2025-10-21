// import React, { useState } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   StyleSheet,
//   SafeAreaView,
//   Animated,
// } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { Ionicons } from '@expo/vector-icons';
// import { useRouter } from 'expo-router';
// import Constants from 'expo-constants';

// import { BASE_URL } from './apiConfig'; // ✅ Adjust path as needed

// const API_BASE_URL = `${BASE_URL}`;

// export default function Register() {
//   const router = useRouter();

//   const [fullName, setFullName] = useState('');
//   const [phoneNo, setPhoneNo] = useState('');
//   const [email, setEmail] = useState(''); // ✅ new state
//   const [errorMessage, setErrorMessage] = useState('');
//   const [buttonOpacity] = useState(new Animated.Value(1));
//   const [loading, setLoading] = useState(false);

//   const splitFullName = (name) => {
//     const parts = name.trim().split(/\s+/);
//     const firstName = parts[0] || '';
//     const lastName = parts.length > 1 ? parts[parts.length - 1] : '';
//     const middleName = parts.length > 2 ? parts.slice(1, -1).join(' ') : '';
//     return { firstName, middleName, lastName };
//   };

//   const handleRegister = async () => {
//     setErrorMessage('');

//     if (!fullName || !phoneNo) {
//       setErrorMessage('Please fill in all required fields.');
//       return;
//     }

//     const { firstName, middleName, lastName } = splitFullName(fullName);

//     if (!firstName || !lastName) {
//       setErrorMessage('Please enter at least a first and last name.');
//       return;
//     }

//     setLoading(true);
//     console.log('Sending request to backend...', API_BASE_URL);

//     try {
//       // ✅ build request body
//       const requestBody = {
//         firstName,
//         middleName,
//         lastName,
//         phoneNo,
//       };

//       // ✅ only add email if user entered one
//       if (email.trim() !== '') {
//         requestBody.email = email.trim();
//       }

//       const response = await fetch(`${API_BASE_URL}/register`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify(requestBody),
//       });

//       const data = await response.json();

//       if (response.ok) {
//         setErrorMessage('');
//         await AsyncStorage.setItem('userPhoneNo', phoneNo);
//         router.push('/otp');
//       } else {
//         setErrorMessage(data.message || 'Registration failed. Please try again.');
//       }
//     } catch (error) {
//       setErrorMessage('Network error. Please try again later.');
//       console.error('Registration error:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const onPressIn = () => {
//     Animated.timing(buttonOpacity, {
//       toValue: 0.7,
//       duration: 100,
//       useNativeDriver: true,
//     }).start();
//   };

//   const onPressOut = () => {
//     Animated.timing(buttonOpacity, {
//       toValue: 1,
//       duration: 100,
//       useNativeDriver: true,
//     }).start();
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <Text style={styles.title}>Create Account</Text>
//         <Text style={styles.subtitle}>Join the Sadaka Community</Text>
//       </View>

//       <View style={styles.form}>
//         {errorMessage !== '' && <Text style={styles.errorText}>{errorMessage}</Text>}

//         <TextInput
//           placeholder="Full Name"
//           placeholderTextColor="#FFA54F"
//           style={styles.input}
//           value={fullName}
//           onChangeText={setFullName}
//           autoCapitalize="words"
//         />

//         <TextInput
//           placeholder="Phone Number"
//           placeholderTextColor="#FFA54F"
//           style={styles.input}
//           value={phoneNo}
//           onChangeText={setPhoneNo}
//           keyboardType="phone-pad"
//         />

//         {/* ✅ Optional Email Field
//         <TextInput
//           placeholder="Email (optional)"
//           placeholderTextColor="#FFA54F"
//           style={styles.input}
//           value={email}
//           onChangeText={setEmail}
//           keyboardType="email-address"
//           autoCapitalize="none"
//         /> */}

//         <Animated.View style={{ width: '80%', opacity: buttonOpacity }}>
//           <TouchableOpacity
//             activeOpacity={0.9}
//             style={[styles.button, { backgroundColor: fullName && phoneNo ? '#FF8C00' : '#e0c8a3' }]}
//             disabled={!(fullName && phoneNo) || loading}
//             onPress={handleRegister}
//             onPressIn={onPressIn}
//             onPressOut={onPressOut}
//           >
//             <Text style={styles.buttonText}>{loading ? 'Registering...' : 'Register'}</Text>
//             {!loading && (
//               <Ionicons
//                 name="person-add-outline"
//                 size={18}
//                 color="#fff"
//                 style={{ marginLeft: 6 }}
//               />
//             )}
//           </TouchableOpacity>
//         </Animated.View>

//         <TouchableOpacity onPress={() => router.push('/login')}>
//           <Text style={styles.loginLink}>
//             Already have an account? <Text>Login</Text>
//           </Text>
//         </TouchableOpacity>
//       </View>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff',
//     paddingHorizontal: 20,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   header: {
//     marginBottom: 30,
//     alignItems: 'center',
//   },
//   title: {
//     fontSize: 28,
//     fontWeight: 'bold',
//     color: '#FF8C00',
//   },
//   subtitle: {
//     fontSize: 13,
//     color: '#666',
//     marginTop: 6,
//   },
//   form: {
//     width: '100%',
//     alignItems: 'center',
//   },
//   input: {
//     width: '80%',
//     height: 42,
//     borderWidth: 1,
//     borderColor: '#FF8C00',
//     borderRadius: 10,
//     paddingHorizontal: 14,
//     fontSize: 14,
//     color: '#333',
//     marginBottom: 12,
//   },
//   button: {
//     flexDirection: 'row',
//     width: '100%',
//     paddingVertical: 12,
//     borderRadius: 10,
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginBottom: 16,
//   },
//   buttonText: {
//     color: '#fff',
//     fontWeight: '600',
//     fontSize: 16,
//   },
//   loginLink: {
//     color: '#FF8C00',
//     fontSize: 13,
//     textAlign: 'center',
//   },
//   errorText: {
//     color: '#FF8C00',
//     marginBottom: 10,
//     fontSize: 13,
//     fontWeight: '500',
//     textAlign: 'center',
//     paddingHorizontal: 10,
//   },
// });




import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { BASE_URL } from "./apiConfig"; // ✅ Adjust path if needed

const GOLD = "#FF8C00";

const RegistrationScreen = () => {
  const router = useRouter();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNo, setPhoneNo] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState(null);

  useEffect(() => {
    const fetchRole = async () => {
      try {
        const storedRole = await AsyncStorage.getItem("userRole");
        if (storedRole) {
          setRole(storedRole);
          console.log("Current role:", storedRole);
        }
      } catch (error) {
        // console.error("Error fetching role:", error);
      }
    };
    fetchRole();
  }, []);

  const handleRegister = async () => {
    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }
    if (password.length < 8) {
      alert("Password must contain at least 8 characters");
      return;
    }

    const payload = {
      firstName,
      lastName,
      phoneNo,
      email,
      password,
      confirmPassword,
      role,
    };

    setLoading(true);

    try {
      const response = await fetch(`${BASE_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Registration successful!");
        router.push("/otp");
      } else {
        alert(data.message || "Registration failed. Please try again.");
      }
    } catch (error) {
      // console.error("Registration error:", error);
      // alert("An error occurred. Please check your network and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          contentContainerStyle={[
            styles.container,
            {
              paddingTop:
                Platform.OS === "android" ? StatusBar.currentHeight : 0,
            },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Create Your Account</Text>

          {/* First Name & Last Name in the same row */}
          <View style={styles.row}>
            <View style={styles.halfInputWrapper}>
              <Text style={styles.label}>First Name</Text>
              <TextInput
                style={styles.input}
                value={firstName}
                onChangeText={setFirstName}
                placeholder="First Name"
                placeholderTextColor="#aaa"
              />
            </View>

            <View style={styles.halfInputWrapper}>
              <Text style={styles.label}>Last Name</Text>
              <TextInput
                style={styles.input}
                value={lastName}
                onChangeText={setLastName}
                placeholder="Last Name"
                placeholderTextColor="#aaa"
              />
            </View>
          </View>

          {/* Phone Number */}
          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={styles.input}
              value={phoneNo}
              onChangeText={setPhoneNo}
              placeholder="Enter your phone number"
              keyboardType="phone-pad"
              placeholderTextColor="#aaa"
            />
          </View>

          {/* Email */}
          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Email (optional)</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              keyboardType="email-address"
              placeholderTextColor="#aaa"
            />
          </View>

          {/* Password */}
          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                value={password}
                onChangeText={setPassword}
                placeholder="Password"
                secureTextEntry={!showPassword}
                placeholderTextColor="#aaa"
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? "eye-off" : "eye"}
                  size={20}
                  color="#aaa"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Confirm Password */}
          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Confirm Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm Password"
                secureTextEntry={!showConfirmPassword}
                placeholderTextColor="#aaa"
              />
              <TouchableOpacity
                onPress={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
              >
                <Ionicons
                  name={showConfirmPassword ? "eye-off" : "eye"}
                  size={20}
                  color="#aaa"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Register Button */}
          <TouchableOpacity
            style={styles.button}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Create Account</Text>
            )}
          </TouchableOpacity>

          {/* Login Link */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account?</Text>
            <TouchableOpacity onPress={() => router.push("/login")}>
              <Text style={styles.footerLink}> Login</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#fff",
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "700", // Using DM_Sans_700Bold
    textAlign: "center",
    marginBottom: 20,
    fontFamily: 'DM_Sans_700Bold',
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  halfInputWrapper: {
    flex: 0.48,
    marginBottom: 15,
  },
  inputWrapper: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    marginBottom: 5,
    fontWeight: "600", // Can switch to a different weight of DM Sans if needed
     fontFamily: 'DMSansRegular',
  },
  input: {
    backgroundColor: "#f2f2f2",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
     fontFamily: 'DMSansRegular',
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f2f2f2",
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  button: {
    backgroundColor: GOLD,
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
     fontFamily: 'DMSansRegular',
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 25,
  },
  footerText: {
    fontSize: 14,
    color: "#aaa",
    fontFamily: 'DMSansRegular',
  },
  footerLink: {
    fontSize: 14,
    color: GOLD,
    fontWeight: "600",
     fontFamily: 'DMSansRegular',
  },
});

export default RegistrationScreen;