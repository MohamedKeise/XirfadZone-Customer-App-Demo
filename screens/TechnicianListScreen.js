import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, StatusBar, Image,
  TouchableOpacity, ScrollView, TextInput, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/Config'; // Adjust your path if needed

export default function TechnicianListScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { category } = route.params;

  const [searchVisible, setSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'technicians'),
      where('profession', '==', category),
      where('isVerified', '==', true) // ✅ Only verified ones
    );
    
    const unsubscribe = onSnapshot(q, snapshot => {
      const fetched = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTechnicians(fetched);
      setLoading(false);
    });
    return unsubscribe;
  }, [category]);

  const filteredTechnicians = technicians.filter(t =>
    t.fullName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={'#5e60b7'} barStyle="light-content" />

      <View style={styles.header}>
        <TouchableOpacity style={styles.iconBox} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={18} color="#333" />
        </TouchableOpacity>

        {!searchVisible ? (
          <>
            <Text style={styles.headerTitle}>{category}</Text>
            <TouchableOpacity style={styles.iconBox} onPress={() => setSearchVisible(true)}>
              <Ionicons name="search" size={20} color="#333" />
            </TouchableOpacity>
          </>
        ) : (
          <View style={styles.searchInputContainer}>
            <Ionicons name="search" size={18} color="#5e60b7" />
            <TextInput
              style={styles.searchInput}
              placeholder="Raadi..."
              placeholderTextColor="#999"
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
            />
            <TouchableOpacity onPress={() => {
              setSearchVisible(false);
              setSearchQuery('');
            }}>
              <Ionicons name="close" size={22} color="#5e60b7" />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#5e60b7" style={{ marginTop: 30 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          {filteredTechnicians.map((tech) => (
            <View key={tech.id} style={styles.card}>
              <View style={styles.topSection}>
                <Image source={{ uri: tech.selfie }} style={styles.avatar} />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={styles.name}>{tech.fullName}</Text>
                  <Text style={styles.experience}>{tech.experience} sano oo khibrad ah</Text>
                </View>
                <View style={styles.ratingBox}>
                  <Ionicons name="star" size={16} color="#f5b400" />
                  <Text style={styles.ratingText}>0.0</Text>
                </View>
              </View>

              <TouchableOpacity style={styles.viewProfile}>
                <Text style={styles.viewProfileText}>Eeg profileka</Text>
              </TouchableOpacity>

              <View style={styles.dashedDivider} />

              <View style={styles.infoRow}>
                <Text style={styles.label}>Goobta</Text>
                <Text style={styles.value}>• {tech.location}</Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.label}>Takhasus</Text>
                <Text style={styles.value}>• {tech.specialization}</Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.label}>Luuqad</Text>
                <Text style={styles.value}>• Somali</Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.label}>Qarashka</Text>
                <Text style={styles.value}>• $1.00</Text>
              </View>

              <TouchableOpacity
                style={styles.ctaButton}
                onPress={() => navigation.navigate('BookAppointment', {
                  id: tech.id
                })}
                
              >
                <Text style={styles.ctaButtonText}>Qabso ballan</Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f4f4' },
  header: { marginTop: 10, marginBottom: 20, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#222', flex: 1, textAlign: 'center', marginRight: 35 },
  searchInputContainer: { flex: 1, flexDirection: 'row', backgroundColor: '#eee', borderRadius: 25, alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, marginLeft: 10 },
  searchInput: { flex: 1, fontSize: 14, marginLeft: 6, color: '#333' },
  scrollContainer: { padding: 12, paddingBottom: 80 },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 16, marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.05, shadowOffset: { width: 0, height: 2 }, shadowRadius: 5, elevation: 2 },
  topSection: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  avatar: { width: 70, height: 70, borderRadius: 50 },
  name: { fontSize: 15, fontWeight: 'bold', color: '#111' },
  experience: { fontSize: 13, color: 'gray', marginTop: 2 },
  ratingBox: { flexDirection: 'row', alignItems: 'center' },
  ratingText: { marginLeft: 4, color: '#555', fontWeight: '600' },
  viewProfile: { alignSelf: 'flex-start', borderColor: '#5e60b7', borderWidth: 1, borderRadius: 7, paddingVertical: 7, paddingHorizontal: 15, marginBottom: 7, marginLeft: 82, marginTop: -16 },
  viewProfileText: { color: '#5e60b7', fontSize: 13.5 },
  dashedDivider: { borderBottomWidth: 1.4, borderStyle: 'dashed', borderColor: '#ccc', marginVertical: 12 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  label: { width: 85, fontSize: 14, color: 'gray' },
  value: { flex: 1, fontSize: 15, color: '#111', lineHeight: 20 },
  ctaButton: { backgroundColor: '#5e60b7', borderRadius: 14, paddingVertical: 16, marginTop: 15, alignItems: 'center' },
  ctaButtonText: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
  iconBox: { width: 35, height: 35, borderRadius: 12, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.07, shadowOffset: { width: 0, height: 2 }, shadowRadius: 5, elevation: 3 }
});
