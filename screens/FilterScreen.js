import React, { useState } from "react";
import { View, Button, TextInput } from "react-native";
import EVENT_TYPES from "../constants/eventTypes";
import { Picker } from '@react-native-picker/picker';

export default function FilterScreen({ navigation }) {
  const [eventType, setEventType] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");

  // Filtering logic can be integrated as needed
  return (
    <View style={{ padding: 16 }}>
      <Picker selectedValue={eventType} onValueChange={setEventType}>
        <Picker.Item label="Select Event Type" value="" />
        {EVENT_TYPES.map(ev => <Picker.Item key={ev} label={ev} value={ev} />)}
      </Picker>
      <TextInput placeholder="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} />
      <TextInput placeholder="Location (city or area)" value={location} onChangeText={setLocation} />
      <Button title="Apply Filters" onPress={() => navigation.goBack()} />
    </View>
  );
}