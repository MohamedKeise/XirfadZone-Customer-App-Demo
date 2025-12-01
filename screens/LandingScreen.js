import React, { useEffect, useRef, useMemo } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  Easing,
  StatusBar,
  Platform,
  SafeAreaView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons } from "@expo/vector-icons";

const { width, height } = Dimensions.get("window");

const COLORS = {
  bg1: "#E3E6FF",
  bg2: "#F8F9FF",
  primary: "#5E60B7",
  primaryAlt: "#8f94fb",
  title: "#5e60b7",
  text: "#666",
  white: "#FFF",
};

const LandingScreen = ({ navigation }) => {
  // original anims
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(1)).current;
  const ringAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const chevronAnim = useRef(new Animated.Value(0)).current;

  // extra polish
  const floatY = useRef(new Animated.Value(0)).current;              // parallax float on hero
  const shineX = useRef(new Animated.Value(-1)).current;             // CTA shimmer
  const diamondsRotate = useRef(new Animated.Value(0)).current;      // rotating diamonds
  const sparklesOpacity = useRef(new Animated.Value(0)).current;     // hero sparkles twinkle
  const heroShine = useRef(new Animated.Value(-1)).current;          // shine sweep across hero

  // button ripple burst
  const rippleScale = useRef(new Animated.Value(0)).current;
  const rippleOpacity = useRef(new Animated.Value(0)).current;

  // precompute sparkle positions
  const sparkles = useMemo(() => {
    const count = 8;
    const radius = width * 0.32;
    return Array.from({ length: count }).map((_, i) => {
      const angle = (i / count) * Math.PI * 2;
      return {
        key: `sp-${i}`,
        left: radius * Math.cos(angle) + width * 0.4,
        top: radius * Math.sin(angle) + width * 0.4,
      };
    });
  }, []);

  useEffect(() => {
    // your loops
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1.2, duration: 1200, easing: Easing.ease, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 1, duration: 1200, easing: Easing.ease, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(ringAnim, { toValue: 1.4, duration: 2000, useNativeDriver: true }),
        Animated.timing(ringAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.1, duration: 1000, easing: Easing.ease, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, easing: Easing.ease, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(chevronAnim, { toValue: 10, duration: 900, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(chevronAnim, { toValue: 0, duration: 500, easing: Easing.linear, useNativeDriver: true }),
      ])
    ).start();

    // intro
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }),
    ]).start();

    // hero float
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatY, { toValue: -6, duration: 1400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(floatY, { toValue: 6, duration: 1400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();

    // CTA shimmer sweep
    Animated.loop(
      Animated.sequence([
        Animated.timing(shineX, { toValue: 1.4, duration: 1600, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.delay(900),
        Animated.timing(shineX, { toValue: -1, duration: 0, useNativeDriver: true }),
        Animated.delay(500),
      ])
    ).start();

    // rotating diamonds
    Animated.loop(
      Animated.timing(diamondsRotate, { toValue: 1, duration: 10000, easing: Easing.linear, useNativeDriver: true })
    ).start();

    // sparkle twinkle
    Animated.loop(
      Animated.sequence([
        Animated.timing(sparklesOpacity, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(sparklesOpacity, { toValue: 0.25, duration: 900, useNativeDriver: true }),
      ])
    ).start();

    // hero shine sweep (slow, subtle)
    Animated.loop(
      Animated.sequence([
        Animated.timing(heroShine, { toValue: 1.2, duration: 2200, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.delay(1200),
        Animated.timing(heroShine, { toValue: -1, duration: 0, useNativeDriver: true }),
        Animated.delay(800),
      ])
    ).start();
  }, []);

  const playRipple = () => {
    rippleScale.setValue(0);
    rippleOpacity.setValue(0.35);
    Animated.parallel([
      Animated.timing(rippleScale, { toValue: 2.8, duration: 700, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(rippleOpacity, { toValue: 0, duration: 700, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    ]).start();
  };

  const handlePressIn = () => {
    Animated.spring(buttonScale, { toValue: 0.92, useNativeDriver: true }).start();
  };
  const handlePressOut = () => {
    Animated.spring(buttonScale, { toValue: 1, friction: 3, useNativeDriver: true }).start();
  };

  const diamondsDeg = diamondsRotate.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });

  return (
    <View style={{ flex: 1 }}>
      <StatusBar backgroundColor={COLORS.bg1} barStyle="dark-content" />
      <LinearGradient colors={[COLORS.bg1, COLORS.bg2, COLORS.bg1]} style={styles.container}>
        <SafeAreaView style={{ width: "100%", alignItems: "center", justifyContent: "center" }}>
          {/* Floating Image with Glowing Ring */}
          <Animated.View
            style={[
              styles.imageWrapper,
              { opacity: fadeAnim, transform: [{ scale: scaleAnim }, { scale: pulseAnim }, { translateY: floatY }] },
            ]}
          >
            <Animated.View style={[styles.imageGlow, { transform: [{ scale: glowAnim }] }]} />
            <Animated.View style={[styles.imageRing, { transform: [{ scale: ringAnim }] }]} />

            {/* hero image */}
            <Image source={require("../assets/landing1.png")} style={styles.image} resizeMode="contain" />

            {/* Hero shine sweep */}
            <Animated.View
              pointerEvents="none"
              style={[
                styles.heroShine,
                {
                  transform: [
                    {
                      translateX: heroShine.interpolate({
                        inputRange: [-1, 1.2],
                        outputRange: [-width * 0.9, width * 0.9],
                      }),
                    },
                    { rotate: "20deg" },
                  ],
                },
              ]}
            >
              <LinearGradient
                colors={["rgba(255,255,255,0)", "rgba(255,255,255,0.25)", "rgba(255,255,255,0)"]}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={{ flex: 1 }}
              />
            </Animated.View>

            {/* Twinkling sparkles */}
            {sparkles.map((s, idx) => (
              <Animated.View
                key={s.key}
                style={[
                  styles.sparkle,
                  {
                    left: s.left - width * 0.4,
                    top: s.top - width * 0.4,
                    opacity: sparklesOpacity,
                    transform: [{ scale: idx % 2 === 0 ? 1 : 0.8 }],
                  },
                ]}
              />
            ))}
          </Animated.View>

          {/* Text Content */}
          <Animated.Text style={[styles.title, { opacity: fadeAnim }]}>
            Find Trusted Technicians
          </Animated.Text>
          <Animated.Text style={[styles.description, { opacity: fadeAnim }]}>
            Get skilled and verified services with ease, only on XirfadZone{"\n"}Xilli Kasta, Xirfad Kasta
          </Animated.Text>

          {/* Pagination */}
          <View style={styles.pagination}>
            <Animated.View style={[styles.dotActive, { transform: [{ scale: glowAnim }] }]} />
            <View style={styles.dot} />
            <View style={styles.dot} />
          </View>

          {/* Button */}
          <Animated.View style={{ transform: [{ scale: buttonScale }], zIndex: 1 }}>
            <TouchableOpacity
              activeOpacity={0.9}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              onPress={() => {
                playRipple();
                navigation.navigate("Login");
              }}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
              style={{ overflow: "visible" }}
            >
              <LinearGradient colors={[COLORS.primary, COLORS.primaryAlt]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.buttonGradient}>
                <Text style={styles.buttonText}>Get Started</Text>
                <Animated.View style={{ transform: [{ translateX: chevronAnim }] }}>
                  <MaterialIcons name="arrow-forward-ios" size={18} color={COLORS.white} style={styles.icon} />
                </Animated.View>

                {/* Shimmer sweep overlay */}
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.shine,
                    {
                      transform: [
                        {
                          translateX: shineX.interpolate({
                            inputRange: [-1, 1.4],
                            outputRange: [-width * 0.8, width * 0.8],
                          }),
                        },
                        { rotate: "20deg" },
                      ],
                    },
                  ]}
                >
                  <LinearGradient
                    colors={["rgba(255,255,255,0)", "rgba(255,255,255,0.35)", "rgba(255,255,255,0)"]}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={{ flex: 1 }}
                  />
                </Animated.View>

                {/* Ripple burst */}
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.ripple,
                    {
                      opacity: rippleOpacity,
                      transform: [{ scale: rippleScale }],
                    },
                  ]}
                />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>

      {/* Overlay behind, no touch blocking */}
      <View style={styles.overlay} pointerEvents="none">
        <LinearGradient colors={["rgba(255, 255, 255, 0.8)", "rgba(255, 255, 255, 0)"]} style={styles.gradientSpot} />
        <Animated.View style={[styles.diamondContainer, { transform: [{ rotate: diamondsDeg }] }]}>
          <View style={styles.diamond} />
          <View style={styles.diamond} />
          <View style={styles.diamond} />
          <View style={styles.diamond} />
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    position: "relative",
  },
  imageWrapper: {
    marginBottom: 20,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  imageGlow: {
    position: "absolute",
    width: width * 0.8,
    height: width * 0.8,
    backgroundColor: COLORS.primary,
    borderRadius: width * 0.8,
    opacity: 0.1,
  },
  imageRing: {
    position: "absolute",
    width: width * 0.9,
    height: width * 0.9,
    borderRadius: width * 0.9,
    borderWidth: 3,
    borderColor: COLORS.primary,
    opacity: 0.2,
  },
  image: {
    width: width * 0.8,
    height: width * 0.8,
  },

  // hero shine overlay
  heroShine: {
    position: "absolute",
    top: -20,
    bottom: -20,
    width: 120,
    opacity: 0.7,
  },

  // tiny sparkles
  sparkle: {
    position: "absolute",
    width: 8,
    height: 8,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.9)",
    shadowColor: "#FFFFFF",
    shadowOpacity: 0.9,
    shadowRadius: 6,
  },

  title: {
    fontSize: 28,
    color: COLORS.title,
    textAlign: "center",
    marginBottom: 10,
    fontWeight: Platform.select({ ios: "800", android: "bold" }),
  },
  description: {
    fontSize: 16,
    color: COLORS.text,
    textAlign: "center",
    marginBottom: 30,
    paddingHorizontal: 20,
    lineHeight: 22,
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 30,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#CCC",
    marginHorizontal: 5,
  },
  dotActive: {
    width: 13,
    height: 13,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    marginHorizontal: 5,
    marginTop: -2,
  },

  buttonGradient: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 30,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    overflow: "hidden",
  },
  buttonText: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.white,
  },
  icon: {
    marginLeft: 10,
  },

  // CTA shimmer overlay
  shine: {
    position: "absolute",
    top: -10,
    bottom: -10,
    width: 80,
    opacity: 0.9,
  },

  // ripple burst
  ripple: {
    position: "absolute",
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.35)",
  },

  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    zIndex: -1,
  },
  gradientSpot: {
    position: "absolute",
    width: width * 1.5,
    height: width * 1.5,
    borderRadius: width * 0.75,
    top: height * 0.32,
    left: -width * 0.25,
    transform: [{ rotate: "45deg" }],
  },
  diamondContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: width * 0.8,
    position: "absolute",
    top: height * 0.5,
  },
  diamond: {
    width: 20,
    height: 20,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    transform: [{ rotate: "45deg" }],
    borderRadius: 2,
  },
});

export default LandingScreen;
