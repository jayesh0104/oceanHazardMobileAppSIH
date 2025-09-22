import React, { useState } from 'react';
import { View, TextInput, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { auth, db } from '../services/firebase';
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { translations } from '../i18n/translations';

export default function RegisterScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [language, setLanguage] = useState('en');
  const [activeTab, setActiveTab] = useState('signup');
  const t = translations[language];

  const handleRegister = async () => {
    try {
      const res = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", res.user.uid), { email, role: "citizen", language });
      navigation.navigate('MainTabs'); // or navigation.navigate('MainTabs', { screen: 'Home' })
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <View style={styles.bg}>
      <View style={styles.card}>
        <Image
          source={require('../assets/logo.png')}
          style={styles.logo}
        />
        <Text style={styles.title}>Ocean Guard</Text>
        <Text style={styles.subtitle}>Crowdsourced Ocean Hazard Reporting</Text>
        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'login' && styles.tabActive]}
            onPress={() => {
              setActiveTab('login');
              navigation.navigate('Login');
            }}
          >
            <Text style={[styles.tabText, activeTab === 'login' && styles.tabTextActive]}>
              {t.login}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'signup' && styles.tabActive]}
            onPress={() => setActiveTab('signup')}
          >
            <Text style={[styles.tabText, activeTab === 'signup' && styles.tabTextActive]}>
              {t.register}
            </Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.fieldLabel}>{t.email}</Text>
        <TextInput
          placeholder={t.email}
          placeholderTextColor="#888"
          style={styles.input}
          onChangeText={setEmail}
          value={email}
        />
        <Text style={styles.fieldLabel}>{t.password}</Text>
        <TextInput
          placeholder={t.password}
          placeholderTextColor="#888"
          style={styles.input}
          secureTextEntry
          onChangeText={setPassword}
          value={password}
        />
        <Text style={styles.fieldLabel}>Language</Text>
        <Picker
          selectedValue={language}
          onValueChange={setLanguage}
          style={styles.picker}
          itemStyle={styles.pickerItem}
        >
          <Picker.Item label="English" value="en" color="#333" />
          <Picker.Item label="हिंदी" value="hi" color="#333" />
        </Picker>
        <TouchableOpacity style={styles.primaryBtn} onPress={handleRegister}>
          <Text style={styles.primaryBtnText}>{t.register}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    backgroundColor: '#e0f3fc',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: '90%',
    maxWidth: 380,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 28,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 6,
    alignItems: 'center',
  },
  logo: {
    width: 54,
    height: 54,
    marginBottom: 12,
    resizeMode: 'contain'
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2560a3',
    marginBottom: 2,
    textAlign: 'center'
  },
  subtitle: {
    fontSize: 14,
    color: '#5896c1',
    marginBottom: 18,
    textAlign: 'center'
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#f1f3f7',
    borderRadius: 16,
    marginBottom: 18,
    width: '100%',
    justifyContent: 'center'
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 16,
    alignItems: 'center'
  },
  tabActive: {
    backgroundColor: '#e6eef7',
  },
  tabText: {
    fontWeight: 'bold',
    color: '#aaa',
    fontSize: 16
  },
  tabTextActive: {
    color: '#2560a3',
  },
  fieldLabel: {
    alignSelf: 'flex-start',
    marginLeft: 6,
    marginBottom: 2,
    color: '#2560a3',
    fontSize: 13,
    fontWeight: 'bold'
  },
  input: {
    borderWidth: 1,
    borderColor: '#c4e0f7',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    width: '100%',
    color: '#222',
    backgroundColor: '#f9fdff'
  },
  picker: {
    backgroundColor: '#fff',
    color: '#222',
    marginBottom: 12,
    width: '100%'
  },
  pickerItem: {
    color: '#222'
  },
  primaryBtn: {
    marginTop: 10,
    width: '100%',
    backgroundColor: '#2560a3',
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 17
  }
});