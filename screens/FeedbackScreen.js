import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ToastAndroid,
  Image,
  Dimensions,
  Platform,
  Animated, StatusBar, ActivityIndicator
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as ImagePicker from 'expo-image-picker';
import { auth, db } from '../firebase/Config';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';

const { width, height } = Dimensions.get('window');

const FeedbackScreen = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);
  const [bubbles, setBubbles] = useState([]);
  const [loading, setLoading] = useState(false);

  // Create animated bubbles once
  useEffect(() => {
    const newBubbles = Array.from({ length: 12 }).map((_, i) => {
      const size = Math.random() * 80 + 40;
      const top = Math.random() * height;
      const left = Math.random() * width;
      const opacity = 0.06 + Math.random() * 0.08;
      const anim = new Animated.Value(0);

      Animated.loop(
        Animated.timing(anim, {
          toValue: -30,
          duration: 500 + Math.random() * 3000,
          useNativeDriver: true,
        })
      ).start();

      return {
        key: i,
        style: {
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: 999,
          backgroundColor: '#5e60b7',
          opacity,
          top,
          left,
          transform: [{ translateY: anim }],
        },
      };
    });

    setBubbles(newBubbles);
  }, []);

  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });
    if (!res.canceled) setImage(res.assets[0].uri);
  };

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) {
      ToastAndroid.show('⚠️ Please fill in both fields', ToastAndroid.SHORT);
      return;
    }
    setLoading(true);
    try {
      let imageUrl = null;
      if (image) {
        // Upload image to ImgBB
        const formData = new FormData();
        formData.append('image', {
          uri: image,
          type: 'image/jpeg',
          name: 'feedback.jpg',
        });
        const response = await fetch('https://api.imgbb.com/1/upload?key=a5e7a6dee43f8ff61280ad48308b99a2', {
          method: 'POST',
          body: formData,
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const result = await response.json();
        if (result.success) {
          imageUrl = result.data.display_url;
        } else {
          throw new Error('Image upload failed');
        }
      }
      // Get current user
      const user = auth.currentUser;
      if (!user) throw new Error('User not authenticated');
      // Save feedback to Firestore
      await addDoc(collection(db, 'feedback'), {
        title: title.trim(),
        description: description.trim(),
        imageUrl: imageUrl || null,
        createdAt: serverTimestamp(),
        uid: user.uid,
      });
      ToastAndroid.show('✅ Feedback submitted successfully!', ToastAndroid.LONG);
      setTitle('');
      setDescription('');
      setImage(null);
    } catch (error) {
      ToastAndroid.show('❌ Failed to submit feedback. Please try again.', ToastAndroid.LONG);
    } finally {
      setLoading(false);
    }
  };

  return (
    
    <View style={styles.container}>
          <StatusBar backgroundColor={"#f2f4ff"} barStyle="dark-content" />
      {/* Background Gradient */}
      <LinearGradient
        colors={['#f2f4ff', '#d8daff', '#5e60b7']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Floating Bubbles */}
      {bubbles.map((bubble) => (
        <Animated.View key={bubble.key} style={bubble.style} />
      ))}

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.header}>💡 Suggest What is in your Mind</Text>

        <View style={styles.cardWrapper}>
          <BlurView intensity={Platform.OS === 'android' ? 100 : 80} tint="light" style={styles.card}>
            <Text style={styles.label}>Title</Text>
            <TextInput
              placeholder="e.g. Add dark mode"
              placeholderTextColor="#666"
              value={title}
              onChangeText={setTitle}
              style={styles.input}
            />

            <Text style={[styles.label, { marginTop: 16 }]}>Your Suggestion</Text>
            <TextInput
              placeholder="Explain your idea or issue in detail..."
              placeholderTextColor="#666"
              multiline
              value={description}
              onChangeText={setDescription}
              style={styles.textArea}
            />

            <TouchableOpacity onPress={pickImage} style={styles.imagePickerContainer} disabled={loading}>
              <Text style={styles.imagePicker}>📸 Attach screenshot (optional)</Text>
            </TouchableOpacity>

            {image && (
              <Image source={{ uri: image }} style={styles.imagePreview} resizeMode="cover" />
            )}

            <TouchableOpacity
              onPress={handleSubmit}
              style={[
                styles.submitButtonWrapper,
                (!title || !description || loading) && styles.buttonDisabled,
              ]}
              disabled={!title || !description || loading}
            >
              <LinearGradient
                colors={['#5e60b7', '#8f94fb']}
                style={styles.submitButton}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitText}>🚀 Send Feedback</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </BlurView>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 60,
  },
  header: {
    fontSize: 30,
    fontWeight: '300',
    color: '#5e60b7',
    textAlign: 'center',
    marginBottom: 60,
    textShadowColor: '#ffffff',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 8,
    letterSpacing: 1,
  },
  cardWrapper: {
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.08)',

  },
  card: {
    padding: 26,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#222',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#ffffffee',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#222',
    borderWidth: 1,
    borderColor: '#ccc',
  },
  textArea: {
    backgroundColor: '#ffffffee',
    borderRadius: 14,
    padding: 14,
    fontSize: 15,
    color: '#222',
    minHeight: 110,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: '#ccc',
  },
  imagePickerContainer: {
    marginTop: 20,
  },
  imagePicker: {
    color: '#333',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  imagePreview: {
    width: '100%',
    height: 160,
    borderRadius: 16,
    marginTop: 12,
    borderColor: '#aaa',
    borderWidth: 1,
  },
  submitButtonWrapper: {
    marginTop: 30,
    borderRadius: 60,
    overflow: 'hidden',
    zIndex: 1,
  },
  submitButton: {
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: 60,
  },
  submitText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});

export default FeedbackScreen;
