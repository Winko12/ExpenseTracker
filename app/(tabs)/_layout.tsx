import { Ionicons } from '@expo/vector-icons'; // This gives us thousands of free icons!
import { Tabs } from 'expo-router';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#3B82F6', // The nice blue color when a tab is selected
        tabBarInactiveTintColor: '#9CA3AF', // Gray color when not selected
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 0,
          elevation: 10, // Adds a slight shadow on Android
          shadowColor: '#000', // Shadow for iOS
          shadowOpacity: 0.1,
          shadowRadius: 10,
          height: 60,
          paddingBottom: 10,
        },
        headerShown: false, // Hides the default top title bar because we made our own!
      }}>

      {/* First Tab (index.tsx) */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Expenses', // Changes the name from "index" to "Expenses"
          tabBarIcon: ({ color }) => (
            <Ionicons name="wallet" size={24} color={color} /> // Adds a wallet icon
          ),
        }}
      />

      {/* Second Tab (chart.tsx) */}
      <Tabs.Screen
        name="chart"
        options={{
          title: 'Analytics', // Changes the name from "chart" to "Analytics"
          tabBarIcon: ({ color }) => (
            <Ionicons name="pie-chart" size={24} color={color} /> // Adds a pie chart icon
          ),
        }}
      />

    </Tabs>
  );
}