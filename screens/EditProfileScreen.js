import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  ScrollView,
  StatusBar,
  Animated,
  Modal,
  ActivityIndicator,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { Picker } from "@react-native-picker/picker";
import { Ionicons, MaterialIcons } from "@expo/vector-icons"; // ✅ Only Ionicons + MaterialIcons
import { auth, db } from "../firebase/Config";
import { doc, getDoc, updateDoc } from "firebase/firestore";

export default function EditProfileScreen() {
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState(""); // "" = not selected
  const [password, setPassword] = useState("••••••••");
  const [profileImage, setProfileImage] = useState(null);
  const [location, setLocation] = useState("");
  const [username, setUsername] = useState("");
  const [buttonScale] = useState(new Animated.Value(1));
  const [modalVisible, setModalVisible] = useState(false);
  const [modalScale] = useState(new Animated.Value(0));
  const [isLoading, setIsLoading] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(true);

  useEffect(() => {
    fetchCustomerData();
  }, []);

  const fetchCustomerData = async () => {
    try {
      setIsDataLoading(true);
      const user = auth.currentUser;
      if (!user) {
        Alert.alert("Error", "User not authenticated");
        return;
      }
      const snap = await getDoc(doc(db, "customers", user.uid));
      if (snap.exists()) {
        const c = snap.data() || {};
        setUsername(c.username || "");
        setEmail(c.email || "");
        setFirstName(c.firstName || "");
        setPhone(c.phone || "");
        setLocation(c.location || "");
        setGender(c.gender || "");
        setProfileImage(c.profileImage || null);
      } else {
        setUsername(""); setEmail(""); setFirstName("");
        setPhone(""); setLocation(""); setGender(""); setProfileImage(null);
      }
    } catch (e) {
      console.error("Error fetching customer data:", e);
      Alert.alert("Error", "Failed to load profile data");
    } finally {
      setIsDataLoading(false);
    }
  };

  // Android release-safe: do not set Content-Type manually
  const uploadImageToIMGBB = async (imageUri) => {
    const formData = new FormData();
    formData.append("image", { uri: imageUri, type: "image/jpeg", name: "profile.jpg" });

    const res = await fetch(
      "https://api.imgbb.com/1/upload?key=a5e7a6dee43f8ff61280ad48308b99a2",
      { method: "POST", body: formData }
    );
    const result = await res.json();
    if (result?.success && result?.data?.url) return result.data.url;
    throw new Error("Image upload failed");
  };

  const pickImage = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (perm.status !== "granted") {
        Alert.alert("Permission needed", "Please allow photo library access.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      });
      if (!result.canceled) {
        setIsImageLoading(true);
        const url = await uploadImageToIMGBB(result.assets[0].uri);
        setProfileImage(url);
      }
    } catch {
      Alert.alert("Error", "Failed to upload image");
    } finally {
      setIsImageLoading(false);
    }
  };

  const handlePressIn  = () => Animated.spring(buttonScale, { toValue: 0.95, useNativeDriver: true }).start();
  const handlePressOut = () => Animated.spring(buttonScale, { toValue: 1,    useNativeDriver: true }).start();

  const handleUpdatePress = async () => {
    try {
      const user = auth.currentUser;
      if (!user) {
        Alert.alert("Error", "User not authenticated");
        return;
      }
      setIsLoading(true);
      const updateData = {};
      if (firstName.trim()) updateData.firstName = firstName.trim();
      if (username.trim())  updateData.username  = username.trim();
      if (phone.trim())     updateData.phone     = phone.trim();
      if (location.trim())  updateData.location  = location.trim();
      if (gender)           updateData.gender    = gender;
      if (profileImage)     updateData.profileImage = profileImage;

      if (Object.keys(updateData).length > 0) {
        await updateDoc(doc(db, "customers", user.uid), updateData);
      }

      setModalVisible(true);
      Animated.spring(modalScale, { toValue: 1, friction: 5, useNativeDriver: true }).start();
      setTimeout(() => {
        Animated.timing(modalScale, { toValue: 0, duration: 300, useNativeDriver: true })
          .start(() => setModalVisible(false));
      }, 2000);
    } catch (e) {
      console.error("Error updating profile:", e);
      Alert.alert("Error", "Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  if (isDataLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#5e60b7" />
        <Text style={styles.loadingText}>Loading profile data...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <StatusBar backgroundColor={"#5e60b7"} barStyle="light-content" />
      <LinearGradient colors={["#5e60b7", "#8f94fb"]} style={styles.headerContainer}>
        <Text style={styles.headerText}>My Profile</Text>

        <View style={styles.profileContainer}>
          <TouchableOpacity onPress={pickImage} disabled={isImageLoading}>
            <View style={styles.imageContainer}>
              <Image
                source={profileImage ? { uri: profileImage } : require("../assets/prof.jpg")}
                style={styles.profileImage}
              />
              {isImageLoading && (
                <View style={styles.imageLoadingOverlay}>
                  <ActivityIndicator size="small" color="#fff" />
                </View>
              )}
              <View style={styles.cameraIcon}>
                <Ionicons name="camera-outline" size={25} color="#000" />
              </View>
            </View>
          </TouchableOpacity>

          <Text style={styles.profileName}>{username || "—"}</Text>
          <Text style={styles.profileEmail}>{email || "—"}</Text>
        </View>
      </LinearGradient>

      <View style={styles.formContainer}>
        {/* Inputs */}
        <View className="input-row" style={styles.inputContainer}>
          <TextInput style={styles.input} placeholder="Enter First Name" value={firstName} onChangeText={setFirstName} />
          <MaterialIcons name="person" size={20} color="#666" style={styles.inputIcon} />
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Enter Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <MaterialIcons name="email" size={20} color="#666" style={styles.inputIcon} />
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Enter Phone Number"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
          <MaterialIcons name="phone" size={20} color="#666" style={styles.inputIcon} />
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Enter Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          <MaterialIcons name="lock" size={20} color="#666" style={styles.inputIcon} />
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Enter Location"
            value={location}
            onChangeText={setLocation}
          />
          <MaterialIcons name="location-on" size={20} color="#666" style={styles.inputIcon} />
        </View>

        {/* Gender */}
        <Text style={styles.label}>Gender {gender ? `• ${gender}` : ""}</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={gender}
            onValueChange={(v) => setGender(v)}
            style={styles.picker}
            itemStyle={styles.pickerItem}
            mode={Platform.OS === "android" ? "dropdown" : undefined}
          >
            <Picker.Item label="Select Gender" value="" />
            <Picker.Item label="Male" value="Male" />
            <Picker.Item label="Female" value="Female" />
          </Picker>
        </View>

        {/* Update Button */}
        <Animated.View style={[styles.updateButton, { transform: [{ scale: buttonScale }] }]}>
          <TouchableOpacity
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            onPress={handleUpdatePress}
            style={styles.updateButtonInner}
            disabled={isLoading}
          >
            <LinearGradient colors={["#5e60b7", "#8f94fb"]} style={styles.updateButtonGradient}>
              {isLoading ? (
                <View style={styles.buttonLoadingContainer}>
                  <ActivityIndicator size="small" color="#fff" style={styles.buttonSpinner} />
                  <Text style={styles.updateButtonText}>Updating...</Text>
                </View>
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={18} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.updateButtonText}>Update</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* Success Modal */}
      <Modal animationType="fade" transparent visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalContainer}>
          <Animated.View style={[styles.modalView, { transform: [{ scale: modalScale }] }]}>
            <LinearGradient colors={["#5e60b7", "#8f94fb"]} style={styles.modalGradient}>
              <View style={styles.modalContent}>
                <Ionicons name="checkmark-circle" size={50} color="#fff" />
                <Text style={styles.modalText}>Success!</Text>
              </View>
            </LinearGradient>
          </Animated.View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#f8f9fa" },
  loadingText: { marginTop: 10, fontSize: 16, color: "#666" },

  headerContainer: {
    padding: 20,
    paddingTop: Platform.OS === "android" ? 20 : 40,
    alignItems: "center",
    justifyContent: "center",
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 5,
  },
  headerText: { fontSize: 28, fontWeight: "bold", color: "#fff", textAlign: "center" },

  profileContainer: { alignItems: "center", marginTop: 20 },
  imageContainer: { position: "relative" },
  profileImage: { width: 120, height: 120, borderRadius: 60, borderWidth: 2, borderColor: "#fff" },
  imageLoadingOverlay: {
    position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)", borderRadius: 60, justifyContent: "center", alignItems: "center",
  },
  cameraIcon: { position: "absolute", bottom: 5, right: 5, backgroundColor: "#fff", borderRadius: 15, padding: 3 },
  profileName: { fontSize: 18, fontWeight: "bold", color: "#fff", marginTop: 10 },
  profileEmail: { fontSize: 14, color: "#fff" },

  formContainer: { flex: 1, padding: 20 },
  label: { fontSize: 16, color: "#333", marginBottom: 5 },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 10,
    borderColor: "#ddd",
    borderWidth: 1,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  inputIcon: { marginLeft: 10 },
  input: { flex: 1, fontSize: 16 },

  // iOS picker must not be clipped and needs room
  pickerContainer: {
    backgroundColor: "#fff",
    borderRadius: 10,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    ...Platform.select({
      ios: { overflow: "visible", minHeight: 216, paddingVertical: 6 },
      android: { overflow: "hidden", height: 50 },
    }),
  },
  picker: {
    ...Platform.select({
      ios: { height: 216 },
      android: { height: 50 },
    }),
  },
  pickerItem: { fontSize: 16, color: "#333" },

  updateButton: {
    borderRadius: 30,
    marginTop: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  updateButtonInner: { alignItems: "center" },
  updateButtonGradient: {
    padding: 15,
    alignItems: "center",
    paddingHorizontal: 133,
    borderRadius: 30,
    flexDirection: "row",
    justifyContent: "center",
  },
  buttonLoadingContainer: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  buttonSpinner: { marginRight: 8 },
  updateButtonText: { fontSize: 16, color: "#fff", fontWeight: "bold" },

  modalContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0,0,0,0.5)" },
  modalView: {
    width: 250, height: 150, backgroundColor: "white", borderRadius: 20, padding: 20,
    alignItems: "center", justifyContent: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.25, shadowRadius: 4, elevation: 7,
  },
  modalGradient: { flex: 1, width: "100%", borderRadius: 20, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "#fff" },
  modalContent: { alignItems: "center", justifyContent: "center" },
  modalText: { fontSize: 18, fontWeight: "bold", color: "#fff", marginTop: 10 },
});
