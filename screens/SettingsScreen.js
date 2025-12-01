import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, ScrollView, Image, ActivityIndicator } from 'react-native';
import { Ionicons, MaterialIcons, FontAwesome } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { Divider } from 'react-native-elements';
import { LinearGradient } from 'expo-linear-gradient';
import { auth, db } from '../firebase/Config';
import { doc, onSnapshot } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

const translations = {
  English: {
    settings: "Settings",
    preferences: "Preferences",
    enableNotifications: "Enable Notifications",
    darkMode: "Dark Mode",
    language: "Language",
    enableSound: "Enable Sound",
    security: "Security",
    twoFactorAuth: "Two-Factor Authentication",
    appLock: "App Lock",
    manageDevices: "Manage Connected Devices",
    changePassword: "Change Password",
    privacySettings: "Privacy Settings",
    sessionManagement: "Session Management",
    bookingSettings: "Booking Settings",
    autoAcceptBooking: "Auto-Accept Booking",
    bookingCancellationPolicy: "Booking Cancellation Policy",
    bookingReminders: "Booking Reminders",
    preferredTechnicians: "Preferred Technicians",
    paymentOnBooking: "Payment on Booking",
    saveChanges: "Save Changes"
  },
  Somali: {
    settings: "Dejinta",
    preferences: "Doorbidyo",
    enableNotifications: "Ogeysiisyada Fur",
    darkMode: "Habka Madoow",
    language: "Luqadda",
    enableSound: "Dhawaaqa Fur",
    security: "Amniga",
    twoFactorAuth: "Laba-Factor Authentication",
    appLock: "App Lock",
    manageDevices: "Maamul Qalabka Ku Xiran",
    changePassword: "Bedel Erayga Sirta",
    privacySettings: "Dejinta Asturnaanta",
    sessionManagement: "Maareynta Kalfadhiga",
    bookingSettings: "Dejinta Ballamaha",
    autoAcceptBooking: "Si Toos ah u Aqbal Ballamaha",
    bookingCancellationPolicy: "Xeerarka Joojinta Ballamaha",
    bookingReminders: "Xusuusinta Ballamaha",
    preferredTechnicians: "Farsamayaqaannada La Doorbidayo",
    paymentOnBooking: "Bixinta Ballamaha",
    saveChanges: "Kaydi Isbeddelada"
  }
};

