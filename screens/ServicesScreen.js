import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, Image, StyleSheet, ScrollView, Animated, StatusBar, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { collection, onSnapshot, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase/Config'; // Adjust path as needed

const categories = ['All', 'Home Repair', 'Electricians', 'Plumbers', 'Carpenters'];

export default function ServicesScreen() {
  const navigation = useNavigation();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const scaleValue = new Animated.Value(1);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'categories'), (snapshot) => {
      const fetched = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      setServices(fetched);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const filteredServices = services.filter(service =>
    service.name.toLowerCase().includes(search.toLowerCase())
  );

  const handlePressIn = () => {
    Animated.spring(scaleValue, { toValue: 0.95, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleValue, { toValue: 1, useNativeDriver: true }).start();
  };

  const handleCardPress = async (serviceName) => {
    try {
      const q = query(
        collection(db, 'technicians'),
        where('profession', '==', serviceName),
        where('isVerified', '==', true) // ✅ Only verified
      );
      
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        navigation.navigate('TechnicianListScreen', { category: serviceName });
      } else {
        navigation.navigate('NoTechnicianScreen');
      }
    } catch (err) {
      console.log(err);
      navigation.navigate('NoTechnicianScreen');
    }
  };
  
  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={'#5e60b7'} barStyle="light-content" />

      <LinearGradient colors={['#5e60b7', '#8a8bd0']} style={styles.headerContainer}>
        <Text style={styles.header}>Explore Our Services</Text>
      </LinearGradient>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#5e60b7" style={styles.searchIcon} />
        <TextInput
          style={styles.searchBar}
          placeholder="Search Service..."
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsContainer}>
        {categories.map((category, index) => (
          <TouchableOpacity key={index} onPress={() => setSelectedCategory(category)} style={styles.tab}>
            <Text style={[styles.tabText, selectedCategory === category && styles.activeTabText]}>
              {category}
            </Text>
            {selectedCategory === category && <View style={styles.underline} />}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <ActivityIndicator size="large" color="#5e60b7" style={{ marginTop: 30 }} />
      ) : (
        <FlatList
          data={filteredServices}
          keyExtractor={(item) => item.id}
          numColumns={2}
          renderItem={({ item }) => (
            <Animated.View style={[styles.card, { transform: [{ scale: scaleValue }] }]}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                onPress={() => handleCardPress(item.name)}
                style={styles.cardPress}
              >
                <View style={styles.imageContainer}>
                  <Image source={{ uri: item.image }} style={styles.image} />
                </View>
                <Text style={styles.cardText}>{item.name}</Text>
              </TouchableOpacity>
            </Animated.View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', paddingHorizontal: 15 },
  headerContainer: { backgroundColor: '#5e60b7', borderRadius: 20, marginHorizontal: 15, marginTop: 10, marginBottom: 10, alignItems: 'center', justifyContent: 'center', elevation: 5, shadowColor: '#5e60b7', shadowOpacity: 0.5, shadowRadius: 30 },
  header: { fontSize: 22, color: 'white', textAlign: 'center', textShadowColor: 'rgba(0, 0, 0, 0.2)', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 40 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingVertical: 12, paddingHorizontal: 15, borderRadius: 35, marginBottom: -1, elevation: 5, shadowColor: '#5e60b7', shadowOpacity: 0.4, shadowRadius: 10 },
  searchIcon: { marginRight: 10 },
  searchBar: { flex: 1, fontSize: 16 },
  tabsContainer: { flexDirection: 'row', paddingHorizontal: 5, alignItems: 'center', height: 50, marginBottom: 9 },
  tab: { paddingHorizontal: 10, marginRight: 10, alignItems: 'center', justifyContent: 'center' },
  tabText: { fontSize: 15, color: 'gray', textAlign: 'center' },
  activeTabText: { color: '#5e60b7', fontWeight: 'bold' },
  underline: { width: '100%', height: 2, backgroundColor: '#5e60b7', marginTop: 3 },
  card: { flex: 1, backgroundColor: 'white', margin: 8, padding: 18, borderRadius: 20, alignItems: 'center', elevation: 6, shadowColor: '#5e60b7', shadowOpacity: 0.4, shadowRadius: 15, height: 160 },
  cardPress: { alignItems: 'center' },
  imageContainer: { backgroundColor: 'rgba(94,96,183,0.1)', width: 83, height: 83, borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 10, shadowColor: '#5e60b7', shadowOpacity: 0.3, shadowRadius: 12 },
  image: { width: 72, height: 72, resizeMode: 'contain' },
  cardText: { fontSize: 15, textAlign: 'center', color: '#5e60b7' },
});
