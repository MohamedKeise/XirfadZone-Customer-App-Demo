import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  LayoutAnimation,
  Platform,
  UIManager,
  Animated,
  Easing,
  KeyboardAvoidingView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const faqData = [
  { question: 'What is Tumaal TechConnect?', answer: 'Tumaal TechConnect connects customers with verified technicians across Somaliland.' },
  { question: 'How do I request a service?', answer: 'Go to “Request Service”, select category, fill details & submit.' },
  { question: 'Can I choose my technician?', answer: 'Yes! Browse technician profiles, ratings & availability before booking.' },
  { question: 'How do I pay for services?', answer: 'Use ZAAD, E-Dahab or cards via our secure checkout.' },
  { question: 'Are my payments secure?', answer: 'Yes, your transactions are protected with encrypted gateways.' },
  { question: 'What if I face issues with a technician?', answer: 'Report via Help Desk and we’ll take swift action.' },
  { question: 'Can I track technician arrival?', answer: 'Yes! Real-time tracking is available after acceptance.' },
  { question: 'How can I rate a technician?', answer: 'After service, you’ll be prompted to rate & review.' },
  { question: 'Can I cancel a booking?', answer: 'Yes, in “My Bookings” before technician is en route.' },
  { question: 'How do I update my profile?', answer: 'Go to “Edit Profile” to update name, number, location.' },
];

const FaqScreen = () => {
  const [expandedIndex, setExpandedIndex] = useState(null);
  const [searchText, setSearchText] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const headerPulse = useRef(new Animated.Value(1)).current;
  const expandAnims = useRef(faqData.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(headerPulse, {
            toValue: 1.07,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(headerPulse, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ),
    ]).start();
  }, []);

  const toggleExpand = (index) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const wasOpen = expandedIndex === index;
    setExpandedIndex(wasOpen ? null : index);

    expandAnims.forEach((anim, i) => {
      anim.setValue(i === index && !wasOpen ? 0 : 1);
    });

    if (!wasOpen) {
      Animated.timing(expandAnims[index], {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.exp),
        useNativeDriver: true,
      }).start();
    }
  };

  const filteredFaqs = faqData.filter(item =>
    item.question.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={['#5e60b7', '#8f94fb']} style={styles.headerContainer}>
          <BlurView intensity={60} tint="dark" style={styles.headerBlur}>
            <Animated.View
              style={{
                transform: [{ scale: headerPulse }],
                opacity: fadeAnim,
                alignItems: 'center',
              }}
            >
              <Ionicons name="sparkles" size={40} color="white" style={styles.glowIcon} />
              <Text style={styles.headerTitle}>FAQs - Tumaal TechConnect</Text>
              <Text style={styles.headerSub}>🪄Smart answers for curious minds.</Text>

            </Animated.View>
          </BlurView>
        </LinearGradient>

        <View style={styles.searchWrapper}>
          <LinearGradient colors={['#ffffff', '#f5f6ff']} style={styles.searchBox}>
            <BlurView intensity={20} tint="light" style={styles.searchInner}>
              <Ionicons name="search" size={18} color="#5e60b7" style={styles.searchIcon} />
              <TextInput
                placeholder="Search FAQs..."
                placeholderTextColor="#999"
                value={searchText}
                onChangeText={setSearchText}
                style={styles.searchInput}
              />
            </BlurView>
          </LinearGradient>
        </View>

        {filteredFaqs.map((item, index) => (
          <LinearGradient key={index} colors={['#ffffff', '#f4f5ff']} style={styles.cardWrapper}>
            <BlurView intensity={30} tint="light" style={styles.card}>
              <View style={styles.row}>
                <TouchableOpacity onPress={() => toggleExpand(index)} activeOpacity={0.85}>
                  <Animated.View style={[styles.iconDot, expandedIndex === index && styles.iconDotActive]}>
                    <Ionicons name="sparkles-outline" size={20} color="#5e60b7" />
                  </Animated.View>
                </TouchableOpacity>
                <Text style={styles.question}>{item.question}</Text>
              </View>

              {expandedIndex === index && expandAnims[index] && (
                <Animated.View
                  style={[
                    styles.answerBox,
                    {
                      transform: [{ scale: expandAnims[index] }],
                      opacity: expandAnims[index],
                    },
                  ]}
                >
                  <Text style={styles.answer}>{item.answer}</Text>
                </Animated.View>
              )}
            </BlurView>
          </LinearGradient>
        ))}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#eef0ff',
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  headerContainer: {
    marginBottom: 16,
    borderRadius: 22,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 6,
  },
  headerBlur: {
    padding: 28,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.12)',
  },
  glowIcon: {
    shadowColor: '#fff',
    shadowOpacity: 0.9,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
  },
  headerTitle: {
    fontSize: 26,
    color: '#fff',
    fontWeight: '700',
    marginTop: 10,
    letterSpacing: 0.8,
  },
  headerSub: {
    fontSize: 14.5,
    color: '#e2e2e2',
    marginTop: 4,
    textAlign: 'center',
    lineHeight: 20,
  },
  searchWrapper: {
    marginTop: 8,
    marginBottom: 16,
  },
  searchBox: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  searchInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderRadius: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15.5,
    color: '#333',
  },
  cardWrapper: {
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: '#5e60b7',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 3,
  },
  card: {
    borderRadius: 20,
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.95)',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconDot: {
    width: 36,
    height: 36,
    backgroundColor: '#e6e8ff',
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    shadowColor: '#5e60b7',
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  iconDotActive: {
    backgroundColor: '#d3d6ff',
    shadowOpacity: 0.45,
    transform: [{ scale: 1.1 }],
  },
  question: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  answerBox: {
    marginTop: 14,
    paddingLeft: 14,
    paddingRight: 8,
    paddingVertical: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#5e60b7',
    backgroundColor: '#f5f7ff',
    borderRadius: 14,
  },
  answer: {
    fontSize: 14.5,
    color: '#444',
    lineHeight: 22,
  },
});

export default FaqScreen;
