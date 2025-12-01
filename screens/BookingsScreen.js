import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons"; // For status icons
import { LinearGradient } from 'expo-linear-gradient'; // For gradient backgrounds
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  deleteDoc, 
  doc 
} from 'firebase/firestore';
import { auth, db } from '../firebase/Config';

// Primary Theme Color
const PRIMARY_COLOR = "#5e60b7";

const BookingsScreen = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState("Pending");

  // Status configuration
  const statusConfig = {
    "Pending": {
      color: "#5e60b7",
      icon: "time-outline",
      backgroundColor: "#E6F0FF",
      borderColor: "#5e60b7"
    },
    "On Going": {
      color: "#FF9800",
      icon: "play-circle-outline",
      backgroundColor: "#FFF3E0",
      borderColor: "#FF9800"
    },
    "Completed": {
      color: "#4CAF50",
      icon: "checkmark-circle-outline",
      backgroundColor: "#E6FFED",
      borderColor: "#4CAF50"
    },
    "Rejected": {
      color: "#FF4C4C",
      icon: "close-circle-outline",
      backgroundColor: "#FFE5E5",
      borderColor: "#FF4C4C"
    }
  };

  // Fetch bookings from Firestore with real-time updates
  useEffect(() => {
    if (!auth.currentUser) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, "bookings"),
      where("customerId", "==", auth.currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const bookingsData = [];
      querySnapshot.forEach((doc) => {
        bookingsData.push({
          id: doc.id,
          ...doc.data()
        });
      });
      setBookings(bookingsData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching bookings:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Filter bookings by selected status
  const filteredBookings = bookings.filter(
    (booking) => booking.status === selectedStatus
  );

  // Handle delete booking
  const handleDelete = async (bookingId) => {
    Alert.alert(
      "Delete Booking",
      "Are you sure you want to delete this booking?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteDoc(doc(db, "bookings", bookingId));
              console.log("Booking deleted successfully");
            } catch (error) {
              console.error("Error deleting booking:", error);
              Alert.alert("Error", "Failed to delete booking. Please try again.");
            }
          }
        }
      ]
    );
  };

  // Format price
  const formatPrice = (amount, currency) => {
    return `${amount} ${currency}`;
  };

  // Format date and time
  const formatDateTime = (date, time) => {
    return `${date} at ${time}`;
  };

  const renderBookingItem = ({ item }) => {
    const statusStyle = statusConfig[item.status] || statusConfig["Pending"];
    const canDelete = item.status === "Completed" || item.status === "Rejected";

    return (
      <LinearGradient
        colors={['#ffffff', '#f0f0ff']}
        style={styles.bookingCard}
      >
        {/* Booking Header */}
        <View style={styles.header}>
          <View style={styles.badgeContainer}>
            <Text style={styles.bookingId}>#{item.bookingId}</Text>
            <View style={[
              styles.statusBadge, 
              {
                backgroundColor: statusStyle.backgroundColor,
                borderColor: statusStyle.borderColor,
                borderWidth: 1.5
              }
            ]}>
              <Ionicons
                name={statusStyle.icon}
                size={16}
                style={[styles.statusIcon, { color: statusStyle.color }]}
              />
              <Text style={[styles.statusText, { color: statusStyle.color }]}>
                {item.status}
              </Text>
            </View>
          </View>
        </View>

        {/* Service & Price */}
        <Text style={styles.serviceName}>{item.description}</Text>
        
        {/* Dashed divider between description and price */}
        <View style={styles.divider} />
        
        <View style={styles.infoRow}>
          <View style={styles.labelContainer}>
            <Ionicons name="card-outline" size={18} color={PRIMARY_COLOR} style={styles.labelIcon} />
            <Text style={styles.label}>Booking Fee:</Text>
          </View>
          <Text style={styles.price}>{formatPrice(item.amount, item.currency)}</Text>
        </View>

        {/* Date & Time */}
        <View style={styles.divider} />
        <View style={styles.infoRow}>
          <View style={styles.labelContainer}>
            <Ionicons name="calendar-outline" size={18} color={PRIMARY_COLOR} style={styles.labelIcon} />
            <Text style={styles.label}>Date & Time:</Text>
          </View>
          <Text style={styles.value}>{formatDateTime(item.date, item.time)}</Text>
        </View>

        {/* Payment Method */}
        <View style={styles.divider} />
        <View style={styles.infoRow}>
          <View style={styles.labelContainer}>
            <Ionicons name="cash-outline" size={18} color={PRIMARY_COLOR} style={styles.labelIcon} />
            <Text style={styles.label}>Payment Method:</Text>
          </View>
          <Text style={styles.value}>{item.paymentMethod}</Text>
        </View>

        {/* Technician Info */}
        <View style={styles.divider} />
        <View style={styles.providerRow}>
          <Image 
            source={{ uri: item.technicianImage }} 
            style={styles.providerImage}
            defaultSource={require('../assets/prof.jpg')}
          />
          <View style={styles.providerInfo}>
            <Text style={styles.providerName}>{item.technicianName}</Text>
            <Text style={styles.providerRole}>Technician</Text>
          </View>
          {canDelete && (
            <TouchableOpacity 
              onPress={() => handleDelete(item.id)} 
              style={styles.deleteButton}
            >
              <LinearGradient
                colors={['#5e60b7', '#8a2be2']}
                style={styles.deleteButtonGradient}
              >
                <Ionicons name="trash-outline" size={24} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>
    );
  };

  // Render empty state
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons 
        name="document-outline" 
        size={80} 
        color="#ccc" 
      />
      <Text style={styles.emptyText}>
        No {selectedStatus.toLowerCase()} bookings found
      </Text>
      <Text style={styles.emptySubtext}>
        Your {selectedStatus.toLowerCase()} bookings will appear here
      </Text>
    </View>
  );

  // Render loading state
  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar backgroundColor={PRIMARY_COLOR} barStyle="light-content" />
        
        {/* Fixed Header */}
        <View style={styles.headerBar}>
          <Text style={styles.screenTitle}>Bookings</Text>
          <TouchableOpacity>
            <Ionicons name="options-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={PRIMARY_COLOR} />
          <Text style={styles.loadingText}>Loading bookings...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={PRIMARY_COLOR} barStyle="light-content" />
      
      {/* Fixed Header */}
      <View style={styles.headerBar}>
        <Text style={styles.screenTitle}>Bookings</Text>
        <TouchableOpacity>
          <Ionicons name="options-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Status Filter Tabs */}
      <View style={styles.tabContainer}>
        {Object.keys(statusConfig).map((status) => (
          <TouchableOpacity
            key={status}
            style={[
              styles.tabButton,
              selectedStatus === status && styles.activeTab,
            ]}
            onPress={() => setSelectedStatus(status)}
          >
            <Text
              style={[
                styles.tabText,
                selectedStatus === status && styles.activeTabText,
              ]}
            >
              {status}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Booking List */}
      <FlatList
        data={filteredBookings}
        renderItem={renderBookingItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f6f7f9",
  },
  headerBar: {
    height: 60,
    backgroundColor: PRIMARY_COLOR,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    elevation: 3,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#fff",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: "#666",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#666",
    marginTop: 15,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
    marginTop: 5,
    textAlign: "center",
  },
  tabContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 15,
    backgroundColor: "#ddd",
    paddingVertical: 10,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  tabButton: {
    paddingVertical: 6,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
    marginHorizontal: 5,
    transition: "background-color 0.3s ease",
  },
  activeTab: {
    backgroundColor: PRIMARY_COLOR,
  },
  tabText: {
    fontSize: 15,
    color: "#000",
  },
  activeTabText: {
    color: "#fff",
  },
  listContainer: {
    paddingHorizontal: 15,
    flexGrow: 1,
  },
  bookingCard: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#5e60b7',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
    borderLeftWidth: 10,
    borderLeftColor: PRIMARY_COLOR,
    borderTopLeftRadius: 15,
    borderBottomLeftRadius: 15,
    borderTopRightRadius: 30,
    borderBottomRightRadius: 30,
    borderWidth: 1,
    borderColor: "#5e60b7",
  },
  header: {
    marginBottom: 5,
  },
  badgeContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  bookingId: {
    fontSize: 14,
    color: PRIMARY_COLOR,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 15,
    borderColor: PRIMARY_COLOR,
    borderWidth: 1.5,
    backgroundColor: "#E6F0FF",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 15,
  },
  statusIcon: {
    fontSize: 16,
    marginRight: 5,
  },
  statusText: {
    fontSize: 14,
  },
  serviceName: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 5,
  },
  price: {
    fontSize: 16,
    fontWeight: "bold",
    color: PRIMARY_COLOR,
  },
  divider: {
    height: 0.3,
    backgroundColor: "#0000",
    marginVertical: 10,
    borderBottomWidth: 1.3,
    borderBottomColor: "#5e60b7",
    borderStyle: "dashed",
    borderColor: "#5e60b7",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  labelContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  labelIcon: {
    marginRight: 8,
  },
  label: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  value: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
    flex: 1,
    textAlign: "right",
  },
  providerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },
  providerImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 10,
  },
  providerInfo: {
    flex: 1,
  },
  providerName: {
    fontSize: 16,
    fontFamily: "roboto",
    fontWeight: "bold",
  },
  providerRole: {
    fontSize: 14,
    color: "#666",
  },
  deleteButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
    borderWidth: 1,
    borderColor: "#fff",
  },
  deleteButtonGradient: {
    width: '90%',
    height: '90%',
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default BookingsScreen;