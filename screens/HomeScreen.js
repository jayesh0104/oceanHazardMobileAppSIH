import React, { useEffect, useState, useContext } from 'react';
import { View, Text, FlatList, StyleSheet, Pressable, Platform, Alert } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { db } from '../services/firebase';
import { collection, query, orderBy, where, limit, getDocs, addDoc } from "firebase/firestore";
import EVENT_TYPES from '../constants/eventTypes';
import { LanguageContext } from '../context/LanguageContext';
import { translations } from '../i18n/translations';
import * as SecureStore from 'expo-secure-store';
import NetInfo from '@react-native-community/netinfo';

// --- Offline report sync helpers ---
async function saveReportOffline(report) {
  const reports = JSON.parse(await SecureStore.getItemAsync('offline_reports') || '[]');
  reports.push(report);
  await SecureStore.setItemAsync('offline_reports', JSON.stringify(reports));
}

async function syncReportsIfOnline(submitFn, showAlert = true) {
  const state = await NetInfo.fetch();
  const reports = JSON.parse(await SecureStore.getItemAsync('offline_reports') || '[]');
  if (reports.length === 0) {
    if (showAlert) Alert.alert("Offline Sync", "No offline reports to sync.");
    return;
  }
  if (state.isConnected) {
    for (let report of reports) await submitFn(report);
    await SecureStore.deleteItemAsync('offline_reports');
    if (showAlert) Alert.alert("Offline Sync", "Offline reports have been synced!");
  } else {
    if (showAlert) Alert.alert("Offline Sync", "No internet connection. Reports will sync when online.");
  }
}

// --- Firestore submit function (used for syncing) ---
async function submitReportToFirestore(report) {
  try {
    // Remove local-only id if present
    const { id, ...reportData } = report;
    await addDoc(collection(db, "reports"), reportData);
  } catch (e) {
    console.warn('Error syncing report', e);
  }
}

