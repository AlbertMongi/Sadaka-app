// import React, { useState, useEffect, useRef } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   TextInput,
//   ScrollView,
//   KeyboardAvoidingView,
//   Platform,
//   Modal,
//   TouchableWithoutFeedback,
//   Keyboard,
//   SafeAreaView,
//   Image,
//   RefreshControl,
//   Animated,
// } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { Ionicons } from '@expo/vector-icons';
// import { useNavigation } from '@react-navigation/native';
// import { useRouter } from 'expo-router';
// import * as WebBrowser from 'expo-web-browser';
// import { BASE_URL } from '../apiConfig';

// const mobileNetworks = [
//   {
//     name: 'HaloPesa',
//     logo: 'https://portal.powertec.com.au/sites/default/files/styles/scale_square/public/2024-01/Viettel_Tanzania_Halotel_logo.png.webp?itok=1EgsL4zb',
//   },
//   {
//     name: 'TigoPesa',
//     logo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRbiP_Qnuwr0BRypVtoHN3fFKwwxdd89_sqQw&s',
//   },
//   {
//     name: 'Mpesa',
//     logo: 'https://download.logo.wine/logo/Vodacom/Vodacom-Logo.wine.png',
//   },
//   {
//     name: 'AirtelMoney',
//     logo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTdtdumPWtXlSSZ_nEnxNzl2JLce4N7aPh-Jg&s',
//   },
// ];

// export default function GiveScreen() {
//   const navigation = useNavigation();
//   const router = useRouter();
//   const scrollRef = useRef(null);

//   // State hooks
//   const [offering, setOffering] = useState('');
//   const [frequency, setFrequency] = useState('One time');
//   const [amount, setAmount] = useState('');
//   const [location, setLocation] = useState('');
//   const [showPaymentModal, setShowPaymentModal] = useState(false);
//   const [paymentMethod, setPaymentMethod] = useState('Mobile money');
//   const [mobileNumber, setMobileNumber] = useState('');
//   const [selectedNetwork, setSelectedNetwork] = useState(mobileNetworks[0].name);
//   const [token, setToken] = useState(null);
//   const [joinedCommunities, setJoinedCommunities] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [communitiesLoading, setCommunitiesLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [notification, setNotification] = useState({ visible: false, type: '', message: '' });

//   // Check if user has no communities
//   const isDisabled = !communitiesLoading && joinedCommunities.length === 0;

//   // Dropdown options
//   const offeringOptions = [
//     { label: 'Tithe', value: 'Tithe' },
//     { label: 'Missions', value: 'Missions' },
//     { label: 'General Fund', value: 'General Fund' },
//     { label: 'Vow', value: 'Vow' },
//   ];
//   const frequencies = ['One time', 'Weekly', 'Monthly', 'Every two weeks'];
//   const paymentOptions = [
//     { label: 'Mobile money', value: 'Mobile money' },
//     { label: 'Card payment', value: 'Card payment' },
//   ];

//   // API host
//   const getHost = () => BASE_URL;

//   // Token loading & authentication
//   useEffect(() => {
//     (async () => {
//       const savedToken = await AsyncStorage.getItem('userToken');
//       if (savedToken) setToken(savedToken);
//       else router.replace('/login');
//     })();
//   }, [router]);

//   // Load joined communities
//   const fetchCommunities = async () => {
//     if (!token) return;
//     try {
//       setCommunitiesLoading(true);
//       const res = await fetch(`${getHost()}/communities/joined`, {
//         headers: {
//           'Content-Type': 'application/json',
//           Authorization: `Bearer ${token}`,
//         },
//       });
//       const json = await res.json();
//       setJoinedCommunities(res.ok && Array.isArray(json.data) ? json.data : []);
//     } catch (e) {
//       console.error('Error loading communities', e);
//       setJoinedCommunities([]);
//     } finally {
//       setCommunitiesLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (token) fetchCommunities();
//   }, [token]);

//   // Pull-to-refresh handler
//   const onRefresh = async () => {
//     setRefreshing(true);
//     await AsyncStorage.removeItem('my_communities');
//     setOffering('');
//     setFrequency('One time');
//     setAmount('');
//     setLocation('');
//     setMobileNumber('');
//     setSelectedNetwork(mobileNetworks[0].name);
//     setPaymentMethod('Mobile money');
//     await fetchCommunities();
//     setRefreshing(false);
//   };

//   // Formatting amount input
//   const formatAmountWithCommas = (val) => {
//     const numeric = val.replace(/,/g, '').replace(/\D/g, '');
//     return numeric ? parseInt(numeric, 10).toLocaleString('en-US') : '';
//   };

//   const handleAmountChange = (val) => setAmount(formatAmountWithCommas(val));

//   // Notification helpers
//   const showNotification = (type, msg) => {
//     setNotification({ visible: true, type, message: msg });
//     setTimeout(() => setNotification({ visible: false, type: '', message: '' }), 3000);
//   };

//   // Contribution submission logic
//   const sendContribution = async () => {
//     if (isDisabled) return; // Prevent submission if disabled
//     if (!offering || !amount || !location) {
//       return showNotification('error', 'Please fill all required fields.');
//     }

