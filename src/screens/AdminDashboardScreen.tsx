import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator,
  Alert, FlatList, RefreshControl, Image
} from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { endpoints, avatarUrl, API_URL } from '../config/api';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';

type Tab = 'stats' | 'usuarios' | 'servicios' | 'resenas';

export default function AdminDashboardScreen({ navigation }: any) {
  const { user, token, logout } = useAuth();
  const [tab, setTab] = useState<Tab>('stats');
  const [stats, setStats] = useState<any>(null);
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [servicios, setServicios] = useState<any[]>([]);
  const [resenas, setResenas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

  const cargar = useCallback(async () => {
    setErrorMsg('');
    try {
      const [statsRes, usuariosRes, serviciosRes, resenasRes] = await Promise.all([
        axios.get(endpoints.adminStats, authHeaders),
        axios.get(endpoints.adminUsuarios, authHeaders),
        axios.get(endpoints.adminServicios, authHeaders),
        axios.get(endpoints.adminResenas, authHeaders),
      ]);
      setStats(statsRes.data);
      setUsuarios(usuariosRes.data.usuarios || []);
      setServicios(serviciosRes.data.servicios || []);
      setResenas(resenasRes.data.reviews || []);
    } catch (e: any) {
      const detalle = e.response?.data?.error || e.response?.data?.details || e.message || 'Error desconocido';
      console.log('ADMIN ERROR >>>', e.message, e.response?.status, e.response?.data);
      setErrorMsg(`(${e.response?.status || 'sin conexión'}) ${detalle}`);
    }
    setLoading(false);
    setRefreshing(false);
  }, [token]);

  useEffect(() => { cargar(); }, [cargar]);

  async function toggleUsuarioActivo(u: any) {
    try {
      await axios.put(endpoints.adminUsuario(u.id), { is_active: u.is_active ? 0 : 1 }, authHeaders);
      cargar();
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.error || 'No se pudo actualizar');
    }
  }

  function eliminarUsuario(u: any) {
    Alert.alert('Eliminar usuario', `¿Eliminar a ${u.first_name} ${u.last_name}? Esta acción no se puede deshacer.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar', style: 'destructive', onPress: async () => {
          try {
            await axios.delete(endpoints.adminUsuario(u.id), authHeaders);
            cargar();
          } catch (e: any) {
            Alert.alert('Error', e.response?.data?.error || 'No se pudo eliminar');
          }
        }
      }
    ]);
  }

  async function toggleServicioActivo(s: any) {
    try {
      await axios.put(endpoints.adminModerarServicio(s.id), { is_active: s.is_active ? 0 : 1 }, authHeaders);
      cargar();
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.error || 'No se pudo moderar');
    }
  }

  function eliminarServicio(s: any) {
    Alert.alert('Eliminar servicio', `¿Eliminar "${s.title}" permanentemente?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar', style: 'destructive', onPress: async () => {
          try {
            await axios.delete(endpoints.servicio(s.id), authHeaders);
            cargar();
          } catch (e: any) {
            Alert.alert('Error', e.response?.data?.error || 'No se pudo eliminar');
          }
        }
      }
    ]);
  }

  function eliminarResena(r: any) {
    Alert.alert('Eliminar reseña', '¿Eliminar esta reseña?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar', style: 'destructive', onPress: async () => {
          try {
            await axios.delete(endpoints.adminResena(r.id), authHeaders);
            cargar();
          } catch (e: any) {
            Alert.alert('Error', 'No se pudo eliminar');
          }
        }
      }
    ]);
  }

  const TABS: { key: Tab; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'stats', label: 'Resumen', icon: 'stats-chart-outline' },
    { key: 'usuarios', label: 'Usuarios', icon: 'people-outline' },
    { key: 'servicios', label: 'Servicios', icon: 'briefcase-outline' },
    { key: 'resenas', label: 'Reseñas', icon: 'star-outline' },
  ];

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.eyebrow}>PANEL DE ADMINISTRACIÓN</Text>
            <Text style={styles.headerTitle}>Hola, {user?.first_name}</Text>
          </View>
          <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={18} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {errorMsg ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle-outline" size={18} color={colors.destructive} />
          <Text style={styles.errorBannerTxt}>{errorMsg}</Text>
        </View>
      ) : null}

      <View style={styles.tabsRow}>
        {TABS.map(t => (
          <TouchableOpacity key={t.key} style={[styles.tabBtn, tab === t.key && styles.tabBtnActive]} onPress={() => setTab(t.key)}>
            <Ionicons name={t.icon} size={16} color={tab === t.key ? colors.white : colors.mutedForeground} />
            <Text style={[styles.tabTxt, tab === t.key && styles.tabTxtActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === 'stats' && stats && (
        <ScrollView
          contentContainerStyle={styles.scroll}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); cargar(); }} />}
        >
          <View style={styles.statsGrid}>
            <StatCard icon="people" iconBg="#e0f2fe" iconColor="#0284c7" label="Usuarios" value={stats.usuarios.total} sub={`${stats.usuarios.activos} activos`} />
            <StatCard icon="briefcase" iconBg="#dcfce7" iconColor="#16a34a" label="Servicios" value={stats.servicios.total} sub={`${stats.servicios.activos} activos`} />
            <StatCard icon="document-text" iconBg="#fef3c7" iconColor="#d97706" label="Proyectos" value={stats.proyectos.total} sub={`${stats.proyectos.completados} completados`} />
            <StatCard icon="cash" iconBg="#dcfce7" iconColor="#16a34a" label="Recaudado" value={`$${stats.pagos.totalRecaudado}`} sub="MXN total" />
            <StatCard icon="star" iconBg="#fef3c7" iconColor="#d97706" label="Reseñas" value={stats.resenas.total} sub={`${stats.resenas.promedio} de calificación`} />
            <StatCard icon="person" iconBg="#ede9fe" iconColor="#7c3aed" label="Freelancers" value={stats.usuarios.freelancers} sub={`${stats.usuarios.clientes} clientes`} />
          </View>

          <Text style={styles.sectionTitle}>Accesos rápidos</Text>
          <View style={styles.quickRow}>
            <TouchableOpacity style={styles.quickBtn} onPress={() => setTab('servicios')}>
              <Ionicons name="shield-checkmark-outline" size={20} color={colors.primary} />
              <Text style={styles.quickBtnTxt}>Moderar servicios</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickBtn} onPress={() => setTab('usuarios')}>
              <Ionicons name="person-remove-outline" size={20} color={colors.primary} />
              <Text style={styles.quickBtnTxt}>Gestionar usuarios</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {tab === 'usuarios' && (
        <FlatList
          data={usuarios}
          keyExtractor={i => String(i.id)}
          contentContainerStyle={styles.scroll}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); cargar(); }} />}
          renderItem={({ item }) => (
            <View style={styles.row}>
              {item.avatar ? (
                <Image source={{ uri: avatarUrl(item.avatar)! }} style={styles.rowAvatar} />
              ) : (
                <View style={[styles.rowAvatar, styles.rowAvatarPlaceholder]}>
                  <Text style={styles.rowAvatarTxt}>{item.first_name?.[0]}</Text>
                </View>
              )}
              <View style={styles.rowInfo}>
                <Text style={styles.rowTitle} numberOfLines={1}>{item.first_name} {item.last_name}</Text>
                <Text style={styles.rowSub} numberOfLines={1}>{item.email} · {item.user_type}</Text>
              </View>
              <View style={[styles.statusDot, { backgroundColor: item.is_active ? '#10b981' : '#9ca3af' }]} />
              <TouchableOpacity style={styles.iconBtn} onPress={() => toggleUsuarioActivo(item)}>
                <Ionicons name={item.is_active ? 'pause-outline' : 'play-outline'} size={18} color={colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn} onPress={() => eliminarUsuario(item)}>
                <Ionicons name="trash-outline" size={18} color={colors.destructive} />
              </TouchableOpacity>
            </View>
          )}
        />
      )}

      {tab === 'servicios' && (
        <FlatList
          data={servicios}
          keyExtractor={i => String(i.id)}
          contentContainerStyle={styles.scroll}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); cargar(); }} />}
          renderItem={({ item }) => {
            const img = item.gallery_images?.[0];
            return (
            <View style={styles.serviceCard}>
              <TouchableOpacity style={styles.serviceCardTop} onPress={() => navigation.navigate('Servicio', { id: item.id })}>
                {img ? (
                  <Image source={{ uri: `${API_URL}${img}` }} style={styles.serviceThumb} resizeMode="cover" />
                ) : (
                  <View style={[styles.serviceThumb, styles.serviceThumbPlaceholder]}>
                    <Ionicons name="image-outline" size={20} color={colors.primary} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle} numberOfLines={1}>{item.title}</Text>
                  <Text style={styles.rowSub} numberOfLines={1}>{item.first_name} {item.last_name} · {item.category}</Text>
                  <Text style={styles.servicePrice}>${item.base_price} MXN</Text>
                </View>
                <View style={[styles.statusPill, { backgroundColor: item.is_active ? '#dcfce7' : '#f3f4f6' }]}>
                  <Text style={[styles.statusPillTxt, { color: item.is_active ? '#16a34a' : '#6b7280' }]}>
                    {item.is_active ? 'Activo' : 'Oculto'}
                  </Text>
                </View>
              </TouchableOpacity>
              {item.description ? (
                <Text style={styles.serviceDesc} numberOfLines={2}>{item.description}</Text>
              ) : null}
              <View style={styles.serviceCardActions}>
                <TouchableOpacity style={styles.actionChip} onPress={() => navigation.navigate('NotificarFreelancer', { servicio: item })}>
                  <Ionicons name="notifications-outline" size={14} color={colors.primary} />
                  <Text style={styles.actionChipTxt}>Notificar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionChip} onPress={() => toggleServicioActivo(item)}>
                  <Ionicons name={item.is_active ? 'eye-off-outline' : 'eye-outline'} size={14} color={colors.primary} />
                  <Text style={styles.actionChipTxt}>{item.is_active ? 'Ocultar' : 'Mostrar'}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionChip, styles.actionChipDanger]} onPress={() => eliminarServicio(item)}>
                  <Ionicons name="trash-outline" size={14} color={colors.destructive} />
                  <Text style={[styles.actionChipTxt, { color: colors.destructive }]}>Eliminar</Text>
                </TouchableOpacity>
              </View>
            </View>
            );
          }}
        />
      )}

      {tab === 'resenas' && (
        <FlatList
          data={resenas}
          keyExtractor={i => String(i.id)}
          contentContainerStyle={styles.scroll}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); cargar(); }} />}
          renderItem={({ item }) => (
            <View style={styles.reviewCard}>
              <View style={styles.reviewHeader}>
                <Text style={styles.rowTitle}>{item.client_first_name} {item.client_last_name}</Text>
                <TouchableOpacity onPress={() => eliminarResena(item)}>
                  <Ionicons name="trash-outline" size={16} color={colors.destructive} />
                </TouchableOpacity>
              </View>
              <View style={styles.starsRow}>
                {[1, 2, 3, 4, 5].map(n => (
                  <Ionicons key={n} name={n <= item.rating ? 'star' : 'star-outline'} size={14} color="#f59e0b" />
                ))}
              </View>
              <Text style={styles.rowSub}>Sobre: {item.service_title}</Text>
              {item.comment && <Text style={styles.reviewComment}>{item.comment}</Text>}
            </View>
          )}
        />
      )}
    </View>
  );
}

