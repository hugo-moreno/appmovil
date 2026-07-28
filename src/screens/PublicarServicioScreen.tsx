import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView,
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Image
} from 'react-native';
import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { endpoints } from '../config/api';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';

const CATEGORIAS = ['Diseño', 'Desarrollo', 'Marketing', 'Traducción', 'Consultoría', 'Fotografía'];

export default function PublicarServicioScreen({ navigation }: any) {
  const { token } = useAuth();
  const [form, setForm] = useState({
    title: '', description: '', category: 'Diseño', price: '', delivery_time: '3', requirements: '', tags: ''
  });
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  function set(key: string, val: string) {
    setForm(f => ({ ...f, [key]: val }));
  }

  async function pickImage() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      allowsMultipleSelection: true,
      selectionLimit: 5 - images.length,
    });
    if (!result.canceled) {
      const uris = result.assets.map(a => a.uri);
      setImages(prev => [...prev, ...uris].slice(0, 5));
    }
  }

  function quitarImagen(uri: string) {
    setImages(prev => prev.filter(i => i !== uri));
  }

  async function publicar() {
    if (!form.title.trim() || !form.description.trim() || !form.category) {
      Alert.alert('Error', 'Completa título, descripción y categoría');
      return;
    }
    const precio = parseFloat(form.price);
    if (isNaN(precio) || precio < 5) {
      Alert.alert('Error', 'El precio debe ser un número mayor o igual a $5');
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title.trim());
      fd.append('description', form.description.trim());
      fd.append('category', form.category);
      fd.append('price_type', 'fixed');
      fd.append('price', form.price);
      fd.append('delivery_time', form.delivery_time || '3');
      fd.append('requirements', form.requirements.trim());
      fd.append('tags', form.tags.trim());
      images.forEach((uri, i) => {
        const ext = uri.split('.').pop() || 'jpg';
        fd.append('images', { uri, name: `img_${i}.${ext}`, type: `image/${ext}` } as any);
      });

      await axios.post(endpoints.services, fd, {
        headers: { Authorization: `Bearer ${token}` }
      });

      Alert.alert('¡Listo!', 'Servicio publicado exitosamente', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.error || 'No se pudo publicar el servicio');
    }
    setLoading(false);
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Publicar servicio</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Título</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej. Diseño de logotipos profesionales"
          placeholderTextColor={colors.mutedForeground}
          value={form.title}
          onChangeText={v => set('title', v)}
        />

        <Text style={styles.label}>Descripción</Text>
        <TextInput
          style={styles.textarea}
          placeholder="Describe tu servicio a detalle..."
          placeholderTextColor={colors.mutedForeground}
          value={form.description}
          onChangeText={v => set('description', v)}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        <Text style={styles.label}>Categoría</Text>
        <View style={styles.chipsRow}>
          {CATEGORIAS.map(cat => (
            <TouchableOpacity
              key={cat}
              style={[styles.chip, form.category === cat && styles.chipActive]}
              onPress={() => set('category', cat)}
            >
              <Text style={[styles.chipTxt, form.category === cat && styles.chipTxtActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.row2}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Precio (MXN)</Text>
            <TextInput
              style={styles.input}
              placeholder="500"
              placeholderTextColor={colors.mutedForeground}
              value={form.price}
              onChangeText={v => set('price', v)}
              keyboardType="numeric"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Entrega (días)</Text>
            <TextInput
              style={styles.input}
              placeholder="3"
              placeholderTextColor={colors.mutedForeground}
              value={form.delivery_time}
              onChangeText={v => set('delivery_time', v)}
              keyboardType="numeric"
            />
          </View>
        </View>

        <Text style={styles.label}>Requisitos para el cliente (opcional)</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej. Logo en alta resolución, paleta de colores"
          placeholderTextColor={colors.mutedForeground}
          value={form.requirements}
          onChangeText={v => set('requirements', v)}
        />

        <Text style={styles.label}>Etiquetas (opcional, separadas por coma)</Text>
        <TextInput
          style={styles.input}
          placeholder="logo, branding, diseño"
          placeholderTextColor={colors.mutedForeground}
          value={form.tags}
          onChangeText={v => set('tags', v)}
        />

        <Text style={styles.label}>Imágenes (hasta 5)</Text>
        <View style={styles.imagesRow}>
          {images.map(uri => (
            <View key={uri} style={styles.imgWrap}>
              <Image source={{ uri }} style={styles.imgThumb} />
              <TouchableOpacity style={styles.imgRemove} onPress={() => quitarImagen(uri)}>
                <Ionicons name="close" size={14} color={colors.white} />
              </TouchableOpacity>
            </View>
          ))}
          {images.length < 5 && (
            <TouchableOpacity style={styles.imgAdd} onPress={pickImage}>
              <Ionicons name="add" size={26} color={colors.primary} />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity style={styles.publishBtn} onPress={publicar} disabled={loading}>
          {loading ? <ActivityIndicator color={colors.white} /> : (
            <Text style={styles.publishBtnTxt}>Publicar servicio</Text>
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
  scroll: { padding: 20, paddingBottom: 40 },
  label: { fontSize: 14, fontWeight: '600', color: colors.foreground, marginBottom: 8, marginTop: 14 },
  input: {
    backgroundColor: colors.muted, borderRadius: 10, padding: 14, fontSize: 14, color: colors.foreground,
    borderWidth: 1, borderColor: colors.border
  },
  textarea: {
    backgroundColor: colors.muted, borderRadius: 10, padding: 14, fontSize: 14, color: colors.foreground,
    borderWidth: 1, borderColor: colors.border, minHeight: 90
  },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, height: 34, borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, justifyContent: 'center' },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipTxt: { fontSize: 13, fontWeight: '600', color: colors.mutedForeground },
  chipTxtActive: { color: colors.white },
  row2: { flexDirection: 'row', gap: 12 },
  imagesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  imgWrap: { width: 72, height: 72, borderRadius: 10, overflow: 'hidden', position: 'relative' },
  imgThumb: { width: '100%', height: '100%' },
  imgRemove: {
    position: 'absolute', top: 3, right: 3, backgroundColor: 'rgba(0,0,0,0.6)',
    width: 18, height: 18, borderRadius: 9, justifyContent: 'center', alignItems: 'center'
  },
  imgAdd: {
    width: 72, height: 72, borderRadius: 10, borderWidth: 1.5, borderColor: colors.primary,
    borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center', backgroundColor: colors.accent
  },
  publishBtn: { backgroundColor: colors.primary, borderRadius: 10, padding: 16, alignItems: 'center', marginTop: 28 },
  publishBtnTxt: { color: colors.white, fontWeight: '700', fontSize: 15 },
});
