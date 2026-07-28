import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView,
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform
} from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { endpoints } from '../config/api';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';

export default function DejarResenaScreen({ route, navigation }: any) {
  const { proyecto } = route.params;
  const { token } = useAuth();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  async function enviar() {
    setLoading(true);
    try {
      await axios.post(endpoints.resenas(), {
        projectId: proyecto.id,
        serviceId: proyecto.service_id,
        freelancerId: proyecto.freelancer_id,
        rating,
        comment: comment.trim(),
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      Alert.alert('¡Gracias!', 'Tu reseña fue publicada', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.error || 'No se pudo publicar la reseña');
    }
    setLoading(false);
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Dejar reseña</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.serviceTitle}>{proyecto.service_title}</Text>
        <Text style={styles.sub}>¿Cómo calificarías este servicio?</Text>

        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map(n => (
            <TouchableOpacity key={n} onPress={() => setRating(n)}>
              <Ionicons name={n <= rating ? 'star' : 'star-outline'} size={38} color="#f59e0b" style={{ marginHorizontal: 4 }} />
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Comentario (opcional)</Text>
        <TextInput
          style={styles.textarea}
          placeholder="Cuéntanos cómo fue tu experiencia..."
          placeholderTextColor={colors.mutedForeground}
          value={comment}
          onChangeText={setComment}
          multiline
          numberOfLines={5}
          textAlignVertical="top"
        />

        <TouchableOpacity style={styles.submitBtn} onPress={enviar} disabled={loading}>
          {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.submitBtnTxt}>Publicar reseña</Text>}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, paddingTop: 56, borderBottomWidth: 1, borderBottomColor: colors.border
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: colors.foreground },
  scroll: { padding: 24 },
  serviceTitle: { fontSize: 17, fontWeight: '700', color: colors.foreground, textAlign: 'center', marginBottom: 6 },
  sub: { fontSize: 13, color: colors.mutedForeground, textAlign: 'center', marginBottom: 20 },
  starsRow: { flexDirection: 'row', justifyContent: 'center', marginBottom: 28 },
  label: { fontSize: 14, fontWeight: '600', color: colors.foreground, marginBottom: 8 },
  textarea: {
    backgroundColor: colors.muted, borderRadius: 10, padding: 14, fontSize: 14, color: colors.foreground,
    borderWidth: 1, borderColor: colors.border, minHeight: 110, marginBottom: 24
  },
  submitBtn: { backgroundColor: colors.primary, borderRadius: 10, padding: 16, alignItems: 'center' },
  submitBtnTxt: { color: colors.white, fontWeight: '700', fontSize: 15 },
});
