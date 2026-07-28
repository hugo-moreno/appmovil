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

const PLANTILLAS = [
  'Tu servicio necesita mejores imágenes de portada.',
  'La descripción de tu servicio debe ser más detallada.',
  'Revisa que el precio sea acorde a lo ofrecido.',
  'Este servicio fue reportado, contáctanos para más detalles.',
];

export default function NotificarFreelancerScreen({ route, navigation }: any) {
  const { servicio } = route.params;
  const { token } = useAuth();
  const [mensaje, setMensaje] = useState('');
  const [loading, setLoading] = useState(false);

  async function enviar() {
    if (!mensaje.trim()) {
      Alert.alert('Error', 'Escribe un mensaje para el freelancer');
      return;
    }
    setLoading(true);
    try {
      await axios.post(endpoints.adminNotificar, {
        userId: servicio.freelancer_id,
        serviceId: servicio.id,
        message: mensaje.trim(),
      }, { headers: { Authorization: `Bearer ${token}` } });
      Alert.alert('Enviado', 'La notificación fue enviada al freelancer', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.error || 'No se pudo enviar la notificación');
    }
    setLoading(false);
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notificar freelancer</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.summaryCard}>
          <Ionicons name="briefcase" size={18} color={colors.primary} />
          <Text style={styles.summaryTitle} numberOfLines={2}>{servicio.title}</Text>
          <Text style={styles.summarySub}>{servicio.first_name} {servicio.last_name}</Text>
        </View>

        <Text style={styles.label}>Plantillas rápidas</Text>
        <View style={styles.chipsWrap}>
          {PLANTILLAS.map((p, i) => (
            <TouchableOpacity key={i} style={styles.chip} onPress={() => setMensaje(p)}>
              <Text style={styles.chipTxt} numberOfLines={1}>{p}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Mensaje</Text>
        <TextInput
          style={styles.textarea}
          placeholder="Escribe el mensaje que le llegará al freelancer..."
          placeholderTextColor={colors.mutedForeground}
          value={mensaje}
          onChangeText={setMensaje}
          multiline
          numberOfLines={5}
          textAlignVertical="top"
        />

        <TouchableOpacity style={styles.sendBtn} onPress={enviar} disabled={loading}>
          {loading ? <ActivityIndicator color={colors.white} /> : (
            <>
              <Ionicons name="send" size={16} color={colors.white} />
              <Text style={styles.sendBtnTxt}>Enviar notificación</Text>
            </>
          )}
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
  scroll: { padding: 20 },
  summaryCard: { backgroundColor: colors.accent, borderRadius: 14, padding: 16, marginBottom: 20, gap: 4 },
  summaryTitle: { fontSize: 15, fontWeight: '700', color: colors.foreground, marginTop: 4 },
  summarySub: { fontSize: 12, color: colors.mutedForeground },
  label: { fontSize: 13, fontWeight: '600', color: colors.foreground, marginBottom: 10 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  chip: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, maxWidth: '100%' },
  chipTxt: { fontSize: 12, color: colors.mutedForeground },
  textarea: {
    backgroundColor: colors.muted, borderRadius: 10, padding: 14, fontSize: 14, color: colors.foreground,
    borderWidth: 1, borderColor: colors.border, minHeight: 120, marginBottom: 24
  },
  sendBtn: {
    flexDirection: 'row', gap: 8, backgroundColor: colors.primary, borderRadius: 10, padding: 16,
    alignItems: 'center', justifyContent: 'center'
  },
  sendBtnTxt: { color: colors.white, fontWeight: '700', fontSize: 15 },
});
