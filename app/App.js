import React, { useState, useEffect, useContext } from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { SafeAreaProvider } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { View, Text, Image, StyleSheet, Animated, StatusBar } from "react-native";
import { enableScreens } from "react-native-screens";

// Screens & Context
import { MonitoringScreen } from "./src/screens/MonitoringScreen.js";
import { ControlScreen } from "./src/screens/ControlScreen.js";
import { ProfileScreen } from "./src/screens/ProfileScreen.js";
import { LoginScreen } from "./src/screens/LoginScreen.js";
import { AuthProvider, AuthContext } from "./src/context/AuthContext.js";
import { assertConfig } from "./src/services/config.js";

enableScreens(true);

const Tab = createMaterialTopTabNavigator();

// --- 1. Komponen Splash Screen Custom ---
function CustomSplashScreen({ onFinish }) {
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.8));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      })
    ]).start();

    const timer = setTimeout(() => {
      onFinish();
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.splashContainer}>
      <StatusBar hidden />
      <Animated.View style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }], alignItems: 'center' }}>
        <Image source={require('./assets/splash-icon.png')} style={styles.splashImage} />
        <Text style={styles.splashText}>IOTWatch</Text>
        <Text style={styles.splashSubText}>Monitoring System v1.0</Text>
      </Animated.View>
    </View>
  );
}

// --- 2. Navigasi Utama dengan Gesture ---
function MainNavigator() {
  const { user, isGuest } = useContext(AuthContext);

  if (!user && !isGuest) {
    return <LoginScreen />;
  }

  return (
    <Tab.Navigator
      tabBarPosition="bottom"
      initialLayout={{ width: 300 }}
      screenOptions={({ route }) => ({
        swipeEnabled: true, // AKTIFKAN GESTURE SWIPE
        tabBarActiveTintColor: "#2563eb",
        tabBarInactiveTintColor: "#94a3b8",
        tabBarIndicatorStyle: { backgroundColor: "#2563eb", height: 3, top: 0 },
        tabBarStyle: { backgroundColor: "#f8f9fb", borderTopWidth: 1, borderColor: "#e5e7eb", elevation: 0 },
        tabBarShowIcon: true,
        tabBarIcon: ({ color }) => {
          let iconName;
          if (route.name === "Monitoring") iconName = "analytics";
          else if (route.name === "Control") iconName = "options";
          else if (route.name === "Profile") iconName = "person";
          return <Ionicons name={iconName} size={24} color={color} />;
        },
        tabBarLabelStyle: { fontSize: 10, textTransform: 'none', marginTop: -5, fontWeight: '600' }
      })}
    >
      <Tab.Screen name="Monitoring" component={MonitoringScreen} />
      
      {/* Proteksi Rute: Control & Profile hanya untuk User Login */}
      {!isGuest && (
        <>
          <Tab.Screen name="Control" component={ControlScreen} />
          <Tab.Screen name="Profile" component={ProfileScreen} />
        </>
      )}
    </Tab.Navigator>
  );
}

export default function App() {
  const [isSplashVisible, setIsSplashVisible] = useState(true);

  useEffect(() => {
    assertConfig();
  }, []);

  if (isSplashVisible) {
    return <CustomSplashScreen onFinish={() => setIsSplashVisible(false)} />;
  }

  const theme = {
    ...DefaultTheme,
    colors: { ...DefaultTheme.colors, background: "#f8f9fb" },
  };

  return (
    <AuthProvider>
      <SafeAreaProvider>
        <NavigationContainer theme={theme}>
          <MainNavigator />
        </NavigationContainer>  
      </SafeAreaProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashImage: {
    width: 150,
    height: 150,
    resizeMode: 'contain',
    marginBottom: 20,
  },
  splashText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#2563eb',
    letterSpacing: 1,
  },
  splashSubText: {
    fontSize: 16,
    color: '#64748b',
    marginTop: 5,
  }
});