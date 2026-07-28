import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, RefreshControl, Image
} from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { endpoints, API_URL, avatarUrl } from '../config/api';
import { colors } from '../theme/colors';

export default function DashboardScreen({ navigation }: any) {
  const { user, token, logout } = useAuth();
  const [proyectos, setProyectos] = useState<any[]>([]);
  const [notifsSinLeer, setNotifsSinLeer] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { cargar(); cargarNotificaciones(); }, []);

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

  async function cargarNotificaciones() {
    try {
      const res = await axios.get(endpoints.notificaciones, { headers: { Authorization: `Bearer ${token}` } });
      const noLeidas = (res.data.notificaciones || []).filter((n: any) => !n.is_read).length;
      setNotifsSinLeer(noLeidas);
    } catch (e) {}
  }

  async function avanzarEstado(p: any, nuevoEstado: string) {
    try {
      await axios.put(endpoints.proyecto(p.id), { status: nuevoEstado }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      cargar();
    } catch (e) {}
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
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greeting}>Hola, <Text style={styles.greetingName}>{user?.first_name}</Text></Text>
            <View style={styles.roleBadge}>
              <Text style={styles.role}>{user?.user_type === 'freelancer' ? 'Freelancer' : 'Cliente'}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <TouchableOpacity onPress={() => navigation.navigate('Notificaciones')} style={styles.bellBtn}>
              <Ionicons name="notifications-outline" size={20} color={colors.primary} />
              {notifsSinLeer > 0 && (
                <View style={styles.bellDot}>
                  <Text style={styles.bellDotTxt}>{notifsSinLeer > 9 ? '9+' : notifsSinLeer}</Text>
                </View>
              )}
            </TouchableOpacity>
            {user?.avatar ? (
              <Image source={{ uri: avatarUrl(user.avatar)! }} style={styles.headerAvatar} />
            ) : (
              <View style={[styles.headerAvatar, styles.headerAvatarPlaceholder]}>
                <Text style={styles.headerAvatarTxt}>{user?.first_name?.[0]}</Text>
              </View>
            )}
            <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
              <Ionicons name="log-out-outline" size={18} color={colors.primary} />
            </TouchableOpacity>
          </View>
        </View>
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
        {user?.user_type === 'freelancer' ? (
          <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('PublicarServicio')}>
            <Ionicons name="add-circle-outline" size={22} color={colors.primary} style={styles.actionIcon} />
            <Text style={styles.actionTxt}>Publicar</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Pagos')}>
            <Ionicons name="card-outline" size={22} color={colors.primary} style={styles.actionIcon} />
            <Text style={styles.actionTxt}>Pagos</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Proyectos */}
      <Text style={styles.sectionTitle}>Mis proyectos</Text>
      {loading ? (
        <ActivityIndicator style={{ marginTop: 20 }} color={colors.primary} />
      ) : proyectos.length === 0 ? (
        <Text style={styles.empty}>No tienes proyectos aún</Text>
      ) : (
        proyectos.map(p => {
          const esFreelancerDeEsteProyecto = p.freelancer_id === user?.id;
          return (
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
                {esFreelancerDeEsteProyecto
                  ? `Cliente: ${p.client_first_name} ${p.client_last_name}`
                  : `Freelancer: ${p.freelancer_first_name} ${p.freelancer_last_name}`}
              </Text>
              <View style={styles.projectFooter}>
                <Text style={styles.budget}>${p.budget} MXN</Text>
                {p.deadline && (
                  <Text style={styles.deadline}>
                    Entrega: {new Date(p.deadline).toLocaleDateString('es-MX')}
                  </Text>
                )}
              </View>

              <TouchableOpacity style={styles.updatesBtn} onPress={() => navigation.navigate('AvancesProyecto', { proyecto: p })}>
                <Ionicons name="document-text-outline" size={15} color={colors.primary} />
                <Text style={styles.updatesBtnTxt}>{esFreelancerDeEsteProyecto ? 'Gestionar avances' : 'Ver avances'}</Text>
              </TouchableOpacity>

              {esFreelancerDeEsteProyecto && p.status === 'pending' && (
                <TouchableOpacity style={styles.progressBtn} onPress={() => avanzarEstado(p, 'in_progress')}>
                  <Ionicons name="play-outline" size={14} color={colors.white} />
                  <Text style={styles.progressBtnTxt}>Iniciar trabajo</Text>
                </TouchableOpacity>
              )}
              {esFreelancerDeEsteProyecto && p.status === 'in_progress' && (
                <TouchableOpacity style={styles.progressBtn} onPress={() => avanzarEstado(p, 'completed')}>
                  <Ionicons name="checkmark-outline" size={14} color={colors.white} />
                  <Text style={styles.progressBtnTxt}>Marcar como completado</Text>
                </TouchableOpacity>
              )}
              {!esFreelancerDeEsteProyecto && p.status === 'completed' && (
                <TouchableOpacity style={styles.reviewBtn} onPress={() => navigation.navigate('DejarResena', { proyecto: p })}>
                  <Ionicons name="star-outline" size={14} color={colors.primary} />
                  <Text style={styles.reviewBtnTxt}>Dejar reseña</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })
      )}
      <View style={{ height: 120 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.muted },
  header: { backgroundColor: colors.white, padding: 20, paddingTop: 60, paddingBottom: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting: { fontSize: 22, fontWeight: '700', color: colors.foreground },
  greetingName: { color: colors.primary, fontWeight: '800' },
  roleBadge: { backgroundColor: colors.accent, alignSelf: 'flex-start', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, marginTop: 6 },
  role: { fontSize: 11, color: colors.primary, fontWeight: '700' },
  headerAvatar: { width: 44, height: 44, borderRadius: 22 },
  headerAvatarPlaceholder: { backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  headerAvatarTxt: { color: colors.white, fontWeight: '700', fontSize: 16 },
  logoutBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.muted, justifyContent: 'center', alignItems: 'center' },
  bellBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.muted, justifyContent: 'center', alignItems: 'center', position: 'relative' },
  bellDot: {
    position: 'absolute', top: -2, right: -2, backgroundColor: colors.destructive, borderRadius: 9,
    minWidth: 18, height: 18, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 3,
    borderWidth: 1.5, borderColor: colors.white
  },
  bellDotTxt: { color: colors.white, fontSize: 9, fontWeight: '800' },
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
  reviewBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, alignSelf: 'flex-start' },
  reviewBtnTxt: { fontSize: 12, fontWeight: '700', color: colors.primary },
  progressBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12, alignSelf: 'flex-start',
    backgroundColor: colors.primary, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8
  },
  progressBtnTxt: { fontSize: 12, fontWeight: '700', color: colors.white },
  updatesBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12, alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.primary, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  updatesBtnTxt: { fontSize: 12, fontWeight: '700', color: colors.primary },
});
