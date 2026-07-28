import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, RefreshControl
} from 'react-native';
import axios from 'axios';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { endpoints } from '../config/api';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';

export default function NotificacionesScreen({ navigation }: any) {
  const { token } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const res = await axios.get(endpoints.notificaciones, { headers: { Authorization: `Bearer ${token}` } });
      setItems(res.data.notificaciones || []);
    } catch (e) {}
    setLoading(false);
    setRefreshing(false);
  }, [token]);

  useFocusEffect(useCallback(() => { cargar(); }, [cargar]));

  async function marcarLeida(item: any) {
    if (item.is_read) return;
    setItems(prev => prev.map(n => n.id === item.id ? { ...n, is_read: 1 } : n));
    try {
      await axios.put(endpoints.notificacionLeida(item.id), {}, { headers: { Authorization: `Bearer ${token}` } });
    } catch (e) {}
  }

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notificaciones</Text>
        <View style={{ width: 22 }} />
      </View>

      <FlatList
        data={items}
        keyExtractor={i => String(i.id)}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); cargar(); }} />}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="notifications-outline" size={48} color={colors.mutedForeground} />
            <Text style={styles.empty}>No tienes notificaciones</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.card, !item.is_read && styles.cardUnread]} onPress={() => marcarLeida(item)}>
            <View style={styles.iconWrap}>
              <Ionicons name="alert-circle" size={20} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              {item.service_title && <Text style={styles.serviceTitle}>Sobre: {item.service_title}</Text>}
              <Text style={styles.message}>{item.message}</Text>
              <Text style={styles.date}>{new Date(item.created_at).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</Text>
            </View>
            {!item.is_read && <View style={styles.dot} />}
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.muted },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.muted },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, paddingTop: 56, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.white
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: colors.foreground },
  list: { padding: 16, gap: 10 },
  emptyBox: { alignItems: 'center', marginTop: 80, gap: 12 },
  empty: { color: colors.mutedForeground, fontSize: 15 },
  card: {
    flexDirection: 'row', backgroundColor: colors.card, borderRadius: 14, padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: colors.border, gap: 12, alignItems: 'flex-start'
  },
  cardUnread: { backgroundColor: colors.accent, borderColor: colors.primary },
  iconWrap: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.white, justifyContent: 'center', alignItems: 'center' },
  serviceTitle: { fontSize: 12, fontWeight: '700', color: colors.primary, marginBottom: 4 },
  message: { fontSize: 14, color: colors.foreground, lineHeight: 20 },
  date: { fontSize: 11, color: colors.mutedForeground, marginTop: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary, marginTop: 4 },
});
