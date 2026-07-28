import React, { useCallback, useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, TextInput, Image, RefreshControl
} from 'react-native';
import axios from 'axios';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { endpoints, API_URL, avatarUrl } from '../config/api';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';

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

const CATEGORIAS: { label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { label: 'Diseño', icon: 'color-palette-outline' },
  { label: 'Desarrollo', icon: 'code-slash-outline' },
  { label: 'Marketing', icon: 'megaphone-outline' },
  { label: 'Fotografía', icon: 'camera-outline' },
  { label: 'Traducción', icon: 'language-outline' },
  { label: 'Consultoría', icon: 'bulb-outline' },
];

export default function ExplorarScreen({ navigation }: any) {
  const { user, token } = useAuth();
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [resenas, setResenas] = useState<any[]>([]);
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('Todos');

  useEffect(() => { cargar(); }, []);
  useFocusEffect(useCallback(() => { cargarWishlist(); }, [token]));

  async function cargar() {
    try {
      const [resServ, resResenas] = await Promise.all([
        axios.get(endpoints.services),
        axios.get(endpoints.resenasRecientes).catch(() => ({ data: { reviews: [] } })),
      ]);
      setServicios(resServ.data.servicios || []);
      setResenas(resResenas.data.reviews || []);
    } catch (e: any) {
      console.log('SERVICIOS ERROR >>>', e.message, e.code, e.response?.status, e.response?.data);
    }
    setLoading(false);
    setRefreshing(false);
  }

  async function cargarWishlist() {
    if (!token) return;
    try {
      const res = await axios.get(endpoints.wishlist, { headers: { Authorization: `Bearer ${token}` } });
      setWishlistIds((res.data.wishlist || []).map((w: any) => w.id));
    } catch (e) {}
  }

  async function toggleWishlist(servicioId: number) {
    const yaGuardado = wishlistIds.includes(servicioId);
    setWishlistIds(prev => yaGuardado ? prev.filter(id => id !== servicioId) : [...prev, servicioId]);
    try {
      if (yaGuardado) {
        await axios.delete(endpoints.wishlistQuitar(servicioId), { headers: { Authorization: `Bearer ${token}` } });
      } else {
        await axios.post(endpoints.wishlist, { serviceId: servicioId }, { headers: { Authorization: `Bearer ${token}` } });
      }
    } catch (e) {
      cargarWishlist();
    }
  }

  const filtrados = servicios.filter(s => {
    const matchCat = categoria === 'Todos' || s.category?.toLowerCase().includes(categoria.toLowerCase());
    const matchBus = s.title?.toLowerCase().includes(busqueda.toLowerCase()) ||
      s.description?.toLowerCase().includes(busqueda.toLowerCase());
    return matchCat && matchBus;
  });

  function renderItem({ item }: { item: Servicio }) {
    const img = item.gallery_images?.[0];
    const guardado = wishlistIds.includes(item.id);
    return (
      <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('Servicio', { id: item.id })} activeOpacity={0.85}>
        <View style={styles.thumbWrap}>
          {img ? (
            <Image source={{ uri: `${API_URL}${img}` }} style={styles.thumb} resizeMode="cover" />
          ) : (
            <View style={[styles.thumb, styles.thumbPlaceholder]}>
              <Ionicons name="image-outline" size={24} color={colors.primary} />
            </View>
          )}
          <TouchableOpacity style={styles.heartBtn} onPress={() => toggleWishlist(item.id)}>
            <Ionicons name={guardado ? 'heart' : 'heart-outline'} size={14} color={guardado ? colors.destructive : colors.mutedForeground} />
          </TouchableOpacity>
        </View>
        <View style={styles.info}>
          <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
          <View style={styles.freelancerRow}>
            {item.avatar ? (
              <Image source={{ uri: avatarUrl(item.avatar)! }} style={styles.freelancerAvatar} />
            ) : (
              <View style={[styles.freelancerAvatar, styles.freelancerAvatarPlaceholder]}>
                <Text style={styles.freelancerAvatarTxt}>{item.first_name?.[0]}</Text>
              </View>
            )}
            <Text style={styles.freelancer} numberOfLines={1}>{item.first_name} {item.last_name}</Text>
          </View>
          <View style={styles.row}>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={12} color="#f59e0b" />
              <Text style={styles.ratingTxt}>{item.rating ? item.rating.toFixed(1) : '5.0'}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.desde}>Desde</Text>
              <Text style={styles.price}>${item.base_price}</Text>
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
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.welcome}>Hola, <Text style={styles.welcomeName}>{user?.first_name || ''}</Text></Text>
            <Text style={styles.headerTitle}>¿Qué habilidad necesitas hoy?</Text>
          </View>
          {user?.avatar ? (
            <Image source={{ uri: avatarUrl(user.avatar)! }} style={styles.headerAvatar} />
          ) : (
            <View style={[styles.headerAvatar, styles.headerAvatarPlaceholder]}>
              <Text style={styles.headerAvatarTxt}>{user?.first_name?.[0]}</Text>
            </View>
          )}
        </View>
        <View style={styles.searchWrap}>
          <Ionicons name="search" size={18} color={colors.mutedForeground} style={{ marginRight: 8 }} />
          <TextInput
            style={styles.search}
            placeholder="Buscar servicios, habilidades..."
            placeholderTextColor={colors.mutedForeground}
            value={busqueda}
            onChangeText={setBusqueda}
          />
        </View>
      </View>

      <FlatList
        data={filtrados}
        keyExtractor={i => String(i.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); cargar(); }} />}
        ListEmptyComponent={<Text style={styles.empty}>No hay servicios disponibles</Text>}
        ListHeaderComponent={
          <View>
            <FlatList
              horizontal
              data={[{ label: 'Todos', icon: 'apps-outline' as const }, ...CATEGORIAS]}
              keyExtractor={i => i.label}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.catsContent}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.catBtn, categoria === item.label && styles.catBtnActive]}
                  onPress={() => setCategoria(item.label)}
                >
                  <Ionicons name={item.icon} size={15} color={categoria === item.label ? colors.white : colors.primary} />
                  <Text style={[styles.catTxt, categoria === item.label && styles.catTxtActive]} numberOfLines={1}>{item.label}</Text>
                </TouchableOpacity>
              )}
            />

            <View style={styles.banner}>
              <View style={styles.bannerBadge}>
                <Text style={styles.bannerBadgeTxt}>SERVICIOS DESTACADOS</Text>
              </View>
              <Text style={styles.bannerTitle}>Encuentra talento{'\n'}estudiantil increíble</Text>
              <Text style={styles.bannerSub}>Servicios de calidad hechos por estudiantes de la UTSC</Text>
              <Ionicons name="trophy" size={56} color="rgba(255,255,255,0.35)" style={styles.bannerIcon} />
            </View>

            {resenas.length > 0 && (
              <View style={styles.resenasSection}>
                <Text style={styles.resenasTitle}>Lo que dicen nuestros usuarios</Text>
                <FlatList
                  horizontal
                  data={resenas}
                  keyExtractor={i => String(i.id)}
                  showsHorizontalScrollIndicator={false}
                  renderItem={({ item }) => (
                    <View style={styles.resenaCard}>
                      <View style={styles.resenaStars}>
                        {[1, 2, 3, 4, 5].map(n => (
                          <Ionicons key={n} name={n <= item.rating ? 'star' : 'star-outline'} size={13} color="#f59e0b" />
                        ))}
                      </View>
                      {item.comment ? (
                        <Text style={styles.resenaComment} numberOfLines={3}>"{item.comment}"</Text>
                      ) : null}
                      <Text style={styles.resenaAuthor}>— {item.client_first_name} {item.client_last_name}</Text>
                    </View>
                  )}
                  contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}
                />
              </View>
            )}

            <Text style={styles.sectionTitle}>Servicios populares</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.muted },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { backgroundColor: colors.white, padding: 20, paddingTop: 56, paddingBottom: 20 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  welcome: { fontSize: 22, fontWeight: '700', color: colors.foreground },
  welcomeName: { color: colors.primary, fontWeight: '800' },
  headerTitle: { fontSize: 13, color: colors.mutedForeground, marginTop: 4 },
  headerAvatar: { width: 44, height: 44, borderRadius: 22 },
  headerAvatarPlaceholder: { backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  headerAvatarTxt: { color: colors.white, fontWeight: '700', fontSize: 16 },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F3F5',
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 4,
    borderWidth: 1, borderColor: '#E4E7EB',
  },
  search: { flex: 1, paddingVertical: 12, fontSize: 14, color: colors.foreground },
  catsContent: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4, gap: 8 },
  catBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, height: 36, borderRadius: 20,
    borderWidth: 1.5, borderColor: colors.primary, marginRight: 4, backgroundColor: colors.white
  },
  catBtnActive: { backgroundColor: colors.primary },
  catTxt: { fontSize: 12, fontWeight: '700', color: colors.primary },
  catTxtActive: { color: colors.white },
  banner: {
    marginHorizontal: 16, marginTop: 16, backgroundColor: colors.primary, borderRadius: 20, padding: 20,
    overflow: 'hidden', minHeight: 130,
    shadowColor: colors.primary, shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 5
  },
  bannerBadge: { backgroundColor: 'rgba(255,255,255,0.25)', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginBottom: 10 },
  bannerBadgeTxt: { color: colors.white, fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  bannerTitle: { color: colors.white, fontSize: 19, fontWeight: '800', lineHeight: 25, marginBottom: 6 },
  bannerSub: { color: 'rgba(255,255,255,0.9)', fontSize: 12, maxWidth: '75%' },
  bannerIcon: { position: 'absolute', right: 16, bottom: 12 },
  resenasSection: { marginTop: 20 },
  resenasTitle: { fontSize: 15, fontWeight: '700', color: colors.foreground, marginBottom: 10, paddingHorizontal: 16 },
  resenaCard: { width: 220, backgroundColor: colors.card, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: colors.border },
  resenaStars: { flexDirection: 'row', gap: 2, marginBottom: 6 },
  resenaComment: { fontSize: 12, color: colors.foreground, lineHeight: 17, marginBottom: 8 },
  resenaAuthor: { fontSize: 11, fontWeight: '600', color: colors.mutedForeground },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.foreground, marginTop: 22, marginBottom: 12, paddingHorizontal: 16 },
  list: { paddingBottom: 120 },
  card: {
    flexDirection: 'row', backgroundColor: colors.card, borderRadius: 16, marginHorizontal: 16, marginBottom: 12, padding: 10,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2
  },
  thumbWrap: { width: 84, height: 84, borderRadius: 12, overflow: 'hidden', position: 'relative' },
  thumb: { width: '100%', height: '100%' },
  thumbPlaceholder: { backgroundColor: colors.accent, justifyContent: 'center', alignItems: 'center' },
  heartBtn: {
    position: 'absolute', top: 4, right: 4, backgroundColor: 'rgba(255,255,255,0.9)',
    width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center'
  },
  info: { flex: 1, paddingLeft: 12, justifyContent: 'center' },
  cardTitle: { fontSize: 14, fontWeight: '700', color: colors.foreground, marginBottom: 6 },
  freelancerRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  freelancerAvatar: { width: 18, height: 18, borderRadius: 9 },
  freelancerAvatarPlaceholder: { backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  freelancerAvatarTxt: { color: colors.white, fontSize: 9, fontWeight: '700' },
  freelancer: { fontSize: 12, color: colors.mutedForeground, flexShrink: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingTxt: { fontSize: 12, fontWeight: '700', color: colors.foreground },
  desde: { fontSize: 10, color: colors.mutedForeground },
  price: { fontSize: 16, fontWeight: '800', color: colors.primary },
  empty: { textAlign: 'center', color: colors.mutedForeground, marginTop: 60, fontSize: 15 },
});
