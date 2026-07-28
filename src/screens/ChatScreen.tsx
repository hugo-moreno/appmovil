import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  ActivityIndicator, KeyboardAvoidingView, Platform, Image, Alert
} from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { endpoints, avatarUrl } from '../config/api';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';

export default function ChatScreen({ route, navigation }: any) {
  const { chatId, otherUser, projectId } = route.params;
  const { user, token } = useAuth();
  const [mensajes, setMensajes] = useState<any[]>([]);
  const [texto, setTexto] = useState('');
  const [loading, setLoading] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    cargar();
    const interval = setInterval(cargar, 5000);
    return () => clearInterval(interval);
  }, [chatId]);

  async function cargar() {
    try {
      const res = await axios.get(endpoints.mensajes(chatId), {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMensajes(res.data.mensajes || []);
    } catch (e: any) {
      console.log('CARGAR MENSAJES ERROR >>>', e.message, e.response?.status, e.response?.data);
    }
    setLoading(false);
  }

  async function enviar() {
    if (!texto.trim()) return;
    setEnviando(true);
    const msg = texto.trim();
    setTexto('');
    try {
      await axios.post(endpoints.mensajes(chatId), {
        message: msg,
        receiverId: otherUser?.id,
        projectId,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await cargar();
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (e: any) {
      console.log('ENVIAR MENSAJE ERROR >>>', e.message, e.response?.status, e.response?.data);
      Alert.alert('Error', e.response?.data?.error || `No se pudo enviar: ${e.message}`);
      setTexto(msg);
    }
    setEnviando(false);
  }

  function renderItem({ item }: { item: any }) {
    const esMio = item.sender_id === user?.id;
    return (
      <View style={[styles.bubbleRow, esMio ? styles.bubbleRowMe : styles.bubbleRowOther]}>
        <View style={[styles.bubble, esMio ? styles.bubbleMe : styles.bubbleOther]}>
          <Text style={[styles.bubbleTxt, esMio && styles.bubbleTxtMe]}>{item.message}</Text>
          <Text style={[styles.bubbleTime, esMio && styles.bubbleTimeMe]}>
            {new Date(item.sent_at).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
        {otherUser?.avatar ? (
          <Image source={{ uri: avatarUrl(otherUser.avatar)! }} style={styles.headerAvatar} />
        ) : (
          <View style={[styles.headerAvatar, styles.headerAvatarPlaceholder]}>
            <Text style={styles.headerAvatarTxt}>{otherUser?.first_name?.[0] || '?'}</Text>
          </View>
        )}
        <Text style={styles.headerName} numberOfLines={1}>
          {otherUser?.first_name} {otherUser?.last_name}
        </Text>
        <View style={{ width: 22 }} />
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>
      ) : (
        <FlatList
          ref={listRef}
          data={mensajes}
          keyExtractor={i => String(i.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
        />
      )}

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Escribe un mensaje..."
          placeholderTextColor={colors.mutedForeground}
          value={texto}
          onChangeText={setTexto}
          multiline
        />
        <TouchableOpacity style={styles.sendBtn} onPress={enviar} disabled={enviando || !texto.trim()}>
          {enviando ? <ActivityIndicator color={colors.white} size="small" /> : (
            <Ionicons name="send" size={18} color={colors.white} />
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.muted },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 12, paddingTop: 52, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.card
  },
  headerAvatar: { width: 34, height: 34, borderRadius: 17 },
  headerAvatarPlaceholder: { backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  headerAvatarTxt: { color: colors.white, fontWeight: '700', fontSize: 13 },
  headerName: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.foreground },
  list: { padding: 14, gap: 8 },
  bubbleRow: { flexDirection: 'row' },
  bubbleRowMe: { justifyContent: 'flex-end' },
  bubbleRowOther: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '78%', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10 },
  bubbleMe: { backgroundColor: colors.primary, borderBottomRightRadius: 4 },
  bubbleOther: { backgroundColor: colors.card, borderBottomLeftRadius: 4 },
  bubbleTxt: { fontSize: 14, color: colors.foreground },
  bubbleTxtMe: { color: colors.white },
  bubbleTime: { fontSize: 10, color: colors.mutedForeground, marginTop: 4, alignSelf: 'flex-end' },
  bubbleTimeMe: { color: 'rgba(255,255,255,0.75)' },
  inputRow: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: 10,
    borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.card
  },
  input: {
    flex: 1, backgroundColor: colors.muted, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10,
    fontSize: 14, color: colors.foreground, maxHeight: 100, borderWidth: 1, borderColor: colors.border
  },
  sendBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center'
  },
});
