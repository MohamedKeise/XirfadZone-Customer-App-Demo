import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, Alert, ScrollView, Modal, ActivityIndicator, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { FontAwesome6 } from '@expo/vector-icons';
import { auth, db } from '../firebase/Config';
import { onAuthStateChanged } from 'firebase/auth';
import {
  addDoc,
  collection,
  serverTimestamp,
  doc,
  getDoc,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';


const IMGBB_API_KEY = 'a5e7a6dee43f8ff61280ad48308b99a2';

const HelpDeskScreen = ({ navigation }) => {
  // Form state
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);
  const [imageUploading, setImageUploading] = useState(false);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [userId, setUserId] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [successModal, setSuccessModal] = useState(false);
  const [ticketId, setTicketId] = useState(null);
  const [replies, setReplies] = useState([]);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const checkmarkAnim = useRef(new Animated.Value(0)).current;

  // Fetch user info on mount
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUserId(user.uid);
        const docSnap = await getDoc(doc(db, 'customers', user.uid));
        if (docSnap.exists()) {
          setEmail(docSnap.data().email || '');
          setPhone(docSnap.data().phone || '');
        } else {
          setEmail(user.email || '');
          setPhone('');
        }
      }
    });
    return unsubscribe;
  }, []);

  // Listen for admin replies in real-time
