import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, StatusBar, Animated, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

const CallScreen = ({ route, navigation }) => {
  const { name, image } = route.params;
  const [seconds, setSeconds] = useState(0);
  const [inCall, setInCall] = useState(false);
  const timerRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Simulate connecting, then start timer
    const connectTimeout = setTimeout(() => {
      setInCall(true);
      timerRef.current = setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    }, 1200);
    return () => {
      clearTimeout(connectTimeout);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    // Pulse animation for avatar
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const formatTime = (s) => {
    const min = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${min}:${sec}`;
  };

  const handleEndCall = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.flex1}>
      {/* Blurred/dimmed background */}
      <Image source={image} style={styles.bgImage} blurRadius={16} />
      <LinearGradient colors={['rgba(94,96,183,0.7)', 'rgba(127,131,199,0.8)']} style={styles.gradientOverlay} />
      <StatusBar backgroundColor={'#5e60b7'} barStyle="light-content" />
      <View style={styles.content}>
        {/* Glowing ring and pulsing avatar */}
        <Animated.View style={[styles.glowRing, { transform: [{ scale: pulseAnim }] }]}> 
          <LinearGradient colors={['#fff', '#5e60b7']} style={styles.glowGradient} />
          <Image source={image} style={styles.avatar} />
        </Animated.View>
        <Text style={styles.name}>{name}</Text>
        <Animated.Text style={[styles.status, { opacity: inCall ? 0 : 1, position: 'absolute', top: 220 }]}>Calling...</Animated.Text>
        <Animated.Text style={[styles.status, { opacity: inCall ? 1 : 0, position: 'absolute', top: 220 }]}>{inCall ? 'In Call' : ''}</Animated.Text>
        <Text style={styles.timer}>{inCall ? formatTime(seconds) : ''}</Text>
        <TouchableOpacity style={styles.endCallBtn} onPress={handleEndCall} activeOpacity={0.7}>
          <Ionicons name="call" size={36} color="#fff" style={{ transform: [{ rotate: '135deg' }] }} />
        </TouchableOpacity>
        <Text style={styles.endText}>End Call</Text>
      </View>
    </View>
  );
};

export default CallScreen;

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
    backgroundColor: '#5e60b7',
  },
  bgImage: {
    position: 'absolute',
    width: width,
    height: height,
    top: 0,
    left: 0,
    opacity: 0.25,
    zIndex: 0,
  },
  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    marginTop: -40,
  },
  glowRing: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    shadowColor: '#5e60b7',
    shadowOpacity: 0.45,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 18,
    elevation: 16,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  glowGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 70,
    opacity: 0.18,
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 3,
    borderColor: '#fff',
    backgroundColor: '#eee',
  },
  name: {
    fontSize: 26,
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: 6,
    letterSpacing: 0.5,
    textShadowColor: '#5e60b7',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  status: {
    fontSize: 18,
    color: '#e0e0e0',
    marginBottom: 8,
    fontWeight: '600',
    letterSpacing: 1,
    textAlign: 'center',
    width: 180,
  },
  timer: {
    fontSize: 34,
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: 38,
    letterSpacing: 2,
    textShadowColor: '#5e60b7',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  endCallBtn: {
    backgroundColor: '#ff4d6d',
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#ff4d6d',
    shadowOpacity: 0.28,
    shadowOffset: { width: 0, height: 4 },
    elevation: 10,
  },
  endText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 2,
    opacity: 0.85,
    fontWeight: '600',
    letterSpacing: 1,
  },
}); 