//     const rawAmount = Number(amount.replace(/,/g, ''));
//     if (!rawAmount || isNaN(rawAmount)) {
//       return showNotification('error', 'Enter a valid amount.');
//     }

//     try {
//       setLoading(true);
//       if (paymentMethod === 'Card payment') {
//         const paymentUrl = `${getHost()}/payments/card`;
//         const payload = {
//           amount: rawAmount,
//           payTo: location,
//           transactionDetails: offering,
//           email: 'evmak@gmail.com',
//           address: 'Dodoma',
//         };

//         const res = await fetch(paymentUrl, {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//             Authorization: `Bearer ${token}`,
//           },
//           body: JSON.stringify(payload),
//         });

//         if (!res.ok) {
//           const errJson = await res.json();
//           throw new Error(errJson.message || 'Failed to initiate card payment');
//         }

//         const response = await res.json();
//         if (!response.paymentUrl) {
//           throw new Error('No payment URL provided in response');
//         }

//         await WebBrowser.openBrowserAsync(response.paymentUrl);
//         showNotification('success', 'Redirecting to payment page...');
//       } else {
//         const res = await fetch(`${getHost()}/contributions`, {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//             Authorization: `Bearer ${token}`,
//           },
//           body: JSON.stringify({
//             offerType: offering,
//             amount: rawAmount,
//             purpose: frequency,
//             phoneNo: mobileNumber,
//             communityId: location,
//             paymentMethod: selectedNetwork,
//           }),
//         });
//         if (!res.ok) {
//           const errJson = await res.json();
//           throw new Error(errJson.message || 'Failed to send contribution');
//         }
//         showNotification('success', 'Thank you! Your contribution has been sent.');
//       }

//       setShowPaymentModal(false);
//       setOffering('');
//       setFrequency('One time');
//       setAmount('');
//       setLocation('');
//       setMobileNumber('');
//       setSelectedNetwork(mobileNetworks[0].name);
//       setPaymentMethod('Mobile money');
//     } catch (error) {
//       console.error('Error in sendContribution:', error);
//       showNotification('error', error.message || 'An error occurred. Please try again.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Dropdown labels
//   const getSelectedOfferingLabel = () => (offeringOptions.find(o => o.value === offering)?.label || 'Select offering');
//   const getSelectedLocationLabel = () => (joinedCommunities.find(c => c.id === location)?.name || 'Select community');
//   const getSelectedPaymentLabel = () => (paymentOptions.find(o => o.value === paymentMethod)?.label || 'Select payment method');

//   // Custom dropdown component with animation
//   const CustomDropdown = ({ options, selectedValue, onSelect, placeholder, disabled }) => {
//     const [isOpen, setIsOpen] = useState(false);
//     const fadeAnim = useRef(new Animated.Value(0)).current;
//     const slideAnim = useRef(new Animated.Value(10)).current;

//     useEffect(() => {
//       Animated.parallel([
//         Animated.timing(fadeAnim, {
//           toValue: 1,
//           duration: 400,
//           useNativeDriver: true,
//         }),
//         Animated.timing(slideAnim, {
//           toValue: 0,
//           duration: 400,
//           useNativeDriver: true,
//         }),
//       ]).start();
//     }, []);

//     return (
//       <Animated.View style={[styles.dropdownContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }], zIndex: 1000 }]}>
//         <TouchableOpacity
//           style={[styles.customDropdown, disabled && styles.disabledDropdown]}
//           disabled={disabled}
//           onPress={() => !disabled && setIsOpen(prev => !prev)}
//         >
//           <Text style={[styles.dropdownText, !selectedValue && styles.placeholderText]}>
//             {disabled ? 'Loading...' : selectedValue || placeholder}
//           </Text>
//           <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={18} color="#FF8C00" />
//         </TouchableOpacity>
//         {isOpen && !disabled && (
//           <View style={styles.dropdownMenu}>
//             <ScrollView nestedScrollEnabled>
//               {options.map(opt => (
//                 <TouchableOpacity
//                   key={opt.value}
//                   style={styles.dropdownItem}
//                   onPress={() => {
//                     onSelect(opt.value);
//                     setIsOpen(false);
//                   }}
//                 >
//                   <Text style={styles.dropdownItemText}>{opt.label}</Text>
//                 </TouchableOpacity>
//               ))}
//             </ScrollView>
//           </View>
//         )}
//       </Animated.View>
//     );
//   };

//   // Notification component
//   const Notification = ({ visible, type, message }) => {
//     if (!visible) return null;
//     return (
//       <View style={[styles.notificationContainer, type === 'success' ? styles.notificationSuccess : styles.notificationError]}>
//         <Text style={styles.notificationText}>{message}</Text>
//       </View>
//     );
//   };

