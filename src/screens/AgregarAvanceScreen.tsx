import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { endpoints } from '../config/api';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';

type Archivo = { uri: string; name: string; type: string; fileSize?: number };

export default function AgregarAvanceScreen({ route, navigation }: any) {
  const { proyecto } = route.params;
  const { token } = useAuth();
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [archivos, setArchivos] = useState<Archivo[]>([]);
  const [loading, setLoading] = useState(false);

  async function seleccionarImagenes() {
    const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permiso.granted) {
      Alert.alert('Permiso requerido', 'Autoriza el acceso a tus fotos para adjuntar evidencias.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: Math.max(1, 5 - archivos.length), quality: 0.85,
    });
    if (result.canceled) return;
    const nuevos = result.assets.map((a, i) => ({
      uri: a.uri,
      name: a.fileName || `avance_${Date.now()}_${i}.jpg`,
      type: a.mimeType || 'image/jpeg',
      fileSize: a.fileSize,
    })).filter(a => !a.fileSize || a.fileSize <= 10 * 1024 * 1024);
    if (nuevos.length !== result.assets.length) Alert.alert('Archivo omitido', 'Cada archivo debe pesar máximo 10 MB.');
    setArchivos(prev => [...prev, ...nuevos].slice(0, 5));
  }

  async function enviar() {
    if (!titulo.trim() || !descripcion.trim()) {
      Alert.alert('Campos incompletos', 'Escribe un título y una descripción del avance.');
      return;
    }
    setLoading(true);
    try {
      const form = new FormData();
      form.append('projectId', String(proyecto.id));
      form.append('titulo', titulo.trim());
      form.append('descripcion', descripcion.trim());
      archivos.forEach(a => form.append('archivos', { uri: a.uri, name: a.name, type: a.type } as any));
      await axios.post(endpoints.projectUpdates, form, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
      });
      Alert.alert('Avance publicado', 'El cliente ya puede consultarlo.', [
        { text: 'Ver avances', onPress: () => navigation.replace('AvancesProyecto', { proyecto }) },
      ]);
    } catch (e: any) {
      Alert.alert('No se pudo publicar', e.response?.data?.error || 'Revisa tu conexión e inténtalo de nuevo.');
    } finally { setLoading(false); }
  }

  return <View style={styles.container}>
    <View style={styles.header}>
      <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={23} color={colors.foreground}/></TouchableOpacity>
      <Text style={styles.headerTitle}>Agregar avance</Text><View style={{width:23}}/>
    </View>
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.projectCard}>
        <Text style={styles.projectLabel}>PROYECTO</Text>
        <Text style={styles.projectTitle}>{proyecto.service_title || proyecto.title || 'Proyecto'}</Text>
        <Text style={styles.projectSub}>Comparte resultados concretos, decisiones o entregables.</Text>
      </View>
      <Text style={styles.label}>Título *</Text>
      <TextInput style={styles.input} value={titulo} onChangeText={setTitulo} placeholder="Ej. Primera propuesta terminada" placeholderTextColor={colors.mutedForeground}/>
      <Text style={styles.label}>Descripción *</Text>
      <TextInput style={styles.textarea} value={descripcion} onChangeText={setDescripcion} multiline textAlignVertical="top" placeholder="Explica qué realizaste y qué sigue..." placeholderTextColor={colors.mutedForeground}/>
      <View style={styles.rowTitle}><Text style={styles.label}>Evidencias</Text><Text style={styles.counter}>{archivos.length}/5</Text></View>
      <TouchableOpacity style={styles.uploadBtn} onPress={seleccionarImagenes} disabled={archivos.length >= 5}>
        <Ionicons name="images-outline" size={21} color={colors.primary}/><Text style={styles.uploadTxt}>Seleccionar imágenes</Text>
      </TouchableOpacity>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.previews}>
        {archivos.map((a, i) => <View key={`${a.uri}-${i}`} style={styles.previewWrap}>
          <Image source={{uri:a.uri}} style={styles.preview}/>
          <TouchableOpacity style={styles.remove} onPress={() => setArchivos(v => v.filter((_,x)=>x!==i))}><Ionicons name="close" size={14} color={colors.white}/></TouchableOpacity>
        </View>)}
      </ScrollView>
      <TouchableOpacity style={[styles.submit, loading && {opacity:.65}]} onPress={enviar} disabled={loading}>
        {loading ? <ActivityIndicator color={colors.white}/> : <><Ionicons name="cloud-upload-outline" size={19} color={colors.white}/><Text style={styles.submitTxt}>Publicar avance</Text></>}
      </TouchableOpacity>
    </ScrollView>
  </View>;
}

const styles=StyleSheet.create({
  container:{flex:1,backgroundColor:colors.background}, header:{paddingTop:56,paddingHorizontal:18,paddingBottom:16,borderBottomWidth:1,borderBottomColor:colors.border,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}, headerTitle:{fontSize:17,fontWeight:'800',color:colors.foreground}, content:{padding:20,paddingBottom:50}, projectCard:{backgroundColor:colors.accent,borderRadius:14,padding:16,marginBottom:22}, projectLabel:{fontSize:10,fontWeight:'800',color:colors.primary,letterSpacing:1}, projectTitle:{fontSize:17,fontWeight:'800',color:colors.foreground,marginTop:5}, projectSub:{fontSize:12,color:colors.mutedForeground,marginTop:5}, label:{fontSize:14,fontWeight:'700',color:colors.foreground,marginBottom:8,marginTop:8}, input:{borderWidth:1,borderColor:colors.border,backgroundColor:colors.card,borderRadius:11,padding:14,color:colors.foreground,marginBottom:10}, textarea:{borderWidth:1,borderColor:colors.border,backgroundColor:colors.card,borderRadius:11,padding:14,color:colors.foreground,minHeight:145,marginBottom:10}, rowTitle:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}, counter:{fontSize:12,color:colors.mutedForeground}, uploadBtn:{height:52,borderWidth:1,borderStyle:'dashed',borderColor:colors.primary,borderRadius:11,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:8,backgroundColor:colors.accent}, uploadTxt:{fontSize:14,fontWeight:'700',color:colors.primary}, previews:{gap:12,paddingVertical:14}, previewWrap:{position:'relative'}, preview:{width:94,height:94,borderRadius:10,backgroundColor:colors.muted}, remove:{position:'absolute',right:-5,top:-5,width:24,height:24,borderRadius:12,backgroundColor:colors.destructive,alignItems:'center',justifyContent:'center'}, submit:{marginTop:12,borderRadius:11,padding:16,backgroundColor:colors.primary,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:8}, submitTxt:{color:colors.white,fontWeight:'800',fontSize:15}
});
