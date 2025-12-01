import React, { useEffect, useState } from 'react';
import { View, Image, StyleSheet, StatusBar, Animated, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';

const SplashScreen = () => {
  const navigation = useNavigation();
  const [fadeAnim] = useState(new Animated.Value(0)); 
  const [scaleAnim] = useState(new Animated.Value(0.8)); 
  const [rotateAnim] = useState(new Animated.Value(0)); 
  const [pulseAnim] = useState(new Animated.Value(1)); 
  const [progressAnim] = useState(new Animated.Value(0)); 
  const [taglineAnim] = useState(new Animated.Value(0)); 
  const [glowAnim] = useState(new Animated.Value(0.5)); 

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }),
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      ),
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0.5,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ),
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 4000,
        useNativeDriver: false,
      }),
      Animated.timing(taglineAnim, {
        toValue: 1,
        duration: 2500,
        useNativeDriver: true,
      }),
    ]).start();

    setTimeout(() => {
      navigation.replace('Landing');
    }, 5000);
  }, []);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
     <StatusBar backgroundColor={'#0a0f25'} barStyle="light-content" />

      {/* Background Animation with Particles */}
      <LinearGradient colors={["#0a0f25", "#1b1f45", "#080d20"]} style={styles.gradientBackground} />
      <Animated.View style={[styles.glowingCircle, { opacity: glowAnim }]} />

      {/* Light Waves */}
      <View style={styles.lightWave1} />
      <View style={styles.lightWave2} />

      {/* Logo Animation */}
      <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ scale: scaleAnim }, { rotate }, { scale: pulseAnim }] }]}>
  <LinearGradient colors={["#E3E6FF", "#F8F9FF", "#E3E6FF"]} style={styles.cardGradient}>
    <Image source={require('../assets/tumaal.png')} style={styles.logo} />
  </LinearGradient>
</Animated.View>

      {/* Progress Bar */}
      <View style={styles.progressBarContainer}>
        <Animated.View style={[styles.progressBar, { width: progressWidth }]}>
          <LinearGradient colors={['#5e60b7', '#8e8ef7']} style={styles.progressBarGradient} />
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: "#080d20",
  },
  gradientBackground: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  card: {
    width: 123,
    height: 123,
    backgroundColor: '#fff',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#5e60b7',
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 8,
    elevation: 12,
    borderWidth: 2,
    borderColor: '#5e60b7',
    overflow: 'hidden',
  },
  cardGradient: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 25,
  },
  logo: {
    width: 120,
    height: 120,
    resizeMode: 'contain',
  },
  tagline: {
    marginTop: 20,
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  progressBarContainer: {
    position: 'absolute',
    bottom: 50,
    width: '80%',
    height: 7,
    backgroundColor: '#fff',
    borderRadius: 2,
  },
  progressBar: {
    height: '100%',
    borderRadius: 2,
  },
  progressBarGradient: {
    flex: 1,
    borderRadius: 2,
  },
  glowingCircle: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(94, 96, 183, 0.5)',
    zIndex: -1,
  },
  lightWave1: {
    position: 'absolute',
    width: 400,
    height: 400,
    backgroundColor: 'rgba(94, 96, 183, 0.2)',
    borderRadius: 200,
    top: '30%',
    left: '-50%',
    transform: [{ rotate: '25deg' }],
    opacity: 0.6,
  },
  lightWave2: {
    position: 'absolute',
    width: 450,
    height: 450,
    backgroundColor: 'rgba(142, 142, 247, 0.3)',
    borderRadius: 225,
    bottom: '20%',
    right: '-60%',
    transform: [{ rotate: '-30deg' }],
    opacity: 0.5,
  },
});

export default SplashScreen;
