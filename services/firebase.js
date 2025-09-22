import { initializeApp, getApps } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
    apiKey: "AIzaSyBfAYhDoYLgQeiujQsp6zQTrdAOkmZ1bIY",
    authDomain: "sih25-472317-7ad51.firebaseapp.com",
    projectId: "sih25-472317-7ad51",
    storageBucket: "sih25-472317-7ad51.firebasestorage.app",
    messagingSenderId: "777523139075",
    appId: "1:777523139075:web:57432c5c27edc6a735b436",
    measurementId: "G-4FQXV9YF4L"
  
};


const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Auth persistence for React Native
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

export const db = getFirestore(app);
export const storage = getStorage(app);