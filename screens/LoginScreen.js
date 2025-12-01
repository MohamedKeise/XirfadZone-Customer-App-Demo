import React, { useState, useRef, useEffect, memo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Image,
  ActivityIndicator,
  Platform,
  Animated,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather as Icon } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase/Config';

/* ---------- theme ---------- */
const COLORS = {
  bg: '#0b1220',
  white: '#fff',
  textDim: '#cfd3ff',
  glass: 'rgba(255,255,255,0.08)',
  glassEdge: 'rgba(255,255,255,0.24)',
  error: '#ff4d4f',
  primary: '#6c6ef8',
  primary2: '#8f94fb',
  accent: '#A56CFD',
  ink: '#1c2030',
};

const LoginScreen = () => {
  // original logic/state (unchanged)
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const navigation = useNavigation();

  const handleLogin = () => {
    let newErrors = {};
    if (!email) newErrors.email = "Email is required";
    if (!password) newErrors.password = "Password is required";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);

    signInWithEmailAndPassword(auth, email, password)
      .then(() => {
        setLoading(false);
        navigation.replace('MainApp');
      })
      .catch((error) => {
        console.log(error);
        setLoading(false);
        setErrors({ password: "Incorrect email or password" });
      });
  };

  /* ---------- UI animations ---------- */
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.96)).current;
  const btnScale = useRef(new Animated.Value(1)).current;
  const shimmerX = useRef(new Animated.Value(-1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(cardOpacity, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.spring(cardScale, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }),
    ]).start();

    // shimmering sweep over CTA
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerX, { toValue: 1.4, duration: 1700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.delay(900),
        Animated.timing(shimmerX, { toValue: -1, duration: 0, useNativeDriver: true }),
        Animated.delay(600),
      ])
    ).start();
  }, []);

  const inputFocus = (key) => {
    setErrors(prev => ({ ...prev, [key]: undefined }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.bg} barStyle="light-content" />

      {/* Animated mesh background */}
      <MeshBackground />

      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.navigate('Landing')} activeOpacity={0.9}>
          <Icon name="chevron-left" size={22} color={COLORS.white} />
        </TouchableOpacity>

        <View style={styles.accountRow}>
          <Text style={styles.haveAccount}>Don’t have an account?</Text>
          <TouchableOpacity style={styles.getStartedBtn} onPress={() => navigation.navigate('Signup')} activeOpacity={0.9}>
            <LinearGradient colors={[COLORS.primary, COLORS.primary2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.getStartedGrad}>
              <Text style={styles.getStartedText}>Get Started</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>

      {/* Brand */}
      <View style={styles.brandWrap}>
        <Icon name="shield" size={22} color={COLORS.white} />
        <Text style={styles.brand}>XirfadZone</Text>
      </View>
      <Text style={styles.tagline}>Connecting Skills, Empowering People</Text>

      {/* Card */}
      <Animated.View style={[styles.card, { opacity: cardOpacity, transform: [{ scale: cardScale }] }]}>
        <LinearGradient
          colors={['rgba(255,255,255,0.22)', 'rgba(255,255,255,0)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.cardTopShine}
        />
        <LinearGradient
          colors={['rgba(255,255,255,0.35)', 'rgba(255,255,255,0.08)', 'rgba(255,255,255,0.35)']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.cardEdge}
        />

        <Text style={styles.welcome}>Welcome Back</Text>
        <Text style={styles.sub}>Enter your details below</Text>

        {/* Email */}
        <FieldShell error={errors.email}>
          <View style={styles.inputRow}>
            <Icon name="mail" size={18} color="#fff" style={{ marginRight: 8 }} />
            <FloatingLabel label="Email Address" active={!!email} />
          </View>
          <TextInput
            value={email}
            onChangeText={(t) => setEmail(t)}
            onFocus={() => inputFocus('email')}
            placeholder="Email Address"
            placeholderTextColor="#cfd3ff88"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />
        </FieldShell>
        {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}

        {/* Password */}
        <FieldShell error={errors.password}>
          <View style={styles.inputRow}>
            <Icon name="lock" size={18} color="#fff" style={{ marginRight: 8 }} />
            <FloatingLabel label="Password" active={!!password} />
          </View>
          <View style={[styles.rowBetween, { marginTop: 2 }]}>
            <TextInput
              value={password}
              onChangeText={(t) => setPassword(t)}
              onFocus={() => inputFocus('password')}
              placeholder="Password"
              placeholderTextColor="#cfd3ff88"
              secureTextEntry={!isPasswordVisible}
              style={[styles.input, { flex: 1, paddingRight: 40 }]}
            />
            <TouchableOpacity style={styles.eyeBtn} onPress={() => setIsPasswordVisible(!isPasswordVisible)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Icon name={isPasswordVisible ? 'eye' : 'eye-off'} size={20} color="#cfd3ffcc" />
            </TouchableOpacity>
          </View>
        </FieldShell>
        {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}

        {/* CTA */}
        <Animated.View style={{ transform: [{ scale: btnScale }], marginTop: 10 }}>
          <TouchableOpacity
            activeOpacity={0.9}
            disabled={loading}
            onPress={handleLogin}
            onPressIn={() => Animated.spring(btnScale, { toValue: 0.96, useNativeDriver: true }).start()}
            onPressOut={() => Animated.spring(btnScale, { toValue: 1, useNativeDriver: true }).start()}
            style={styles.signInBtn}
          >
            <LinearGradient colors={[COLORS.primary, COLORS.accent, COLORS.primary2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.signInGrad}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.signInText}>Sign in</Text>}

              {/* Shimmer sweep */}
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.shine,
                  {
                    transform: [
                      {
                        translateX: shimmerX.interpolate({
                          inputRange: [-1, 1.4],
                          outputRange: [-220, 220],
                        }),
                      },
                      { rotate: '20deg' },
                    ],
                  },
                ]}
              >
                <LinearGradient colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.35)', 'rgba(255,255,255,0)']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={{ flex: 1 }} />
              </Animated.View>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        <TouchableOpacity activeOpacity={0.8}>
          <Text style={styles.forgot}>Forgot your password?</Text>
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.dividerRow}>
          <View style={styles.line} />
          <Text style={styles.or}>Or sign in with</Text>
          <View style={styles.line} />
        </View>

        {/* Social */}
        <TouchableOpacity style={styles.googleBtn} activeOpacity={0.9}>
          <Image source={require('../assets/Google.png')} style={styles.socialIcon} />
          <Text style={styles.googleText}>Sign in with Google</Text>
        </TouchableOpacity>

        <View style={styles.socialRow}>
          <TouchableOpacity style={styles.socialBtn} activeOpacity={0.9}>
            <Image source={require('../assets/Apple.png')} style={styles.socialIcon} />
            <Text style={styles.socialText}>Apple</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.socialBtn} activeOpacity={0.9}>
            <Image source={require('../assets/Facebook.png')} style={styles.socialIcon} />
            <Text style={styles.socialText}>Facebook</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
};

