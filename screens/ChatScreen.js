import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  StatusBar,
  Modal
} from 'react-native';
import { Ionicons, Entypo, FontAwesome, MaterialIcons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Video } from 'expo-av';


const ChatScreen = ({ route, navigation }) => {
  const { name, image } = route.params;

  const [messages, setMessages] = useState([
    { id: '1', text: 'Waa maxay xaalka?', time: '12:30 PM', fromMe: false },
    { id: '2', text: 'Waan wanaagsanahay. Adigu?', time: '12:31 PM', fromMe: true },
    { id: '3', text: 'Alxamdulillah, maalin wanaagsan.', time: '12:32 PM', fromMe: false },
    { id: '4', text: 'Mahadsanid! Waan kuu soo wacayaa caawa.', time: '12:33 PM', fromMe: true },
    { id: '5', unread: true },
    { id: '6', text: 'Haye, waan sugayaa wicitaankaaga!', time: '12:34 PM', fromMe: false },
  ]);

  const [newMessage, setNewMessage] = useState('');
  const [recording, setRecording] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [playingId, setPlayingId] = useState(null);
  const soundRef = useRef(null);
  const [mediaModalVisible, setMediaModalVisible] = useState(false);
  // For media preview modal
  const [previewMedia, setPreviewMedia] = useState(null); // { type: 'image'|'video', uri: string }

  const sendMessage = () => {
    if (newMessage.trim() === '') return;

    const newMsg = {
      id: Date.now().toString(),
      text: newMessage,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      fromMe: true,
    };

    setMessages((prev) => [...prev, newMsg]);
    setNewMessage('');
  };

  const startRecording = async () => {
    const { granted } = await Audio.requestPermissionsAsync();
    if (!granted) return;

    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
    });

    const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
    setRecording(recording);
    setIsRecording(true);
  };

  const stopRecording = async () => {
    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      const newMsg = {
        id: Date.now().toString(),
        audio: uri,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        fromMe: true,
      };
      setMessages((prev) => [...prev, newMsg]);
      setRecording(null);
      setIsRecording(false);
    } catch (err) {
      console.log('Recording error', err);
      setIsRecording(false);
    }
  };

  const playAudio = async (item) => {
    try {
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
        soundRef.current = null;
        setPlayingId(null);
        return;
      }

      const { sound } = await Audio.Sound.createAsync({ uri: item.audio });
      soundRef.current = sound;
      setPlayingId(item.id);
      await sound.playAsync();

      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          setPlayingId(null);
        }
      });
    } catch (err) {
      console.log('Playback error', err);
    }
  };

  // Picker handlers
  const pickImageFromGallery = async () => {
    setMediaModalVisible(false);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled) {
      const newMsg = {
        id: Date.now().toString(),
        image: result.assets[0].uri,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        fromMe: true,
      };
      setMessages((prev) => [...prev, newMsg]);
    }
  };
  const pickImageFromCamera = async () => {
    setMediaModalVisible(false);
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return;
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled) {
      const newMsg = {
        id: Date.now().toString(),
        image: result.assets[0].uri,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        fromMe: true,
      };
      setMessages((prev) => [...prev, newMsg]);
    }
  };
  const pickVideoFromGallery = async () => {
    setMediaModalVisible(false);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      quality: 0.7,
    });
    if (!result.canceled) {
      const newMsg = {
        id: Date.now().toString(),
        video: result.assets[0].uri,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        fromMe: true,
      };
      setMessages((prev) => [...prev, newMsg]);
    }
  };
  const pickVideoFromCamera = async () => {
    setMediaModalVisible(false);
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return;
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      quality: 0.7,
    });
    if (!result.canceled) {
      const newMsg = {
        id: Date.now().toString(),
        video: result.assets[0].uri,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        fromMe: true,
      };
      setMessages((prev) => [...prev, newMsg]);
    }
  };

  // Replace Alert with modal trigger
  const handleImagePick = () => {
    setMediaModalVisible(true);
  };

  // Tap handlers for preview
  const handleMediaPress = (type, uri) => {
    setPreviewMedia({ type, uri });
  };
  const closePreview = () => setPreviewMedia(null);

  const renderItem = ({ item }) => {
    if (item.unread) {
      return (
        <View style={styles.unreadSeparator}>
          <Text style={styles.unreadText}>Unread Messages</Text>
        </View>
      );
    }

    return (
      <View style={[styles.messageRow, item.fromMe ? styles.myMessage : styles.theirMessage]}>
        {item.text && <Text style={styles.messageText}>{item.text}</Text>}
        {item.image && (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => handleMediaPress('image', item.image)}
            style={styles.mediaBubble}
          >
            <Image
              source={{ uri: item.image }}
              style={styles.mediaImage}
              resizeMode="cover"
            />
          </TouchableOpacity>
        )}
        {item.video && (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => handleMediaPress('video', item.video)}
            style={styles.mediaBubble}
          >
            <Video
              source={{ uri: item.video }}
              style={styles.mediaImage}
              resizeMode="cover"
              isLooping
              useNativeControls={false}
              shouldPlay={false}
            />
            <View style={styles.playOverlay}>
              <Ionicons name="play-circle" size={48} color="#fff" style={{ opacity: 0.85 }} />
            </View>
          </TouchableOpacity>
        )}
        {item.audio && (
          <TouchableOpacity onPress={() => playAudio(item)} style={styles.voiceBubble}>
            <Ionicons
              name={playingId === item.id ? 'pause' : 'play'}
              size={18}
              color="#fff"
              style={{ marginRight: 6 }}
            />
            <Text style={styles.voiceText}>
              {playingId === item.id ? 'Playing...' : 'Play Voice Note'}
            </Text>
          </TouchableOpacity>
        )}
        <Text style={styles.messageTime}>{item.time}</Text>
      </View>
    );
  };
      <StatusBar backgroundColor={'#5e60b7'} barStyle="light-content" />
  return (
    
<LinearGradient
  colors={['#f5f4fd', '#ebeafa', '#d8d7f3']}
  style={styles.container}
>

      {/* Header - UNTOUCHED */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.avatarContainer}>
          <Image source={image} style={styles.profileImage} />
          <View style={styles.onlineDot} />
        </View>
        <View style={{ marginLeft: 10 }}>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.status}>Online</Text>
        </View>
        <View style={{ flexDirection: 'row', marginLeft: 'auto' }}>
  <TouchableOpacity>
    <Feather name="video" size={22} color="#fff" style={{ marginHorizontal: 14 }} />
  </TouchableOpacity>
  <TouchableOpacity onPress={() => navigation.navigate('CallScreen', { name, image })}>
    <Feather name="phone-call" size={22} color="#fff" style={{ marginHorizontal: 14 }} />
  </TouchableOpacity>
  <TouchableOpacity>
    <Feather name="more-vertical" size={22} color="#fff" style={{ marginRight: -12 }} />
  </TouchableOpacity>
        </View>

      </View>

      {/* Recording indicator */}
      {isRecording && (
        <View style={styles.recordingBanner}>
          <ActivityIndicator color="#fff" size="small" />
          <Text style={styles.recordingText}>Recording...</Text>
        </View>
      )}

      {/* Messages */}
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.chatArea}
        showsVerticalScrollIndicator={false}
      />

      {/* Input */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={10}
      >
        <View style={styles.inputRow}>
          <Entypo name="emoji-happy" size={24} color="#777" />
          <TouchableOpacity onPress={handleImagePick} style={{ marginLeft: 8 }}>
            <MaterialIcons name="attach-file" size={24} color="#777" />
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            placeholder={isRecording ? 'Recording…' : 'Fariin qor...'}
            value={newMessage}
            onChangeText={setNewMessage}
            editable={!isRecording}
          />
          {newMessage === '' ? (
            <TouchableOpacity
              onPressIn={startRecording}
              onPressOut={stopRecording}
              style={{ marginLeft: 8 }}
            >
              {isRecording ? (
                <ActivityIndicator size="small" color="#5e60b7" />
              ) : (
                <FontAwesome name="microphone" size={24} color="#5e60b7" />
              )}
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={sendMessage} style={{ marginLeft: 8 }}>
              <Ionicons name="send" size={26} color="#5e60b7" />
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>

      {/* Media Picker Modal */}
      <Modal
        visible={mediaModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setMediaModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Send Media</Text>
            <View style={styles.modalButtonRow}>
              <TouchableOpacity style={styles.modalButton} onPress={pickImageFromGallery}>
                <MaterialIcons name="photo-library" size={28} color="#5e60b7" />
                <Text style={styles.modalButtonText}>Image Gallery</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalButton} onPress={pickImageFromCamera}>
                <MaterialIcons name="photo-camera" size={28} color="#5e60b7" />
                <Text style={styles.modalButtonText}>Image Camera</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.modalButtonRow}>
              <TouchableOpacity style={styles.modalButton} onPress={pickVideoFromGallery}>
                <MaterialIcons name="video-library" size={28} color="#5e60b7" />
                <Text style={styles.modalButtonText}>Video Gallery</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalButton} onPress={pickVideoFromCamera}>
                <MaterialIcons name="videocam" size={28} color="#5e60b7" />
                <Text style={styles.modalButtonText}>Video Camera</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: '#eee', marginTop: 10 }]}
              onPress={() => setMediaModalVisible(false)}
            >
              <Text style={[styles.modalButtonText, { color: '#5e60b7', fontWeight: 'bold' }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Media Preview Modal */}
      <Modal
        visible={!!previewMedia}
        animationType="fade"
        transparent
        onRequestClose={closePreview}
      >
        <View style={styles.previewOverlay}>
          <TouchableOpacity style={styles.previewCloseBtn} onPress={closePreview}>
            <Ionicons name="close" size={32} color="#fff" />
          </TouchableOpacity>
          {previewMedia?.type === 'image' && (
            <Image
              source={{ uri: previewMedia.uri }}
              style={styles.previewMedia}
              resizeMode="contain"
            />
          )}
          {previewMedia?.type === 'video' && (
            <Video
              source={{ uri: previewMedia.uri }}
              style={styles.previewMedia}
              useNativeControls
              resizeMode="contain"
              shouldPlay
            />
          )}
        </View>
      </Modal>
    </LinearGradient>
  );
};

