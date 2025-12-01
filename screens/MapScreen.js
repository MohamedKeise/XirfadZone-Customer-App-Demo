// MapScreen.jsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Platform,
  TextInput,
  Animated,
  Easing,
  Image,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';

const MapScreen = ({ navigation }) => {
  const initialRegion = {
    latitude: 9.5651,
    longitude: 44.0675,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  };

  const [search, setSearch] = React.useState('');
  const [region, setRegion] = React.useState(initialRegion);
  const [showInfo, setShowInfo] = React.useState(false);

  // Map type: safe toggle between standard <-> satellite
  const [mapType, setMapType] = React.useState('standard');

  const infoAnim = React.useRef(new Animated.Value(0)).current;
  const [fabScale] = React.useState(new Animated.Value(1));

  // Location state
  const [hasLocationPerm, setHasLocationPerm] = React.useState(false);
  const [userCoord, setUserCoord] = React.useState(null);
  const [locLoading, setLocLoading] = React.useState(true);
  const [locError, setLocError] = React.useState('');

  // Animate info card in/out (unchanged)
  React.useEffect(() => {
    Animated.timing(infoAnim, {
      toValue: showInfo ? 1 : 0,
      duration: 350,
      easing: Easing.out(Easing.exp),
      useNativeDriver: true,
    }).start();
  }, [showInfo]);

  // Helper: ask for permission and handle permanently denied case
  const ensurePermission = async () => {
    try {
      const existing = await Location.getForegroundPermissionsAsync();
      if (existing.status === 'granted') {
        setHasLocationPerm(true);
        return true;
      }

      const { status, canAskAgain } = await Location.requestForegroundPermissionsAsync();
      const granted = status === 'granted';
      setHasLocationPerm(granted);

      if (!granted && !canAskAgain) {
        Alert.alert(
          'Permission Required',
          'Location is disabled for XirfadZone. Open Settings to enable it.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings?.() },
          ]
        );
      }
      return granted;
    } catch (e) {
      setLocError('Could not request location permission.');
      return false;
    }
  };

  // Ask permission & read location on mount
  React.useEffect(() => {
    (async () => {
      try {
        setLocLoading(true);
        setLocError('');

        const ok = await ensurePermission();
        if (!ok) {
          setLocError('Location permission is required to show your position.');
          return;
        }

        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        const next = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        };

        setUserCoord(next);
        setRegion({
          ...next,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      } catch (e) {
        setLocError(e?.message || 'Failed to get your location.');
      } finally {
        setLocLoading(false);
      }
    })();
  }, []);

  // Search (kept as-is; just opens info card)
  const handleSearch = () => {
    setShowInfo(true);
  };

  // Center map on *actual* user location if we have it (ask if we don't)
  const centerOnUser = async () => {
    Animated.sequence([
      Animated.timing(fabScale, { toValue: 0.85, duration: 80, useNativeDriver: true }),
      Animated.timing(fabScale, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();

    try {
      const ok = hasLocationPerm ? true : await ensurePermission();
      if (!ok) return;

      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const next = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      };
      setUserCoord(next);
      setRegion({ ...next, latitudeDelta: 0.01, longitudeDelta: 0.01 });
      setLocError('');
      setShowInfo(true);
    } catch (e) {
      setLocError('Could not center on your location.');
    }
  };

  // SAFE map type toggle (standard <-> satellite only)
  const toggleMapType = () => {
    setMapType(prev => (prev === 'standard' ? 'satellite' : 'standard'));
  };

  // Glassmorphism style for info card (remove web-only property on native)
  const glassStyle = {
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderColor: 'rgba(255,255,255,0.3)',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 8,
    borderRadius: 18,
    padding: 18,
    overflow: 'hidden',
    ...(Platform.OS === 'web' ? { backdropFilter: 'blur(12px)' } : {}),
  };

  return (
    <View style={styles.container}>
      {/* Gradient Header */}
      <LinearGradient
        colors={['#5e60b7', '#7a7ec9']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <Text style={styles.headerText}>XirfadZone Map</Text>
      </LinearGradient>

      {/* Back Button (improved) */}
      <TouchableOpacity style={styles.backButton} onPress={() => navigation?.goBack?.()}>
        <View style={styles.backButtonCircle}>
          <Ionicons name="arrow-back" size={22} color="#5e60b7" />
        </View>
      </TouchableOpacity>

      {/* Search Bar */}
      <View style={styles.searchBarContainer}>
        <TextInput
          style={styles.searchBar}
          placeholder="Search location..."
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        <TouchableOpacity onPress={handleSearch} style={styles.searchIcon}>
          <MaterialIcons name="search" size={22} color="#5e60b7" />
        </TouchableOpacity>
      </View>

      {/* Map Section */}
      <View style={styles.mapContainer}>
        {/* Loading overlay while fetching location (keeps UI same) */}
        {locLoading && (
          <View style={[StyleSheet.absoluteFill, styles.loadingOverlay]}>
            <ActivityIndicator size="large" />
            <Text style={styles.loadingText}>Getting your location…</Text>
          </View>
        )}

        {/* The Map (same UI). We guard user features behind permission flags */}
        <MapView
          style={styles.map}
          region={region}
          onRegionChangeComplete={setRegion}
          customMapStyle={mapStyle}
          showsUserLocation={hasLocationPerm}
          showsMyLocationButton={false}
          mapType={mapType}
        >
          {/* Marker follows real user location (fallback to initialRegion) */}
          <Marker
            coordinate={{
              latitude: userCoord?.latitude ?? initialRegion.latitude,
              longitude: userCoord?.longitude ?? initialRegion.longitude,
            }}
            title="My Location"
            description="This is your current location"
            pinColor="#5e60b7"
            onPress={() => setShowInfo(true)}
          >
            <Image
              source={require('../assets/tumaal.png')}
              style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: '#fff' }}
              resizeMode="cover"
            />
          </Marker>
        </MapView>

        {/* Floating Action Button (animated) */}
        <Animated.View style={[styles.fab, { transform: [{ scale: fabScale }] }]}>
          <TouchableOpacity onPress={centerOnUser} activeOpacity={0.7}>
            <MaterialIcons name="my-location" size={24} color="#fff" />
          </TouchableOpacity>
        </Animated.View>

        {/* Map Type Toggle Button (safe: standard <-> satellite) */}
        <TouchableOpacity style={styles.mapTypeToggle} onPress={toggleMapType} activeOpacity={0.8}>
          <MaterialIcons name="layers" size={22} color="#5e60b7" />
          <Text style={styles.mapTypeText}>
            {mapType === 'standard' ? 'Satellite' : 'Standard'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Animated Glassmorphic Info Card */}
      <Animated.View
        pointerEvents={showInfo ? 'auto' : 'none'}
        style={[
          styles.infoCard,
          glassStyle,
          {
            opacity: infoAnim,
            transform: [
              {
                translateY: infoAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [80, 0],
                }),
              },
            ],
          },
        ]}
      >
        <Text style={styles.infoTitle}>My Location</Text>
        <Text style={styles.infoDesc}>
          {userCoord
            ? `Lat: ${userCoord.latitude.toFixed(6)}, Lng: ${userCoord.longitude.toFixed(6)}`
            : 'This is your current location'}
        </Text>
        {!!locError && <Text style={[styles.infoDesc, { color: '#b00020' }]}>{locError}</Text>}
        <TouchableOpacity onPress={() => setShowInfo(false)} style={styles.closeInfo}>
          <MaterialIcons name="close" size={20} color="#5e60b7" />
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f2f2f2' },
  header: {
    height: 100,
    paddingTop: Platform.OS === 'android' ? 40 : 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    elevation: 4,
    zIndex: 10,
  },
  headerText: { fontSize: 22, color: '#fff', fontWeight: 'bold', letterSpacing: 1, marginTop: -15 },
  backButton: {
    position: 'absolute',
    top: Platform.OS === 'android' ? 45 : 65,
    left: 20,
    zIndex: 20,
  },
  backButtonCircle: {
    backgroundColor: '#ffff',
    borderRadius: 20,
    padding: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 4,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 25,
    marginHorizontal: 20,
    marginTop: 15,
    paddingHorizontal: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    zIndex: 5,
  },
  searchBar: { flex: 1, height: 40, fontSize: 16, color: '#333' },
  searchIcon: { marginLeft: 8 },
  mapContainer: {
    flex: 1,
    margin: 10,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 3,
  },
  map: { width: '100%', height: '100%' },
  loadingOverlay: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  loadingText: { marginTop: 8, color: '#333' },
  fab: {
    position: 'absolute',
    bottom: 35,
    right: 20,
    backgroundColor: '#5e60b7',
    borderRadius: 28,
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 6,
    zIndex: 10,
  },
  mapTypeToggle: {
    position: 'absolute',
    top: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 18,
    paddingVertical: 6,
    paddingHorizontal: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    zIndex: 12,
  },
  mapTypeText: { marginLeft: 6, fontSize: 15, color: '#5e60b7', fontWeight: 'bold' },
  infoCard: { position: 'absolute', left: 20, right: 20, bottom: 30, zIndex: 30 },
  infoTitle: { fontSize: 18, fontWeight: 'bold', color: '#5e60b7', marginBottom: 4 },
  infoDesc: { fontSize: 15, color: '#444', marginBottom: 8 },
  closeInfo: { position: 'absolute', top: 10, right: 10, padding: 4 },
});

// Optional map styling
const mapStyle = [
  { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
];

export default MapScreen;
