import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Platform } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

export default function BottomNav({ navigation, active }) {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.item} onPress={() => navigation.navigate('Home')}>
        <MaterialCommunityIcons name="home-outline" size={26} color={active === 'Home' ? "#2560a3" : "#6a7a8a"} />
        <Text style={[styles.label, active === 'Home' && styles.labelActive]}>Home</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.item} onPress={() => navigation.navigate('Map')}>
        <MaterialCommunityIcons name="map-outline" size={26} color={active === 'Map' ? "#2560a3" : "#6a7a8a"} />
        <Text style={[styles.label, active === 'Map' && styles.labelActive]}>Map</Text>
      </TouchableOpacity>
      <View style={styles.plusWrapper}>
        <TouchableOpacity
          style={styles.plusBtn}
          onPress={() => navigation.navigate('AddReport')}
        >
          <MaterialCommunityIcons name="plus" size={30} color="#fff" />
        </TouchableOpacity>
      </View>
      <TouchableOpacity style={styles.item} onPress={() => navigation.navigate('Reports')}>
        <MaterialCommunityIcons name="file-document-outline" size={26} color={active === 'Reports' ? "#2560a3" : "#6a7a8a"} />
        <Text style={[styles.label, active === 'Reports' && styles.labelActive]}>Reports</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.item} onPress={() => navigation.navigate('Alerts')}>
        <MaterialCommunityIcons name="alert-outline" size={26} color={active === 'Alerts' ? "#2560a3" : "#6a7a8a"} />
        <Text style={[styles.label, active === 'Alerts' && styles.labelActive]}>Alerts</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.09,
    shadowRadius: 9,
    elevation: 20,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 28 : 18,
    paddingHorizontal: 6,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 4,
  },
  label: {
    fontSize: 13,
    color: '#6a7a8a',
    marginTop: 2,
  },
  labelActive: {
    color: '#2560a3',
    fontWeight: 'bold',
  },
  plusWrapper: {
    position: 'relative',
    top: -16,
    width: 72,
    alignItems: 'center',
  },
  plusBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2560a3',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: "#2560a3",
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 4,
    borderColor: '#fff',
  },
});