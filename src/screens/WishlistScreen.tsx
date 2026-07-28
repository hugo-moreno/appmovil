import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Image,
  ActivityIndicator, RefreshControl
} from 'react-native';
import axios from 'axios';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { endpoints, API_URL } from '../config/api';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';

export default function WishlistScreen({ navigation }: any) {
  const { token } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const res = await axios.get(endpoints.wishlist, { headers: { Authorization: `Bearer ${token}` } });
      setItems(res.data.wishlist || []);
    } catch (e) {}
    setLoading(false);
    setRefreshing(false);
  }, [token]);

  useFocusEffect(useCallback(() => { cargar(); }, [cargar]));

  async function quitar(serviceId: number) {
    setItems(prev => prev.filter(i => i.id !== serviceId));
    try {
      await axios.delete(endpoints.wishlistQuitar(serviceId), { headers: { Authorization: `Bearer ${token}` } });
    } catch (e) {
      cargar();
    }
  }

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Guardados</Text>
      </View>
      <FlatList
        data={items}
        keyExtractor={i => String(i.id)}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); cargar(); }} />}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="heart-outline" size={48} color={colors.mutedForeground} />
            <Text style={styles.empty}>Aún no guardas ningún servicio</Text>
          </View>
        }
        renderItem={({ item }) => {
          const img = item.gallery_images?.[0];
          return (
            <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('Servicio', { id: item.id })}>
              {img ? (
                <Image source={{ uri: `${API_URL}${img}` }} style={styles.img} resizeMode="cover" />
              ) : (
                <View style={[styles.img, styles.imgPlaceholder]}>
                  <Ionicons name="image-outline" size={28} color={colors.primary} />
                </View>
              )}
              <View style={styles.info}>
                <Text style={styles.cat}>{item.category}</Text>
                <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.price}>${item.base_price} MXN</Text>
              </View>
              <TouchableOpacity style={styles.heartBtn} onPress={() => quitar(item.id)}>
                <Ionicons name="heart" size={20} color={colors.destructive} />
              </TouchableOpacity>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.muted },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.muted },
  header: { backgroundColor: colors.card, padding: 16, paddingTop: 56, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerTitle: { fontSize: 24, fontWeight: '800', color: colors.primary },
  list: { padding: 16, paddingBottom: 120, gap: 12 },
  emptyBox: { alignItems: 'center', marginTop: 80, gap: 12 },
  empty: { color: colors.mutedForeground, fontSize: 15 },
  card: {
    flexDirection: 'row', backgroundColor: colors.card, borderRadius: 14, overflow: 'hidden',
    marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2, alignItems: 'center'
  },
  img: { width: 90, height: 90 },
  imgPlaceholder: { backgroundColor: colors.accent, justifyContent: 'center', alignItems: 'center' },
  info: { flex: 1, padding: 12 },
  cat: { fontSize: 10, fontWeight: '700', color: colors.primary, textTransform: 'uppercase', marginBottom: 3 },
  cardTitle: { fontSize: 14, fontWeight: '700', color: colors.foreground, marginBottom: 4 },
  price: { fontSize: 14, fontWeight: '800', color: colors.foreground },
  heartBtn: { padding: 14 },
});
