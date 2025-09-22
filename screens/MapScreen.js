import React from 'react';
import { View, StyleSheet } from 'react-native';
import MapDashboard from '../components/MapDashboard';

export default function MapScreen() {
  return (
    <View style={styles.container}>
      {/* Map at the top */}
      <MapDashboard />
      {/* Any other dashboard content can go here */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e0f3fc'
  },
});