export default function HomeScreen({ navigation }) {
  const [reports, setReports] = useState([]);
  const [selectedType, setSelectedType] = useState('');
  const [date, setDate] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [offlineCount, setOfflineCount] = useState(0);

  // Get language and translations from context
  const { language } = useContext(LanguageContext);
  const t = translations[language];

  // Count offline reports on mount and when focused
  async function updateOfflineCount() {
    const offline = JSON.parse(await SecureStore.getItemAsync('offline_reports') || '[]');
    setOfflineCount(offline.length);
  }

  // Fetch reports from Firestore
  const fetchReports = async () => {
    try {
      let filters = [];
      if (selectedType) {
        console.log('Filtering for eventType:', selectedType);
        filters.push(where("eventType", "==", selectedType));
      }
      if (date) {
        const start = new Date(date);
        start.setHours(0, 0, 0, 0);
        const end = new Date(date);
        end.setHours(23, 59, 59, 999);
        filters.push(where("timestamp", ">=", start.getTime()));
        filters.push(where("timestamp", "<=", end.getTime()));
      }
      let q;
      if (filters.length) {
        q = query(collection(db, "reports"), ...filters, orderBy("timestamp", "desc"), limit(10));
      } else {
        q = query(collection(db, "reports"), orderBy("timestamp", "desc"), limit(10));
      }
      const snapshot = await getDocs(q);
      setReports(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error("Error fetching reports:", error);
      setReports([]);
    }
  };

  // Update offline count on mount and after sync
  useEffect(() => {
    updateOfflineCount();
    // Optionally auto-sync offline reports when online
    syncReportsIfOnline(submitReportToFirestore, false).then(updateOfflineCount);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchReports();
  }, [selectedType, date]);

  return (
    <View style={styles.container}>
      <View style={styles.innerContent}>
        <Text style={styles.title}>{t.dashboard || "Recent Reports"}</Text>
        {/* Offline sync info and manual sync */}
        <View style={styles.offlineBar}>
          <View style={styles.offlineBarCol}>
            <Text style={styles.offlineText}>
              {t.offline_data || "Offline reports"}: {offlineCount}
            </Text>
            <Pressable style={styles.syncBtn} onPress={async () => {
              await syncReportsIfOnline(submitReportToFirestore, true);
              updateOfflineCount();
            }}>
              <Text style={styles.syncBtnText}>{"Sync Now"}</Text>
            </Pressable>
          </View>
        </View>
        <View style={styles.filters}>
          {/* Filter by Type */}
          <Text style={styles.label}>{t.event_type || "Event Type"}</Text>
          <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={selectedType}
            onValueChange={setSelectedType}
            style={styles.picker}
            itemStyle={styles.pickerItem}
            mode={Platform.OS === 'ios' ? 'dialog' : 'dropdown'}
            dropdownIconColor="#2560a3"
            >
            <Picker.Item label={t.event_type + " (All)"} value="" color="#2560a3" />
            {EVENT_TYPES.map(ev => (
                <Picker.Item
                key={ev.key}
                label={t.event_types[ev.key] || ev.value}
                value={ev.value} // << CHANGED HERE!
                color="#2560a3"
                />
            ))}
            </Picker>
          </View>

          {/* Filter by Date */}
          <Text style={styles.label}>{t.filters || "Date"}</Text>
          <Pressable
            style={styles.dateBtn}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={styles.dateBtnText}>
              {date ? new Date(date).toLocaleDateString() : t.filters || "Filter by Date"}
            </Text>
          </Pressable>
          {showDatePicker && (
            <DateTimePicker
              value={date ? new Date(date) : new Date()}
              mode="date"
              display="default"
              onChange={(event, selectedDate) => {
                setShowDatePicker(false);
                if (selectedDate) setDate(selectedDate);
              }}
              maximumDate={new Date()}
            />
          )}

          {/* Reset Filters */}
          <Pressable
            style={styles.clearBtn}
            onPress={() => {
              setSelectedType('');
              setDate(null);
            }}
          >
            <Text style={styles.clearBtnText}>{"Clear Filters"}</Text>
          </Pressable>
        </View>
        {reports.length === 0 ? (
          <Text style={styles.noData}>{t.missing_information || "No reports found."}</Text>
        ) : (
          <FlatList
            data={reports}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <Pressable onPress={() => navigation.navigate('ReportDetails', { report: item })}>
                <View style={styles.warningCard}>
                  <Text style={styles.eventType}>{t.event_types[item.eventType] || item.eventType}</Text>
                  <Text style={styles.warningText}>{item.desc}</Text>
                  <Text style={styles.timestamp}>{new Date(item.timestamp).toLocaleString()}</Text>
                </View>
              </Pressable>
            )}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#e0f3fc', padding: 16 },
  innerContent: { marginTop: 32 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#2560a3', marginBottom: 16 },
  noData: { color: '#6a7a8a', textAlign: 'center' },
  filters: {
    marginBottom: 16,
    gap: 8,
    flexDirection: 'column',
  },
  label: {
    fontSize: 16,
    color: '#2560a3',
    fontWeight: 'bold',
    alignSelf: 'flex-start',
    marginBottom: 6,
    marginTop: 16,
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
  dateBtn: {
    width: '100%',
    backgroundColor: '#2560a3',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 8,
  },
  dateBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  clearBtn: {
    width: '100%',
    backgroundColor: '#6a7a8a',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 8,
  },
  clearBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  warningCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    elevation: 2,
  },
  eventType: { color: '#d32f2f', fontWeight: 'bold', fontSize: 16 },
  warningText: { color: '#222', marginBottom: 4 },
  timestamp: { color: '#6a7a8a', fontSize: 12 },
  offlineBar: {
    marginBottom: 10,
    backgroundColor: '#fdf3d6',
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: '#ffd760',
  },
  offlineBarCol: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  offlineText: {
    color: "#ff9800",
    fontWeight: 'bold',
    fontSize: 15,
    marginBottom: 6,
  },
  syncBtn: {
    backgroundColor: '#2560a3',
    borderRadius: 8,
    paddingVertical: 7,
    paddingHorizontal: 16,
    alignSelf: 'flex-start',
  },
  syncBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
});