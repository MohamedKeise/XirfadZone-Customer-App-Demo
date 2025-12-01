import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

export default function NoTechnicianScreen() {
  const navigation = useNavigation();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const sparkleAnim = useRef(new Animated.Value(0)).current;

  // Pulse
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.08,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // Rotate aura
  useEffect(() => {
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 7000,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  // Sparkle float up
  useEffect(() => {
    Animated.loop(
      Animated.timing(sparkleAnim, {
        toValue: 1,
        duration: 9000,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const pressAnim = useRef(new Animated.Value(1)).current;

const handlePressIn = () => {
  Animated.spring(pressAnim, {
    toValue: 0.96,
    useNativeDriver: true,
  }).start();
};

const handlePressOut = () => {
  Animated.spring(pressAnim, {
    toValue: 1,
    friction: 3,
    tension: 40,
    useNativeDriver: true,
  }).start(() => navigation.goBack());
};


  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const sparkleTranslate = sparkleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [height, -100],
  });

  return (
    <LinearGradient
      colors={['#f5f6ff', '#ffffff']}
      start={{ x: 0.3, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <StatusBar backgroundColor={'#5e60b7'} barStyle="light-content" />

   {/* ✨ Floating Sparkles */}
   {[20, 90, 160, 240, 300].map((left, index) => (
        <Animated.View
          key={index}
          style={[
            styles.sparkle,
            {
              left,
              width: index % 2 === 0 ? 6 : 10,
              height: index % 2 === 0 ? 6 : 10,
              transform: [{ translateY: sparkleTranslate }],
              opacity: index % 2 === 0 ? 0.08 : 0.12,
            },
          ]}
        />
      ))}

      {/* 🔮 Orb & Aura */}
      <View style={styles.cardStack}>
        <Animated.View style={[styles.orbAura, { transform: [{ rotate: spin }] }]} />
        <Animated.View style={[styles.iconWrapper, { transform: [{ scale: scaleAnim }] }]}>
          <LinearGradient
            colors={['#ffffff', '#d3d4ff']}
            style={styles.iconCircle}
          >
            <Ionicons name="cloud-offline-outline" size={44} color="#5e60b7" />
          </LinearGradient>
        </Animated.View>

        {/* 🧊 Frosted Glass Card */}
        <BlurView intensity={95} tint="light" style={styles.card}>
          <Text style={styles.title}>No Technicians Available</Text>
          <Text style={styles.message}>
            Unfortunately, there are no providers available in this category right now.{"\n"}
            Please check again later or explore other services.
          </Text>

          <Animated.View style={{ transform: [{ scale: pressAnim }] }}>
  <TouchableOpacity
    onPressIn={handlePressIn}
    onPressOut={handlePressOut}
    activeOpacity={0.9}
  >
    <LinearGradient
      colors={['#5e60b7', '#8788d1']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gButton}
    >
      <Ionicons name="arrow-back-outline" size={18} color="#fff" style={{ marginRight: 6 }} />
      <Text style={styles.buttonText}>Back to Services</Text>
    </LinearGradient>
  </TouchableOpacity>
</Animated.View>

        </BlurView>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cardStack: {
    width: width * 0.88,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },

  orbAura: {
    position: 'absolute',
    top: -55,
    width: 95,
    height: 95,
    borderRadius: 60,
    backgroundColor: 'rgba(94,96,183,0.06)',
    borderWidth: 1,
    borderColor: '#5e60b722',
    zIndex: 5,
  },

  iconWrapper: {
    position: 'absolute',
    top: -50,
    zIndex: 10,
    shadowColor: '#5e60b7',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 20,
  },

  iconCircle: {
    width: 85,
    height: 85,
    borderRadius: 45,
    backgroundColor: 'rgba(255,255,255,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  card: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.55)',
    paddingTop: 75,
    paddingBottom: 35,
    paddingHorizontal: 25,
    borderRadius: 30,
    alignItems: 'center',
    shadowColor: '#5e60b7',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.18,
    shadowRadius: 25,
    elevation: 15,
  },

  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#5e60b7',
    marginBottom: 14,
    textAlign: 'center',
  },

  message: {
    fontSize: 15,
    color: '#444',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 26,
  },

  gButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    paddingHorizontal: 32,
    borderRadius: 100,
    shadowColor: '#5e60b7',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  
  buttonText: {
    color: '#fff',
    fontSize: 15.5,

  },

  sparkle: {
    position: 'absolute',
    top: 0,
    left: 30,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#5e60b7',
    opacity: 0.1,
    zIndex: 1,
  },
});
