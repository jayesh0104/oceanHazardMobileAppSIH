import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity } from 'react-native';

export default function ReportDetails({ route, navigation }) {
  const { report } = route.params;
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Report Details</Text>
        <Text style={styles.label}>Description:</Text>
        <Text style={styles.value}>{report.desc}</Text>
        <Text style={styles.label}>Validated:</Text>
        <Text style={styles.value}>{report.validated ? "Yes" : "No"}</Text>
        <Text style={styles.label}>Images:</Text>
        {report.media && report.media.length > 0 ? (
          report.media.map((mediaItem, idx) =>
            mediaItem.type === "image" ? (
              <Image key={idx} source={{ uri: mediaItem.url }} style={styles.image} />
            ) : null
          )
        ) : (
          <Text style={styles.value}>No images</Text>
        )}
      </ScrollView>

      {/* Back button at the bottom */}
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.backBtnText}>Back</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 18, alignItems: "center", minHeight: 380, paddingBottom: 100 },
  title: { fontSize: 24, fontWeight: "bold", color: "#2560a3", marginBottom: 16, marginTop: 30 },
  label: { color: "#2560a3", fontWeight: "bold", marginTop: 8, marginBottom: 4, fontSize: 16 },
  value: { fontSize: 15, color: "#222", marginBottom: 8 },
  image: { width: 250, height: 250, borderRadius: 12, marginVertical: 8 },
  backBtn: {
    position: 'absolute',
    bottom: 28,
    left: 18,
    right: 18,
    backgroundColor: '#2560a3',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    elevation: 4,
    shadowColor: "#2560a3",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
  },
  backBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
    letterSpacing: 1,
  },
});