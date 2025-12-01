import "react-native-gesture-handler";
import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  Platform,
  StatusBar as RNStatusBar,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createStackNavigator } from "@react-navigation/stack";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

// Import Screens
import LoginScreen from "./screens/LoginScreen";
import SignupScreen from "./screens/SignUpScreen";
import HomeScreen from "./screens/HomeScreen";
import ServicesScreen from "./screens/ServicesScreen";
import BookingsScreen from "./screens/BookingsScreen";
import MessagesScreen from "./screens/MessagesScreen";
import ProfileScreen from "./screens/ProfileScreen";
import LandingScreen from "./screens/LandingScreen";
import SplashScreen from "./screens/SplashScreen";
import EditScreen from "./screens/EditProfileScreen";
import SettingsScreen from "./screens/SettingsScreen";
import HelpDeskScreen from "./screens/HelpDeskScreen";
import PaymentScreen from "./screens/PaymentGatewayScreen";
import AboutScreen from "./screens/AboutScreen";
import PrivacyPolicyScreen from "./screens/PrivacyPolicyScreen";
import TutorialScreen from "./screens/TutorialScreen";
import FaqScreen from "./screens/FaqScreen";
import FeedbackScreen from "./screens/FeedbackScreen";
import ChatScreen from "./screens/ChatScreen";
import TechnicianListScreen from "./screens/TechnicianListScreen.js";
import NoTechnicianScreen from "./screens/NoTechnicianScreen";
import BookAppointmentScreen from "./screens/BookAppointmentScreen";
import NotificationScreen from "./screens/NotificationScreen";
import MapScreen from "./screens/MapScreen";
import FavoriteProviderScreen from "./screens/FavoriteProviderScreen";
import CallScreen from "./screens/CallScreen";

// Get screen width
const { width } = Dimensions.get("window");

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

/** Custom Tab Bar that respects safe areas **/
const CustomTabBar = ({ state, descriptors, navigation }) => {
  const tabWidth = width / state.routes.length;
  const animatedValue = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();

  // Animate the moving indicator
  Animated.spring(animatedValue, {
    toValue: state.index * tabWidth,
    useNativeDriver: true,
  }).start();

  return (
    <View
      style={[
        styles.tabBarContainer,
        {
          // Lift the bar above the bottom inset (home indicator / gesture bar)
          bottom: (insets.bottom || 0) + 8,
          paddingBottom:
            Platform.OS === "ios" ? Math.max(insets.bottom, 12) : 10,
        },
      ]}
    >
      {/* Animated Background for Selected Tab */}
      <Animated.View
        style={[
          styles.activeBackground,
          { transform: [{ translateX: animatedValue }] },
        ]}
      >
        <LinearGradient
          colors={["#ffffff", "#e0e0e0"]}
          style={styles.gradientBackground}
        />
      </Animated.View>

      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;

        const onPress = () => {
          navigation.navigate(route.name);
        };

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            style={[styles.tabButton, isFocused && styles.raisedIcon]}
            activeOpacity={0.9}
          >
            {/* Water Droplet Effect for Selected Tab */}
            <View style={[styles.iconContainer, isFocused && styles.waterDroplet]}>
              <Ionicons
                name={options.tabBarIcon}
                size={25}
                color={isFocused ? "#5e60b7" : "#777"}
              />
            </View>
            <Text style={[styles.label, isFocused && styles.selectedLabel]}>
              {route.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

// Bottom Tabs Navigation
const BottomTabNavigator = () => (
  <Tab.Navigator
    screenOptions={{ headerShown: false, tabBarStyle: { display: "none" } }}
    tabBar={(props) => <CustomTabBar {...props} />}
  >
    <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarIcon: "home-outline" }} />
    <Tab.Screen name="Services" component={ServicesScreen} options={{ tabBarIcon: "construct-outline" }} />
    <Tab.Screen name="Bookings" component={BookingsScreen} options={{ tabBarIcon: "calendar-outline" }} />
    <Tab.Screen name="Messages" component={MessagesScreen} options={{ tabBarIcon: "chatbubble-outline" }} />
    <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: "person-outline" }} />
  </Tab.Navigator>
);