function StatCard({ icon, label, value, sub, iconBg, iconColor }: any) {
  return (
    <View style={styles.statCard}>
      <View style={[styles.statIconWrap, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statSub}>{sub}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.muted },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.muted },
  header: { backgroundColor: colors.white, padding: 20, paddingTop: 56, paddingBottom: 16 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { fontSize: 11, fontWeight: '800', color: colors.primary, letterSpacing: 0.8, marginBottom: 4 },
  headerTitle: { fontSize: 20, fontWeight: '800', color: colors.foreground },
  logoutBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.muted, justifyContent: 'center', alignItems: 'center' },
  errorBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fee2e2',
    padding: 12, marginHorizontal: 16, marginTop: 12, borderRadius: 10
  },
  errorBannerTxt: { flex: 1, color: '#991b1b', fontSize: 12, fontWeight: '600' },
  tabsRow: { flexDirection: 'row', backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border, paddingHorizontal: 8, paddingTop: 4 },
  tabBtn: { flex: 1, flexDirection: 'row', gap: 4, alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 10 },
  tabBtnActive: { backgroundColor: colors.primary, marginHorizontal: 2, marginBottom: 4 },
  tabTxt: { fontSize: 11, fontWeight: '700', color: colors.mutedForeground },
  tabTxtActive: { color: colors.white },
  scroll: { padding: 16, paddingBottom: 120 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statCard: {
    width: '47%', backgroundColor: colors.card, borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2
  },
  statIconWrap: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  statValue: { fontSize: 24, fontWeight: '800', color: colors.foreground },
  statLabel: { fontSize: 12, fontWeight: '600', color: colors.mutedForeground, marginTop: 2 },
  statSub: { fontSize: 11, color: colors.primary, marginTop: 4, fontWeight: '600' },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: colors.foreground, marginTop: 22, marginBottom: 12 },
  quickRow: { flexDirection: 'row', gap: 12 },
  quickBtn: {
    flex: 1, backgroundColor: colors.card, borderRadius: 14, padding: 16, alignItems: 'center', gap: 8,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2
  },
  quickBtnTxt: { fontSize: 12, fontWeight: '700', color: colors.foreground, textAlign: 'center' },
  row: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: 14,
    padding: 12, marginBottom: 10, gap: 10
  },
  rowAvatar: { width: 38, height: 38, borderRadius: 19 },
  rowAvatarPlaceholder: { backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  rowAvatarTxt: { color: colors.white, fontWeight: '700' },
  rowInfo: { flex: 1 },
  rowTitle: { fontSize: 14, fontWeight: '700', color: colors.foreground },
  rowSub: { fontSize: 12, color: colors.mutedForeground, marginTop: 2 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  iconBtn: { padding: 6 },
  serviceCard: { backgroundColor: colors.card, borderRadius: 14, padding: 14, marginBottom: 10 },
  serviceCardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 10 },
  serviceThumb: { width: 52, height: 52, borderRadius: 10 },
  serviceThumbPlaceholder: { backgroundColor: colors.accent, justifyContent: 'center', alignItems: 'center' },
  servicePrice: { fontSize: 13, fontWeight: '800', color: colors.primary, marginTop: 4 },
  serviceDesc: { fontSize: 12, color: colors.mutedForeground, lineHeight: 17, marginBottom: 10 },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusPillTxt: { fontSize: 11, fontWeight: '700' },
  serviceCardActions: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  actionChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderColor: colors.border,
    borderRadius: 10, paddingHorizontal: 10, paddingVertical: 7
  },
  actionChipDanger: { borderColor: '#fecaca' },
  actionChipTxt: { fontSize: 11, fontWeight: '700', color: colors.primary },
  reviewCard: { backgroundColor: colors.card, borderRadius: 14, padding: 14, marginBottom: 10 },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  starsRow: { flexDirection: 'row', gap: 2, marginBottom: 6 },
  reviewComment: { fontSize: 13, color: colors.foreground, marginTop: 6, lineHeight: 19 },
});
