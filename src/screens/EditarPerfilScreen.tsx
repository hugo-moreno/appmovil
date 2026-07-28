import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView,
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Image
} from 'react-native';
import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { endpoints, avatarUrl } from '../config/api';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';

export default function EditarPerfilScreen({ navigation }: any) {
  const { user, token, login } = useAuth();
  const [firstName, setFirstName] = useState(user?.first_name || '');
  const [lastName, setLastName] = useState(user?.last_name || '');
  const [phone, setPhone] = useState((user as any)?.phone || '');
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function elegirFoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (!result.canceled) {
      setAvatarUri(result.assets[0].uri);
    }
  }

  async function guardar() {
    if (!firstName.trim() || !lastName.trim()) {
      Alert.alert('Error', 'Nombre y apellido son obligatorios');
      return;
    }
    if (!user) return;
    setLoading(true);
    try {
      await axios.put(endpoints.usuario(user.id), {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        phone: phone.trim(),
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      let avatarFilename = (user as any).avatar;
      if (avatarUri) {
        const fd = new FormData();
        const ext = avatarUri.split('.').pop() || 'jpg';
        fd.append('avatar', { uri: avatarUri, name: `avatar.${ext}`, type: `image/${ext}` } as any);
        const resAvatar = await axios.post(endpoints.avatarUsuario(user.id), fd, {
          headers: { Authorization: `Bearer ${token}` },
        });
        avatarFilename = resAvatar.data.avatar;
      }

      const updatedUser = {
        ...user,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        avatar: avatarFilename,
      };
      await login(updatedUser as any, token as string);

      Alert.alert('¡Listo!', 'Perfil actualizado correctamente', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.error || 'No se pudo actualizar el perfil');
    }
    setLoading(false);
  }

  const avatarSrc = avatarUri || avatarUrl(user?.avatar);

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Editar perfil</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <TouchableOpacity style={styles.avatarWrap} onPress={elegirFoto}>
          {avatarSrc ? (
            <Image source={{ uri: avatarSrc }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Text style={styles.avatarTxt}>{firstName?.[0]}{lastName?.[0]}</Text>
            </View>
          )}
          <View style={styles.avatarEditBadge}>
            <Ionicons name="camera" size={16} color={colors.white} />
          </View>
        </TouchableOpacity>

        <Text style={styles.label}>Nombre</Text>
        <TextInput style={styles.input} value={firstName} onChangeText={setFirstName} placeholder="Nombre" placeholderTextColor={colors.mutedForeground} />

        <Text style={styles.label}>Apellido</Text>
        <TextInput style={styles.input} value={lastName} onChangeText={setLastName} placeholder="Apellido" placeholderTextColor={colors.mutedForeground} />

        <Text style={styles.label}>Teléfono</Text>
        <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="81 0000 0000" placeholderTextColor={colors.mutedForeground} keyboardType="phone-pad" />

        <Text style={styles.label}>Correo</Text>
        <View style={[styles.input, styles.inputDisabled]}>
          <Text style={styles.disabledTxt}>{user?.email}</Text>
        </View>

        <TouchableOpacity style={styles.saveBtn} onPress={guardar} disabled={loading}>
          {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.saveBtnTxt}>Guardar cambios</Text>}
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
  scroll: { padding: 24, alignItems: 'stretch' },
  avatarWrap: { alignSelf: 'center', marginBottom: 24, position: 'relative' },
  avatar: { width: 96, height: 96, borderRadius: 48 },
  avatarPlaceholder: { backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  avatarTxt: { color: colors.white, fontSize: 30, fontWeight: '700' },
  avatarEditBadge: {
    position: 'absolute', bottom: 0, right: 0, backgroundColor: colors.primary,
    width: 30, height: 30, borderRadius: 15, justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: colors.background
  },
  label: { fontSize: 13, fontWeight: '600', color: colors.foreground, marginBottom: 6, marginTop: 14 },
  input: {
    backgroundColor: colors.muted, borderRadius: 10, padding: 14, fontSize: 15, color: colors.foreground,
    borderWidth: 1, borderColor: colors.border
  },
  inputDisabled: { backgroundColor: colors.border, justifyContent: 'center' },
  disabledTxt: { color: colors.mutedForeground, fontSize: 15 },
  saveBtn: { backgroundColor: colors.primary, borderRadius: 10, padding: 16, alignItems: 'center', marginTop: 28 },
  saveBtnTxt: { color: colors.white, fontWeight: '700', fontSize: 15 },
});