// App Root
export default function App() {
  // Native fallback for Android to ensure status bar is set correctly
  useEffect(() => {
    if (Platform.OS === 'android') {
      RNStatusBar.setBackgroundColor('#5e60b7');
      RNStatusBar.setBarStyle('light-content');
    }
  }, []);

  return (
    <SafeAreaProvider>
      {/* Global Status Bar - overrides all individual screen status bars */}
      <StatusBar style="light" backgroundColor="#5e60b7" translucent={false} />
      <NavigationContainer
        theme={{
          dark: false,
          colors: {
            primary: "#5e60b7",
            background: "#f8f9fa",
            card: "#ffffff",
            text: "#111",
            border: "#ddd",
            notification: "#5e60b7",
          },
        }}
      >
        {/* SafeAreaView keeps content below the notch/Dynamic Island on iOS and under the status bar on Android */}
        <SafeAreaView style={{ flex: 1, backgroundColor: "#5e60b7" }} edges={["top", "left", "right"]}>
          <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Splash" component={SplashScreen} />
            <Stack.Screen name="Landing" component={LandingScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
            <Stack.Screen name="MainApp" component={BottomTabNavigator} />
            <Stack.Screen name="Edit" component={EditScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="HelpDesk" component={HelpDeskScreen} />
            <Stack.Screen name="Payment" component={PaymentScreen} options={{ headerShown: true }} />
            <Stack.Screen name="About" component={AboutScreen} />
            <Stack.Screen name="Privacy" component={PrivacyPolicyScreen} />
            <Stack.Screen name="Tutorial" component={TutorialScreen} />
            {/* NOTE: You already have a Tab screen named "Home". Keeping this Stack screen named differently avoids confusion. */}
            <Stack.Screen name="LandingHome" component={LandingScreen} />
            <Stack.Screen name="Faq" component={FaqScreen} />
            <Stack.Screen name="Feedback" component={FeedbackScreen} />
            <Stack.Screen name="Chat" component={ChatScreen} />
            <Stack.Screen name="TechnicianListScreen" component={TechnicianListScreen} />
            <Stack.Screen name="NoTechnicianScreen" component={NoTechnicianScreen} />
            <Stack.Screen name="BookAppointment" component={BookAppointmentScreen} />
            <Stack.Screen name="Notification" component={NotificationScreen} />
            <Stack.Screen name="Map" component={MapScreen} />
            <Stack.Screen name="FavoriteProvider" component={FavoriteProviderScreen} />
            <Stack.Screen name="ServicesScreen" component={ServicesScreen} />
            <Stack.Screen name="CallScreen" component={CallScreen} />
          </Stack.Navigator>
        </SafeAreaView>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

// Styling
const styles = StyleSheet.create({
  tabBarContainer: {
    flexDirection: "row",
    height: 65,
    width: "97%",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: 50,
    position: "absolute",
    alignSelf: "center",
    justifyContent: "space-around",
    alignItems: "center",
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  tabButton: { flex: 1, alignItems: "center", justifyContent: "center", zIndex: 1 },
  raisedIcon: { transform: [{ translateY: -20 }] },
  activeBackground: {
    position: "absolute",
    width: 30,
    height: 30,
    borderRadius: 40,
    bottom: 5,
    alignSelf: "center",
  },
  gradientBackground: { flex: 0, borderRadius: 40 },
  iconContainer: { width: 50, height: 50, alignItems: "center", justifyContent: "center" },
  waterDroplet: {
    backgroundColor: "#ffffff",
    borderRadius: 50,
    width: 53,
    height: 53,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    borderWidth: 2,
    borderColor: "rgba(95, 96, 199, 0.3)",
  },
  label: { fontSize: 11, color: "#777", fontWeight: "bold", marginTop: -9 },
  selectedLabel: { color: "#5e60b7", marginTop: 2 },
});
