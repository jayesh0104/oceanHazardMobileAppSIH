import React, { useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { auth } from '../services/firebase';
import { LanguageContext } from '../context/LanguageContext';

export default function ProfileScreen({ navigation }) {
  const user = auth.currentUser;
  const { language, setLanguage } = useContext(LanguageContext);

  return (
    <View style={styles.bg}>
      <View style={styles.card}>
        <Text style={styles.title}>User Profile</Text>
        <Text style={styles.email}>
          Email: <Text style={styles.emailValue}>{user ? user.email : "N/A"}</Text>
        </Text>

        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={() => {
            auth.signOut();
            navigation.navigate('Login');
          }}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.label}>App Language:</Text>
      <View style={styles.pickerWrapper}>
        <Picker
          selectedValue={language}
          onValueChange={setLanguage}
          style={styles.picker}
          mode={Platform.OS === 'ios' ? 'dialog' : 'dropdown'}
          dropdownIconColor="#2560a3"
        >
          <Picker.Item label="English" value="en" color="#2560a3" />
          <Picker.Item label="हिंदी" value="hi" color="#2560a3" />
          <Picker.Item label="தமிழ்" value="ta" color="#2560a3" />
        </Picker>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    backgroundColor: '#def6ff',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 48 : 12,
  },
  card: {
    width: '90%',
    maxWidth: 400,
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 32,
    shadowColor: "#000",
    shadowOpacity: 0.13,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 12,
    elevation: 8,
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#2560a3',
    marginBottom: 14,
  },
  email: {
    fontSize: 17,
    color: '#2560a3',
    marginBottom: 10,
  },
  emailValue: {
    color: '#222',
    fontWeight: 'bold',
  },
  label: {
    fontSize: 18,
    color: '#2560a3',
    marginBottom: 6,
    fontWeight: 'bold',
    marginTop: 8,
  },
  pickerWrapper: {
    width: '100%',
    marginBottom: 30,
  },
  picker: {
    color: '#2560a3',
    fontSize: 16,
    width: '100%',
    height: 48,
  },
  logoutBtn: {
    width: '100%',
    backgroundColor: '#2560a3',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 7,
    shadowColor: "#2560a3",
    shadowOpacity: 0.09,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 4,
  },
  logoutText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
    letterSpacing: 1,
  },
});