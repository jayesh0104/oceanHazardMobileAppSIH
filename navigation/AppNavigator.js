import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from 'react-native';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import MapScreen from '../screens/MapScreen';
import ReportScreen from '../screens/ReportScreen';
import ProfileScreen from '../screens/ProfileScreen';
import FilterScreen from '../screens/FilterScreen';
import ReportDetails from '../screens/ReportDetails';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarStyle: {
          borderTopLeftRadius: 22,
          borderTopRightRadius: 22,
          position: 'absolute',
          height: 70,
          backgroundColor: '#fff',
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.09,
          shadowRadius: 9,
          elevation: 20,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <MaterialCommunityIcons name="home-outline" color={focused ? "#2560a3" : "#6a7a8a"} size={26} />
          ),
          tabBarLabel: ({ focused }) => (
            <Text style={{ fontSize: 13, color: focused ? '#2560a3' : '#6a7a8a', fontWeight: focused ? 'bold' : 'normal' }}>Home</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Map"
        component={MapScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <MaterialCommunityIcons name="map-outline" color={focused ? "#2560a3" : "#6a7a8a"} size={26} />
          ),
          tabBarLabel: ({ focused }) => (
            <Text style={{ fontSize: 13, color: focused ? '#2560a3' : '#6a7a8a', fontWeight: focused ? 'bold' : 'normal' }}>Map</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Report"
        component={ReportScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <MaterialCommunityIcons
              name="plus"
              size={30}
              color="#fff"
              style={{
                backgroundColor: '#2560a3',
                borderRadius: 28,
                padding: 13,
                elevation: 8,
                shadowColor: "#2560a3",
                shadowOpacity: 0.3,
                shadowOffset: { width: 0, height: 4 },
                shadowRadius: 12,
                borderWidth: 4,
                borderColor: '#fff',
                marginBottom: 10,
              }}
            />
          ),
          tabBarLabel: () => null,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <MaterialCommunityIcons name="account-outline" color={focused ? "#2560a3" : "#6a7a8a"} size={26} />
          ),
          tabBarLabel: ({ focused }) => (
            <Text style={{ fontSize: 13, color: focused ? '#2560a3' : '#6a7a8a', fontWeight: focused ? 'bold' : 'normal' }}>Profile</Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="Filters" component={FilterScreen} />
        <Stack.Screen name="ReportDetails" component={ReportDetails} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}