export default ChatScreen;

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#5e60b7',
    paddingTop: 20,
    paddingBottom: 15,
    paddingHorizontal: 15,
  },
  avatarContainer: {
    position: 'relative',
    marginLeft: 12,
  },
  profileImage: { width: 38, height: 38, borderRadius: 19 },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#2ecc40',
    borderWidth: 2,
    borderColor: '#fff',
  },
  name: { color: 'white', fontSize: 17, fontWeight: 'bold' },
  status: { color: '#d3d3d3', fontSize: 12 },
  chatArea: { padding: 15, paddingBottom: 70 },
  messageRow: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 20,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  myMessage: {
    backgroundColor: '#5e60b7',
    alignSelf: 'flex-end',
    borderBottomRightRadius: 0,
  },
  theirMessage: {
    backgroundColor: '#ffffffdd',
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 0,
  },
  messageText: { color: '#000', fontSize: 15 },
  messageTime: {
    fontSize: 10,
    color: '#888',
    textAlign: 'right',
    marginTop: 5,
  },
  unreadSeparator: {
    alignSelf: 'center',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    marginVertical: 10,
  },
  unreadText: {
    fontWeight: 'bold',
    color: '#999',
    fontSize: 12,
  },
  recordingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ff4d6d',
    padding: 6,
    paddingHorizontal: 12,
    margin: 10,
    borderRadius: 12,
    alignSelf: 'center',
    gap: 10,
  },
  recordingText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffffcc',
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
    borderRadius: 25,
    marginHorizontal: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5,
  },
  input: {
    flex: 1,
    marginHorizontal: 10,
    backgroundColor: '#f7f7f7',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    fontSize: 15,
  },
  voiceBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
    backgroundColor: '#5e60b7',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 18,
    shadowColor: '#5e60b7',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  voiceText: {
    color: '#fff',
    fontSize: 13,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 24,
    width: 320,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
    elevation: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5e60b7',
    marginBottom: 18,
  },
  modalButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 10,
  },
  modalButton: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 6,
    backgroundColor: '#f5f4fd',
    borderRadius: 12,
  },
  modalButtonText: {
    marginTop: 6,
    fontSize: 13,
    color: '#444',
  },
  mediaBubble: {
    marginTop: 5,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#e9e8f7',
    shadowColor: '#000',
    shadowOpacity: 0.13,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
    alignSelf: 'flex-start',
    maxWidth: 220,
    minWidth: 120,
    minHeight: 120,
    marginBottom: 4,
  },
  mediaImage: {
    width: 220,
    height: 220,
    borderRadius: 18,
  },
  playOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.18)',
  },
  previewOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewMedia: {
    width: '90%',
    height: '70%',
    borderRadius: 18,
    backgroundColor: '#222',
  },
  previewCloseBtn: {
    position: 'absolute',
    top: 40,
    right: 24,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 20,
    padding: 4,
  },
});
