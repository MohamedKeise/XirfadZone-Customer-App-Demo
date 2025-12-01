import React from 'react';
import { ScrollView, View, Text, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from '@expo/vector-icons';

const PrivacyPolicyScreen = () => {
  return (
    <LinearGradient colors={['#e0eafc', '#cfdef3']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar backgroundColor={'#5e60b7'} barStyle="light-content" />
        <LinearGradient colors={['#5e60b7', '#3e418e']} style={styles.header}>
          <Animatable.Text animation="fadeInDown" style={styles.headerText}>
            Privacy & Policy
          </Animatable.Text>
        </LinearGradient>

        <ScrollView contentContainerStyle={styles.contentContainer}>
          {sections.map((section, index) => (
            <Animatable.View key={index} animation="fadeInUp" delay={100 * (index + 1)} style={styles.card}>
              <LinearGradient colors={['#fff', '#f2f3ff']} style={styles.cardGradient}>
                <View style={styles.sectionHeader}>
                  <Ionicons name={section.icon} size={24} color="#5e60b7" />
                  <Text style={styles.sectionTitle}>{section.title}</Text>
                </View>
                <Text style={styles.paragraph}>{section.content}</Text>
                <View style={styles.divider} />
              </LinearGradient>
            </Animatable.View>
          ))}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const sections = [
  {
    icon: "information-circle-outline",
    title: "1. Introduction",
    content: "Welcome to Tumaal TechConnect! Your privacy is important to us. This policy explains how we collect, use, and protect your personal data."
  },
  {
    icon: "list-outline",
    title: "2. What We Collect",
    content: "We may collect your name, email, phone number, location, device info, and usage behavior when you use our app."
  },
  {
    icon: "analytics-outline",
    title: "3. How We Use It",
    content: "Your information is used to improve service quality, provide personalized experiences, and for communication."
  },
  {
    icon: "shield-checkmark-outline",
    title: "4. Data Protection",
    content: "We implement advanced security measures and do not share your data without your consent."
  },
  {
    icon: "mail-outline",
    title: "5. Contact Us",
    content: "If you have any questions, feel free to contact us at support@tumaaltechconnect.com."
  },
  {
    icon: "lock-closed-outline",
    title: "6. Data Retention",
    content: "We retain your data only as long as necessary to provide you with our services and for legitimate business purposes."
  },
  {
    icon: "people-outline",
    title: "7. Third-Party Services",
    content: "We may use third-party services for analytics, advertising, and other purposes. These services have their own privacy policies."
  },
  {
    icon: "document-text-outline",
    title: "8. Changes to This Policy",
    content: "We may update this policy from time to time. We will notify you of any changes by posting the new policy on our app."
  },
  {
    icon: "globe-outline",
    title: "9. International Transfers",
    content: "Your information may be transferred to and maintained on computers located outside of your state, province, country, or other governmental jurisdiction where the data protection laws may differ from those of your jurisdiction."
  },
  {
    icon: "help-circle-outline",
    title: "10. Your Rights",
    content: "You have the right to access, update, or delete the information we have on you. If you wish to exercise any of these rights, please contact us."
  }
];

export default PrivacyPolicyScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingVertical: 30,
    paddingHorizontal: 24,
    backgroundColor: '#5e60b7',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 2,
    elevation: 5,
  },
  headerText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    fontFamily: 'sans-serif-medium',
    marginTop: -18,

  },
  contentContainer: {
    padding: 24,
  },
  card: {
    backgroundColor: 'transparent',
    borderRadius: 8,
    padding: 0,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    paddingHorizontal: 2
  },
  cardGradient: {
    borderRadius: 8,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 20,
    color: '#5e60b7',
    fontWeight: '600',
    marginLeft: 8,
  },
  paragraph: {
    fontSize: 15,
    color: '#333',
    lineHeight: 24,
    marginBottom: 20,
  },
  divider: {
    height: 1,
    backgroundColor: '#ccc',
    marginBottom: 20,
    borderRadius: 0.5,
  },
});