import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  TextInput,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native"; // ✅ added

const chatData = [
  {
    id: "1",
    name: "Suhayb",
    message: "Great idea to traffic analysis!",
    time: "5:45 PM",
    unread: 1,
    image: require("../assets/suhayb.jpg"),
  },
  {
    id: "2",
    name: "Bilan",
    message: "This is going to cost battery",
    time: "11:12 AM",
    unread: 2,
    image: require("../assets/Bilan.jpg"),
  },
  {
    id: "3",
    name: "Hamse",
    message: "Plan is going to suffer 😎",
    time: "10:45 AM",
    unread: 0,
    image: require("../assets/Hamse.jpg"),
  },
  {
    id: "4",
    name: "Mukhtaar",
    message: "aar ii waran",
    time: "10:45 AM",
    unread: 10,
    image: require("../assets/Mukhtaar.jpg"),
  },
  {
    id: "5",
    name: "Khadar",
    message: "Maxay kale abti",
    time: "1:45 AM",
    unread: 12,
    image: require("../assets/khadar.jpg"),
  },
  {
    id: "6",
    name: "Ali",
    message: "maxay kale markee??????",
    time: "10:45 AM",
    unread: 0,
    image: require("../assets/prof.jpg"),
  },
  {
    id: "7",
    name: "Jees",
    message: "Plan is going to suffer 😎",
    time: "10:08 AM",
    unread: 6,
    image: require("../assets/Abdirahmaan.jpg"),
  },
  {
    id: "8",
    name: "Hamse",
    message: "Plan is going to suffer 😎",
    time: "10:45 AM",
    unread: 0,
    image: require("../assets/Hamse.jpg"),
  },
];

const categories = ["Friends", "Technicians", "Groups", "Add More"];

const MessagesScreen = () => {
  const navigation = useNavigation(); // ✅ added
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Filter chatData based on searchQuery
  const filteredChats = chatData.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.message.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={"#5e60b7"} barStyle="light-content" />

      <LinearGradient colors={["#5e60b7", "#8f94fb"]} style={styles.header}>
        <View style={styles.headerTop}>
          {isSearching ? (
            <View style={{ flex: 1, flexDirection: "row", alignItems: "center" }}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search..."
                placeholderTextColor="#aaa"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus
              />
              <TouchableOpacity onPress={() => { setIsSearching(false); setSearchQuery(""); }}>
                <Ionicons name="close" size={24} color="white" style={{ marginLeft: 10 }} />
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text style={styles.headerText}>Messages (3)</Text>
              <TouchableOpacity onPress={() => setIsSearching(true)}>
                <Ionicons name="search" size={24} color="white" />
              </TouchableOpacity>
            </>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryContainer}
        >
          {categories.map((category, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.categoryTab, index === 0 && styles.activeTab]}
            >
              <Text
                style={[styles.categoryText, index === 0 && styles.activeText]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </LinearGradient>

      <View style={styles.chatContainer}>
        <FlatList
          data={filteredChats}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.chatItem}
              onPress={() =>
                navigation.navigate("Chat", {
                  name: item.name,
                  image: item.image,
                })
              }
            >
              <Image source={item.image} style={styles.profileImage} />
              <View style={styles.chatDetails}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.message} numberOfLines={1}>
                  {item.message}
                </Text>
              </View>
              <View style={styles.chatMeta}>
                <Text style={styles.time}>{item.time}</Text>
                {item.unread > 0 && (
                  <View style={styles.unreadBadge}>
                    <Text style={styles.unreadText}>{item.unread}</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          )}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5" },
  header: { paddingTop: 20, paddingBottom: 20, paddingHorizontal: 15 },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  headerText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
    marginTop: -10,
  },
  categoryContainer: { marginTop: 10, marginBottom: 21 },
  categoryTab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 10,
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "white",
  },
  activeTab: { backgroundColor: "white" },
  categoryText: { fontSize: 14, color: "white" },
  activeText: { color: "#4e54c8", fontWeight: "bold" },
  chatContainer: {
    flex: 1,
    backgroundColor: "white",
    marginTop: -30,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingTop: 20,
    paddingHorizontal: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 10,
  },
  chatItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderBottomWidth: 0.7,
    borderBottomColor: "#E0E0E0",
  },
  profileImage: { width: 55, height: 55, borderRadius: 27.5 },
  chatDetails: { flex: 1, marginLeft: 12 },
  name: { fontSize: 17, fontWeight: "bold" },
  message: { fontSize: 14, color: "gray", marginTop: 3 },
  chatMeta: { alignItems: "flex-end" },
  time: { fontSize: 13, color: "gray" },
  unreadBadge: {
    backgroundColor: "#4e54c8",
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 5,
  },
  unreadText: { color: "white", fontSize: 13, fontWeight: "bold" },
  searchInput: {
    flex: 1,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    paddingHorizontal: 15,
    color: 'white',
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'white',
  },
});

export default MessagesScreen;