import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, TextInput, Image, RefreshControl
} from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { endpoints, API_URL } from '../config/api';
import { colors } from '../theme/colors';

interface Servicio {
  id: number;
  title: string;
  description: string;
  category: string;
  base_price: number;
  delivery_time: number;
  gallery_images: string[];
  first_name: string;
  last_name: string;
  avatar?: string;
  rating?: number;
}

const CATEGORIAS = ['Todos', 'Diseño', 'Desarrollo', 'Marketing', 'Traducción', 'Consultoría'];

export default function ExplorarScreen({ navigation }: any) {
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('Todos');

  useEffect(() => { cargar(); }, []);

  async function cargar() {
    try {
      const res = await axios.get(endpoints.services);
      setServicios(res.data.servicios || []);
    } catch (e) {}
    setLoading(false);
    setRefreshing(false);
  }

  const filtrados = servicios.filter(s => {
    const matchCat = categoria === 'Todos' || s.category?.toLowerCase().includes(categoria.toLowerCase());
    const matchBus = s.title?.toLowerCase().includes(busqueda.toLowerCase()) ||
      s.description?.toLowerCase().includes(busqueda.toLowerCase());
    return matchCat && matchBus;
  });

  function renderItem({ item }: { item: Servicio }) {
    const img = item.gallery_images?.[0];
    return (
      <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('Servicio', { id: item.id })}>
        <View style={styles.imgContainer}>
          {img ? (
            <Image source={{ uri: `${API_URL}${img}` }} style={styles.img} resizeMode="cover" />
          ) : (
            <View style={[styles.img, styles.imgPlaceholder]}>
              <Ionicons name="image-outline" size={36} color={colors.primary} />
            </View>
          )}
        </View>
        <View style={styles.info}>
          <Text style={styles.cat}>{item.category}</Text>
          <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.freelancer}>{item.first_name} {item.last_name}</Text>
          <View style={styles.row}>
            <Text style={styles.price}>${item.base_price} MXN</Text>
            <View style={styles.deliveryRow}>
              <Ionicons name="time-outline" size={13} color={colors.mutedForeground} />
              <Text style={styles.delivery}> {item.delivery_time} días</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Explorar</Text>
        <TextInput
          style={styles.search}
          placeholder="Buscar servicios..."
          placeholderTextColor="#999"
          value={busqueda}
          onChangeText={setBusqueda}
        />
      </View>

      <FlatList
        horizontal
        data={CATEGORIAS}
        keyExtractor={i => i}
        style={styles.cats}
        contentContainerStyle={styles.catsContent}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.catBtn, categoria === item && styles.catBtnActive]}
            onPress={() => setCategoria(item)}
          >
            <Text style={[styles.catTxt, categoria === item && styles.catTxtActive]} numberOfLines={1}>{item}</Text>
          </TouchableOpacity>
        )}
      />

      <FlatList
        data={filtrados}
        keyExtractor={i => String(i.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); cargar(); }} />}
        ListEmptyComponent={<Text style={styles.empty}>No hay servicios disponibles</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.muted },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { backgroundColor: colors.card, padding: 16, paddingTop: 56, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerTitle: { fontSize: 24, fontWeight: '800', color: colors.primary, marginBottom: 12 },
  search: { backgroundColor: colors.muted, borderRadius: 10, padding: 12, fontSize: 15, color: colors.foreground, borderWidth: 1, borderColor: colors.border },
  cats: { flexGrow: 0, paddingVertical: 10, backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border },
  catsContent: { paddingHorizontal: 16, alignItems: 'center' },
  catBtn: { paddingHorizontal: 16, height: 34, borderRadius: 20, borderWidth: 1, borderColor: colors.border, marginRight: 8, backgroundColor: colors.card, justifyContent: 'center', alignItems: 'center' },
  catBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  catTxt: { fontSize: 13, fontWeight: '600', color: colors.mutedForeground },
  catTxtActive: { color: colors.white },
  deliveryRow: { flexDirection: 'row', alignItems: 'center' },
  list: { padding: 16, gap: 16 },
  card: { backgroundColor: colors.card, borderRadius: 14, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  imgContainer: { width: '100%', height: 160 },
  img: { width: '100%', height: 160 },
  imgPlaceholder: { backgroundColor: colors.accent, justifyContent: 'center', alignItems: 'center' },
  imgEmoji: { fontSize: 40 },
  info: { padding: 14 },
  cat: { fontSize: 11, fontWeight: '700', color: colors.primary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.foreground, marginBottom: 6 },
  freelancer: { fontSize: 13, color: colors.mutedForeground, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { fontSize: 16, fontWeight: '800', color: colors.foreground },
  delivery: { fontSize: 12, color: colors.mutedForeground },
  empty: { textAlign: 'center', color: colors.mutedForeground, marginTop: 60, fontSize: 15 },
});
