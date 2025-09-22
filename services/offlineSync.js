import * as SecureStore from 'expo-secure-store';
import NetInfo from '@react-native-community/netinfo';
import { db } from './firebase';
import { addDoc, collection } from "firebase/firestore";

/**
 * Save a report to device cache for offline sync
 * @param {object} report
 */
export async function saveReportOffline(report) {
  const reports = JSON.parse(await SecureStore.getItemAsync('offline_reports') || '[]');
  reports.push(report);
  await SecureStore.setItemAsync('offline_reports', JSON.stringify(reports));
}

/**
 * Try to push cached reports to Firestore when online.
 * Call this from HomeScreen or any screen after submit.
 */
export async function syncReportsIfOnline() {
  const state = await NetInfo.fetch();
  if (!state.isConnected) return false;
  const reports = JSON.parse(await SecureStore.getItemAsync('offline_reports') || '[]');
  for (let report of reports) {
    // Remove local-only id if present
    const { id, ...data } = report;
    await addDoc(collection(db, "reports"), data);
  }
  await SecureStore.deleteItemAsync('offline_reports');
  return true;
}