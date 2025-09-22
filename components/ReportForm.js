import React, { useState, useEffect, useContext } from 'react';
import { View, TextInput, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, Pressable, Image, Alert } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { db, storage, auth } from '../services/firebase';
import { addDoc, collection } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import EVENT_TYPES from '../constants/eventTypes';
import { translations } from '../i18n/translations';
import NetInfo from '@react-native-community/netinfo';
import { saveReportOffline } from '../services/offlineSync';
import { Video } from 'expo-av';
import { LanguageContext } from '../context/LanguageContext';

// Severity levels
const SEVERITY_LEVELS = ['Low', 'Medium', 'High', 'Critical'];

export default function ReportForm({ onReport }) {
  const { language } = useContext(LanguageContext);
  const t = translations[language];
  const [desc, setDesc] = useState('');
  const [additionalDesc, setAdditionalDesc] = useState('');
  const [eventType, setEventType] = useState(EVENT_TYPES[0]);
  const [severity, setSeverity] = useState(SEVERITY_LEVELS[0]);
  const [media, setMedia] = useState([]); // Array of {uri, type}
  const [offline, setOffline] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    (async () => {
      await ImagePicker.requestCameraPermissionsAsync();
      await Location.requestForegroundPermissionsAsync();
    })();
  }, []);

  // Take live photo/video and add to media array
  const takeMedia = async () => {
    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      quality: 0.7,
    });
    if (!result.canceled && result.assets?.length > 0) {
      result.assets.forEach(asset => {
        let type = asset.type || (asset.uri.toLowerCase().endsWith('.mp4') ? 'video' : 'image');
        setMedia(prev => [...prev, { uri: asset.uri, type }]);
      });
    }
  };

  // Remove media
  const removeMedia = (index) => {
    setMedia(media.filter((_, idx) => idx !== index));
  };

  // Validation function
  const validateForm = () => {
    if (!desc.trim()) {
      Alert.alert("Missing Information", "Please describe the event.");
      return false;
    }
    if (!additionalDesc.trim()) {
      Alert.alert("Missing Information", "Please provide additional details.");
      return false;
    }
    if (!eventType) {
      Alert.alert("Missing Information", "Please select the event type.");
      return false;
    }
    if (!severity) {
      Alert.alert("Missing Information", "Please select the severity level.");
      return false;
    }
    if (media.length === 0) {
      Alert.alert("Missing Media", "Please add at least one image or video.");
      return false;
    }
    return true;
  };

  // Submit report with all media, offline support
  const submitReport = async () => {
    if (!validateForm()) return;

    setUploading(true);
    let location;
    try {
      location = await Location.getCurrentPositionAsync({});
    } catch (err) {
      location = { coords: { latitude: null, longitude: null } };
    }

    let report = {
      desc,
      additionalDesc,
      eventType,
      severity,
      userId: auth.currentUser ? auth.currentUser.uid : "guest",
      timestamp: Date.now(),
      location: {
        lat: location?.coords?.latitude,
        lng: location?.coords?.longitude,
      },
      validated: false
    };

    try {
      const state = await NetInfo.fetch();
      let mediaUrls = [];
      for (let i = 0; i < media.length; i++) {
        const item = media[i];
        if (!item.uri) continue;
        // Upload media only if online
        if (state.isConnected) {
          try {
            const response = await fetch(item.uri);
            const blob = await response.blob();
            const ext = item.type === 'video' ? '.mp4' : '.jpg';
            const uniqueSuffix = `${Date.now()}_${i}_${Math.random().toString(36).substr(2, 6)}`;
            const fileRef = ref(storage, `reports/${report.userId}/${uniqueSuffix}${ext}`);
            await uploadBytes(fileRef, blob);
            const url = await getDownloadURL(fileRef);
            mediaUrls.push({ url, type: item.type });
          } catch (uploadErr) {
            // Upload error, skip file
          }
        } else {
          // Offline: just keep local uri for preview, not for upload
          mediaUrls.push({ uri: item.uri, type: item.type });
        }
      }
      report.media = mediaUrls;
      if (state.isConnected) {
        await addDoc(collection(db, "reports"), report);
        setUploading(false);
        onReport?.();
        setMedia([]);
        setDesc('');
        setAdditionalDesc('');
        setEventType(EVENT_TYPES[0]);
        setSeverity(SEVERITY_LEVELS[0]);
        setOffline(false);
      } else {
        // Offline: push to local cache
        setUploading(false);
        await saveReportOffline({ ...report, media: media });
        setOffline(true);
        Alert.alert("Offline", "No internet connection. Report saved locally and will be submitted when online.");
      }
    } catch (e) {
      setUploading(false);
      await saveReportOffline({ ...report, media: media });
      setOffline(true);
      Alert.alert("Offline", "Error submitting report. Report saved locally and will be submitted when online.");
    }
  };

  return (
    <View style={styles.bg}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>{t.describe_event}</Text>
        <TextInput
          placeholder={t.describe_event}
          placeholderTextColor="#2560a3"
          style={styles.input}
          onChangeText={setDesc}
          value={desc}
        />

        <Text style={styles.label}>{t.additional_details || "Additional Details"}</Text>
        <TextInput
          placeholder={t.additional_details || "Enter additional details"}
          placeholderTextColor="#2560a3"
          style={styles.input}
          onChangeText={setAdditionalDesc}
          value={additionalDesc}
        />

        <Text style={styles.label}>{t.event_type}</Text>
        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={eventType}
            onValueChange={setEventType}
            style={styles.picker}
            itemStyle={styles.pickerItem}
            mode={Platform.OS === 'ios' ? 'dialog' : 'dropdown'}
            dropdownIconColor="#2560a3"
          >
            {EVENT_TYPES.map(ev => (
      <Picker.Item
        key={ev.key}
        label={t.event_types[ev.key]} // Shows translation as label
        value={ev.key} // Store key, not display value
        color="#2560a3"
      />
    ))}
          </Picker>
        </View>

        <Text style={styles.label}>Severity</Text>
        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={severity}
            onValueChange={setSeverity}
            style={styles.picker}
            itemStyle={styles.pickerItem}
            mode={Platform.OS === 'ios' ? 'dialog' : 'dropdown'}
            dropdownIconColor="#2560a3"
          >
            {SEVERITY_LEVELS.map(level => (
            <Picker.Item
                key={level}
                label={t.severity_types[level.toLowerCase()]} // translated label
                value={level} // value you store (English)
                color="#2560a3"
            />
            ))}
          </Picker>
        </View>

        <Pressable style={styles.mediaBtn} onPress={takeMedia}>
          <Text style={styles.mediaBtnText}>{t.take_media || "Take Live Image/Video"}</Text>
        </Pressable>

        {/* MEDIA PREVIEW SECTION */}
        {media.length > 0 && (
          <ScrollView horizontal style={styles.mediaPreview}>
            {media.map((item, idx) =>
              <View key={item.uri + idx} style={styles.mediaItem}>
                {item.type === 'image' ? (
                  <Image source={{ uri: item.uri }} style={styles.image} />
                ) : (
                  <Video
                    source={{ uri: item.uri }}
                    style={styles.video}
                    resizeMode="cover"
                    useNativeControls
                    isLooping
                    shouldPlay={false}
                  />
                )}
                <TouchableOpacity onPress={() => removeMedia(idx)} style={styles.deleteBtn}>
                  <Text style={styles.deleteText}>✕</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        )}

        <Pressable
          style={[styles.submitBtn, uploading && styles.submitBtnDisabled]}
          onPress={submitReport}
          disabled={uploading}
        >
          <Text style={styles.submitText}>
            {uploading ? t.uploading || "Uploading..." : t.submit_report}
          </Text>
        </Pressable>
        {offline && <Text style={styles.offlineText}>{t.offline_data || "Report will be synced when online."}</Text>}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    backgroundColor: '#f4f8fb',
    paddingTop: Platform.OS === 'ios' ? 16 : 4,
  },
  container: {
    padding: 18,
    paddingBottom: 40,
    alignItems: 'center',
    justifyContent: 'flex-start',
    minHeight: 400,
  },
  label: {
    fontSize: 16,
    color: '#2560a3',
    fontWeight: 'bold',
    alignSelf: 'flex-start',
    marginBottom: 6,
    marginTop: 16,
  },
  input: {
    width: '100%',
    minHeight: 44,
    borderWidth: 1.5,
    borderColor: '#b4d7f6',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    fontSize: 15,
    backgroundColor: '#fff',
    color: '#2560a3',
    fontWeight: 'bold'
  },
  pickerWrapper: {
    width: '100%',
    height: 56,
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#2560a3',
    backgroundColor: '#fff',
    marginBottom: 18,
    overflow: 'hidden',
  },
  picker: {
    width: '100%',
    color: '#2560a3',
    fontSize: 17,
    backgroundColor: '#fff',
  },
  pickerItem: {
    color: '#2560a3',
    fontSize: 17,
    fontWeight: 'bold',
    backgroundColor: '#fff',
  },
  mediaBtn: {
    width: '100%',
    backgroundColor: '#2560a3',
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    marginVertical: 8,
  },
  mediaBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
    letterSpacing: 0.5,
  },
  submitBtn: {
    width: '100%',
    backgroundColor: '#2560a3',
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: "#2560a3",
    shadowOpacity: 0.09,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 4,
  },
  submitBtnDisabled: {
    backgroundColor: '#b4d7f6',
  },
  submitText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
    letterSpacing: 0.5,
  },
  mediaPreview: {
    flexDirection: 'row',
    marginVertical: 10,
    width: '100%',
  },
  mediaItem: {
    position: 'relative',
    marginRight: 12,
    alignItems: 'center'
  },
  image: {
    width: 95,
    height: 95,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#b4d7f6',
    backgroundColor: '#fff',
  },
  video: {
    width: 95,
    height: 95,
    borderRadius: 8,
    backgroundColor: '#ddd'
  },
  deleteBtn: {
    position: 'absolute',
    top: 4,
    right: 6,
    backgroundColor: 'rgba(255,0,0,0.8)',
    borderRadius: 12,
    padding: 2
  },
  deleteText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16
  },
  offlineText: {
    color: "orange",
    marginTop: 8,
    fontWeight: 'bold'
  }
});