import React, { useState, useEffect, useRef, memo } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Animated,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Modal,
  StatusBar,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { FontAwesome, AntDesign, Feather, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import PhoneInput from "react-native-phone-input";
import { auth, db } from "../firebase/Config";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { setDoc, doc, serverTimestamp } from "firebase/firestore";

/* ---------------- theme ---------------- */
const COLORS = {
  bg: "#0b1220", // deep night
  white: "#fff",
  textDim: "#cfd3ff",
  error: "#ff4d4f",
  success: "#4BB543",
  gold: "#FFD700",
  glass: "rgba(255,255,255,0.08)",
  glassEdge: "rgba(255,255,255,0.24)",
  primary: "#5e60b7",
};

const STRENGTH_COLORS = ["#ff4d4f", "#ff7a45", "#ffa940", "#52c41a", "#2ecc71"];
const STRENGTH_META = [
  { label: "Too weak", color: STRENGTH_COLORS[0] },
  { label: "Weak",     color: STRENGTH_COLORS[1] },
  { label: "Okay",     color: STRENGTH_COLORS[2] },
  { label: "Strong",   color: STRENGTH_COLORS[3] },
  { label: "Great",    color: STRENGTH_COLORS[4] },
];

/* ---------------- main ---------------- */
const SignupScreen = ({ navigation }) => {
  // form
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName]   = useState("");
  const [username, setUsername]   = useState("");
  const [email, setEmail]         = useState("");
  const [phone, setPhone]         = useState("");
  const [location, setLocation]   = useState("");
  const [password, setPassword]   = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // ui state
  const [secureText, setSecureText] = useState(true);
  const [confirmSecureText, setConfirmSecureText] = useState(true);
  const [loading, setLoading] = useState(false);
  const [successModal, setSuccessModal] = useState(false);
  const [emailExistsModal, setEmailExistsModal] = useState(false);
  const [errors, setErrors] = useState({});
  const [focusKey, setFocusKey] = useState(null);

  // ✅ Terms & Privacy (JS-safe)
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsError, setTermsError] = useState(null);
  const [tpVisible, setTpVisible] = useState(false);
  const [tpTab, setTpTab] = useState("terms"); // "terms" | "privacy"
  const tpScale = useRef(new Animated.Value(0.9)).current;
  const tpOpacity = useRef(new Animated.Value(0)).current;

  // anims
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardScale   = useRef(new Animated.Value(0.96)).current;
  const cardShake   = useRef(new Animated.Value(0)).current;
  const shineX      = useRef(new Animated.Value(-1)).current;
  const btnScale    = useRef(new Animated.Value(1)).current;

  // success modal anims
  const modalScale   = useRef(new Animated.Value(0.85)).current;
  const modalOpacity = useRef(new Animated.Value(0)).current;

  // progress bar anim
  const [trackW, setTrackW] = useState(0);
  const fillW = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(cardOpacity, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.spring(cardScale, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }),
    ]).start();

    // CTA shimmer loop
    Animated.loop(
      Animated.sequence([
        Animated.timing(shineX, { toValue: 1.4, duration: 1600, useNativeDriver: true }),
        Animated.delay(900),
        Animated.timing(shineX, { toValue: -1, duration: 0, useNativeDriver: true }),
        Animated.delay(600),
      ])
    ).start();
  }, []);

  const runShake = () => {
    cardShake.setValue(0);
    Animated.sequence([
      Animated.timing(cardShake, { toValue: 1, duration: 60, useNativeDriver: true }),
      Animated.timing(cardShake, { toValue: -1, duration: 60, useNativeDriver: true }),
      Animated.timing(cardShake, { toValue: 1, duration: 60, useNativeDriver: true }),
      Animated.timing(cardShake, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const openSuccess = () => {
    setSuccessModal(true);
    modalScale.setValue(0.85);
    modalOpacity.setValue(0);
    Animated.parallel([
      Animated.spring(modalScale, { toValue: 1, friction: 6, tension: 80, useNativeDriver: true }),
      Animated.timing(modalOpacity, { toValue: 1, duration: 220, useNativeDriver: true }),
    ]).start();
  };

  // ✅ open/close Terms & Privacy modal with animation
  const openTP = (tab = "terms") => {
    setTpTab(tab);
    setTpVisible(true);
    tpScale.setValue(0.9);
    tpOpacity.setValue(0);
    Animated.parallel([
      Animated.spring(tpScale, { toValue: 1, friction: 7, tension: 90, useNativeDriver: true }),
      Animated.timing(tpOpacity, { toValue: 1, duration: 220, useNativeDriver: true }),
    ]).start();
  };
  const closeTP = () => {
    Animated.parallel([
      Animated.timing(tpOpacity, { toValue: 0, duration: 160, useNativeDriver: true }),
      Animated.spring(tpScale, { toValue: 0.92, useNativeDriver: true }),
    ]).start(({ finished }) => finished && setTpVisible(false));
  };

  // strength score 0..4
  const passwordScore = (() => {
    let s = 0;
    if (password.length >= 8) s++;
    if (/[A-Z]/.test(password)) s++;
    if (/[a-z]/.test(password)) s++;
    if (/\d/.test(password)) s++;
    if (/[^A-Za-z0-9]/.test(password)) s++;
    return Math.min(s, 4);
  })();
  const strengthMeta = STRENGTH_META[passwordScore];
  const segmentsFilled = password.length ? passwordScore + 1 : 0;

  // rules checklist
  const rules = [
    { key: "len",  ok: password.length >= 8,                                label: "8+ chars" },
    { key: "case", ok: /[A-Z]/.test(password) && /[a-z]/.test(password),    label: "Aa mix" },
    { key: "num",  ok: /\d/.test(password),                                 label: "Number" },
    { key: "sym",  ok: /[^A-Za-z0-9]/.test(password),                       label: "Symbol" },
  ];

  // form progress (filled fields out of 8)
  const filledCount = [firstName,lastName,username,email,phone,location,password,confirmPassword].filter(Boolean).length;
  const progress = trackW ? (filledCount / 8) * trackW : 0;
  useEffect(() => {
    Animated.timing(fillW, { toValue: progress, duration: 300, useNativeDriver: false }).start();
  }, [progress, trackW]);

  const handleSignup = async () => {
    if (loading) return;

    // ✅ gate on terms
    if (!termsAccepted) {
      setTermsError("Please accept the Terms and Privacy Policy to continue.");
      runShake();
      return;
    } else {
      setTermsError(null);
    }

    const trimmedEmail = email.trim();
    const trimmedUsername = username.trim();

    let newErrors = {};
    if (!firstName) newErrors.firstName = "First name is required";
    if (!lastName) newErrors.lastName = "Last name is required";
    if (!trimmedUsername) newErrors.username = "Username is required";
    if (!trimmedEmail) newErrors.email = "Email is required";
    else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(trimmedEmail)) newErrors.email = "Enter a valid email address";
    }
    if (!phone) newErrors.phone = "Phone number is required";
    if (phone && phone.replace(/\D/g, "").length < 7) newErrors.phone = "Enter a valid phone number";
    if (!location) newErrors.location = "Location is required";
    if (!password) newErrors.password = "Password is required";
    if (!confirmPassword) newErrors.confirmPassword = "Confirm your password";
    if (password && confirmPassword && password !== confirmPassword) newErrors.confirmPassword = "Passwords do not match";

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      runShake();
      return;
    }

    try {
      setLoading(true);
      const userCredential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
      const userId = userCredential.user.uid;

      await setDoc(doc(db, "customers", userId), {
        firstName,
        lastName,
        username: trimmedUsername,
        email: trimmedEmail.toLowerCase(),
        phone,
        location,
        createdAt: serverTimestamp(),
        role: "customer",
        acceptedPoliciesAt: new Date().toISOString(), // ✅ record consent locally in user doc
      });

      openSuccess();
    } catch (error) {
      console.log(error);
      if (error?.code === "auth/email-already-in-use") setEmailExistsModal(true);
    } finally {
      setLoading(false);
    }
  };

  const shakeTranslate = cardShake.interpolate({ inputRange: [-1, 1], outputRange: [-6, 6] });

  return (
    <View style={styles.screen}>
      <StatusBar backgroundColor={"#0b1220"} barStyle="light-content" />

      {/* NEW animated mesh gradient background */}
      <MeshBackground />

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Card */}
          <Animated.View
            style={[
              styles.card,
              { opacity: cardOpacity, transform: [{ scale: cardScale }, { translateX: shakeTranslate }] },
            ]}
          >
            {/* subtle top shine + ring */}
            <LinearGradient
              colors={["rgba(255,255,255,0.22)", "rgba(255,255,255,0)"]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.topShine}
            />
            <LinearGradient
              colors={["rgba(255,255,255,0.35)", "rgba(255,255,255,0.08)", "rgba(255,255,255,0.35)"]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.edgeLight}
            />

            {/* Brand */}
            <View style={styles.brandRow}>
              <Ionicons name="shield-checkmark" size={24} color={COLORS.white} />
              <Text style={styles.title}>XirfadZone</Text>
            </View>
            <Text style={styles.subtitle}>Join and find the best technicians!</Text>

            {/* Progress */}
            <View style={styles.progressWrap} onLayout={(e) => setTrackW(e.nativeEvent.layout.width)}>
              <View style={styles.progressTrack} />
              <Animated.View style={[styles.progressFill, { width: fillW }]} />
            </View>
            <Text style={styles.progressText}>{Math.round((filledCount / 8) * 100)}% complete</Text>

            {/* Fields */}
            <Field
              label="First Name"
              icon={<MaterialIcons name="person-outline" size={18} color={COLORS.white} />}
              value={firstName}
              onChangeText={(t) => { setFirstName(t); setErrors((p) => ({ ...p, firstName: undefined })); }}
              error={errors.firstName}
              focused={focusKey === "firstName"}
              onFocus={() => setFocusKey("firstName")}
              onBlur={() => setFocusKey(null)}
            />
            <Field
              label="Last Name"
              icon={<MaterialIcons name="person-outline" size={18} color={COLORS.white} />}
              value={lastName}
              onChangeText={(t) => { setLastName(t); setErrors((p) => ({ ...p, lastName: undefined })); }}
              error={errors.lastName}
              focused={focusKey === "lastName"}
              onFocus={() => setFocusKey("lastName")}
              onBlur={() => setFocusKey(null)}
            />
            <Field
              label="Username"
              icon={<Feather name="at-sign" size={18} color={COLORS.white} />}
              autoCapitalize="none"
              value={username}
              onChangeText={(t) => { setUsername(t); setErrors((p) => ({ ...p, username: undefined })); }}
              error={errors.username}
              focused={focusKey === "username"}
              onFocus={() => setFocusKey("username")}
              onBlur={() => setFocusKey(null)}
            />
            <Field
              label="Email"
              icon={<Feather name="mail" size={18} color={COLORS.white} />}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={(t) => { setEmail(t); setErrors((p) => ({ ...p, email: undefined })); }}
              error={errors.email}
              focused={focusKey === "email"}
              onFocus={() => setFocusKey("email")}
              onBlur={() => setFocusKey(null)}
            />

            {/* Phone */}
            <FieldShell error={errors.phone} focused={focusKey === "phone"}>
              <View style={styles.inputBody}>
                <Text style={styles.smallLabel}>Phone</Text>
                <View style={styles.inputRow}>
                  <Ionicons name="call-outline" size={18} color={COLORS.white} style={{ marginRight: 8 }} />
                  <PhoneInput
                    ref={null}
                    style={styles.phoneInput}
                    textStyle={{ color: COLORS.white, fontSize: 16 }}
                    flagStyle={{ width: 30, height: 20 }}
                    initialCountry="so"
                    textProps={{
                      placeholder: "Phone Number",
                      placeholderTextColor: COLORS.textDim,
                      value: phone,
                      onFocus: () => setFocusKey("phone"),
                      onBlur: () => setFocusKey(null),
                      onChangeText: (t) => { setPhone(t); setErrors((p) => ({ ...p, phone: undefined })); },
                    }}
                  />
                </View>
              </View>
            </FieldShell>
            {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}

            <Field
              label="Location"
              icon={<Ionicons name="location-outline" size={18} color={COLORS.white} />}
              value={location}
              onChangeText={(t) => { setLocation(t); setErrors((p) => ({ ...p, location: undefined })); }}
              error={errors.location}
              focused={focusKey === "location"}
              onFocus={() => setFocusKey("location")}
              onBlur={() => setFocusKey(null)}
            />

            {/* Password */}
            <FieldShell error={errors.password} focused={focusKey === "password"}>
              <View style={styles.inputBody}>
                <FloatingLabel label="Password" active={focusKey === "password" || !!password} />
                <View style={styles.inputRow}>
                  <Feather name="lock" size={18} color={COLORS.white} style={{ marginRight: 8 }} />
                  <TextInput
                    style={styles.textInputPlain}
                    placeholder="Minimum 8 characters"
                    secureTextEntry={secureText}
                    placeholderTextColor={COLORS.textDim}
                    value={password}
                    onChangeText={(t) => { setPassword(t); setErrors((p) => ({ ...p, password: undefined })); }}
                    onFocus={() => setFocusKey("password")}
                    onBlur={() => setFocusKey(null)}
                  />
                  <TouchableOpacity onPress={() => setSecureText(!secureText)}>
                    <Feather name={secureText ? "eye-off" : "eye"} size={20} color={COLORS.white} />
                  </TouchableOpacity>
                </View>

                {/* strength meter */}
                <View style={styles.strengthWrap}>
                  <View style={styles.strengthMeter}>
                    {Array.from({ length: 5 }).map((_, i) => {
                      const filled = i < segmentsFilled;
                      return (
                        <View
                          key={`seg-${i}`}
                          style={[
                            styles.strengthSegment,
                            i < 4 && { marginRight: 6 },
                            filled
                              ? { backgroundColor: STRENGTH_COLORS[i], opacity: 1 }
                              : { backgroundColor: "rgba(255,255,255,0.18)", opacity: 1 },
                          ]}
                        />
                      );
                    })}
                  </View>

                  {!!password.length && (
                    <View style={[styles.strengthPill, { backgroundColor: `${strengthMeta.color}26`, borderColor: strengthMeta.color }]}>
                      <View style={[styles.strengthDot, { backgroundColor: strengthMeta.color }]} />
                      <Text style={[styles.strengthPillText, { color: strengthMeta.color }]}>{strengthMeta.label}</Text>
                    </View>
                  )}

                  <View style={styles.rulesRow}>
                    {rules.map((r) => (
                      <View key={r.key} style={[styles.ruleChip, { opacity: r.ok ? 1 : 0.75 }]}>
                        <Feather
                          name={r.ok ? "check-circle" : "x-circle"}
                          size={14}
                          color={r.ok ? STRENGTH_COLORS[3] : "rgba(255,255,255,0.5)"}
                        />
                        <Text style={styles.ruleText}>{r.label}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            </FieldShell>
            {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}

            {/* Confirm Password */}
            <FieldShell error={errors.confirmPassword} focused={focusKey === "confirmPassword"}>
              <View style={styles.inputBody}>
                <FloatingLabel label="Confirm Password" active={focusKey === "confirmPassword" || !!confirmPassword} />
                <View style={styles.inputRow}>
                  <Feather name="lock" size={18} color={COLORS.white} style={{ marginRight: 8 }} />
                  <TextInput
                    style={styles.textInputPlain}
                    placeholder="Re-type your password"
                    secureTextEntry={confirmSecureText}
                    placeholderTextColor={COLORS.textDim}
                    value={confirmPassword}
                    onChangeText={(t) => { setConfirmPassword(t); setErrors((p) => ({ ...p, confirmPassword: undefined })); }}
                    onFocus={() => setFocusKey("confirmPassword")}
                    onBlur={() => setFocusKey(null)}
                  />
                  <TouchableOpacity onPress={() => setConfirmSecureText(!confirmSecureText)}>
                    <Feather name={confirmSecureText ? "eye-off" : "eye"} size={20} color={COLORS.white} />
                  </TouchableOpacity>
                </View>
              </View>
            </FieldShell>
            {errors.confirmPassword && <Text style={styles.errorText}>{errors.confirmPassword}</Text>}

            {/* ✅ Terms acceptance row */}
            <View style={styles.termsRow}>
              <TouchableOpacity
                accessibilityRole="checkbox"
                accessibilityState={{ checked: termsAccepted }}
                onPress={() => {
                  setTermsAccepted((v) => !v);
                  setTermsError(null);
                }}
                style={styles.checkbox}
                activeOpacity={0.8}
              >
                {termsAccepted ? (
                  <Feather name="check-square" size={20} color={COLORS.primary} />
                ) : (
                  <Feather name="square" size={20} color="rgba(255,255,255,0.8)" />
                )}
              </TouchableOpacity>

              <Text style={styles.termsLabel}>
                I agree to the{" "}
                <Text style={styles.linkText} onPress={() => openTP("terms")}>Terms</Text>
                {" "}and{" "}
                <Text style={styles.linkText} onPress={() => openTP("privacy")}>Privacy Policy</Text>.
              </Text>
            </View>
            {termsError ? <Text style={[styles.errorText, { marginTop: 2 }]}>{termsError}</Text> : null}

            {/* CTA */}
            <Animated.View style={{ transform: [{ scale: btnScale }], marginTop: 6 }}>
              <TouchableOpacity
                activeOpacity={termsAccepted ? 0.9 : 1}
                onPress={handleSignup}
                disabled={loading || !termsAccepted}
                onPressIn={() => termsAccepted && Animated.spring(btnScale, { toValue: 0.96, useNativeDriver: true }).start()}
                onPressOut={() => termsAccepted && Animated.spring(btnScale, { toValue: 1, useNativeDriver: true }).start()}
                accessibilityRole="button"
                accessibilityLabel="Create account"
                style={[styles.signupButton, !termsAccepted && { opacity: 0.6 }]}
              >
                <LinearGradient colors={["#6c6ef8", "#8f94fb"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.gradientButton}>
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.signupText}>Create Account</Text>}

                  {/* shimmer */}
                  <Animated.View
                    pointerEvents="none"
                    style={[
                      styles.shine,
                      {
                        transform: [
                          {
                            translateX: shineX.interpolate({
                              inputRange: [-1, 1.4],
                              outputRange: [-220, 220],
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
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            {/* Inline hint */}
            <Text style={styles.termsText}>
              By continuing, you agree to our{" "}
              <Text style={styles.linkText} onPress={() => openTP("terms")}>Terms</Text> and{" "}
              <Text style={styles.linkText} onPress={() => openTP("privacy")}>Privacy Policy</Text>.
            </Text>

            {/* Login link */}
            <TouchableOpacity onPress={() => navigation.navigate("Login")} style={{ marginTop: 14 }}>
              <Text style={styles.loginText}>
                Already have an account? <Text style={styles.loginLink}>Log in</Text>
              </Text>
            </TouchableOpacity>

            {/* Social (responsive grid) */}
            <Text style={styles.orText}>or continue with</Text>
            <View style={styles.socialGrid}>
              <SocialChip onPress={() => {}} bg="rgba(255,255,255,0.1)">
                <FontAwesome name="facebook" size={18} color="#4267B2" />
                <Text style={styles.socialText}>Facebook</Text>
              </SocialChip>
              <SocialChip onPress={() => {}} bg="rgba(255,255,255,0.1)">
                <Ionicons name="logo-apple" size={18} color={COLORS.white} />
                <Text style={styles.socialText}>Apple</Text>
              </SocialChip>
              <SocialChip onPress={() => {}} bg="rgba(255,255,255,0.1)">
                <AntDesign name="google" size={18} color="#DB4437" />
                <Text style={styles.socialText}>Google</Text>
              </SocialChip>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Success Modal */}
      <Modal visible={successModal} transparent animationType="none">
        <View style={styles.modalContainer}>
          <Animated.View style={[styles.successModalContent, { transform: [{ scale: modalScale }], opacity: modalOpacity }]}>
            <View style={styles.successIconWrapper}>
              <Feather name="check-circle" size={60} color={COLORS.success} />
            </View>
            <Text style={styles.successModalTitle}>Success!</Text>
            <Text style={styles.successModalText}>Your account has been created successfully.</Text>
            <TouchableOpacity
              style={styles.successModalButton}
              onPress={() => {
                setSuccessModal(false);
                navigation.navigate("Login");
              }}
            >
              <LinearGradient colors={["#5e60b7", "#7c5fff", "#6a5acd"]} style={styles.successGradient}>
                <Text style={styles.successModalButtonText}>Go to Login</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>

      {/* Email Exists Modal */}
      <Modal visible={emailExistsModal} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.semiTransparentModal}>
            <Text style={styles.modalText}>This email is already registered!</Text>
            <TouchableOpacity style={styles.modalButton} onPress={() => setEmailExistsModal(false)}>
              <Text style={styles.modalButtonText}>Try Another Email</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ✅ Terms & Privacy Modal */}
      <Modal visible={tpVisible} transparent animationType="none" onRequestClose={closeTP}>
        <View style={styles.tpBackdrop}>
          <Animated.View style={[styles.tpCard, { transform: [{ scale: tpScale }], opacity: tpOpacity }]}>
            {/* drag handle */}
            <View style={styles.tpHandle} />
            {/* header */}
            <View style={styles.tpHeader}>
              <Ionicons name="document-text-outline" size={22} color={COLORS.white} />
              <Text style={styles.tpTitle}>Policies</Text>
              <TouchableOpacity onPress={closeTP} style={styles.tpClose}>
                <Feather name="x" size={20} color={COLORS.white} />
              </TouchableOpacity>
            </View>

            {/* tabs */}
            <View style={styles.tpTabs}>
              <TabButton active={tpTab === "terms"} onPress={() => setTpTab("terms")} label="Terms" />
              <TabButton active={tpTab === "privacy"} onPress={() => setTpTab("privacy")} label="Privacy" />
            </View>

            {/* content */}
            <ScrollView
              style={styles.tpScroll}
              contentContainerStyle={{ paddingBottom: 18 }}
              showsVerticalScrollIndicator={false}
            >
              {tpTab === "terms" ? <TermsContent /> : <PrivacyContent />}
            </ScrollView>

            {/* footer accept */}
            <TouchableOpacity
              onPress={() => {
                setTermsAccepted(true);
                setTermsError(null);
                closeTP();
              }}
              activeOpacity={0.9}
              style={styles.tpAccept}
            >
              <LinearGradient colors={["#6c6ef8", "#8f94fb"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.tpAcceptGrad}>
                <Feather name="check" size={18} color="#fff" />
                <Text style={styles.tpAcceptText}>I Agree</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
};

/* ---------------- NEW: Terms/Privacy tab button & content ---------------- */
const TabButton = ({ active, onPress, label }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={[styles.tabBtn, active && styles.tabBtnActive]}>
    <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
  </TouchableOpacity>
);

const TermsContent = () => (
  <View>
    <Section title="1. Agreement to Terms">
      By creating an account on XirfadZone, you confirm that you are at least 16 years old and capable of entering into a binding agreement.
    </Section>
    <Section title="2. Use of the Service">
      You agree not to misuse the platform, attempt to disrupt the service, or impersonate another person. We may suspend accounts that violate these terms.
    </Section>
    <Section title="3. User Content">
      You retain ownership of the content you submit but grant XirfadZone a limited license to host, display, and transmit it for the purpose of providing the service.
    </Section>
    <Section title="4. Payments & Bookings">
      Any payments or bookings facilitated through XirfadZone are subject to the policies of our payment providers and local regulations.
    </Section>
    <Section title="5. Termination">
      We may suspend or terminate your access if you breach these terms or use the platform in a way that causes risk or legal exposure.
    </Section>
  </View>
);

const PrivacyContent = () => (
  <View>
    <Section title="1. Data We Collect">
      We collect account details (name, email, phone), device info, and usage analytics to operate and improve the service.
    </Section>
    <Section title="2. How We Use Data">
      Your data helps us verify identities, personalize your experience, prevent fraud, and communicate important updates.
    </Section>
    <Section title="3. Sharing">
      We do not sell your data. We may share limited data with service providers (e.g., authentication, analytics) under strict agreements.
    </Section>
    <Section title="4. Security">
      We apply administrative and technical safeguards. No method of transmission is 100% secure, but we continuously improve our defenses.
    </Section>
    <Section title="5. Your Choices">
      You can access or delete your account data by contacting support. Some data may be retained to comply with law or prevent abuse.
    </Section>
  </View>
);

const Section = ({ title, children }) => (
  <View style={{ marginBottom: 14 }}>
    <Text style={styles.secTitle}>{title}</Text>
    <Text style={styles.secText}>{children}</Text>
  </View>
);

/* ---------------- animated mesh gradient background ---------------- */
const MeshBackground = memo(() => {
  // three floating blobs
  const a1x = useRef(new Animated.Value(0)).current;
  const a1y = useRef(new Animated.Value(0)).current;
  const a2x = useRef(new Animated.Value(0)).current;
  const a2y = useRef(new Animated.Value(0)).current;
  const a3x = useRef(new Animated.Value(0)).current;
  const a3y = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = (val, range, duration) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(val, { toValue:  range,  duration: duration,       useNativeDriver: true }),
          Animated.timing(val, { toValue: -range,  duration: duration,       useNativeDriver: true }),
          Animated.timing(val, { toValue:  0,      duration: duration / 2,   useNativeDriver: true }),
        ])
      ).start();
    };

    loop(a1x, 18, 9000);  loop(a1y, 10, 11000);
    loop(a2x, 22, 12000); loop(a2y, 14, 10000);
    loop(a3x, 16, 8000);  loop(a3y, 18, 13000);
  }, []);

  return (
    <View pointerEvents="none" style={styles.meshWrap}>
      {/* blob 1 */}
      <Animated.View style={[styles.blob, styles.blob1, { transform: [{ translateX: a1x }, { translateY: a1y }] }]}>
        <LinearGradient
          colors={["#7c3aed", "#22d3ee"]} // violet -> cyan
          start={{ x: 0, y: 1 }}
          end={{ x: 1, y: 0 }}
          style={styles.blobGrad}
        />
      </Animated.View>

      {/* blob 2 */}
      <Animated.View style={[styles.blob, styles.blob2, { transform: [{ translateX: a2x }, { translateY: a2y }] }]}>
        <LinearGradient
          colors={["#10b981", "#60a5fa"]} // emerald -> blue
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.blobGrad}
        />
      </Animated.View>

      {/* blob 3 */}
      <Animated.View style={[styles.blob, styles.blob3, { transform: [{ translateX: a3x }, { translateY: a3y }] }]}>
        <LinearGradient
          colors={["#f472b6", "#a78bfa"]} // pink -> soft violet
          start={{ x: 1, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.blobGrad}
        />
      </Animated.View>

      {/* vertical vignette */}
      <LinearGradient
        pointerEvents="none"
        colors={["rgba(11,18,32,0.85)", "rgba(11,18,32,0.25)", "rgba(11,18,32,0.85)"]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.vignetteV}
      />
      {/* horizontal vignette */}
      <LinearGradient
        pointerEvents="none"
        colors={["rgba(11,18,32,0.85)", "rgba(11,18,32,0.15)", "rgba(11,18,32,0.85)"]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.vignetteH}
      />
    </View>
  );
});

/* ---------------- reusable field shells ---------------- */
const FieldShell = memo(({ children, error, focused }) => {
  const focusAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(focusAnim, {
      toValue: focused ? 1 : 0,
      duration: focused ? 220 : 180,
      useNativeDriver: false,
    }).start();
  }, [focused]);

  const borderWidth = focusAnim.interpolate({ inputRange: [0, 1], outputRange: [1.2, 1.8] });
  const borderColor = error ? COLORS.error : COLORS.glassEdge;

  return (
    <View style={{ marginBottom: 8 }}>
      <LinearGradient
        colors={focused ? ["#a7a8ff", "#c6c7ff", "#a7a8ff"] : ["rgba(255,255,255,0.12)", "rgba(255,255,255,0.12)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderRadius: 12, padding: 1.5 }}
      >
        <Animated.View style={[styles.fieldContainer, { borderWidth, borderColor }]}>
          {children}
        </Animated.View>
      </LinearGradient>
    </View>
  );
});

const FloatingLabel = memo(({ label, active }) => {
  const anim = useRef(new Animated.Value(active ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(anim, { toValue: active ? 1 : 0, duration: 180, useNativeDriver: true }).start();
  }, [active]);

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [10, 0] });
  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [1, 0.92] });
  const opacity = anim;

  return (
    <Animated.Text style={[styles.floatingLabel, { opacity, transform: [{ translateY }, { scale }] }]}>
      {label}
    </Animated.Text>
  );
});

