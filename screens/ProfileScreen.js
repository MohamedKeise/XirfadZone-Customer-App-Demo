import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Linking, Modal, Animated, ActivityIndicator } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from "expo-linear-gradient";
import { auth, db } from "../firebase/Config";
import { doc, onSnapshot, collection, query, where, onSnapshot as onSnapshotQuery } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

const ProfileScreen = () => {
  const navigation = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);
  const [ratingModalVisible, setRatingModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  
  // New state for user data and loading
  const [userData, setUserData] = useState({
    firstName: "Loading...",
    email: "Loading...",
    profileImage: null
  });
  const [completedBookingsCount, setCompletedBookingsCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Real-time listeners for user data and completed bookings count
  useEffect(() => {
    let unsubscribeUser = null;
    let unsubscribeBookings = null;

    const setupListeners = (currentUser) => {
      if (!currentUser) {
        console.log("No authenticated user found");
        setIsLoading(false);
        return;
      }

      // Real-time listener for user profile data
      const userDocRef = doc(db, "customers", currentUser.uid);
      unsubscribeUser = onSnapshot(userDocRef, (doc) => {
        if (doc.exists()) {
          const userData = doc.data();
          setUserData({
            firstName: userData.username || "User",
            email: userData.email || currentUser.email || "No email",
            profileImage: userData.profileImage || null
          });
        } else {
          // Fallback to auth user data
          setUserData({
            firstName: "User",
            email: currentUser.email || "No email",
            profileImage: null
          });
        }
        setIsLoading(false);
      }, (error) => {
        console.error("Error fetching user data:", error);
        // Set fallback values on error
        setUserData({
          firstName: "User",
          email: "Error loading email",
          profileImage: null
        });
        setIsLoading(false);
      });

      // Real-time listener for completed bookings count
      const bookingsQuery = query(
        collection(db, "bookings"),
        where("customerId", "==", currentUser.uid),
        where("status", "==", "Completed")
      );
      
      unsubscribeBookings = onSnapshotQuery(bookingsQuery, (snapshot) => {
        setCompletedBookingsCount(snapshot.size);
      }, (error) => {
        console.error("Error fetching bookings:", error);
        setCompletedBookingsCount(0);
      });
    };

    // Auth state listener to handle login/logout
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      // Clean up existing listeners
      if (unsubscribeUser) unsubscribeUser();
      if (unsubscribeBookings) unsubscribeBookings();
      
      // Reset state
      setUserData({
        firstName: "Loading...",
        email: "Loading...",
        profileImage: null
      });
      setCompletedBookingsCount(0);
      setIsLoading(true);
      
      // Setup new listeners for the current user
      setupListeners(user);
    });

    // Cleanup all listeners on unmount
    return () => {
      if (unsubscribeUser) unsubscribeUser();
      if (unsubscribeBookings) unsubscribeBookings();
      unsubscribeAuth();
    };
  }, []);

  const handleDial = () => {
    Linking.openURL("tel:+252638936580");
  };

  const handleRateUs = () => {
    setRatingModalVisible(true);
  };

  const submitRating = () => {
    setRatingModalVisible(false);
    Linking.openURL("https://play.google.com/store/apps/details?id=com.yourapp.package");
  };

  const handleLogout = () => {
    setModalVisible(true);
  };

  const confirmLogout = () => {
    setModalVisible(false);
    navigation.reset({
      index: 0,
      routes: [{ name: "Login" }],
    });
  };

  const handleDeleteAccount = () => {
    setDeleteModalVisible(true);
  };

  const confirmDeleteAccount = () => {
    setDeleteModalVisible(false);
    // Perform account deletion actions
    navigation.navigate("Login");
  };

  const renderListItem = (icon, title, onPress) => (
    <TouchableOpacity style={styles.listItem} onPress={onPress}>
      <Ionicons name={icon} size={20} color="#5e60b7" />
      <Text style={styles.listText}>{title}</Text>
      <Ionicons name="chevron-forward-outline" size={20} color="#bbb" />
    </TouchableOpacity>
  );

  const AnimatedStar = ({ size }) => {
    const scale = new Animated.Value(1);

    Animated.loop(
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    return (
      <Animated.View style={{ transform: [{ scale }] }}>
        <Ionicons name="star" size={size} color="#ffd700" style={{ textShadowColor: '#ff8c00', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 10 }} />
      </Animated.View>
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header Section */}
      <View style={styles.header}>
        <Text style={styles.headerText}>Profile</Text>
        <TouchableOpacity onPress={() => navigation.navigate("Settings")}>
          <Ionicons name="settings-outline" size={24} color="white" style={styles.settingsIcon} />
        </TouchableOpacity>
      </View>

      {/* Profile & Wallet Card Section */}
      <View style={styles.cardsContainer}>
        {/* Profile Section */}
        <View style={styles.profileSection}>
          <View style={styles.profileImageContainer}>
            {isLoading ? (
              <View style={[styles.profileImage, styles.loadingContainer]}>
                <ActivityIndicator size="small" color="#5e60b7" />
              </View>
            ) : (
              <Image 
                source={userData.profileImage ? { uri: userData.profileImage } : require("../assets/prof.jpg")} 
                style={styles.profileImage} 
              />
            )}
            <TouchableOpacity style={styles.editButton} onPress={() => navigation.navigate("Edit")}>
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.name}>
              {isLoading ? "Loading..." : userData.firstName}
            </Text>
            <Text style={styles.email}>
              {isLoading ? "Loading..." : userData.email}
            </Text>
          </View>
        </View>

        {/* Completed Bookings Section */}
        <View style={styles.walletSection}>
          <Ionicons name="trophy-outline" size={22} color="white" />
          <Text style={styles.walletText}>Completed Bookings</Text>
          <Text style={styles.walletAmount}>
            {isLoading ? "..." : completedBookingsCount.toString()}
          </Text>
        </View>
      </View>

      {/* General Card Section */}
      <View style={styles.cardContainer}>
        {/* Section Title - Smoothly Attached */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>GENERAL</Text>
        </View>

        {/* List Items */}
        {renderListItem("help-circle-outline", "Help Desk", () => navigation.navigate("HelpDesk"))}
        {renderListItem("card-outline", "Payment Method", () => navigation.navigate("Payment"))}
        {renderListItem("heart-outline", "Favorite Provider", () => navigation.navigate("FavoriteProvider"))}
        {renderListItem("chatbubble-ellipses-outline", "Feedback", () => navigation.navigate("Feedback"))}
        {renderListItem("star-outline", "Rate Us", handleRateUs)}
      


        

        

      </View>

      {/* About App Card Section */}
      <View style={styles.cardContainer}>
        {/* Section Title - Smoothly Attached */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>ABOUT APP</Text>
        </View>

        {/* List Items */}
        {renderListItem("information-circle-outline", "About Us", () => navigation.navigate("About"))}
        {renderListItem("map-outline", "Map", () => navigation.navigate("Map"))}
        {renderListItem("chatbubbles-outline", "FAQs", () => navigation.navigate("Faq"))}
        {renderListItem("lock-closed-outline", "Privacy Policy", () => navigation.navigate("Privacy"))}
        {renderListItem("videocam-outline", "App Tutorial", () => navigation.navigate("Tutorial"))}
        {renderListItem("call-outline", "Helpline Number", handleDial)}
      </View>

      {/* Danger Zone Card Section */}
      <View style={[styles.cardContainer, styles.dangerSection]}>
        <View style={styles.sectionHeader}>
          <Text style={styles.dangerTitle}>DANGER ZONE</Text>
        </View>
        {renderListItem("trash-outline", "Delete Account", handleDeleteAccount)}
      </View>

      {/* Logout Section */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <Text style={styles.versionText}>v1.0.0.0</Text>

      {/* Logout Confirmation Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>Logout</Text>
            <Text style={styles.modalText}>Are you sure you want to logout?</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.buttonCancel]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.buttonLogout]}
                onPress={confirmLogout}
              >
                <Text style={styles.buttonText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Rating Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={ratingModalVisible}
        onRequestClose={() => setRatingModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <LinearGradient colors={['#ffffff', '#f0f0ff']} style={styles.ratingModalView}>
            <View style={{ position: "relative" }}>
              <Text style={styles.modalTitle}>Rate Us</Text>
              <View style={styles.envelope} />
            </View>
            <View style={styles.customRatingContainer}>
              <AnimatedStar size={30} />
              <AnimatedStar size={35} />
              <AnimatedStar size={40} />
              <AnimatedStar size={35} />
              <AnimatedStar size={30} />
            </View>
            <TouchableOpacity style={styles.submitButton} onPress={submitRating}>
              <LinearGradient colors={["#5e60b7", "#8f94fb"]} style={styles.submitButtonGradient}>
                <Text style={styles.submitButtonText}>Submit</Text>
              </LinearGradient>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      </Modal>

      {/* Delete Account Confirmation Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={deleteModalVisible}
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.deleteModalView}>
            <Ionicons name="close-circle-outline" size={50} color="white" />
            <Text style={styles.deleteModalText}>Your account will be deleted permanently. Your Data will not be Restored Again.</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.buttonCancel]}
                onPress={() => setDeleteModalVisible(false)}
              >
                <Ionicons name="close" size={20} color="black" />
                <Text style={styles.buttonTextCancel}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.buttonDelete]}
                onPress={confirmDeleteAccount}
              >
                <Ionicons name="trash" size={20} color="white" />
                <Text style={styles.buttonTextDelete}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },

  header: { backgroundColor: "#5e60b7", padding: 20, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  headerText: { fontSize: 22, color: "white", fontWeight: "bold" },
  settingsIcon: { position: "absolute", right: 1, top: -10 },

  cardContainer: {
    backgroundColor: "white",
    margin: 15,
    borderRadius: 15,
    overflow: "hidden", // Ensures section header attaches **perfectly**
    borderWidth: 1.5, 
    borderColor: "#dfe3ed",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },

  cardsContainer: {
    backgroundColor: "white",
    borderRadius: 15,
    overflow: "hidden",
    margin: 15,
    borderWidth: 1.5,
    borderColor: "#5e60b7",
    elevation: 5,
    shadowColor: "#5e60b7",
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
    height: 193,
  },

  sectionHeader: {
    backgroundColor: "#eef1ff", // **Gradient feel for a modern touch**
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#5e60b7",
    textTransform: "uppercase",
  },

  listItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderColor: "#e6e9f2",
  },

  listText: {
    flex: 1,
    fontSize: 14,
    marginLeft: 12,
    color: "#444", // **Softer color for better readability**
  },

  profileSection: {
    backgroundColor: "#eef0ff",
    flexDirection: "row",
    alignItems: "center",
    padding: 30,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
  },

  profileImageContainer: {
    position: "relative",
  },

  profileImage: {
    width: 69,
    height: 69,
    borderRadius: 35,
    marginLeft: -15,
  },

  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f0f0f0",
  },

  editButton: {
    position: "absolute",
    bottom: -12,
    left: -3,
    backgroundColor: "#5e60b7",
    paddingVertical: 2,
    paddingHorizontal: 10,
    borderRadius: 20,
    zIndex: 1,
    borderColor: "white",
    borderWidth: 3,
  },

  editText: {
    color: "white",
    fontSize: 12,
  },

  profileInfo: {
    flex: 1,
    marginLeft: 10,
  },

  name: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#5e60b7",
  },

  email: {
    fontSize: 14,
    color: "gray",
  },

  walletSection: {
    backgroundColor: "#5e60b7",
    padding: 21,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomLeftRadius: 15,
    borderBottomRightRadius: 15,
  },

  walletText: {
    color: "white",
    fontSize: 16,
    marginLeft: -95,
    marginTop: -1
  },

  walletAmount: {
    color: "white",
    fontSize: 18,
  },

  section: { backgroundColor: "white", margin: 15, borderRadius: 10, padding: 10 },
  sectionTitle: { fontSize: 15, fontWeight: "bold", color: "#5e60b7", marginBottom: 5 },
  listItem: { flexDirection: "row", alignItems: "center", padding: 15, borderBottomWidth: 0.5, borderColor: "#ddd" },
  listText: { flex: 1, fontSize: 14, marginLeft: 10 },

  dangerSection: { backgroundColor: "#f8d7da" },
  dangerTitle: { color: "red", fontSize: 15, fontWeight: "bold", marginBottom: 5 },

  logoutButton: { alignItems: "center", padding: 15 },
  logoutText: { fontSize: 18, color: "#5e60b7" },
  versionText: { textAlign: "center", color: "gray", fontSize: 14, marginBottom: 90 },

  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalView: {
    width: 300,
    backgroundColor: "rgba(255, 255, 255, 0.8)", // More transparent background
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    marginBottom: 15,
    color: "#5e60b7",
    textAlign: "center",
    position: "relative",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    overflow: "hidden",
  },
  envelope: {
    position: "absolute",
    top: 0,
    left: "50%",
    width: 0,
    height: 0,
    borderLeftWidth: 20,
    borderRightWidth: 20,
    borderBottomWidth: 20,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: "white",
    transform: [{ translateX: -20 }, { translateY: -20 }],
  },
  modalText: {
    fontSize: 16,
    color: "#444",
    marginBottom: 20,
    textAlign: "center",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  button: {
    borderRadius: 10,
    padding: 10,
    elevation: 2,
    flex: 1,
    marginHorizontal: 5,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  buttonCancel: {
    backgroundColor: "#ccc",
  },
  buttonLogout: {
    backgroundColor: "#5e60b7",
  },
  buttonDelete: {
    backgroundColor: "red",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
  buttonTextCancel: {
    color: "black",
    fontWeight: "bold",
    textAlign: "center",
    marginLeft: 5,
  },
  buttonTextDelete: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
    marginLeft: 5,
  },
  ratingModalView: {
    width: 300,
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.6)", // More transparent background
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 10,
    borderWidth: 1,
    borderColor: "#dfe3ed",
  },
  customRatingContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 20,
  },
  submitButton: {
    marginTop: 10,
    width: "100%",
    alignItems: "center",
  },
  submitButtonGradient: {
    borderRadius: 10,
    padding: 10,
    width: "100%",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  submitButtonText: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
  deleteModalView: {
    width: 300,
    backgroundColor: "rgba(255, 0, 0, 0.19)", // Reddish transparent background
    borderRadius: 20,
    padding: 20,
    alignItems: "center",

  },
  deleteModalText: {
    fontSize: 16,
    color: "white",
    marginVertical: 20,
    textAlign: "center",
  },
  buttonTextCancel: {
    color: "black",
    fontWeight: "bold",
    textAlign: "center",
    marginLeft: 5,
  },
  buttonTextDelete: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
    marginLeft: 5,
  },
});

export default ProfileScreen;