const SettingsScreen = ({ navigation }) => {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState("English");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [twoFactorAuth, setTwoFactorAuth] = useState(false);
  const [appLock, setAppLock] = useState(false);
  const [autoAcceptBooking, setAutoAcceptBooking] = useState(false);
  const [bookingReminders, setBookingReminders] = useState(true);
  const [paymentOnBooking, setPaymentOnBooking] = useState(false);
  const [userData, setUserData] = useState({
    firstName: 'User',
    profileImage: null,
  });
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  useEffect(() => {
    let unsubscribeUser = null;
    let unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setUserData({ firstName: 'User', profileImage: null });
        setIsLoadingUser(false);
        return;
      }
      const userDocRef = doc(db, 'customers', user.uid);
      unsubscribeUser = onSnapshot(userDocRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setUserData({
            firstName: data.firstName || 'User',
            profileImage: data.profileImage || null,
          });
        } else {
          setUserData({ firstName: 'User', profileImage: null });
        }
        setIsLoadingUser(false);
      });
    });
    return () => {
      if (unsubscribeUser) unsubscribeUser();
      unsubscribeAuth();
    };
  }, []);

  const t = translations[language];

  const handleSaveChanges = () => {
    // Save settings logic here
    navigation.goBack();
  };

  return (
    <View style={[styles.container, darkMode && styles.darkContainer]}>
      {/* Personalized Header with Avatar and Gradient */}
      <LinearGradient
        colors={darkMode ? ['#23243a', '#181a20'] : ['#5e60b7', '#8f94fb']}
        style={styles.personalHeaderGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.personalHeaderContent}>
          <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.7}>
            <View style={[styles.iconCircle, darkMode && styles.iconCircleDark]}>
              <Ionicons name="arrow-back" size={24} color={darkMode ? "#fff" : "#5e60b7"} />
            </View>
          </TouchableOpacity>
          <View style={styles.avatarAndGreetingFixed}>
            {isLoadingUser ? (
              <View style={styles.avatarLoading}><ActivityIndicator size="small" color="#fff" /></View>
            ) : (
              <Image
                source={userData.profileImage ? { uri: userData.profileImage } : require('../assets/prof.jpg')}
                style={styles.avatarImage}
              />
            )}
            <View style={styles.greetingContainer}>
              <Text style={styles.greetingText}>{`Hello,`}</Text>
              <Text style={styles.greetingName}>{userData.firstName}</Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Preferences */}
        <View style={[styles.card, darkMode && styles.cardDark]}>
          <Text style={[styles.sectionTitle, darkMode && styles.darkText]}>{t.preferences}</Text>
          <View style={styles.settingRowModern}>
            <View style={[styles.iconCircle, darkMode && styles.iconCircleDark]}>
              <Ionicons name="notifications-outline" size={22} color={darkMode ? "#fff" : "#5e60b7"} />
            </View>
            <Text style={[styles.settingText, darkMode && styles.darkText]}>{t.enableNotifications}</Text>
            <Switch
              trackColor={{ false: "#bdbdbd", true: "#5e60b7" }}
              thumbColor={notificationsEnabled ? "#fff" : "#f4f3f4"}
              ios_backgroundColor="#3e3e3e"
              onValueChange={setNotificationsEnabled}
              value={notificationsEnabled}
              style={styles.switch}
            />
          </View>
          <Divider style={styles.dividerModern} />
          <View style={styles.settingRowModern}>
            <View style={[styles.iconCircle, darkMode && styles.iconCircleDark]}>
              <Ionicons name="moon-outline" size={22} color={darkMode ? "#fff" : "#5e60b7"} />
            </View>
            <Text style={[styles.settingText, darkMode && styles.darkText]}>{t.darkMode}</Text>
            <Switch
              trackColor={{ false: "#bdbdbd", true: "#5e60b7" }}
              thumbColor={darkMode ? "#fff" : "#f4f3f4"}
              ios_backgroundColor="#3e3e3e"
              onValueChange={setDarkMode}
              value={darkMode}
              style={styles.switch}
            />
          </View>
          <Divider style={styles.dividerModern} />
          <View style={styles.settingRowModern}>
            <View style={[styles.iconCircle, darkMode && styles.iconCircleDark]}>
              <Ionicons name="language-outline" size={22} color={darkMode ? "#fff" : "#5e60b7"} />
            </View>
            <Text style={[styles.settingText, darkMode && styles.darkText]}>{t.language}</Text>
            <View style={styles.pickerContainerModern}>
              <Picker
                selectedValue={language}
                onValueChange={setLanguage}
                style={[styles.picker, darkMode && styles.darkPicker]}
                itemStyle={styles.pickerItem}
                dropdownIconColor={darkMode ? '#fff' : '#5e60b7'}
              >
                <Picker.Item label="English" value="English" />
                <Picker.Item label="Somali" value="Somali" />
              </Picker>
            </View>
          </View>
          <Divider style={styles.dividerModern} />
          <View style={styles.settingRowModern}>
            <View style={[styles.iconCircle, darkMode && styles.iconCircleDark]}>
              <Ionicons name="volume-high-outline" size={22} color={darkMode ? "#fff" : "#5e60b7"} />
            </View>
            <Text style={[styles.settingText, darkMode && styles.darkText]}>{t.enableSound}</Text>
            <Switch
              trackColor={{ false: "#bdbdbd", true: "#5e60b7" }}
              thumbColor={soundEnabled ? "#fff" : "#f4f3f4"}
              ios_backgroundColor="#3e3e3e"
              onValueChange={setSoundEnabled}
              value={soundEnabled}
              style={styles.switch}
            />
          </View>
        </View>

        {/* Security */}
        <View style={[styles.card, darkMode && styles.cardDark]}>
          <Text style={[styles.sectionTitle, darkMode && styles.darkText]}>{t.security}</Text>
          <View style={styles.settingRowModern}>
            <View style={[styles.iconCircle, darkMode && styles.iconCircleDark]}>
              <MaterialIcons name="security" size={22} color={darkMode ? "#fff" : "#5e60b7"} />
            </View>
            <Text style={[styles.settingText, darkMode && styles.darkText]}>{t.twoFactorAuth}</Text>
            <Switch
              trackColor={{ false: "#bdbdbd", true: "#5e60b7" }}
              thumbColor={twoFactorAuth ? "#fff" : "#f4f3f4"}
              ios_backgroundColor="#3e3e3e"
              onValueChange={setTwoFactorAuth}
              value={twoFactorAuth}
              style={styles.switch}
            />
          </View>
          <Divider style={styles.dividerModern} />
          <View style={styles.settingRowModern}>
            <View style={[styles.iconCircle, darkMode && styles.iconCircleDark]}>
              <FontAwesome name="lock" size={22} color={darkMode ? "#fff" : "#5e60b7"} />
            </View>
            <Text style={[styles.settingText, darkMode && styles.darkText]}>{t.appLock}</Text>
            <Switch
              trackColor={{ false: "#bdbdbd", true: "#5e60b7" }}
              thumbColor={appLock ? "#fff" : "#f4f3f4"}
              ios_backgroundColor="#3e3e3e"
              onValueChange={setAppLock}
              value={appLock}
              style={styles.switch}
            />
          </View>
          <Divider style={styles.dividerModern} />
          <View style={styles.settingRowModern}>
            <View style={[styles.iconCircle, darkMode && styles.iconCircleDark]}>
              <Ionicons name="laptop-outline" size={22} color={darkMode ? "#fff" : "#5e60b7"} />
            </View>
            <Text style={[styles.settingText, darkMode && styles.darkText]}>{t.manageDevices}</Text>
            <Text style={[styles.manageText, darkMode && styles.darkText]}>Manage</Text>
          </View>
          <Divider style={styles.dividerModern} />
          <View style={styles.settingRowModern}>
            <View style={[styles.iconCircle, darkMode && styles.iconCircleDark]}>
              <Ionicons name="key-outline" size={22} color={darkMode ? "#fff" : "#5e60b7"} />
            </View>
            <Text style={[styles.settingText, darkMode && styles.darkText]}>{t.changePassword}</Text>
            <Text style={[styles.manageText, darkMode && styles.darkText]}>Change</Text>
          </View>
          <Divider style={styles.dividerModern} />
          <View style={styles.settingRowModern}>
            <View style={[styles.iconCircle, darkMode && styles.iconCircleDark]}>
              <Ionicons name="shield-outline" size={22} color={darkMode ? "#fff" : "#5e60b7"} />
            </View>
            <Text style={[styles.settingText, darkMode && styles.darkText]}>{t.privacySettings}</Text>
            <Text style={[styles.manageText, darkMode && styles.darkText]}>Manage</Text>
          </View>
          <Divider style={styles.dividerModern} />
          <View style={styles.settingRowModern}>
            <View style={[styles.iconCircle, darkMode && styles.iconCircleDark]}>
              <Ionicons name="log-out-outline" size={22} color={darkMode ? "#fff" : "#5e60b7"} />
            </View>
            <Text style={[styles.settingText, darkMode && styles.darkText]}>{t.sessionManagement}</Text>
            <Text style={[styles.manageText, darkMode && styles.darkText]}>Manage</Text>
          </View>
        </View>

        {/* Booking Settings */}
        <View style={[styles.card, darkMode && styles.cardDark]}>
          <Text style={[styles.sectionTitle, darkMode && styles.darkText]}>{t.bookingSettings}</Text>
          <View style={styles.settingRowModern}>
            <View style={[styles.iconCircle, darkMode && styles.iconCircleDark]}>
              <Ionicons name="checkmark-done-outline" size={22} color={darkMode ? "#fff" : "#5e60b7"} />
            </View>
            <Text style={[styles.settingText, darkMode && styles.darkText]}>{t.autoAcceptBooking}</Text>
            <Switch
              trackColor={{ false: "#bdbdbd", true: "#5e60b7" }}
              thumbColor={autoAcceptBooking ? "#fff" : "#f4f3f4"}
              ios_backgroundColor="#3e3e3e"
              onValueChange={setAutoAcceptBooking}
              value={autoAcceptBooking}
              style={styles.switch}
            />
          </View>
          <Divider style={styles.dividerModern} />
          <View style={styles.settingRowModern}>
            <View style={[styles.iconCircle, darkMode && styles.iconCircleDark]}>
              <Ionicons name="document-text-outline" size={22} color={darkMode ? "#fff" : "#5e60b7"} />
            </View>
            <Text style={[styles.settingText, darkMode && styles.darkText]}>{t.bookingCancellationPolicy}</Text>
            <Text style={[styles.manageText, darkMode && styles.darkText]}>Manage</Text>
          </View>
          <Divider style={styles.dividerModern} />
          <View style={styles.settingRowModern}>
            <View style={[styles.iconCircle, darkMode && styles.iconCircleDark]}>
              <Ionicons name="alarm-outline" size={22} color={darkMode ? "#fff" : "#5e60b7"} />
            </View>
            <Text style={[styles.settingText, darkMode && styles.darkText]}>{t.bookingReminders}</Text>
            <Switch
              trackColor={{ false: "#bdbdbd", true: "#5e60b7" }}
              thumbColor={bookingReminders ? "#fff" : "#f4f3f4"}
              ios_backgroundColor="#3e3e3e"
              onValueChange={setBookingReminders}
              value={bookingReminders}
              style={styles.switch}
            />
          </View>
          <Divider style={styles.dividerModern} />
          <View style={styles.settingRowModern}>
            <View style={[styles.iconCircle, darkMode && styles.iconCircleDark]}>
              <Ionicons name="people-outline" size={22} color={darkMode ? "#fff" : "#5e60b7"} />
            </View>
            <Text style={[styles.settingText, darkMode && styles.darkText]}>{t.preferredTechnicians}</Text>
            <Text style={[styles.manageText, darkMode && styles.darkText]}>Manage</Text>
          </View>
          <Divider style={styles.dividerModern} />
          <View style={styles.settingRowModern}>
            <View style={[styles.iconCircle, darkMode && styles.iconCircleDark]}>
              <Ionicons name="card-outline" size={22} color={darkMode ? "#fff" : "#5e60b7"} />
            </View>
            <Text style={[styles.settingText, darkMode && styles.darkText]}>{t.paymentOnBooking}</Text>
            <Switch
              trackColor={{ false: "#bdbdbd", true: "#5e60b7" }}
              thumbColor={paymentOnBooking ? "#fff" : "#f4f3f4"}
              ios_backgroundColor="#3e3e3e"
              onValueChange={setPaymentOnBooking}
              value={paymentOnBooking}
              style={styles.switch}
            />
          </View>
        </View>

        {/* Save Changes Button */}
        <TouchableOpacity style={styles.saveButtonModern} onPress={handleSaveChanges} activeOpacity={0.85}>
          <LinearGradient
            colors={["#5e60b7", "#7f83e7"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.saveButtonGradient}
          >
            <Text style={styles.saveButtonTextModern}>{t.saveChanges}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 0,
    paddingTop: 0,
  },
  darkContainer: {
    backgroundColor: '#181a20',
  },
  personalHeaderGradient: {
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 10,
    position: 'relative',
  },
  personalHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avatarAndGreeting: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 10,
  },
  avatarLoading: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#5e60b7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  greetingContainer: {
    marginRight: 110,
  },
  greetingText: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.8,
  },
  greetingName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  headerShadowWrapper: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    backgroundColor: 'transparent',
    zIndex: 2,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    backgroundColor: '#fff',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 10,
    position: 'relative',
  },
  darkHeaderContainer: {
    backgroundColor: '#23243a',
  },
  headerBackTouchable: {
    position: 'absolute',
    left: 20,
    zIndex: 3,
  },
  header: {
    fontSize: 26,
    fontWeight: '700',
    color: '#5e60b7',
    letterSpacing: 1,
  },
  darkText: {
    color: '#fff',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 18,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.10,
    shadowRadius: 12,
    elevation: 6,
  },
  cardDark: {
    backgroundColor: '#23243a',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
    color: '#5e60b7',
    letterSpacing: 0.5,
  },
  settingRowModern: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    minHeight: 48,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#f0f1fa',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  iconCircleDark: {
    backgroundColor: '#35365c',
  },
  settingText: {
    fontSize: 16,
    color: '#23243a',
    flex: 1,
    marginLeft: 0,
    fontWeight: '500',
  },
  manageText: {
    fontSize: 15,
    color: '#5e60b7',
    fontWeight: '600',
    marginLeft: 10,
  },
  dividerModern: {
    marginVertical: 0,
    backgroundColor: '#e6e7f2',
    height: 1,
  },
  pickerContainerModern: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e6e7f2',
    overflow: 'hidden',
    marginLeft: 10,
    backgroundColor: '#f8f8fc',
    width: 140,
    height: 38,
    justifyContent: 'center',
  },
  picker: {
    width: '100%',
    height: 38,
    color: '#23243a',
  },
  darkPicker: {
    backgroundColor: '#35365c',
    color: '#fff',
  },
  pickerItem: {
    fontSize: 15,
    height: 38,
  },
  switch: {
    transform: [{ scaleX: 1.1 }, { scaleY: 1.1 }],
    marginLeft: 10,
  },
  saveButtonModern: {
    marginTop: 10,
    borderRadius: 30,
    overflow: 'hidden',
    shadowColor: '#5e60b7',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 8,
  },
  saveButtonGradient: {
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonTextModern: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  avatarAndGreetingFixed: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 15, // space between back button and avatar
  },
});

export default SettingsScreen;