//   return (
//     <SafeAreaView style={styles.safeArea}>
//       <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 20} style={styles.keyboardView}>
//         <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
//           <ScrollView
//             contentContainerStyle={[styles.container, isDisabled && styles.disabledContainer]}
//             keyboardShouldPersistTaps="handled"
//             ref={scrollRef}
//             showsVerticalScrollIndicator={false}
//             refreshControl={
//               <RefreshControl
//                 refreshing={refreshing}
//                 onRefresh={onRefresh}
//                 colors={['#FF8C00']}
//                 tintColor="#FF8C00"
//               />
//             }
//             pointerEvents={isDisabled ? 'none' : 'auto'}
//           >
//             <View style={styles.header}>
//               <TouchableOpacity onPress={() => navigation.goBack()} disabled={isDisabled}>
//                 <Ionicons name="arrow-back" size={24} color="#FFF" />
//               </TouchableOpacity>
//               <Text style={styles.headerTitle}>Give</Text>
//               <View style={styles.headerIcons}>
//                 <TouchableOpacity onPress={() => navigation.navigate('history')} disabled={isDisabled}>
//                   <Ionicons name="receipt-outline" size={20} color="#FF8C00" />
//                 </TouchableOpacity>
//               </View>
//             </View>

//             <Notification visible={notification.visible} type={notification.type} message={notification.notificationText} />

//             {isDisabled && !communitiesLoading ? (
//               <View style={styles.noCommunityContainer}>
//                 <Ionicons name="people-outline" size={48} color="#E18731" style={styles.noCommunityIcon} />
//                 <Text style={styles.noCommunityText}>
//                   You haven't joined any communities. Please join a community to give.
//                 </Text>
//               </View>
//             ) : (
//               <>
//                 <Text style={styles.label}>Give to</Text>
//                 <CustomDropdown
//                   options={joinedCommunities.map(c => ({ label: c.name, value: c.id }))}
//                   selectedValue={getSelectedLocationLabel()}
//                   onSelect={setLocation}
//                   placeholder="Select community"
//                   disabled={communitiesLoading || isDisabled}
//                 />

//                 <Text style={styles.label}>Frequency</Text>
//                 <View style={[styles.frequencyContainer, isDisabled && styles.disabledContainer]}>
//                   {frequencies.map(f => (
//                     <TouchableOpacity
//                       key={f}
//                       style={[styles.freqButton, frequency === f && styles.freqButtonActive, isDisabled && styles.disabledButton]}
//                       onPress={() => setFrequency(f)}
//                       disabled={isDisabled}
//                     >
//                       <Text style={[styles.freqText, frequency === f && styles.freqTextActive]}>
//                         {f}
//                       </Text>
//                     </TouchableOpacity>
//                   ))}
//                 </View>

//                 <View style={[styles.amountBox, isDisabled && styles.disabledContainer]}>
//                   <Text style={styles.currency}>TZS</Text>
//                   <TextInput
//                     style={styles.amount}
//                     value={amount}
//                     onChangeText={handleAmountChange}
//                     keyboardType="numeric"
//                     placeholder="Enter amount"
//                     placeholderTextColor="#999"
//                     editable={!isDisabled}
//                   />
//                 </View>

//                 <Text style={styles.label}>What's your offering?</Text>
//                 <CustomDropdown
//                   options={offeringOptions}
//                   selectedValue={getSelectedOfferingLabel()}
//                   onSelect={setOffering}
//                   placeholder="Select offering"
//                   disabled={isDisabled}
//                 />

//                 <TouchableOpacity
//                   style={[styles.continueButton, isDisabled && styles.disabledButton]}
//                   onPress={() => setShowPaymentModal(true)}
//                   disabled={isDisabled}
//                 >
//                   <Text style={styles.continueText}>Continue</Text>
//                 </TouchableOpacity>
//               </>
//             )}
//           </ScrollView>
//         </TouchableWithoutFeedback>
//       </KeyboardAvoidingView>

//       <Modal visible={showPaymentModal && !isDisabled} transparent animationType="slide" onRequestClose={() => setShowPaymentModal(false)}>
//         <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
//           <View style={styles.modalWrapper}>
//             <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20} style={styles.modalKeyboardView}>
//               <View style={styles.modalContainer}>
//                 <View style={styles.modalHeader}>
//                   <Text style={styles.modalTitle}>Choose Payment Method</Text>
//                   <TouchableOpacity onPress={() => setShowPaymentModal(false)} style={styles.closeButton}>
//                     <Ionicons name="close" size={20} color="#666" />
//                   </TouchableOpacity>
//                 </View>

//                 <CustomDropdown
//                   options={paymentOptions}
//                   selectedValue={getSelectedPaymentLabel()}
//                   onSelect={setPaymentMethod}
//                   placeholder="Select payment method"
//                   disabled={isDisabled}
//                 />

//                 {paymentMethod === 'Mobile money' && (
//                   <>
//                     <Text style={styles.label}>Choose Mobile Network</Text>
//                     <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.networkContainer}>
//                       {mobileNetworks.map(network => (
//                         <TouchableOpacity
//                           key={network.name}
//                           style={[styles.networkButton, selectedNetwork === network.name && styles.networkButtonActive, isDisabled && styles.disabledButton]}
//                           onPress={() => setSelectedNetwork(network.name)}
//                           disabled={isDisabled}
//                         >
//                           <Image source={{ uri: network.logo }} style={styles.networkLogo} />
//                         </TouchableOpacity>
//                       ))}
//                     </ScrollView>
//                     <Text style={styles.label}>Mobile Number</Text>
//                     <TextInput
//                       style={styles.textInput}
//                       value={mobileNumber}
//                       onChangeText={setMobileNumber}
//                       placeholder="Phone number"
//                       placeholderTextColor="#999"
//                       keyboardType="phone-pad"
//                       editable={!isDisabled}
//                     />
//                   </>
//                 )}

