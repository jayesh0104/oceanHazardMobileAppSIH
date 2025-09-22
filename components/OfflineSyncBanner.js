import React from "react";
import { View, Text } from "react-native";

export default function OfflineSyncBanner({ visible, message }) {
  if (!visible) return null;
  return (
    <View style={{ backgroundColor: "#ffd700", padding: 8 }}>
      <Text style={{ color: "#333" }}>{message}</Text>
    </View>
  );
}