import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView
} from 'react-native';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { endpoints } from '../config/api';
import { colors } from '../theme/colors';

export default function RegistroScreen({ navigation }: any) {
  const [form, setForm] = useState({
    first_name: '', last_name: '', email: '', password: '', phone: '', user_type: 'client'
  });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  function set(key: string, val: string) {
    setForm(f => ({ ...f, [key]: val }));
  }

  async function handleRegistro() {
    if (!form.first_name || !form.last_name || !form.email || !form.password) {
      Alert.alert('Error', 'Completa todos los campos obligatorios');
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      const res = await axios.post(endpoints.registro, fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      await login(res.data.usuario, res.data.token);
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.error || 'Error al registrarse');
    }
    setLoading(false);
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.title}>Crear cuenta</Text>

          {[
            { key: 'first_name', label: 'Nombre', placeholder: 'Tu nombre' },
            { key: 'last_name', label: 'Apellido', placeholder: 'Tu apellido' },
            { key: 'email', label: 'Correo', placeholder: 'correo@ejemplo.com', keyboard: 'email-address' },
            { key: 'phone', label: 'Teléfono (opcional)', placeholder: '81 0000 0000' },
            { key: 'password', label: 'Contraseña', placeholder: '••••••••', secure: true },
          ].map(f => (
            <View key={f.key}>
              <Text style={styles.label}>{f.label}</Text>
              <TextInput
                style={styles.input}
                placeholder={f.placeholder}
                placeholderTextColor="#999"
                value={(form as any)[f.key]}
                onChangeText={v => set(f.key, v)}
                keyboardType={(f as any).keyboard || 'default'}
                secureTextEntry={(f as any).secure || false}
                autoCapitalize="none"
              />
            </View>
          ))}

          <Text style={styles.label}>Tipo de cuenta</Text>
          <View style={styles.typeRow}>
            {['client', 'freelancer'].map(t => (
              <TouchableOpacity
                key={t}
                style={[styles.typeBtn, form.user_type === t && styles.typeBtnActive]}
                onPress={() => set('user_type', t)}
              >
                <Text style={[styles.typeTxt, form.user_type === t && styles.typeTxtActive]}>
                  {t === 'client' ? 'Cliente' : 'Freelancer'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.btn} onPress={handleRegistro} disabled={loading}>
            {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.btnText}>Crear cuenta</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.link}>¿Ya tienes cuenta? <Text style={styles.linkBold}>Inicia sesión</Text></Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Terminos')} style={{ marginTop: 12 }}>
            <Text style={[styles.link, { fontSize: 12 }]}>Al registrarte aceptas nuestros <Text style={styles.linkBold}>Términos y condiciones</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.muted },
  scroll: { flexGrow: 1, padding: 24, paddingTop: 60 },
  card: { backgroundColor: colors.card, borderRadius: 16, padding: 24, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, elevation: 4 },
  title: { fontSize: 22, fontWeight: '700', color: colors.foreground, marginBottom: 20 },
  label: { fontSize: 13, fontWeight: '600', color: colors.foreground, marginBottom: 6 },
  input: { backgroundColor: colors.muted, borderRadius: 10, padding: 14, fontSize: 15, color: colors.foreground, marginBottom: 16, borderWidth: 1, borderColor: colors.border },
  typeRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  typeBtn: { flex: 1, padding: 14, borderRadius: 10, borderWidth: 2, borderColor: colors.border, alignItems: 'center' },
  typeBtnActive: { borderColor: colors.primary, backgroundColor: colors.primary },
  typeTxt: { fontWeight: '600', color: colors.mutedForeground },
  typeTxtActive: { color: colors.white },
  btn: { backgroundColor: colors.primary, borderRadius: 10, padding: 16, alignItems: 'center', marginBottom: 16 },
  btnText: { color: colors.white, fontWeight: '700', fontSize: 16 },
  link: { textAlign: 'center', color: colors.mutedForeground, fontSize: 14 },
  linkBold: { fontWeight: '700', color: colors.primary },
});
