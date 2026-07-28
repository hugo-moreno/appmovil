import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image, TouchableOpacity,
  ActivityIndicator, Dimensions
} from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { endpoints, API_URL, avatarUrl } from '../config/api';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');

export default function ServicioDetalleScreen({ route, navigation }: any) {
  const { id } = route.params;
  const { user, token } = useAuth();
  const [servicio, setServicio] = useState<any>(null);
  const [resenas, setResenas] = useState<any[]>([]);
  const [guardado, setGuardado] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { cargar(); }, [id]);

  async function cargar() {
    setLoading(true);
    try {
      const [res, resResenas, resWishlist] = await Promise.all([
        axios.get(endpoints.servicio(id)),
        axios.get(endpoints.resenas(id)).catch(() => ({ data: { reviews: [] } })),
        token ? axios.get(endpoints.wishlist, { headers: { Authorization: `Bearer ${token}` } }).catch(() => ({ data: { wishlist: [] } })) : Promise.resolve({ data: { wishlist: [] } }),
      ]);
      setServicio(res.data.servicio);
      setResenas(resResenas.data.reviews || []);
      setGuardado((resWishlist.data.wishlist || []).some((w: any) => w.id === Number(id)));
    } catch (e: any) {
      setError(e.response?.data?.error || 'No se pudo cargar el servicio');
    }
    setLoading(false);
  }

  async function contactarFreelancer() {
    if (!token) return;
    try {
      const res = await axios.post(endpoints.conversations, {
        receiverId: servicio.freelancer_id,
        initialMessage: `Hola, tengo una duda sobre tu servicio "${servicio.title}"`,
      }, { headers: { Authorization: `Bearer ${token}` } });
      navigation.navigate('Chat', {
        chatId: res.data.chatId,
        projectId: null,
        otherUser: {
          id: servicio.freelancer_id,
          first_name: servicio.first_name,
          last_name: servicio.last_name,
          avatar: servicio.avatar,
        },
      });
    } catch (e) {
      // silencioso, el chat se puede intentar de nuevo desde Mensajes
    }
  }

  async function toggleWishlist() {
    if (!token) return;
    const nuevoEstado = !guardado;
    setGuardado(nuevoEstado);
    try {
      if (nuevoEstado) {
        await axios.post(endpoints.wishlist, { serviceId: id }, { headers: { Authorization: `Bearer ${token}` } });
      } else {
        await axios.delete(endpoints.wishlistQuitar(id), { headers: { Authorization: `Bearer ${token}` } });
      }
    } catch (e) {
      setGuardado(!nuevoEstado);
    }
  }

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;
  }

  if (error || !servicio) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTxt}>{error || 'Servicio no encontrado'}</Text>
      </View>
    );
  }

  const images: string[] = servicio.gallery_images || [];
  const esPropio = user?.id === servicio.freelancer_id;

  return (
    <View style={styles.container}>
      <ScrollView>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={colors.white} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.heartBtnHero} onPress={toggleWishlist}>
          <Ionicons name={guardado ? 'heart' : 'heart-outline'} size={22} color={guardado ? colors.destructive : colors.white} />
        </TouchableOpacity>

        {images.length > 0 ? (
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
            {images.map((img, i) => (
              <Image key={i} source={{ uri: `${API_URL}${img}` }} style={styles.heroImg} resizeMode="cover" />
            ))}
          </ScrollView>
        ) : (
          <View style={[styles.heroImg, styles.heroPlaceholder]}>
            <Ionicons name="image-outline" size={48} color={colors.primary} />
          </View>
        )}

        <View style={styles.body}>
          <Text style={styles.category}>{servicio.category}</Text>
          <Text style={styles.title}>{servicio.title}</Text>

          <View style={styles.freelancerRow}>
            {servicio.avatar ? (
              <Image source={{ uri: avatarUrl(servicio.avatar)! }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <Text style={styles.avatarTxt}>{servicio.first_name?.[0]}</Text>
              </View>
            )}
            <Text style={styles.freelancerName}>{servicio.first_name} {servicio.last_name}</Text>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Descripción</Text>
          <Text style={styles.description}>{servicio.description}</Text>

          {servicio.requirements ? (
            <>
              <Text style={styles.sectionTitle}>Requisitos</Text>
              <Text style={styles.description}>{servicio.requirements}</Text>
            </>
          ) : null}

          <View style={styles.infoRow}>
            <View style={styles.infoBox}>
              <Ionicons name="time-outline" size={20} color={colors.primary} />
              <Text style={styles.infoLabel}>Entrega</Text>
              <Text style={styles.infoVal}>{servicio.delivery_time} días</Text>
            </View>
            <View style={styles.infoBox}>
              <Ionicons name="pricetag-outline" size={20} color={colors.primary} />
              <Text style={styles.infoLabel}>Precio</Text>
              <Text style={styles.infoVal}>${servicio.base_price} MXN</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Reseñas ({resenas.length})</Text>
          {resenas.length === 0 ? (
            <Text style={styles.description}>Este servicio aún no tiene reseñas.</Text>
          ) : (
            resenas.map(r => (
              <View key={r.id} style={styles.resenaItem}>
                <View style={styles.resenaHeader}>
                  <Text style={styles.resenaAuthor}>{r.client_first_name} {r.client_last_name}</Text>
                  <View style={styles.starsRow}>
                    {[1, 2, 3, 4, 5].map(n => (
                      <Ionicons key={n} name={n <= r.rating ? 'star' : 'star-outline'} size={12} color="#f59e0b" />
                    ))}
                  </View>
                </View>
                {r.comment ? <Text style={styles.resenaComment}>{r.comment}</Text> : null}
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {!esPropio && (
        <View style={styles.footer}>
          <View style={{ flex: 1 }}>
            <Text style={styles.footerLabel}>Precio</Text>
            <Text style={styles.footerPrice}>${servicio.base_price} MXN</Text>
          </View>
          <TouchableOpacity style={styles.msgBtn} onPress={contactarFreelancer}>
            <Ionicons name="chatbubble-outline" size={20} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.hireBtn}
            onPress={() => navigation.navigate('Contratar', { servicio })}
          >
            <Text style={styles.hireBtnTxt}>Contratar</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  errorTxt: { color: colors.mutedForeground, fontSize: 15 },
  backBtn: {
    position: 'absolute', top: 44, left: 16, zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.4)', width: 38, height: 38, borderRadius: 19,
    justifyContent: 'center', alignItems: 'center'
  },
  heartBtnHero: {
    position: 'absolute', top: 44, right: 16, zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.4)', width: 38, height: 38, borderRadius: 19,
    justifyContent: 'center', alignItems: 'center'
  },
  resenaItem: { backgroundColor: colors.muted, borderRadius: 10, padding: 12, marginBottom: 8 },
  resenaHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  resenaAuthor: { fontSize: 13, fontWeight: '700', color: colors.foreground },
  starsRow: { flexDirection: 'row', gap: 1 },
  resenaComment: { fontSize: 13, color: colors.mutedForeground, lineHeight: 18 },
  heroImg: { width, height: 260 },
  heroPlaceholder: { backgroundColor: colors.accent, justifyContent: 'center', alignItems: 'center' },
  body: { padding: 20 },
  category: { fontSize: 12, fontWeight: '700', color: colors.primary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
  title: { fontSize: 22, fontWeight: '800', color: colors.foreground, marginBottom: 16 },
  freelancerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  avatar: { width: 40, height: 40, borderRadius: 20, marginRight: 10 },
  avatarPlaceholder: { backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  avatarTxt: { color: colors.white, fontWeight: '700' },
  freelancerName: { fontSize: 15, fontWeight: '600', color: colors.foreground },
  divider: { height: 1, backgroundColor: colors.border, marginBottom: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: colors.foreground, marginBottom: 8, marginTop: 8 },
  description: { fontSize: 14, color: colors.mutedForeground, lineHeight: 21, marginBottom: 8 },
  infoRow: { flexDirection: 'row', gap: 12, marginTop: 20 },
  infoBox: { flex: 1, backgroundColor: colors.muted, borderRadius: 12, padding: 14, alignItems: 'center' },
  infoLabel: { fontSize: 12, color: colors.mutedForeground, marginTop: 6 },
  infoVal: { fontSize: 14, fontWeight: '700', color: colors.foreground, marginTop: 2 },
  footer: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 16, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.card
  },
  footerLabel: { fontSize: 12, color: colors.mutedForeground },
  footerPrice: { fontSize: 20, fontWeight: '800', color: colors.foreground },
  hireBtn: { backgroundColor: colors.primary, borderRadius: 10, paddingVertical: 14, paddingHorizontal: 24 },
  hireBtnTxt: { color: colors.white, fontWeight: '700', fontSize: 15 },
  msgBtn: {
    width: 46, height: 46, borderRadius: 10, borderWidth: 1.5, borderColor: colors.primary,
    justifyContent: 'center', alignItems: 'center', marginRight: 10
  },
});
