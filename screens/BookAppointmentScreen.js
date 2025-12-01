import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, StatusBar,
  TouchableOpacity, Image, ScrollView, ActivityIndicator,
  Modal, TextInput, Linking, Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { doc, onSnapshot, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/Config';
import { auth } from '../firebase/Config'; 
import { LinearGradient } from 'expo-linear-gradient';
import { query, orderBy, limit, getDocs, where } from 'firebase/firestore';
import * as Location from 'expo-location';

export default function BookAppointmentScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { id } = route.params;

  // State management
  const [technician, setTechnician] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalVisible, setModalVisible] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // Form state
  const [selectedCurrency, setSelectedCurrency] = useState('SLSH');
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [taskDescription, setTaskDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [error, setError] = useState('');
  const [hasPendingBooking, setHasPendingBooking] = useState(false);
  const [hasOngoingBooking, setHasOngoingBooking] = useState(false);
  const [checkingBookings, setCheckingBookings] = useState(true);

  // Fetch technician data
  useEffect(() => {
    if (!id) return;

    const unsubscribe = onSnapshot(doc(db, 'technicians', id), (doc) => {
      if (doc.exists()) {
        setTechnician({ id: doc.id, ...doc.data() });
      }
      setLoading(false);
    });

    return unsubscribe;
  }, [id]);

  // Check for pending bookings
  useEffect(() => {
    if (!id) return;

    const checkBookings = async () => {
      setCheckingBookings(true);  // Start checking
      try {
        // Pending Bookings
        const qPending = query(
          collection(db, 'bookings'),
          where('technicianId', '==', id),
          where('status', '==', 'Pending')
        );
        const snapshotPending = await getDocs(qPending);
        setHasPendingBooking(!snapshotPending.empty);

        // Ongoing Bookings
        const qOngoing = query(
          collection(db, 'bookings'),
          where('technicianId', '==', id),
          where('status', '==', 'On Going')
        );
        const snapshotOngoing = await getDocs(qOngoing);
        setHasOngoingBooking(!snapshotOngoing.empty);

      } catch (error) {
        console.error("Error checking bookings:", error);
      } finally {
        setCheckingBookings(false);  // Finished checking
      }
    };

    checkBookings();
  }, [id, isModalVisible, successModalVisible]);

  // Set current date and time
  useEffect(() => {
    const now = new Date();
    const currentDate = now.toISOString().split('T')[0];
    
    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    
    const formattedTime = `${hours}:${minutes} ${ampm}`;
    
    setDate(currentDate);
    setTime(formattedTime);
  }, []);

  const getStatusConfig = (status) => {
    // If "Online" and has Pending or Ongoing booking => show Working
    if (status === 'Online' && (hasPendingBooking || hasOngoingBooking)) {
      return {
        background: ['rgba(245, 158, 11, 0.15)', 'rgba(245, 158, 11, 0.25)'],
        icon: 'construct',
        text: 'Working',
        textColor: '#d97706',
        shadowColor: 'rgba(245, 158, 11, 0.3)',
        borderColor: 'rgba(245, 158, 11, 0.4)'
      };
    }
  
    // Otherwise normal logic
    switch (status) {
      case 'Online':
        return {
          background: ['rgba(34, 197, 94, 0.15)', 'rgba(34, 197, 94, 0.25)'],
          icon: 'checkmark-circle',
          text: 'Online',
          textColor: '#16a34a',
          shadowColor: 'rgba(34, 197, 94, 0.3)',
          borderColor: 'rgba(34, 197, 94, 0.4)'
        };
      case 'Working':
        return {
          background: ['rgba(245, 158, 11, 0.15)', 'rgba(245, 158, 11, 0.25)'],
          icon: 'construct',
          text: 'Working',
          textColor: '#d97706',
          shadowColor: 'rgba(245, 158, 11, 0.3)',
          borderColor: 'rgba(245, 158, 11, 0.4)'
        };
      case 'Offline':
      default:
        return {
          background: ['rgba(239, 68, 68, 0.15)', 'rgba(239, 68, 68, 0.25)'],
          icon: 'close-circle',
          text: 'Offline',
          textColor: '#dc2626',
          shadowColor: 'rgba(239, 68, 68, 0.3)',
          borderColor: 'rgba(239, 68, 68, 0.4)'
        };
    }
  };

  // Handle booking submission
  const handleBooking = async () => {
    if (!date || !time || !phoneNumber || !taskDescription || !paymentMethod) {
      setError('Fadlan buuxi dhammaan xogta si aad u bixiso.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      // 0) Ask for location permission
      let { status } = await Location.getForegroundPermissionsAsync();
      if (status !== 'granted') {
        const req = await Location.requestForegroundPermissionsAsync();
        status = req.status;
      }
      if (status !== 'granted') {
        Alert.alert('Location required', 'Fadlan ogolow location si xirfadluhu u arko meesha aad joogto.');
        setSubmitting(false);
        return;
      }

      // 1) Read current location once
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const lat = pos?.coords?.latitude ?? null;
      const lng = pos?.coords?.longitude ?? null;

      if (lat == null || lng == null) {
        Alert.alert('Location error', 'Ma helin xogta goobta. Isku day mar kale.');
        setSubmitting(false);
        return;
      }

      // 2) Payment code (unchanged from your logic)
      const targetNumber = '0633936074';
      let code = '';
      if (paymentMethod === 'zaad') {
        code = selectedCurrency === 'USD'
          ? `*880*${targetNumber}*1#` 
          : `*220*${targetNumber}*10100#`;
      } else if (paymentMethod === 'edahab') {
        code = selectedCurrency === 'USD'
          ? `*880*${targetNumber}*1#` 
          : `*220*${targetNumber}*10100#`;
      }

      // 3) Get last bookingId safely
      const qLast = query(collection(db, 'bookings'), orderBy('bookingId', 'desc'), limit(1));
      const lastSnap = await getDocs(qLast);
      let numericBookingId = 1;
      if (!lastSnap.empty) {
        const lastBooking = lastSnap.docs[0].data();
        numericBookingId = (lastBooking.bookingId || 0) + 1;
      }

      // 4) Create booking INCLUDING customerLocation
      await addDoc(collection(db, 'bookings'), {
        bookingId: numericBookingId,
        technicianId: id,
        technicianName: technician.fullName,
        technicianImage: technician.selfie,
        customerId: auth.currentUser.uid,
        customerPhone: phoneNumber,
        description: taskDescription,
        date,
        time,
        paymentMethod,
        currency: selectedCurrency,
        amount: selectedCurrency === 'USD' ? 1 : 10100,
        status: 'Pending',
        customerLocation: { lat, lng },                 // important
        customerLocationUpdatedAt: serverTimestamp(),   // important
        createdAt: serverTimestamp(),
      });

      // 5) Close modal & optionally dial USSD
      setModalVisible(false);
      if (code) {
        Linking.openURL(`tel:${encodeURIComponent(code)}`);
      }

      setTimeout(() => setSuccessModalVisible(true), 600);
    } catch (err) {
      console.error('Booking error:', err);
      setError('Khalad ayaa dhacay. Fadlan isku day mar kale.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar backgroundColor={'#5e60b7'} barStyle="light-content" />
        <ActivityIndicator size="large" color="#5e60b7" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!technician) {
    return (
      <View style={styles.errorContainer}>
        <StatusBar backgroundColor={'#5e60b7'} barStyle="light-content" />
        <Ionicons name="alert-circle" size={60} color="#ff6b6b" />
        <Text style={styles.errorText}>Technician not found</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => navigation.goBack()}>
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const statusConfig = getStatusConfig(technician.status);
  const isAvailable = technician.status === 'Online' && !hasPendingBooking && !hasOngoingBooking;



  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={'#5e60b7'} barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconBox} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={20} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerText}>Qabso Ballan</Text>
        <View style={{ width: 35 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 50 }}>
        {/* Technician Profile */}
        <View style={styles.profile}>
          <View style={styles.avatarShadow}>
            <Image source={{ uri: technician.selfie }} style={styles.image} />
          </View>
          <Text style={styles.name}>{technician.fullName}</Text>
          {checkingBookings && (
            <View style={styles.loadingContainer}>
              <LinearGradient
                colors={['rgba(94, 96, 183, 0.1)', 'rgba(94, 96, 183, 0.2)']}
                style={styles.loadingGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <ActivityIndicator size="small" color="#5e60b7" />
                <Text style={styles.loadingText}>Checking availability...</Text>
              </LinearGradient>
            </View>
          )}
        </View>

        {/* Status Badge in Tab */}
        {!checkingBookings && (
          <View style={styles.tabWrapper}>
            <View style={styles.tab}>
              <LinearGradient
                colors={statusConfig.background}
                style={[styles.statusBadge, { 
                  shadowColor: statusConfig.shadowColor,
                  borderColor: statusConfig.borderColor
                }]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.statusIconContainer}>
                  <Ionicons 
                    name={statusConfig.icon} 
                    size={14} 
                    color={statusConfig.textColor}
                  />
                </View>
                <Text style={[styles.statusText, { color: statusConfig.textColor }]}>
                  {statusConfig.text}
                </Text>
              </LinearGradient>
            </View>
          </View>
        )}

        {/* Main Card */}
        <View style={styles.card}>
          {!isAvailable ? (
            <Text style={styles.unavailableText}>
              Lama heli karo xirfadlahan hadda!
            </Text>
          ) : (
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={() => setModalVisible(true)}
              disabled={submitting}
            >
              <Text style={styles.confirmButtonText}>🔧 Balami Xirfadlaha Hadda</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Booking Modal */}
        {isModalVisible && (
          <Modal
            animationType="slide"
            transparent
            visible={isModalVisible}
            onRequestClose={() => setModalVisible(false)}
          >
            <View style={styles.modalOverlay}>
              <ScrollView contentContainerStyle={styles.modalContent} showsVerticalScrollIndicator={false}>
                <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.iconBoxs}>
                  <Ionicons name="close" size={24} color="#333" />
                </TouchableOpacity>

                {/* Date */}
                <Text style={styles.modalLabel}>Taarikhda</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="calendar-outline" size={20} color="#5e60b7" style={styles.inputIcon} />
                  <TextInput
                    style={styles.modalInput}
                    placeholder="Taarikhda..."
                    value={date}
                    onChangeText={setDate}
                  />
                </View>

                {/* Time */}
                <Text style={styles.modalLabel}>Waqtiga</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="time-outline" size={23} color="#5e60b7" style={styles.inputIcon} />
                  <TextInput
                    style={styles.modalInput}
                    placeholder="Waqtiga..."
                    value={time}
                    onChangeText={setTime}
                  />
                </View>

                {/* Payment Method */}
                <Text style={styles.modalLabel}>Habka Lacag Bixinta</Text>
                <View style={styles.paymentRow}>
                  <TouchableOpacity
                    style={[styles.paymentCardNew, paymentMethod === 'zaad' && styles.activeCardNew]}
                    onPress={() => setPaymentMethod('zaad')}
                  >
                    <Image source={require('../assets/zaad.png')} style={styles.cardImage} />
                    <Text style={styles.paymentText}>ZAAD</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.paymentCardNew, paymentMethod === 'edahab' && styles.activeCardNew]}
                    onPress={() => setPaymentMethod('edahab')}
                  >
                    <Image source={require('../assets/dahabplus.png')} style={styles.cardImage} />
                    <Text style={styles.paymentText}>EDAHAB</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.divider} />

                {/* Currency Selector */}
                <Text style={styles.modalLabel}>Dooro Lacagta</Text>
                <View style={styles.currencyRow}>
                  <TouchableOpacity
                    style={[styles.currencyOptionNew, selectedCurrency === 'USD' && styles.activeCurrencyNew]}
                    onPress={() => setSelectedCurrency('USD')}
                  >
                    <Ionicons name="logo-usd" size={16} color={selectedCurrency === 'USD' ? '#fff' : '#5e60b7'} />
                    <Text style={selectedCurrency === 'USD' ? styles.currencyTextActive : styles.currencyText}>USD</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.currencyOptionNew, selectedCurrency === 'SLSH' && styles.activeCurrencyNew]}
                    onPress={() => setSelectedCurrency('SLSH')}
                  >
                    <Ionicons name="cash-outline" size={16} color={selectedCurrency === 'SLSH' ? '#fff' : '#5e60b7'} />
                    <Text style={selectedCurrency === 'SLSH' ? styles.currencyTextActive : styles.currencyText}>SLSH</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.divider} />

                {/* Phone Number */}
                <Text style={styles.modalLabel}>Teleefon Lambarka</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="call-outline" size={20} color="#5e60b7" style={styles.inputIcon} />
                  <TextInput
                    style={styles.modalInput}
                    placeholder="e.g. 0633936074"
                    keyboardType="phone-pad"
                    value={phoneNumber}
                    onChangeText={setPhoneNumber}
                  />
                </View>

                {/* Task Description */}
                <Text style={styles.modalLabel}>Hawsha laguu qabanayo</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="construct-outline" size={20} color="#5e60b7" style={styles.inputIcon} />
                  <TextInput
                    style={styles.modalInput}
                    placeholder="Gali hawsha..."
                    value={taskDescription}
                    onChangeText={setTaskDescription}
                    multiline
                  />
                </View>

                {/* Total Price */}
                <View style={styles.bottomRow}>
                  <Text style={{ fontWeight: '600' }}>Qarashka:</Text>
                  <Text style={{ color: '#5e60b7', fontSize: 17 }}>
                    {selectedCurrency === 'USD' ? 'USD 1' : 'SLSH 10,100'}
                  </Text>
                </View>

                {error ? (
                  <Text style={{ color: 'red', marginTop: 10, marginBottom: -10 }}>{error}</Text>
                ) : null}

                {/* Buttons */}
                <View style={styles.btnRow}>
                  <TouchableOpacity 
                    style={styles.cancelBtn} 
                    onPress={() => setModalVisible(false)}
                    disabled={submitting}
                  >
                    <Text style={styles.cancelText}>Ka Laabo</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.confirmPayBtn, submitting && styles.disabledButton]}
                    disabled={!paymentMethod || submitting}
                    onPress={handleBooking}
                  >
                    {submitting ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <Text style={styles.payText}>Xaqiiji</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </Modal>
        )}

        {/* Success Modal */}
        <Modal
          animationType="fade"
          transparent
          visible={successModalVisible}
          onRequestClose={() => setSuccessModalVisible(false)}
        >
          <View style={styles.successModalOverlay}>
            <View style={styles.successModalContent}>
              <LinearGradient
                colors={['#4ade80', '#22c55e', '#16a34a']}
                style={styles.successIconGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.successIconOverlay}>
                  <Ionicons name="checkmark-circle" size={50} color="#ffffff" />
                </View>
              </LinearGradient>
              
              <View style={styles.successTextContainer}>
                <Text style={styles.successTitle}>Si guul leh ayaa loo qabtay balanta!</Text>
                <Text style={styles.successSubtitle}>
                  Xirfadlaha ayaa ku soo wacaya goor dhow. Waxaad heli doontaa jawaab dhakhso ah.
                </Text>
              </View>

              <View style={styles.successButtonContainer}>
                <TouchableOpacity
                  style={styles.successButton}
                  onPress={() => {
                    setSuccessModalVisible(false);
                    navigation.goBack();
                  }}
                >
                  <LinearGradient
                    colors={['#5e60b7', '#4c63d2']}
                    style={styles.successButtonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <Ionicons name="checkmark" size={20} color="#ffffff" style={styles.successButtonIcon} />
                    <Text style={styles.successButtonText}>Haye</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4fa' },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4fa'
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#5e60b7'
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4fa'
  },
  errorText: {
    marginTop: 10,
    fontSize: 16,
    color: '#ff6b6b'
  },
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#5e60b7',
    borderRadius: 10
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16
  },

  header: {
    paddingHorizontal: 15,
    paddingTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    elevation: 3,
  },
  iconBoxs: {
    width: 36,
    height: 36,
    borderRadius: 17,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    elevation: 3,
    alignSelf: 'flex-end'
  },
  headerText: {
    fontSize: 21,
    fontWeight: '800',
    color: '#222',
  },

  profile: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  avatarShadow: {
    backgroundColor: '#fff',
    padding: 5,
    borderRadius: 80,
    shadowColor: '#5e60b7',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 10,
    elevation: 5,
  },
  image: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1.7,
    borderColor: '#5e60b7',
  },
  name: {
    marginTop: 12,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111',
  },
  statusBadgeContainer: {
    marginTop: 15,
  },

  tabWrapper: {
    flexDirection: 'row',
    backgroundColor: '#5e60b7',
    paddingVertical: 35,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    justifyContent: 'center',
    gap: 35,
    width: '100%'
  },
  tab: {
    paddingVertical: 1.3,
    paddingHorizontal: 2,
    borderRadius: 30,
    backgroundColor: '#fff',
    marginTop: -15,
  },
  tabText: {
    color: '#111',
    fontWeight: '600',
    fontSize: 15,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1.7,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  statusIconContainer: {
    marginRight: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.3,
  },

  card: {
    backgroundColor: '#fff',
    borderTopRightRadius: 32,
    borderTopLeftRadius: 32,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    marginTop: -23,
    padding: 28,
    paddingVertical: 100,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: -2 },
    shadowRadius: 10,
    elevation: 6,
    width: '100%',
  },

  unavailableText: {
    fontSize: 14,
    color: 'gray',
    textAlign: 'center',
    marginTop: 20,
    lineHeight: 26,
  },

  confirmButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.19)',
    paddingVertical: 16,
    paddingHorizontal: 30,
    borderRadius: 35,
    marginTop: 30,
    borderWidth: 1.5,
    borderColor: '#5e60b7',
    shadowColor: '#5e60b7',
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 4,
  },
  
  confirmButtonText: {
    color: '#5e60b7',
    fontSize: 15.5,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
    paddingHorizontal: 10,
    paddingBottom: 12,
  },
  
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
    marginTop: 100,
  },
  
  modalLabel: {
    fontWeight: '600',
    fontSize: 14.5,
    color: '#222',
    marginBottom: 6,
    marginTop: 14,
  },
  
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  
  inputIcon: {
    marginRight: 8,
  },
  
  modalInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 12,
    color: '#333',
  },
  
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 10,
  },
  
  paymentCardNew: {
    flex: 1,
    backgroundColor: '#f9f9f9',
    paddingVertical: 5,
    borderRadius: 18,
    alignItems: 'center',
    borderWidth: 1.7,
    borderColor: 'transparent',
  },
  
  activeCardNew: {
    backgroundColor: '#eef0ff',
    borderColor: '#5e60b7',
  },
  
  cardImage: {
    width: 57,
    height: 37,
    resizeMode: 'contain',
  },
  
  paymentText: {
    marginTop: 5,
    fontWeight: '600',
    fontSize: 12,
    color: '#333',
  },
  
  currencyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 10,
  },
  
  currencyOptionNew: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 18,
    backgroundColor: '#eee',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#ccc',
    flex: 1,
  },
  
  activeCurrencyNew: {
    backgroundColor: '#5e60b7',
    borderColor: '#5e60b7',
  },
  
  currencyText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#5e60b7',
  },
  
  currencyTextActive: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  
  divider: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#ccc',
    marginVertical: 14,
  },
  
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
    marginBottom: 8,
  },
  
  btnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 20,
    marginBottom: 100,
  },
  
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: '#eee',
    alignItems: 'center',
  },
  
  cancelText: {
    fontWeight: 'bold',
    color: '#333',
  },
  
  confirmPayBtn: {
    flex: 1,
    backgroundColor: '#5e60b7',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
  },
  
  disabledButton: {
    backgroundColor: '#ccc',
  },
  
  payText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    letterSpacing: 0.3,
  },

  // Success Modal Styles
  successModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  successModalContent: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 25,
    padding: 35,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 15 },
    shadowRadius: 25,
    elevation: 15,
    maxWidth: 320,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    backdropFilter: 'blur(10px)',
  },
  successIconGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
    shadowColor: '#22c55e',
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 15,
    elevation: 8,
  },
  successIconOverlay: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  successTextContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1f2937',
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  successSubtitle: {
    fontSize: 15,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 10,
  },
  successButtonContainer: {
    width: '100%',
  },
  successButton: {
    borderRadius: 30,
    shadowColor: '#5e60b7',
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 8,
  },
  successButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 35,
    paddingVertical: 16,
    borderRadius: 30,
  },
  successButtonIcon: {
    marginRight: 8,
  },
  successButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  // Loading Effect Styles
  loadingContainer: {
    marginTop: 15,
    alignItems: 'center',
  },
  loadingGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: '#5e60b7',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(94, 96, 183, 0.2)',
  },
  loadingText: {
    marginLeft: 10,
    fontSize: 13,
    fontWeight: '600',
    color: '#5e60b7',
    letterSpacing: 0.3,
  },
});  