//                 <TouchableOpacity
//                   style={[styles.submitButton, isDisabled && styles.disabledButton]}
//                   onPress={sendContribution}
//                   disabled={loading || isDisabled}
//                 >
//                   <Text style={styles.submitText}>{loading ? 'Sending...' : 'Send'}</Text>
//                 </TouchableOpacity>
//               </View>
//             </KeyboardAvoidingView>
//           </View>
//         </TouchableWithoutFeedback>
//       </Modal>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   safeArea: { flex: 1, backgroundColor: '#fff' },
//   keyboardView: { flex: 1 },
//   container: {
//     flexGrow: 1,
//     paddingHorizontal: 12,
//     paddingVertical: Platform.OS === 'ios' ? -40 : 27,
//     backgroundColor: '#fff',
//   },
//   disabledContainer: {
//     opacity: 0.5,
//     pointerEvents: 'none',
//   },
//   header: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     paddingVertical: 8,
//     marginBottom: 12,
//   },
//   headerTitle: {
//     fontSize: 18,
//     fontFamily: 'GothamBold',
//     color: '#333',
//   },
//   headerIcons: { flexDirection: 'row' },
//   label: {
//     fontSize: 14,
//     fontFamily: 'GothamMedium',
//     marginBottom: 6,
//     color: '#333',
//     marginTop: 8,
//   },
//   noCommunityContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 20,
//   },
//   noCommunityIcon: {
//     marginBottom: 16,
//   },
//   noCommunityText: {
//     textAlign: 'center',
//     marginTop: 15,
//     color: '#999',
//     fontSize: 14,
//     fontFamily: 'GothamRegular',
//   },
//   joinCommunityButton: {
//     backgroundColor: '#E18731',
//     borderRadius: 30,
//     paddingVertical: 15,
//     paddingHorizontal: 24,
//     alignItems: 'center',
//   },
//   joinCommunityText: {
//     color: '#fff',
//     fontSize: 16,
//     fontFamily: 'GothamBold',
//   },
//   dropdownContainer: {
//     position: 'relative',
//     marginBottom: 12,
//     zIndex: 1000,
//   },
//   customDropdown: {
//     borderWidth: 1,
//     borderColor: '#FF8C00',
//     borderRadius: 6,
//     backgroundColor: '#fff',
//     height: 40,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingHorizontal: 8,
//   },
//   disabledDropdown: { opacity: 0.5 },
//   disabledButton: {
//     opacity: 0.5,
//     backgroundColor: '#E18731',
//     borderColor: '#FF8C00',
//   },
//   dropdownText: {
//     fontSize: 14,
//     color: '#333',
//     flex: 1,
//     fontFamily: 'GothamBold',
//   },
//   placeholderText: {
//     color: '#999',
//     fontFamily: 'GothamLight',
//   },
//   dropdownMenu: {
//     borderWidth: 1,
//     borderColor: '#FF8C00',
//     borderRadius: 6,
//     backgroundColor: '#fff',
//     position: 'absolute',
//     top: 42,
//     left: 0,
//     right: 0,
//     zIndex: 2000,
//     minHeight: 40,
//     maxHeight: 180,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 5,
//   },
//   dropdownItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 8,
//     paddingHorizontal: 8,
//   },
//   dropdownItemText: {
//     fontSize: 14,
//     color: '#333',
//     fontFamily: 'GothamRegular',
//   },
//   frequencyContainer: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     marginBottom: 12,
//     paddingVertical: 6,
//     gap: 6,
//   },
//   freqButton: {
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     backgroundColor: '#FFEFD5',
//     borderRadius: 16,
//     minWidth: 50,
//     alignItems: 'center',
//   },
//   freqButtonActive: {
//     backgroundColor: '#E18731',
//   },
//   freqText: {
//     fontSize: 12,
//     color: '#333',
//     textAlign: 'center',
//     fontFamily: 'GothamRegular',
//   },
//   freqTextActive: {
//     color: '#fff',
//     fontFamily: 'GothamBold',
//   },
//   amountBox: {
//     borderWidth: 1,
//     borderColor: '#E18731',
//     borderRadius: 6,
//     paddingVertical: 8,
//     paddingHorizontal: 8,
//     marginBottom: 12,
//     alignItems: 'center',
//     backgroundColor: '#fff',
//     minHeight: 70,
//     justifyContent: 'center',
//   },
//   currency: {
//     fontSize: 12,
//     color: '#666',
//     marginBottom: 6,
//     fontFamily: 'GothamRegular',
//   },
//   amount: {
//     fontSize: 30,
//     color: '#000000',
//     textAlign: 'center',
//     width: '100%',
//     fontWeight: 500,
//     minHeight: 28,
//     fontFamily: 'GothamMedium',
//   },
//   continueButton: {
//     backgroundColor: '#E18731',
//     borderRadius: 30,
//     paddingVertical: 15,
//     paddingHorizontal: 24,
//     alignItems: 'center',
//     marginTop: 12,
//     marginBottom: 16,
//   },
//   continueText: {
//     color: '#fff',
//     fontSize: 16,
//     fontFamily: 'GothamBold',
//   },
//   textInput: {
//     borderWidth: 1,
//     borderColor: '#E18731',
//     borderRadius: 6,
//     paddingVertical: 8,
//     paddingHorizontal: 8,
//     marginBottom: 8,
//     color: '#333',
//     backgroundColor: '#fff',
//     fontSize: 14,
//     fontFamily: 'GothamRegular',
//     minHeight: 40,
//   },
//   modalWrapper: {
//     flex: 1,
//     justifyContent: 'flex-end',
//     backgroundColor: 'rgba(0,0,0,0.5)',
//   },
//   modalKeyboardView: {
//     flex: 1,
//     justifyContent: 'flex-end',
//   },
//   modalContainer: {
//     backgroundColor: '#fff',
//     padding: 12,
//     borderTopLeftRadius: 12,
//     borderTopRightRadius: 12,
//     minHeight: 280,
//     maxHeight: '80%',
//   },
//   modalHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 12,
//     paddingBottom: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: '#f0f0f0',
//   },
//   modalTitle: {
//     fontSize: 18,
//     color: '#333',
//     fontFamily: 'GothamBold',
//   },
//   closeButton: {
//     padding: 6,
//     borderRadius: 12,
//     backgroundColor: '#f5f5f5',
//   },
//   networkContainer: {
//     flexDirection: 'row',
//     marginBottom: 8,
//     paddingHorizontal: 2,
//   },
//   networkButton: {
//     padding: 6,
//     borderWidth: 1,
//     borderColor: '#fff',
//     borderRadius: 6,
//     marginRight: 8,
//   },
//   networkButtonActive: {
//     borderColor: '#E18731',
//   },
//   networkLogo: {
//     width: 40,
//     height: 40,
//   },
//   submitButton: {
//     backgroundColor: '#E18731',
//     borderWidth: 1,
//     borderColor: '#E18731',
//     borderRadius: 999,
//     paddingVertical: 15,
//     paddingHorizontal: 24,
//     alignItems: 'center',
//     marginTop: Platform.OS === 'ios' ? 20 : 40,
//     width: '100%',
//     bottom: Platform.OS === 'android' ? 30 : 20,
//   },
//   submitText: {
//     color: '#fff',
//     fontSize: 16,
//     fontFamily: 'GothamBold',
//   },
//   notificationContainer: {
//     padding: 8,
//     borderRadius: 6,
//     marginBottom: 12,
//     alignItems: 'center',
//   },
//   notificationSuccess: {
//     backgroundColor: '#E6FFE6',
//     borderColor: '#E18731',
//     borderWidth: 1,
//   },
//   notificationError: {
//     backgroundColor: '#FFE6E6',
//     borderColor: '#CC0000',
//     borderWidth: 1,
//   },
//   notificationText: {
//     fontSize: 14,
//     color: '#333',
//     fontFamily: 'GothamRegular',
//   },
// });