/* ---------- pretty background ---------- */
const MeshBackground = memo(() => {
  const a1x = useRef(new Animated.Value(0)).current;
  const a1y = useRef(new Animated.Value(0)).current;
  const a2x = useRef(new Animated.Value(0)).current;
  const a2y = useRef(new Animated.Value(0)).current;
  const a3x = useRef(new Animated.Value(0)).current;
  const a3y = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = (v, r, d) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(v, { toValue: r, duration: d, useNativeDriver: true }),
          Animated.timing(v, { toValue: -r, duration: d, useNativeDriver: true }),
          Animated.timing(v, { toValue: 0, duration: d / 2, useNativeDriver: true }),
        ])
      ).start();
    };
    loop(a1x, 18, 9000); loop(a1y, 10, 11000);
    loop(a2x, 22, 12000); loop(a2y, 14, 10000);
    loop(a3x, 16, 8000); loop(a3y, 18, 13000);
  }, []);

  return (
    <View pointerEvents="none" style={styles.meshWrap}>
      <Animated.View style={[styles.blob, styles.blob1, { transform: [{ translateX: a1x }, { translateY: a1y }] }]}>
        <LinearGradient colors={['#7c3aed', '#22d3ee']} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={{ flex: 1 }} />
      </Animated.View>
      <Animated.View style={[styles.blob, styles.blob2, { transform: [{ translateX: a2x }, { translateY: a2y }] }]}>
        <LinearGradient colors={['#10b981', '#60a5fa']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1 }} />
      </Animated.View>
      <Animated.View style={[styles.blob, styles.blob3, { transform: [{ translateX: a3x }, { translateY: a3y }] }]}>
        <LinearGradient colors={['#f472b6', '#a78bfa']} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={{ flex: 1 }} />
      </Animated.View>

      {/* vignettes */}
      <LinearGradient colors={['rgba(11,18,32,0.85)', 'rgba(11,18,32,0.25)', 'rgba(11,18,32,0.85)']} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={styles.vignetteV} />
      <LinearGradient colors={['rgba(11,18,32,0.85)', 'rgba(11,18,32,0.15)', 'rgba(11,18,32,0.85)']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.vignetteH} />
    </View>
  );
});

