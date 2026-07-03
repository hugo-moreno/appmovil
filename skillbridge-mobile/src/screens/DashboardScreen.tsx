import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, RefreshControl, Image
} from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { endpoints, API_URL } from '../config/api';
import { colors } from '../theme/colors';

export default function DashboardScreen({ navigation }: any) {
  const { user, token, logout } = useAuth();
  const [proyectos, setProyectos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { cargar(); }, []);

  async function cargar() {
    try {
      const res = await axios.get(endpoints.projects, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProyectos(res.data.proyectos || []);
    } catch (e) {}
    setLoading(false);
    setRefreshing(false);
  }

  const statusColor: Record<string, string> = {
    pending: '#f59e0b',
    in_progress: '#3b82f6',
    completed: '#10b981',
    cancelled: '#ef4444',
  };

  const statusLabel: Record<string, string> = {
    pending: 'Pendiente',
    in_progress: 'En progreso',
    completed: 'Completado',
    cancelled: 'Cancelado',
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); cargar(); }} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hola, {user?.first_name}</Text>
          <Text style={styles.role}>{user?.user_type === 'freelancer' ? 'Freelancer' : 'Cliente'}</Text>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
          <Text style={styles.logoutTxt}>Salir</Text>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{proyectos.length}</Text>
          <Text style={styles.statLabel}>Proyectos</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{proyectos.filter(p => p.status === 'completed').length}</Text>
          <Text style={styles.statLabel}>Completados</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{proyectos.filter(p => p.status === 'in_progress').length}</Text>
          <Text style={styles.statLabel}>En progreso</Text>
        </View>
      </View>

      {/* Acciones rápidas */}
      <Text style={styles.sectionTitle}>Acciones rápidas</Text>
      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Explorar')}>
          <Ionicons name="search-outline" size={22} color={colors.primary} style={styles.actionIcon} />
          <Text style={styles.actionTxt}>Explorar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Mensajes')}>
          <Ionicons name="chatbubble-outline" size={22} color={colors.primary} style={styles.actionIcon} />
          <Text style={styles.actionTxt}>Mensajes</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Perfil')}>
          <Ionicons name="person-outline" size={22} color={colors.primary} style={styles.actionIcon} />
          <Text style={styles.actionTxt}>Mi perfil</Text>
        </TouchableOpacity>
      </View>

      {/* Proyectos */}
      <Text style={styles.sectionTitle}>Mis proyectos</Text>
      {loading ? (
        <ActivityIndicator style={{ marginTop: 20 }} color={colors.primary} />
      ) : proyectos.length === 0 ? (
        <Text style={styles.empty}>No tienes proyectos aún</Text>
      ) : (
        proyectos.map(p => (
          <View key={p.id} style={styles.projectCard}>
            <View style={styles.projectHeader}>
              <Text style={styles.projectTitle} numberOfLines={1}>{p.service_title || p.title || 'Proyecto'}</Text>
              <View style={[styles.badge, { backgroundColor: statusColor[p.status] + '22' }]}>
                <Text style={[styles.badgeTxt, { color: statusColor[p.status] }]}>
                  {statusLabel[p.status] || p.status}
                </Text>
              </View>
            </View>
            <Text style={styles.projectSub}>
              Cliente: {p.client_first_name} {p.client_last_name}
            </Text>
            <View style={styles.projectFooter}>
              <Text style={styles.budget}>${p.budget} MXN</Text>
              {p.deadline && (
                <Text style={styles.deadline}>
                  Entrega: {new Date(p.deadline).toLocaleDateString('es-MX')}
                </Text>
              )}
            </View>
          </View>
        ))
      )}
      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.muted },
  header: { backgroundColor: colors.primary, padding: 20, paddingTop: 60, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  greeting: { fontSize: 22, fontWeight: '800', color: colors.white },
  role: { fontSize: 13, color: colors.accent, marginTop: 2 },
  logoutBtn: { backgroundColor: '#ffffff33', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  logoutTxt: { color: colors.white, fontSize: 13, fontWeight: '600' },
  statsRow: { flexDirection: 'row', padding: 16, gap: 12 },
  statCard: { flex: 1, backgroundColor: colors.card, borderRadius: 12, padding: 16, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  statNum: { fontSize: 26, fontWeight: '800', color: colors.primary },
  statLabel: { fontSize: 12, color: colors.mutedForeground, marginTop: 2 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.foreground, paddingHorizontal: 16, marginBottom: 12, marginTop: 8 },
  actionsRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 12, marginBottom: 20 },
  actionBtn: { flex: 1, backgroundColor: colors.card, borderRadius: 12, padding: 16, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  actionIcon: { marginBottom: 6 },
  actionTxt: { fontSize: 12, fontWeight: '600', color: colors.foreground },
  projectCard: { backgroundColor: colors.card, marginHorizontal: 16, marginBottom: 12, borderRadius: 12, padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  projectHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  projectTitle: { fontSize: 15, fontWeight: '700', color: colors.foreground, flex: 1, marginRight: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  badgeTxt: { fontSize: 11, fontWeight: '700' },
  projectSub: { fontSize: 13, color: colors.mutedForeground, marginBottom: 10 },
  projectFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  budget: { fontSize: 15, fontWeight: '800', color: colors.foreground },
  deadline: { fontSize: 12, color: colors.mutedForeground },
  empty: { textAlign: 'center', color: colors.mutedForeground, marginTop: 32, fontSize: 15 },
});