import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Modal,
  TouchableWithoutFeedback,
  Keyboard,
  SafeAreaView,
  Image,
  RefreshControl,
  Animated,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { BASE_URL } from '../apiConfig';

const mobileNetworks = [
  {
    name: 'HaloPesa',
    logo: 'https://portal.powertec.com.au/sites/default/files/styles/scale_square/public/2024-01/Viettel_Tanzania_Halotel_logo.png.webp?itok=1EgsL4zb',
  },
  {
    name: 'TigoPesa',
    logo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRbiP_Qnuwr0BRypVtoHN3fFKwwxdd89_sqQw&s',
  },
  {
    name: 'Mpesa',
    logo: 'https://download.logo.wine/logo/Vodacom/Vodacom-Logo.wine.png',
  },
  {
    name: 'AirtelMoney',
    logo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTdtdumPWtXlSSZ_nEnxNzl2JLce4N7aPh-Jg&s',
  },
];

export default function GiveScreen() {
  const navigation = useNavigation();
  const router = useRouter();
  const scrollRef = useRef(null);

  // State hooks
  const [offering, setOffering] = useState('');
  const [frequency, setFrequency] = useState('One time');
  const [amount, setAmount] = useState('');
  const [location, setLocation] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Mobile money');
  const [mobileNumber, setMobileNumber] = useState('');
  const [selectedNetwork, setSelectedNetwork] = useState(mobileNetworks[0].name);
  const [token, setToken] = useState(null);
  const [joinedCommunities, setJoinedCommunities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [communitiesLoading, setCommunitiesLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [notification, setNotification] = useState({ visible: false, type: '', message: '' });

  // Check if user has no communities
  const isDisabled = !communitiesLoading && joinedCommunities.length === 0;

  // Dropdown options
  const offeringOptions = [
    { label: 'Tithe', value: 'Tithe' },
    { label: 'Missions', value: 'Missions' },
    { label: 'General Fund', value: 'General Fund' },
    { label: 'Vow', value: 'Vow' },
  ];
  const frequencies = ['One time', 'Weekly', 'Monthly', 'Every two weeks'];
  const paymentOptions = [
    { label: 'Mobile money', value: 'Mobile money' },
    { label: 'Card payment', value: 'Card payment' },
  ];

  // API host
  const getHost = () => BASE_URL;

  // Token loading & authentication
  useEffect(() => {
    (async () => {
      const savedToken = await AsyncStorage.getItem('userToken');
      if (savedToken) setToken(savedToken);
      else router.replace('/login');
    })();
  }, [router]);

  // Load joined communities
  const fetchCommunities = async () => {
    if (!token) return;
    try {
      setCommunitiesLoading(true);
      const res = await fetch(`${getHost()}/communities/joined`, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const json = await res.json();
      setJoinedCommunities(res.ok && Array.isArray(json.data) ? json.data : []);
    } catch (e) {
      console.error('Error loading communities', e);
      setJoinedCommunities([]);
    } finally {
      setCommunitiesLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchCommunities();
  }, [token]);

  // Pull-to-refresh handler
  const onRefresh = async () => {
    setRefreshing(true);
    await AsyncStorage.removeItem('my_communities');
    setOffering('');
    setFrequency('One time');
    setAmount('');
    setLocation('');
    setMobileNumber('');
    setSelectedNetwork(mobileNetworks[0].name);
    setPaymentMethod('Mobile money');
    await fetchCommunities();
    setRefreshing(false);
  };

  // Formatting amount input
  const formatAmountWithCommas = (val) => {
    const numeric = val.replace(/,/g, '').replace(/\D/g, '');
    return numeric ? parseInt(numeric, 10).toLocaleString('en-US') : '';
  };

  const handleAmountChange = (val) => setAmount(formatAmountWithCommas(val));

  // Notification helpers
  const showNotification = (type, msg) => {
    setNotification({ visible: true, type, message: msg });
    setTimeout(() => setNotification({ visible: false, type: '', message: '' }), 3000);
  };

  // Contribution submission logic
  const sendContribution = async () => {
    if (isDisabled) return;
    if (!offering || !amount || !location) {
      return showNotification('error', 'Please fill all required fields.');
    }

    const rawAmount = Number(amount.replace(/,/g, ''));
    if (!rawAmount || isNaN(rawAmount)) {
      return showNotification('error', 'Enter a valid amount.');
    }

    try {
      setLoading(true);

      if (paymentMethod === 'Card payment') {
        const payload = {
          amount: rawAmount,
          payTo: location,
          transactionDetails: offering,
          email: 'evmak@gmail.com',
          address: 'Dodoma',
        };

        const res = await fetch(`${getHost()}/payments/card`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        const response = await res.json(); // Parse JSON first

        if (!res.ok || !response.success) {
          throw new Error(response.message || 'Failed to initiate card payment');
        }

        const paymentUrl = response.data?.paymentUrl;
        if (!paymentUrl) {
          throw new Error('Payment URL not found in response');
        }

        // Close modal & redirect to payment page
        setShowPaymentModal(false);
        showNotification('success', 'Redirecting to secure payment...');

        // Open payment page in external browser
        await WebBrowser.openBrowserAsync(paymentUrl);

      } else {
        // Mobile Money Flow
        const res = await fetch(`${getHost()}/contributions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            offerType: offering,
            amount: rawAmount,
            purpose: frequency,
            phoneNo: mobileNumber,
            communityId: location,
            paymentMethod: selectedNetwork,
          }),
        });

        if (!res.ok) {
          const errJson = await res.json();
          throw new Error(errJson.message || 'Failed to send contribution');
        }

        showNotification('success', 'Thank you! Your contribution has been sent.');
        setShowPaymentModal(false);
      }

      // Reset form
      setOffering('');
      setFrequency('One time');
      setAmount('');
      setLocation('');
      setMobileNumber('');
      setSelectedNetwork(mobileNetworks[0].name);
      setPaymentMethod('Mobile money');

    } catch (error) {
      console.error('Error in sendContribution:', error);
      showNotification('error', error.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Dropdown labels
  const getSelectedOfferingLabel = () => (offeringOptions.find(o => o.value === offering)?.label || 'Select offering');
  const getSelectedLocationLabel = () => (joinedCommunities.find(c => c.id === location)?.name || 'Select community');
  const getSelectedPaymentLabel = () => (paymentOptions.find(o => o.value === paymentMethod)?.label || 'Select payment method');

  // Custom dropdown component with animation
  const CustomDropdown = ({ options, selectedValue, onSelect, placeholder, disabled }) => {
    const [isOpen, setIsOpen] = useState(false);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(10)).current;

    useEffect(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();
    }, []);

    return (
      <Animated.View style={[styles.dropdownContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }], zIndex: 1000 }]}>
        <TouchableOpacity
          style={[styles.customDropdown, disabled && styles.disabledDropdown]}
          disabled={disabled}
          onPress={() => !disabled && setIsOpen(prev => !prev)}
        >
          <Text style={[styles.dropdownText, !selectedValue && styles.placeholderText]}>
            {disabled ? 'Loading...' : selectedValue || placeholder}
          </Text>
          <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={18} color="#FF8C00" />
        </TouchableOpacity>
        {isOpen && !disabled && (
          <View style={styles.dropdownMenu}>
            <ScrollView nestedScrollEnabled>
              {options.map(opt => (
                <TouchableOpacity
                  key={opt.value}
                  style={styles.dropdownItem}
                  onPress={() => {
                    onSelect(opt.value);
                    setIsOpen(false);
                  }}
                >
                  <Text style={styles.dropdownItemText}>{opt.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </Animated.View>
    );
  };

  // Notification component
  const Notification = ({ visible, type, message }) => {
    if (!visible) return null;
    return (
      <View style={[styles.notificationContainer, type === 'success' ? styles.notificationSuccess : styles.notificationError]}>
        <Text style={styles.notificationText}>{message}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 20} style={styles.keyboardView}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            contentContainerStyle={[styles.container, isDisabled && styles.disabledContainer]}
            keyboardShouldPersistTaps="handled"
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['#FF8C00']}
                tintColor="#FF8C00"
              />
            }
            pointerEvents={isDisabled ? 'none' : 'auto'}
          >
            <View style={styles.header}>
              <TouchableOpacity onPress={() => navigation.goBack()} disabled={isDisabled}>
                <Ionicons name="arrow-back" size={24} color="#FFF" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Give</Text>
              <View style={styles.headerIcons}>
                <TouchableOpacity onPress={() => navigation.navigate('history')} disabled={isDisabled}>
                  <Ionicons name="receipt-outline" size={20} color="#FF8C00" />
                </TouchableOpacity>
              </View>
            </View>

            <Notification visible={notification.visible} type={notification.type} message={notification.message} />

            {isDisabled && !communitiesLoading ? (
              <View style={styles.noCommunityContainer}>
                <Ionicons name="people-outline" size={48} color="#E18731" style={styles.noCommunityIcon} />
                <Text style={styles.noCommunityText}>
                  You haven't joined any communities. Please join a community to give.
                </Text>
              </View>
            ) : (
              <>
                <Text style={styles.label}>Give to</Text>
                <CustomDropdown
                  options={joinedCommunities.map(c => ({ label: c.name, value: c.id }))}
                  selectedValue={getSelectedLocationLabel()}
                  onSelect={setLocation}
                  placeholder="Select community"
                  disabled={communitiesLoading || isDisabled}
                />

                <Text style={styles.label}>Frequency</Text>
                <View style={[styles.frequencyContainer, isDisabled && styles.disabledContainer]}>
                  {frequencies.map(f => (
                    <TouchableOpacity
                      key={f}
                      style={[styles.freqButton, frequency === f && styles.freqButtonActive, isDisabled && styles.disabledButton]}
                      onPress={() => setFrequency(f)}
                      disabled={isDisabled}
                    >
                      <Text style={[styles.freqText, frequency === f && styles.freqTextActive]}>
                        {f}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={[styles.amountBox, isDisabled && styles.disabledContainer]}>
                  <Text style={styles.currency}>TZS</Text>
                  <TextInput
                    style={styles.amount}
                    value={amount}
                    onChangeText={handleAmountChange}
                    keyboardType="numeric"
                    placeholder="Enter amount"
                    placeholderTextColor="#999"
                    editable={!isDisabled}
                  />
                </View>

                <Text style={styles.label}>What's your offering?</Text>
                <CustomDropdown
                  options={offeringOptions}
                  selectedValue={getSelectedOfferingLabel()}
                  onSelect={setOffering}
                  placeholder="Select offering"
                  disabled={isDisabled}
                />

                <TouchableOpacity
                  style={[styles.continueButton, isDisabled && styles.disabledButton]}
                  onPress={() => setShowPaymentModal(true)}
                  disabled={isDisabled}
                >
                  <Text style={styles.continueText}>Continue</Text>
                </TouchableOpacity>
              </>
            )}
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>

      <Modal visible={showPaymentModal && !isDisabled} transparent animationType="slide" onRequestClose={() => setShowPaymentModal(false)}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.modalWrapper}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20} style={styles.modalKeyboardView}>
              <View style={styles.modalContainer}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Choose Payment Method</Text>
                  <TouchableOpacity onPress={() => setShowPaymentModal(false)} style={styles.closeButton}>
                    <Ionicons name="close" size={20} color="#666" />
                  </TouchableOpacity>
                </View>

                <CustomDropdown
                  options={paymentOptions}
                  selectedValue={getSelectedPaymentLabel()}
                  onSelect={setPaymentMethod}
                  placeholder="Select payment method"
                  disabled={isDisabled}
                />

                {paymentMethod === 'Mobile money' && (
                  <>
                    <Text style={styles.label}>Choose Mobile Network</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.networkContainer}>
                      {mobileNetworks.map(network => (
                        <TouchableOpacity
                          key={network.name}
                          style={[styles.networkButton, selectedNetwork === network.name && styles.networkButtonActive, isDisabled && styles.disabledButton]}
                          onPress={() => setSelectedNetwork(network.name)}
                          disabled={isDisabled}
                        >
                          <Image source={{ uri: network.logo }} style={styles.networkLogo} />
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                    <Text style={styles.label}>Mobile Number</Text>
                    <TextInput
                      style={styles.textInput}
                      value={mobileNumber}
                      onChangeText={setMobileNumber}
                      placeholder="Phone number"
                      placeholderTextColor="#999"
                      keyboardType="phone-pad"
                      editable={!isDisabled}
                    />
                  </>
                )}

                <TouchableOpacity
                  style={[styles.submitButton, isDisabled && styles.disabledButton]}
                  onPress={sendContribution}
                  disabled={loading || isDisabled}
                >
                  <Text style={styles.submitText}>{loading ? 'Sending...' : 'Send'}</Text>
                </TouchableOpacity>
              </View>
            </KeyboardAvoidingView>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  keyboardView: { flex: 1 },
  container: {
    flexGrow: 1,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? -40 : 27,
    backgroundColor: '#fff',
  },
  disabledContainer: {
    opacity: 0.5,
    pointerEvents: 'none',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'GothamBold',
    color: '#333',
  },
  headerIcons: { flexDirection: 'row' },
  label: {
    fontSize: 14,
    fontFamily: 'GothamMedium',
    marginBottom: 6,
    color: '#333',
    marginTop: 8,
  },
  noCommunityContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  noCommunityIcon: {
    marginBottom: 16,
  },
  noCommunityText: {
    textAlign: 'center',
    marginTop: 15,
    color: '#999',
    fontSize: 14,
    fontFamily: 'GothamRegular',
  },
  dropdownContainer: {
    position: 'relative',
    marginBottom: 12,
    zIndex: 1000,
  },
  customDropdown: {
    borderWidth: 1,
    borderColor: '#FF8C00',
    borderRadius: 6,
    backgroundColor: '#fff',
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  disabledDropdown: { opacity: 0.5 },
  disabledButton: {
    opacity: 0.5,
    backgroundColor: '#E18731',
    borderColor: '#FF8C00',
  },
  dropdownText: {
    fontSize: 14,
    color: '#333',
    flex: 1,
    fontFamily: 'GothamBold',
  },
  placeholderText: {
    color: '#999',
    fontFamily: 'GothamLight',
  },
  dropdownMenu: {
    borderWidth: 1,
    borderColor: '#FF8C00',
    borderRadius: 6,
    backgroundColor: '#fff',
    position: 'absolute',
    top: 42,
    left: 0,
    right: 0,
    zIndex: 2000,
    minHeight: 40,
    maxHeight: 180,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  dropdownItemText: {
    fontSize: 14,
    color: '#333',
    fontFamily: 'GothamRegular',
  },
  frequencyContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
    paddingVertical: 6,
    gap: 6,
  },
  freqButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#FFEFD5',
    borderRadius: 16,
    minWidth: 50,
    alignItems: 'center',
  },
  freqButtonActive: {
    backgroundColor: '#E18731',
  },
  freqText: {
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
    fontFamily: 'GothamRegular',
  },
  freqTextActive: {
    color: '#fff',
    fontFamily: 'GothamBold',
  },
  amountBox: {
    borderWidth: 1,
    borderColor: '#E18731',
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 8,
    marginBottom: 12,
    alignItems: 'center',
    backgroundColor: '#fff',
    minHeight: 70,
    justifyContent: 'center',
  },
  currency: {
    fontSize: 12,
    color: '#666',
    marginBottom: 6,
    fontFamily: 'GothamRegular',
  },
  amount: {
    fontSize: 30,
    color: '#000000',
    textAlign: 'center',
    width: '100%',
    fontWeight: 500,
    minHeight: 28,
    fontFamily: 'GothamMedium',
  },
  continueButton: {
    backgroundColor: '#E18731',
    borderRadius: 30,
    paddingVertical: 15,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 16,
  },
  continueText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'GothamBold',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E18731',
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 8,
    marginBottom: 8,
    color: '#333',
    backgroundColor: '#fff',
    fontSize: 14,
    fontFamily: 'GothamRegular',
    minHeight: 40,
  },
  modalWrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalKeyboardView: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#fff',
    padding: 12,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    minHeight: 280,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 18,
    color: '#333',
    fontFamily: 'GothamBold',
  },
  closeButton: {
    padding: 6,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
  },
  networkContainer: {
    flexDirection: 'row',
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  networkButton: {
    padding: 6,
    borderWidth: 1,
    borderColor: '#fff',
    borderRadius: 6,
    marginRight: 8,
  },
  networkButtonActive: {
    borderColor: '#E18731',
  },
  networkLogo: {
    width: 40,
    height: 40,
  },
  submitButton: {
    backgroundColor: '#E18731',
    borderWidth: 1,
    borderColor: '#E18731',
    borderRadius: 999,
    paddingVertical: 15,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginTop: Platform.OS === 'ios' ? 20 : 40,
    width: '100%',
    bottom: Platform.OS === 'android' ? 30 : 20,
  },
  submitText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'GothamBold',
  },
  notificationContainer: {
    padding: 8,
    borderRadius: 6,
    marginBottom: 12,
    alignItems: 'center',
  },
  notificationSuccess: {
    backgroundColor: '#E6FFE6',
    borderColor: '#E18731',
    borderWidth: 1,
  },
  notificationError: {
    backgroundColor: '#FFE6E6',
    borderColor: '#CC0000',
    borderWidth: 1,
  },
  notificationText: {
    fontSize: 14,
    color: '#333',
    fontFamily: 'GothamRegular',
  },
});