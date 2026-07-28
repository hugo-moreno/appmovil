import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView,
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform
} from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { endpoints } from '../config/api';
import { colors } from '../theme/colors';

export default function RecuperarPasswordScreen({ navigation }: any) {
  const [paso, setPaso] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function solicitarCodigo() {
    if (!email.trim()) {
      Alert.alert('Error', 'Ingresa tu correo electrónico');
      return;
    }
    setLoading(true);
    try {
      await axios.post(endpoints.recuperarSolicitar, { email: email.trim() });
      Alert.alert('Correo enviado', 'Revisa tu bandeja de entrada, te enviamos un código de verificación');
      setPaso(2);
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.error || 'No se pudo enviar el código');
    }
    setLoading(false);
  }

  async function verificarCodigo() {
    if (!code.trim()) {
      Alert.alert('Error', 'Ingresa el código de verificación');
      return;
    }
    setLoading(true);
    try {
      await axios.post(endpoints.recuperarVerificar, { email: email.trim(), code: code.trim() });
      setPaso(3);
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.error || 'Código inválido o expirado');
    }
    setLoading(false);
  }

  async function cambiarPassword() {
    if (newPassword.length < 8) {
      Alert.alert('Error', 'La contraseña debe tener al menos 8 caracteres');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return;
    }
    setLoading(true);
    try {
      await axios.post(endpoints.recuperarCambiar, { email: email.trim(), code: code.trim(), newPassword });
      Alert.alert('¡Listo!', 'Tu contraseña fue actualizada correctamente', [
        { text: 'Iniciar sesión', onPress: () => navigation.replace('Login') }
      ]);
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.error || 'No se pudo cambiar la contraseña');
    }
    setLoading(false);
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Recuperar contraseña</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.stepsRow}>
          {[1, 2, 3].map(s => (
            <View key={s} style={[styles.stepDot, paso >= s && styles.stepDotActive]} />
          ))}
        </View>

        {paso === 1 && (
          <>
            <Text style={styles.title}>¿Cuál es tu correo?</Text>
            <Text style={styles.sub}>Te enviaremos un código de verificación de 6 dígitos</Text>
            <TextInput
              style={styles.input}
              placeholder="correo@ejemplo.com"
              placeholderTextColor={colors.mutedForeground}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TouchableOpacity style={styles.btn} onPress={solicitarCodigo} disabled={loading}>
              {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.btnTxt}>Enviar código</Text>}
            </TouchableOpacity>
          </>
        )}

        {paso === 2 && (
          <>
            <Text style={styles.title}>Ingresa el código</Text>
            <Text style={styles.sub}>Enviamos un código a {email}</Text>
            <TextInput
              style={[styles.input, styles.codeInput]}
              placeholder="000000"
              placeholderTextColor={colors.mutedForeground}
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              maxLength={6}
            />
            <TouchableOpacity style={styles.btn} onPress={verificarCodigo} disabled={loading}>
              {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.btnTxt}>Verificar código</Text>}
            </TouchableOpacity>
            <TouchableOpacity onPress={solicitarCodigo}>
              <Text style={styles.link}>¿No te llegó? <Text style={styles.linkBold}>Reenviar código</Text></Text>
            </TouchableOpacity>
          </>
        )}

        {paso === 3 && (
          <>
            <Text style={styles.title}>Nueva contraseña</Text>
            <Text style={styles.sub}>Mínimo 8 caracteres</Text>
            <TextInput
              style={styles.input}
              placeholder="Nueva contraseña"
              placeholderTextColor={colors.mutedForeground}
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry
            />
            <TextInput
              style={styles.input}
              placeholder="Confirmar contraseña"
              placeholderTextColor={colors.mutedForeground}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
            />
            <TouchableOpacity style={styles.btn} onPress={cambiarPassword} disabled={loading}>
              {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.btnTxt}>Cambiar contraseña</Text>}
            </TouchableOpacity>
          </>
        )}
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
  scroll: { padding: 24, paddingTop: 32 },
  stepsRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 32 },
  stepDot: { width: 32, height: 4, borderRadius: 2, backgroundColor: colors.border },
  stepDotActive: { backgroundColor: colors.primary },
  title: { fontSize: 20, fontWeight: '800', color: colors.foreground, marginBottom: 6, textAlign: 'center' },
  sub: { fontSize: 13, color: colors.mutedForeground, marginBottom: 24, textAlign: 'center' },
  input: {
    backgroundColor: colors.muted, borderRadius: 10, padding: 14, fontSize: 15, color: colors.foreground,
    borderWidth: 1, borderColor: colors.border, marginBottom: 14
  },
  codeInput: { textAlign: 'center', fontSize: 24, fontWeight: '700', letterSpacing: 8 },
  btn: { backgroundColor: colors.primary, borderRadius: 10, padding: 16, alignItems: 'center', marginTop: 8, marginBottom: 16 },
  btnTxt: { color: colors.white, fontWeight: '700', fontSize: 15 },
  link: { textAlign: 'center', color: colors.mutedForeground, fontSize: 14 },
  linkBold: { fontWeight: '700', color: colors.primary },
});
