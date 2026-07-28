import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { avatarUrl } from '../config/api';
import { colors } from '../theme/colors';

export default function PerfilScreen({ navigation }: any) {
  const { user, logout } = useAuth();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          {user?.avatar ? (
            <Image source={{ uri: avatarUrl(user.avatar)! }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarTxt}>{user?.first_name?.[0]}{user?.last_name?.[0]}</Text>
            </View>
          )}
        </View>
        <Text style={styles.name}>{user?.first_name} {user?.last_name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeTxt}>{user?.user_type === 'freelancer' ? 'Freelancer' : 'Cliente'}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Información</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Nombre completo</Text>
          <Text style={styles.infoVal}>{user?.first_name} {user?.last_name}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Correo</Text>
          <Text style={styles.infoVal}>{user?.email}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Tipo de cuenta</Text>
          <Text style={styles.infoVal}>{user?.user_type === 'freelancer' ? 'Freelancer' : 'Cliente'}</Text>
        </View>
      </View>

      <View style={styles.menuSection}>
        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('EditarPerfil')}>
          <Ionicons name="create-outline" size={20} color={colors.primary} />
          <Text style={styles.menuItemTxt}>Editar perfil</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Wishlist')}>
          <Ionicons name="heart-outline" size={20} color={colors.primary} />
          <Text style={styles.menuItemTxt}>Guardados</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
        </TouchableOpacity>
        {user?.user_type === 'freelancer' && (
          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('PublicarServicio')}>
            <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
            <Text style={styles.menuItemTxt}>Publicar servicio</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Terminos')}>
          <Ionicons name="document-text-outline" size={20} color={colors.primary} />
          <Text style={styles.menuItemTxt}>Términos y condiciones</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('VerIntro')}>
          <Ionicons name="play-circle-outline" size={20} color={colors.primary} />
          <Text style={styles.menuItemTxt}>Ver introducción de nuevo</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Text style={styles.logoutTxt}>Cerrar sesión</Text>
      </TouchableOpacity>
      <View style={{ height: 120 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.muted },
  header: { backgroundColor: colors.primary, padding: 24, paddingTop: 60, alignItems: 'center' },
  avatarContainer: { marginBottom: 12 },
  avatar: { width: 80, height: 80, borderRadius: 40, borderWidth: 3, borderColor: colors.white },
  avatarPlaceholder: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.primaryDark, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: colors.white },
  avatarTxt: { color: colors.white, fontSize: 28, fontWeight: '700' },
  name: { fontSize: 22, fontWeight: '800', color: colors.white, marginBottom: 4 },
  email: { fontSize: 14, color: colors.accent, marginBottom: 10 },
  badge: { backgroundColor: '#ffffff33', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20 },
  badgeTxt: { color: colors.white, fontWeight: '700', fontSize: 13 },
  section: { backgroundColor: colors.card, margin: 16, borderRadius: 14, padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: colors.foreground, marginBottom: 14 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  infoLabel: { fontSize: 14, color: colors.mutedForeground },
  infoVal: { fontSize: 14, fontWeight: '600', color: colors.foreground, maxWidth: '60%', textAlign: 'right' },
  logoutBtn: { backgroundColor: colors.card, margin: 16, borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  logoutTxt: { color: colors.destructive, fontWeight: '700', fontSize: 15 },
  menuSection: { backgroundColor: colors.card, marginHorizontal: 16, borderRadius: 14, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  menuItemTxt: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.foreground },
});