/* ---------- shells ---------- */
const FieldShell = ({ children, error }) => (
  <View style={{ marginTop: 12 }}>
    <LinearGradient
      colors={['rgba(255,255,255,0.12)', 'rgba(255,255,255,0.12)']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ borderRadius: 14, padding: 1.5 }}
    >
      <View style={[styles.shell, error && { borderColor: COLORS.error }]}>
        {children}
      </View>
    </LinearGradient>
  </View>
);

const FloatingLabel = ({ label, active }) => (
  <Text style={[styles.floatingLabel, active ? { opacity: 1, transform: [{ translateY: 0 }, { scale: 0.96 }] } : {}]}>
    {label}
  </Text>
);

/* ---------- styles ---------- */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, paddingHorizontal: 16, paddingTop: 30 },
  /* mesh */
  meshWrap: { position: 'absolute', inset: 0, overflow: 'hidden' },
  blob: { position: 'absolute', borderRadius: 999, opacity: 0.55, overflow: 'hidden', ...Platform.select({ android: { elevation: 1 } }) },
  blob1: { width: 360, height: 360, top: -80, left: -80 },
  blob2: { width: 300, height: 300, bottom: -70, right: -60 },
  blob3: { width: 420, height: 420, top: 220, right: -120 },
  vignetteV: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  vignetteH: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },

  /* top bar */
  topBar: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  backBtn: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' },
  accountRow: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center' },
  haveAccount: { color: COLORS.textDim, fontSize: 12, marginRight: 8 },
  getStartedBtn: { borderRadius: 999, overflow: 'hidden' },
  getStartedGrad: { paddingHorizontal: 14, paddingVertical: 8, alignItems: 'center', justifyContent: 'center' },
  getStartedText: { color: '#fff', fontSize: 12, fontWeight: '800', letterSpacing: 0.3 },

  /* brand */
  brandWrap: { flexDirection: 'row', alignItems: 'center', marginTop: 18, alignSelf: 'center' },
  brand: { color: COLORS.white, fontSize: 26, fontWeight: '900', marginLeft: 8, letterSpacing: 0.4 },
  tagline: { color: COLORS.textDim, fontSize: 13, textAlign: 'center', marginTop: 4 },

  /* card */
  card: {
    marginTop: 18,
    borderRadius: 20,
    backgroundColor: Platform.select({ ios: 'rgba(255,255,255,0.06)', android: 'rgba(255,255,255,0.12)' }),
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    padding: 16,
    shadowColor: '#111',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.25,
    shadowRadius: 32,
    ...Platform.select({ android: { elevation: 16 } }),
  },
  cardTopShine: { position: 'absolute', top: 0, left: 10, right: 10, height: 14, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  cardEdge: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, borderRadius: 20, opacity: Platform.select({ ios: 0.35, android: 0.45 }) },

  welcome: { color: COLORS.white, fontSize: 22, fontWeight: '900', textAlign: 'center' },
  sub: { color: COLORS.textDim, fontSize: 13, textAlign: 'center', marginBottom: 8, marginTop: 2 },

  /* inputs */
  shell: {
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: COLORS.glassEdge,
    backgroundColor: COLORS.glass,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 8,
  },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  floatingLabel: { fontSize: 12, color: COLORS.textDim, marginBottom: 2, opacity: 0.85, transform: [{ translateY: 8 }, { scale: 1 }] },
  input: { color: COLORS.white, fontSize: 16, paddingVertical: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center' },
  eyeBtn: { position: 'absolute', right: 0, padding: 8 },

  errorText: { color: COLORS.error, fontSize: 12, marginTop: 6, marginLeft: 2 },

  /* CTA */
  signInBtn: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    ...Platform.select({ android: { elevation: 8 } }),
  },
  signInGrad: { height: 54, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  signInText: { color: '#fff', fontSize: 17, fontWeight: '900', letterSpacing: 0.4 },
  shine: { position: 'absolute', top: -12, bottom: -12, width: 90, opacity: 0.85 },

  forgot: { color: COLORS.textDim, fontSize: 12.5, textAlign: 'center', marginTop: 12, textDecorationLine: 'underline' },

  /* divider */
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 14, justifyContent: 'center' },
  line: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.18)' },
  or: { marginHorizontal: 10, color: COLORS.textDim, fontSize: 12.5 },

  /* socials */
  googleBtn: {
    flexDirection: 'row',
    height: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
    marginBottom: 10,
  },
  socialRow: { flexDirection: 'row', justifyContent: 'space-between' },
  socialBtn: {
    flexDirection: 'row',
    flex: 1,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
    marginHorizontal: 4,
  },
  socialIcon: { width: 26, height: 26, resizeMode: 'contain', marginRight: 8 },
  googleText: { fontSize: 14.5, color: '#3a3a54', fontWeight: '800' },
  socialText: { fontSize: 13.5, color: '#3a3a54', fontWeight: '700' },
});

export default LoginScreen;