// Listen to all replies from all tickets for this user
useEffect(() => {
  if (!email) return;
  setLoadingReplies(true);

  const q = query(collection(db, "help_desk"));
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const grouped = [];

    snapshot.docs.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.email === email && data.replies?.length > 0) {
        grouped.push({
          subject: data.subject || 'No subject',
          replies: data.replies,
        });
      }
    });

    setReplies(grouped); // replies now is an array of {subject, replies[]}
    setLoadingReplies(false);
  });

  return () => unsubscribe();
}, [email]);

  // Image Picker
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });
    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  // Upload image to ImgBB
  const uploadImageToIMGBB = async (imageUri) => {
    setImageUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'helpdesk.jpg',
      });
      const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
        method: 'POST',
        body: formData,
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const result = await response.json();
      setImageUploading(false);
      if (result.success) return result.data.display_url;
      throw new Error('Image upload failed');
    } catch (error) {
      setImageUploading(false);
      Alert.alert('Image Upload Error', 'Failed to upload image.');
      return '';
    }
  };

  // Validate fields
  const validate = () => {
    let errs = {};
    if (!subject.trim()) errs.subject = true;
    if (!description.trim()) errs.description = true;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Handle Submit
  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    let imageUrl = '';
    if (image) {
      imageUrl = await uploadImageToIMGBB(image);
      if (!imageUrl) {
        setSubmitting(false);
        return;
      }
    }
    try {
      const docRef = await addDoc(collection(db, 'help_desk'), {
        email,
        phone,
        subject,
        description,
        imageUrl,
        createdAt: serverTimestamp(),
        status: 'Unresolved',
        replies: [],
      });
      setTicketId(docRef.id);
      setSuccessModal(true);
      Animated.timing(checkmarkAnim, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }).start();
      setSubject('');
      setDescription('');
      setImage(null);
      setErrors({});
    } catch (error) {
      Alert.alert('Error', 'Failed to submit help request.');
    } finally {
      setSubmitting(false);
    }
  };

  // Close modal and reset
  const closeModal = () => {
    setSuccessModal(false);
    setTicketId(null);
    // setReplies([]); // Removed to keep admin replies visible
    checkmarkAnim.setValue(0);
  };

  // Format timestamp
  const formatTimestamp = (ts) => {
    if (!ts) return '';
    const date = ts.toDate();
    return `Replied on ${date.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })} at ${date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}`;
  };

  return (
    <View style={styles.container}>
      {/* Fixed Header */}
      <View style={styles.headerContainer}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={22} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Help Desk</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        {/* Subject Input */}
        <Text style={styles.label}>Subject</Text>
        <View style={[styles.inputContainer, errors.subject && { borderColor: '#dc2626', borderWidth: 1.2 }]}> 
          <TextInput
            style={styles.input}
            placeholder="e.g. Damaged furniture"
            placeholderTextColor="#aaa"
            maxLength={120}
            value={subject}
            onChangeText={setSubject}
          />
          <Text style={styles.charCount}>{subject.length}/120</Text>
          <Ionicons name="clipboard-outline" size={20} color="#aaa" style={styles.inputIcon} />
        </View>
        {errors.subject && <Text style={styles.errorText}>Subject is required.</Text>}

        {/* Description Input */}
        <Text style={styles.label}>Description</Text>
        <View style={[styles.inputContainer, errors.description && { borderColor: '#dc2626', borderWidth: 1.2 }]}> 
          <TextInput
            style={[styles.input, { height: 80 }]}
            placeholder="e.g. During the service, the furniture was accidentally damaged."
            placeholderTextColor="#aaa"
            multiline
            value={description}
            onChangeText={setDescription}
          />
          <FontAwesome6 name="wand-sparkles" size={20} color="#aaa" style={styles.inputIcon} />
        </View>
        {errors.description && <Text style={styles.errorText}>Description is required.</Text>}

        {/* Image Upload Box */}
        <TouchableOpacity style={styles.imageBox} onPress={pickImage} disabled={imageUploading}>
          {image ? (
            <Image source={{ uri: image }} style={styles.uploadedImage} />
          ) : (
            <>
              <Ionicons name="image-outline" size={40} color="#bbb" />
              <Text style={styles.imageText}>Choose Image</Text>
            </>
          )}
          {imageUploading && <ActivityIndicator size="small" color="#5e60b7" style={{ marginTop: 8 }} />}
        </TouchableOpacity>

        {/* Image Upload Note */}
        <Text style={styles.note}>
          Note: You can upload images in 'jpg', 'png', 'jpeg' formats & only one image.
        </Text>

        {/* Admin Replies Section */}
        <Text style={[styles.label, { marginTop: 18, marginBottom: 6 }]}>Admin Replies</Text>
        {loadingReplies ? (
          <ActivityIndicator size="small" color="#5e60b7" style={{ marginVertical: 10 }} />
        ) : replies.length === 0 ? (
          <Text style={styles.noRepliesText}>No replies yet...</Text>
        ) : (
          replies.map((ticket, idx) => (
            <View key={idx} style={styles.ticketCard}>
              <View style={styles.ticketHeader}>
                <Ionicons name="document-text-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
                <Text style={styles.ticketSubject} numberOfLines={2}>
                  {ticket.subject}
                </Text>
              </View>
              {(ticket.replies || []).map((reply, ridx) => (
                <View key={ridx} style={styles.replyCardImproved}>
                  <View style={styles.replyRow}>
                    <Ionicons name="chatbubble-ellipses-outline" size={18} color="#5e60b7" style={{ marginRight: 6 }} />
                    <Text style={styles.replyMessageImproved}>{reply.message}</Text>
                  </View>
                  <Text style={styles.replyTimestampImproved}>{formatTimestamp(reply.timestamp)}</Text>
                </View>
              ))}
            </View>
          ))
        )}

        {/* Submit Button */}
        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={submitting || imageUploading}>
          {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Submit</Text>}
        </TouchableOpacity>
      </ScrollView>

      {/* Success Modal */}
      <Modal visible={successModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Animated.View style={{
              transform: [{ scale: checkmarkAnim.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }],
              opacity: checkmarkAnim,
            }}>
              <Ionicons name="checkmark-circle" size={90} color="#5e60b7" />
            </Animated.View>
            <Text style={styles.modalTitle}>Submitted Successfully!</Text>
            <Text style={styles.modalText}>Your help request has been sent</Text>
            <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
  },
  headerContainer: {
    backgroundColor: '#5e60b7',
    paddingBottom: 17,
    elevation: 5,
    marginRight: -20,
    marginLeft: -20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: -20,
  },
  backButton: {
    left: 9,
    zIndex: 10,
    marginTop: 1,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    left: -110,
    marginTop: 0,
  },
  scrollContainer: {
    paddingBottom: 20,
  },
  userInfoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f5f9',
    borderRadius: 10,
    padding: 12,
    marginTop: 18,
    marginBottom: 8,
  },
  userInfoText: {
    fontSize: 14,
    color: '#333',
    marginRight: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f5f9',
    borderRadius: 10,
    paddingHorizontal: 15,
    marginTop: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: '#333',
  },
  charCount: {
    fontSize: 12,
    color: '#888',
  },
  inputIcon: {
    marginLeft: 8,
  },
  errorText: {
    color: '#dc2626',
    fontSize: 12,
    marginTop: 2,
    marginLeft: 2,
  },
  imageBox: {
    marginTop: 20,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 10,
    borderColor: '#bbb',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 30,
  },
  uploadedImage: {
    width: 270,
    height: 200,
    borderRadius: 10,
  },
  imageText: {
    fontSize: 14,
    color: '#888',
    marginTop: 8,
  },
  note: {
    fontSize: 12,
    color: 'gray',
    marginTop: 9,
    marginBottom: 10,
  },
  submitButton: {
    marginTop: 30,
    backgroundColor: '#5e60b7',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  submitText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 8,
    minWidth: 280,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#5e60b7',
    marginTop: 18,
    marginBottom: 6,
  },
  modalText: {
    fontSize: 15,
    color: '#333',
    marginBottom: 18,
  },
  closeButton: {
    marginTop: 10,
    backgroundColor: '#5e60b7',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 28,
  },
  closeButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  replyCard: {
    backgroundColor: '#f7f8fd',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#5e60b7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    borderWidth: 1,
    borderColor: '#e0e3fa',
  },
  replyMessage: {
    fontSize: 15,
    color: '#333',
    marginBottom: 4,
  },
  replyTimestamp: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  noRepliesText: {
    color: '#888',
    fontSize: 14,
    marginBottom: 10,
    marginLeft: 2,
  },
  // --- Improved Admin Replies UI ---
  ticketCard: {
    backgroundColor: '#f4f6fd',
    borderRadius: 14,
    padding: 12,
    marginBottom: 18,
    shadowColor: '#5e60b7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    borderWidth: 1,
    borderColor: '#e0e3fa',
  },
  ticketHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#5e60b7',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    paddingVertical: 7,
    paddingHorizontal: 10,
    marginHorizontal: -12,
    marginTop: -12,
    marginBottom: 8,
  },
  ticketSubject: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
    flex: 1,
  },
  replyCardImproved: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e0e3fa',
    shadowColor: '#5e60b7',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
  },
  replyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  replyMessageImproved: {
    fontSize: 15,
    color: '#333',
    flex: 1,
  },
  replyTimestampImproved: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
    marginLeft: 24,
  },
});

export default HelpDeskScreen;