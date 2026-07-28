import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { colors } from './src/theme/colors';
import { endpoints } from './src/config/api';
import LoginScreen from './src/screens/LoginScreen';
import RegistroScreen from './src/screens/RegistroScreen';
import ExplorarScreen from './src/screens/ExplorarScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import MensajesScreen from './src/screens/MensajesScreen';
import PerfilScreen from './src/screens/PerfilScreen';
import ServicioDetalleScreen from './src/screens/ServicioDetalleScreen';
import ContratarScreen from './src/screens/ContratarScreen';
import PublicarServicioScreen from './src/screens/PublicarServicioScreen';
import RecuperarPasswordScreen from './src/screens/RecuperarPasswordScreen';
import ChatScreen from './src/screens/ChatScreen';
import EditarPerfilScreen from './src/screens/EditarPerfilScreen';
import TerminosScreen from './src/screens/TerminosScreen';
import WishlistScreen from './src/screens/WishlistScreen';
import DejarResenaScreen from './src/screens/DejarResenaScreen';
import AdminDashboardScreen from './src/screens/AdminDashboardScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import SplashScreen from './src/screens/SplashScreen';
import VerIntroScreen from './src/screens/VerIntroScreen';
import NotificarFreelancerScreen from './src/screens/NotificarFreelancerScreen';
import NotificacionesScreen from './src/screens/NotificacionesScreen';
import AgregarAvanceScreen from './src/screens/AgregarAvanceScreen';
import AvancesProyectoScreen from './src/screens/AvancesProyectoScreen';
import PagosScreen from './src/screens/PagosScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
    Dashboard: focused ? 'home' : 'home-outline',
    Explorar: focused ? 'search' : 'search-outline',
    Mensajes: focused ? 'chatbubble' : 'chatbubble-outline',
    Perfil: focused ? 'person' : 'person-outline',
  };
  if (focused) {
    return (
      <View style={tabStyles.activeBadge}>
        <Ionicons name={icons[name]} size={20} color={colors.white} />
      </View>
    );
  }
  return <Ionicons name={icons[name]} size={22} color={colors.mutedForeground} />;
}

const tabStyles = StyleSheet.create({
  activeBadge: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: colors.primary, shadowOpacity: 0.35, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 4,
  },
});

function MainTabs() {
  const { token } = useAuth();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!token) return;
    let activo = true;
    async function chequear() {
      try {
        const res = await axios.get(endpoints.conversations, { headers: { Authorization: `Bearer ${token}` } });
        if (!activo) return;
        const total = (res.data.conversaciones || []).reduce((acc: number, c: any) => acc + (c.unread_count || 0), 0);
        setUnread(total);
      } catch (e) {}
    }
    chequear();
    const interval = setInterval(chequear, 8000);
    return () => { activo = false; clearInterval(interval); };
  }, [token]);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarShowLabel: true,
        tabBarStyle: {
          position: 'absolute', left: 20, right: 20, bottom: 24,
          height: 76, borderRadius: 28, borderTopWidth: 0,
          backgroundColor: colors.white,
          shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 10,
          paddingHorizontal: 8,
        },
        tabBarItemStyle: { paddingTop: 10, paddingBottom: 6 },
        tabBarLabelStyle: { fontSize: 10.5, fontWeight: '700', marginTop: 4 },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ tabBarLabel: 'Inicio' }} />
      <Tab.Screen name="Explorar" component={ExplorarScreen} />
      <Tab.Screen
        name="Mensajes"
        component={MensajesScreen}
        options={{ tabBarBadge: unread > 0 ? unread : undefined, tabBarBadgeStyle: { backgroundColor: colors.destructive, fontSize: 10 } }}
      />
      <Tab.Screen name="Perfil" component={PerfilScreen} />
    </Tab.Navigator>
  );
}

function AppNavigator({ onboardingSeen, markOnboardingSeen }: { onboardingSeen: boolean; markOnboardingSeen: () => void }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!onboardingSeen) {
    return <OnboardingScreen onFinish={markOnboardingSeen} />;
  }

  const esAdmin = user?.user_type === 'admin';

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          esAdmin ? (
            <>
              <Stack.Screen name="Main" component={AdminDashboardScreen} />
              <Stack.Screen name="NotificarFreelancer" component={NotificarFreelancerScreen} />
              <Stack.Screen name="Servicio" component={ServicioDetalleScreen} />
            </>
          ) : (
            <>
              <Stack.Screen name="Main" component={MainTabs} />
              <Stack.Screen name="Servicio" component={ServicioDetalleScreen} />
              <Stack.Screen name="Contratar" component={ContratarScreen} />
              <Stack.Screen name="PublicarServicio" component={PublicarServicioScreen} />
              <Stack.Screen name="Chat" component={ChatScreen} />
              <Stack.Screen name="EditarPerfil" component={EditarPerfilScreen} />
              <Stack.Screen name="Terminos" component={TerminosScreen} />
              <Stack.Screen name="Wishlist" component={WishlistScreen} />
              <Stack.Screen name="DejarResena" component={DejarResenaScreen} />
              <Stack.Screen name="VerIntro" component={VerIntroScreen} />
              <Stack.Screen name="Notificaciones" component={NotificacionesScreen} />
              <Stack.Screen name="AgregarAvance" component={AgregarAvanceScreen} />
              <Stack.Screen name="AvancesProyecto" component={AvancesProyectoScreen} />
              <Stack.Screen name="Pagos" component={PagosScreen} />
            </>
          )
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Registro" component={RegistroScreen} />
            <Stack.Screen name="RecuperarPassword" component={RecuperarPasswordScreen} />
            <Stack.Screen name="Terminos" component={TerminosScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [onboardingSeen, setOnboardingSeen] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem('onboarding_seen').then(val => setOnboardingSeen(val === 'true'));
  }, []);

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  if (onboardingSeen === null) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <AuthProvider>
      <AppNavigator onboardingSeen={onboardingSeen} markOnboardingSeen={() => setOnboardingSeen(true)} />
    </AuthProvider>
  );
}
