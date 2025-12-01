import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  Alert,
  StatusBar,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { db } from '../firebase/Config';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
// Add for confetti
import { useRef, useState } from 'react';

const NotificationScreen = () => {
  const navigation = useNavigation();
  const [notifications, setNotifications] = React.useState([]);
  const [isLoading, setIsLoading] = useState(true); // Add loading state
  const scaleAnim = React.useRef(new Animated.Value(0)).current;
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const deleteAnim = React.useRef({}).current;

  // Add for confetti burst
  const [showConfetti, setShowConfetti] = React.useState(false);
  const prevUnreadCount = React.useRef(0);
  const confettiAnim = React.useRef(new Animated.Value(0)).current;

  // Animated gradient border
  const borderAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 600,
      easing: Easing.out(Easing.exp),
      useNativeDriver: true,
    }).start();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 900,
      useNativeDriver: true,
    }).start();

    const q = query(
      collection(db, 'notifications'),
      where('role', '==', 'costumer'),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const mapped = snapshot.docs.map((doc) => {
        const data = doc.data();
        let createdAt = '';
        if (data.createdAt && data.createdAt.toDate) {
          createdAt = data.createdAt.toDate().toLocaleString();
        }
        return {
          id: doc.id,
          title: data.title || '',
          message: data.description || '',
          createdAt,
          read: false,
        };
      });
      setNotifications(mapped);
      setIsLoading(false); // Set loading to false after data is fetched
    });
    return () => unsubscribe();
  }, []);

  React.useEffect(() => {
    // Animate border gradient
    Animated.loop(
      Animated.timing(borderAnim, {
        toValue: 1,
        duration: 3500,
        useNativeDriver: false,
      })
    ).start();
  }, []);

  React.useEffect(() => {
    // Confetti burst when unreadCount increases
    if (unreadCount > prevUnreadCount.current) {
      setShowConfetti(true);
      confettiAnim.setValue(0);
      Animated.timing(confettiAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }).start(() => setShowConfetti(false));
    }
    prevUnreadCount.current = unreadCount;
  }, [unreadCount]);

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleDeletePress = (id) => {
    if (!deleteAnim[id]) {
      deleteAnim[id] = new Animated.Value(1);
    }
    Animated.timing(deleteAnim[id], {
      toValue: 1.3,
      duration: 120,
      useNativeDriver: true,
    }).start(() => {
      Animated.timing(deleteAnim[id], {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }).start(() => deleteNotification(id));
    });
  };

  const deleteNotification = (id) => {
    Alert.alert(
      'Delete Notification',
      'Are you sure you want to delete this notification?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          onPress: () => {
            setNotifications((prev) => prev.filter((n) => n.id !== id));
          },
        },
      ]
    );
  };

  const renderNotification = ({ item }) => (
    <Animated.View
      style={[
        styles.notificationCard,
        {
          transform: [{ scale: scaleAnim }],
          opacity: fadeAnim,
          backgroundColor: item.read ? '#f7f7fa' : '#fff',
          borderLeftColor: item.read ? '#e0e0e0' : '#5e60b7',
        },
      ]}
    >
      <View style={styles.leftIconArea}>
        <Ionicons name="notifications" size={26} color={item.read ? '#bdbdbd' : '#5e60b7'} style={{ marginRight: 8 }} />
        {!item.read && <View style={styles.unreadDot} />}
      </View>
      <TouchableOpacity
        style={styles.notificationContent}
        onPress={() => markAsRead(item.id)}
        activeOpacity={0.8}
      >
        <View style={styles.textContainer}>
          <Text style={[styles.title, item.read && { color: '#999' }]}>{item.title}</Text>
          <Text style={[styles.message, item.read && { color: '#aaa' }]}>{item.message}</Text>
          <Text style={styles.time}>{item.createdAt}</Text>
        </View>
      </TouchableOpacity>
      <Animated.View style={{ transform: [{ scale: deleteAnim[item.id] ? deleteAnim[item.id] : 1 }] }}>
        <TouchableOpacity onPress={() => handleDeletePress(item.id)} style={styles.deleteButton}>
          <View style={styles.deleteIconBox}>
            <Ionicons name="trash" size={18} color="#fff" />
          </View>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );

  // Calculate unread count
  const unreadCount = notifications.filter((n) => !n.read).length;

  // Animated values for banner and bell
  const bannerSlideAnim = React.useRef(new Animated.Value(-60)).current;
  const bellAnim = React.useRef(new Animated.Value(0)).current;
  // Add pulse animation for unread badge
  const badgePulseAnim = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    // Animate banner slide down and fade in
    if (unreadCount > 0) {
      Animated.parallel([
        Animated.timing(bannerSlideAnim, {
          toValue: 0,
          duration: 600,
          easing: Easing.out(Easing.exp),
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ]).start();
      // Bell shake animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(bellAnim, { toValue: 1, duration: 120, useNativeDriver: true }),
          Animated.timing(bellAnim, { toValue: -1, duration: 120, useNativeDriver: true }),
          Animated.timing(bellAnim, { toValue: 0, duration: 120, useNativeDriver: true }),
        ]),
      ).start();
      // Pulse animation for unread badge
      Animated.loop(
        Animated.sequence([
          Animated.timing(badgePulseAnim, { toValue: 1.18, duration: 400, useNativeDriver: true }),
          Animated.timing(badgePulseAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
        ])
      ).start();
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start();
      Animated.timing(bannerSlideAnim, {
        toValue: -60,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  }, [unreadCount]);

  // Bounce on bell/badge tap
  const [bellBounce, setBellBounce] = useState(false);
  const bellBounceAnim = useRef(new Animated.Value(1)).current;
  const handleBellPress = () => {
    setBellBounce(true);
    Animated.sequence([
      Animated.timing(bellBounceAnim, { toValue: 1.25, duration: 120, useNativeDriver: true }),
      Animated.timing(bellBounceAnim, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start(() => setBellBounce(false));
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={'#5e60b7'} barStyle="light-content" />
      <View style={styles.magicHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={{ width: 24 }} />
      </View>
      {/* Unread banner below header */}
      <Animated.View
        style={[
          styles.unreadBannerWrapper,
          {
            opacity: unreadCount > 0 ? fadeAnim : 0,
            transform: [
              { translateY: bannerSlideAnim },
              { scale: unreadCount > 0 ? scaleAnim : 0.95 },
            ],
          },
        ]}
      >
        {/* Animated gradient border */}
        <Animated.View
          style={[
            styles.animatedBorder,
            {
              borderColor: borderAnim.interpolate({
                inputRange: [0, 0.5, 1],
                outputRange: [
                  '#6a82fb',
                  '#fc5c7d',
                  '#6a82fb',
                ],
              }),
            },
          ]}
        >
          <BlurView intensity={70} tint="light" style={styles.glassBanner}>
            {/* Subtle noise overlay (placeholder, replace with PNG if available) */}
            <View pointerEvents="none" style={styles.noiseOverlay} />
            <LinearGradient
              colors={["#6a82fbAA", "#5e60b7CC", "#fc5c7dAA"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.unreadBanner}
            >
              <TouchableOpacity activeOpacity={0.7} onPress={handleBellPress} style={{ marginRight: 0 }}>
                <Animated.View
                  style={{
                    marginRight: 12,
                    transform: [
                      {
                        rotate: bellAnim.interpolate({
                          inputRange: [-1, 0, 1],
                          outputRange: ['-18deg', '0deg', '18deg'],
                        }),
                      },
                      { scale: bellBounceAnim },
                    ],
                    shadowColor: '#5e60b7',
                    shadowOpacity: 0.25,
                    shadowRadius: 8,
                    elevation: 8,
                  }}
                >
                  <Ionicons name="notifications" size={24} color="#fff" style={{ textShadowColor: '#5e60b7', textShadowRadius: 8 }} />
                  {unreadCount > 0 && (
                    <TouchableOpacity activeOpacity={0.7} onPress={handleBellPress} style={{ position: 'absolute', top: -6, right: -10 }}>
                      <Animated.View style={[styles.unreadBadge, { transform: [{ scale: badgePulseAnim }] }]}> 
                        <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
                      </Animated.View>
                    </TouchableOpacity>
                  )}
                </Animated.View>
              </TouchableOpacity>
              <Text style={styles.unreadBannerText}>
                {unreadCount > 0
                  ? `You have ${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}!`
                  : 'All caught up!'}
              </Text>
              {/* Confetti burst (simple circles) */}
              {showConfetti && (
                <Animated.View style={[styles.confettiContainer, { opacity: confettiAnim }]}> 
                  {[...Array(8)].map((_, i) => (
                    <Animated.View
                      key={i}
                      style={[
                        styles.confettiDot,
                        {
                          backgroundColor: i % 2 === 0 ? '#fc5c7d' : '#6a82fb',
                          left: 20 + 18 * Math.cos((i / 8) * 2 * Math.PI),
                          top: 16 + 12 * Math.sin((i / 8) * 2 * Math.PI),
                          opacity: confettiAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
                          transform: [
                            { scale: confettiAnim.interpolate({ inputRange: [0, 0.7, 1], outputRange: [0.7, 1.2, 1.5] }) },
                          ],
                        },
                      ]}
                    />
                  ))}
                </Animated.View>
              )}
            </LinearGradient>
          </BlurView>
        </Animated.View>
      </Animated.View>
      {/* Loading indicator */}
      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#5e60b7" />
        </View>
      ) : (
        <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
          <FlatList
            data={notifications}
            keyExtractor={(item) => item.id}
            renderItem={renderNotification}
            contentContainerStyle={{ padding: 16, paddingTop: 10 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={<Text style={{ textAlign: 'center', color: '#888', marginTop: 40 }}>No notifications</Text>}
          />
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#eef0f9',
  },
  magicHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#5e60b7',
    paddingTop: 25,
    paddingBottom: 22,
    paddingHorizontal: 16,
    shadowColor: '#5e60b7',
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 20,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginLeft: -140,
    fontFamily: 'System',
  },
  notificationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    padding: 18,
    borderRadius: 18,
    borderLeftWidth: 5,
    shadowColor: '#5e60b7',
    shadowOpacity: 0.10,
    shadowRadius: 16,
    elevation: 8,
    backgroundColor: '#fff',
    minHeight: 80,
  },
  leftIconArea: {
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    width: 36,
    position: 'relative',
  },
  unreadDot: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#ff5252',
    borderWidth: 1.5,
    borderColor: '#fff',
  },
  notificationContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    paddingLeft: 2,
  },
  title: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#23223a',
    marginBottom: 2,
    fontFamily: 'System',
  },
  message: {
    fontSize: 15,
    color: '#5e60b7',
    marginBottom: 4,
    fontFamily: 'System',
  },
  time: {
    fontSize: 12,
    color: '#999',
    fontFamily: 'System',
  },
  deleteButton: {
    padding: 6,
    marginLeft: 10,
  },
  deleteIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#ff4d4d',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#ff4d4d',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 6,
  },
  glassBanner: {
    borderRadius: 24, // reduced from 32
    overflow: 'hidden',
    borderWidth: 0,
    marginHorizontal: 0,
    marginBottom: 0,
    marginTop: 0,
  },
  unreadBannerWrapper: {
    alignSelf: 'stretch',
    marginTop: 8,
    marginBottom: 1,
    minHeight: 50, // reduced from 56
    zIndex: 10,
  },
  unreadBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    paddingHorizontal: 12, // further reduced for less width
    paddingVertical: 8, // reduced from 16
    borderRadius: 24, // reduced from 32
    minHeight: 40, // reduced from 56
    position: 'relative',
    overflow: 'hidden',
  },
  unreadBannerText: {
    color: '#fff',
    fontSize: 15, // reduced from 19
    fontWeight: 'bold',
    fontFamily: 'Roboto-Bold',
    letterSpacing: 0.2,
    textShadowColor: '#5e60b7',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
    flex: 1,
  },
  unreadBadge: {
    position: 'absolute',
    top: -6, // reduced from -8
    right: -10, // reduced from -14
    backgroundColor: '#ff5252',
    borderRadius: 9, // reduced from 12
    minWidth: 18, // reduced from 24
    height: 18, // reduced from 24
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4, // reduced from 7
    borderWidth: 2,
    borderColor: '#fff',
    zIndex: 2,
    shadowColor: '#ff5252',
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 6,
  },
  unreadBadgeText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 11, // reduced from 14
    fontFamily: 'Roboto-Bold',
  },
  animatedBorder: {
    borderWidth: 2.5,
    borderRadius: 24,
    padding: 0,
    marginHorizontal: 8, // add a small margin to keep it off the very edge
    marginVertical: 0,
    shadowColor: '#6a82fb',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 14,
  },
  noiseOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.10,
    backgroundColor: '#fff', // Placeholder for noise texture
    zIndex: 1,
    borderRadius: 24,
  },
  confettiContainer: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 60,
    height: 36,
    zIndex: 10,
    pointerEvents: 'none',
  },
  confettiDot: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderRadius: 4,
    opacity: 0.8,
  },
});

export default NotificationScreen;