/* Field (renders error outside the border) */
const Field = memo(({ label, icon, error, focused, onFocus, onBlur, value, ...inputProps }) => {
  const active = focused || !!value;
  return (
    <>
      <FieldShell error={error} focused={focused}>
        <View style={styles.inputBody}>
          <FloatingLabel label={label} active={active} />
          <View style={styles.inputRow}>
            {!!icon && <View style={{ marginRight: 8 }}>{icon}</View>}
            <TextInput
              style={styles.textInputPlain}
              placeholderTextColor={COLORS.textDim}
              onFocus={onFocus}
              onBlur={onBlur}
              value={value}
              {...inputProps}
            />
          </View>
        </View>
      </FieldShell>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </>
  );
});

const SocialChip = ({ children, onPress, bg = "rgba(255,255,255,0.1)" }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={[styles.socialChip, { backgroundColor: bg }]}>
    {children}
  </TouchableOpacity>
);

/* ---------------- styles ---------------- */
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },

  /* background */
  meshWrap: {
    position: "absolute",
    inset: 0,
    overflow: "hidden",
  },
  blob: {
    position: "absolute",
    borderRadius: 999,
    opacity: 0.55,
    overflow: "hidden",
    ...Platform.select({ android: { elevation: 1 } }),
  },
  blobGrad: { flex: 1 },
  blob1: { width: 360, height: 360, top: -80, left: -80 },
  blob2: { width: 300, height: 300, bottom: -70, right: -60 },
  blob3: { width: 420, height: 420, top: 220, right: -120 },

  vignetteV: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 },
  vignetteH: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 },

  /* layout */
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 36,
    paddingHorizontal: 16,
  },

  card: {
    width: "100%",
    maxWidth: 520,
    padding: 18,
    borderRadius: 20,
    backgroundColor: Platform.select({
      ios: "rgba(255,255,255,0.06)",
      android: "rgba(255,255,255,0.12)",
    }),
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    shadowColor: "#111",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.25,
    shadowRadius: 32,
    ...Platform.select({ android: { elevation: 20 } }),
  },
  topShine: {
    position: "absolute",
    top: 0,
    left: 10,
    right: 10,
    height: 14,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  edgeLight: {
    position: "absolute",
    top: 0, bottom: 0, left: 0, right: 0,
    borderRadius: 20,
    opacity: Platform.select({ ios: 0.35, android: 0.45 }),
  },

  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 8,
  },
  title: { fontSize: 28, fontWeight: "800", color: COLORS.white, marginLeft: 8 },
  subtitle: { fontSize: 15, color: COLORS.textDim, textAlign: "center", marginBottom: 14 },

  /* progress */
  progressWrap: {
    height: 8,
    borderRadius: 5,
    overflow: "hidden",
    marginTop: 6,
    marginBottom: 4,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  progressTrack: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(255,255,255,0.12)" },
  progressFill: { height: "100%", backgroundColor: "rgba(255,255,255,0.7)" },
  progressText: { alignSelf: "flex-end", fontSize: 11, color: COLORS.textDim, marginBottom: 8 },

  /* fields */
  fieldContainer: {
    borderRadius: 12,
    borderWidth: 1.2,
    borderColor: COLORS.glassEdge,
    backgroundColor: COLORS.glass,
    paddingTop: 10,
  },
  inputBody: { paddingHorizontal: 12, paddingBottom: 10 },
  floatingLabel: { fontSize: 12, color: COLORS.textDim, marginBottom: 2 },

  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    height: 50, // fixed height
  },
  textInputPlain: {
    flex: 1,
    color: COLORS.white,
    fontSize: 16,
    paddingVertical: 0,
  },
  phoneInput: { flex: 1, color: COLORS.white, fontSize: 16 },

  smallLabel: { color: COLORS.textDim, fontSize: 12, marginBottom: 2 },

  /* CTA */
  signupButton: {
    borderRadius: 14,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    ...Platform.select({ android: { elevation: 8 } }),
  },
  gradientButton: {
    height: 54,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  signupText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  shine: { position: "absolute", top: -10, bottom: -10, width: 90, opacity: 0.9 },

  termsText: { color: COLORS.textDim, fontSize: 12, textAlign: "center", marginTop: 10 },
  linkText: { color: COLORS.white, textDecorationLine: "underline" },

  /* meta */
  loginText: { textAlign: "center", fontSize: 15, color: COLORS.white },
  loginLink: { fontWeight: "bold", color: COLORS.gold },
  orText: { textAlign: "center", marginTop: 18, fontSize: 14, color: "#cfcff4" },

  /* social */
  socialGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 14,
  },
  socialChip: {
    width: "31%",
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
  },
  socialText: { color: COLORS.white, marginLeft: 6, fontSize: 13.5, fontWeight: "600" },

  /* modals (generic) */
  modalContainer: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", alignItems: "center", padding: 24 },
  successModalContent: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    padding: 26,
    borderRadius: 18,
    alignItems: "center",
    width: "85%",
    maxWidth: 420,
    borderWidth: 1.2,
    borderColor: "rgba(255, 255, 255, 0.3)",
    shadowColor: COLORS.success,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    ...Platform.select({ android: { elevation: 16 } }),
  },
  successIconWrapper: { backgroundColor: "#eafaf1", borderRadius: 50, padding: 12, marginBottom: 10 },
  successModalTitle: { fontSize: 22, fontWeight: "bold", color: COLORS.success, marginBottom: 6, textAlign: "center" },
  successModalText: { fontSize: 15, color: "#333", marginBottom: 16, textAlign: "center" },
  successModalButton: {
    width: "88%",
    borderRadius: 28,
    overflow: "hidden",
    shadowColor: "#5e60b7",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    ...Platform.select({ android: { elevation: 10 } }),
  },
  successGradient: { paddingVertical: 12, justifyContent: "center", alignItems: "center" },
  successModalButtonText: { color: COLORS.white, fontWeight: "700", fontSize: 16, letterSpacing: 0.6 },

  /* errors */
  errorText: { color: COLORS.error, fontSize: 12.5, marginTop: 4, marginBottom: 6, marginLeft: 4 },

  /* strength */
  strengthWrap: { marginTop: 8, marginBottom: 6 },
  strengthMeter: { flexDirection: "row", alignItems: "center" },
  strengthSegment: { flex: 1, height: 8, borderRadius: 4 },
  strengthPill: {
    alignSelf: "flex-start",
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  strengthDot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  strengthPillText: { fontSize: 12, fontWeight: "800" },
  rulesRow: { flexDirection: "row", flexWrap: "wrap", marginTop: 8 },
  ruleChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.10)",
    marginRight: 8,
    marginTop: 8,
  },
  ruleText: { color: COLORS.white, fontSize: 12, marginLeft: 6, fontWeight: "600" },

  /* ✅ terms checkbox row */
  termsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    marginBottom: 8,
  },
  checkbox: {
    width: 28,
    height: 28,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  termsLabel: { flex: 1, color: COLORS.textDim, fontSize: 12.5 },

  /* ✅ Terms & Privacy modal styles */
  tpBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    justifyContent: "center",
    padding: 18,
  },
  tpCard: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 560,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    ...Platform.select({ android: { elevation: 20 } }),
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  tpHandle: {
    alignSelf: "center",
    width: 50,
    height: 5,
    borderRadius: 3,
    marginTop: 10,
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  tpHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  tpTitle: { color: COLORS.white, fontSize: 18, fontWeight: "800", marginLeft: 8 },
  tpClose: { marginLeft: "auto", padding: 6, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.08)" },
  tpTabs: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.06)",
    padding: 6,
    marginHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  tabBtnActive: {
    backgroundColor: "rgba(94,96,183,0.25)",
    borderWidth: 1,
    borderColor: "rgba(94,96,183,0.6)",
  },
  tabText: { color: COLORS.textDim, fontWeight: "700" },
  tabTextActive: { color: COLORS.white },
  tpScroll: { maxHeight: 420, paddingHorizontal: 16, paddingTop: 12 },
  secTitle: { color: COLORS.white, fontSize: 14.5, fontWeight: "800", marginBottom: 6 },
  secText: { color: COLORS.textDim, fontSize: 13.5, lineHeight: 20 },

  tpAccept: {
    margin: 12,
    borderRadius: 14,
    overflow: "hidden",
  },
  tpAcceptGrad: {
    height: 48,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },
  tpAcceptText: { color: "#fff", fontSize: 16, fontWeight: "800", marginLeft: 8 },

  /* email exists simple modal */
  semiTransparentModal: {
    width: "85%",
    maxWidth: 420,
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 14,
    padding: 20,
    alignItems: "center",
  },
  modalText: { color: "#222", fontSize: 16, marginBottom: 12, textAlign: "center" },
  modalButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  modalButtonText: { color: "#fff", fontWeight: "700" },
});

export default SignupScreen;
