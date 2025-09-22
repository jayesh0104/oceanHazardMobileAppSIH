import React, { useContext } from 'react';
import { View } from 'react-native';
import ReportForm from '../components/ReportForm';
import { LanguageContext } from '../context/LanguageContext';

export default function ReportScreen({ navigation }) {
  const { language } = useContext(LanguageContext);

  return (
    <View style={{ flex: 1 }}>
      {/* Pass language to ReportForm */}
      <ReportForm
        language={language}
        onReport={() => navigation.goBack()}
      />
    </View>
  );
}