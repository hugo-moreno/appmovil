import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, Image, RefreshControl } from 'react-native';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { endpoints, avatarUrl } from '../config/api';
import { colors } from '../theme/colors';

export default function MensajesScreen({ navigation }: any) {
  const { token } = useAuth();
  const [convs, setConvs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { cargar(); }, []);

  async function cargar() {
    try {
      const res = await axios.get(endpoints.conversations, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setConvs(res.data.conversaciones || []);
    } catch (e) {}
    setLoading(false);
    setRefreshing(false);
  }

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mensajes</Text>
      </View>
      <FlatList
        data={convs}
        keyExtractor={i => String(i.chat_id)}
        contentContainerStyle={{ paddingBottom: 120 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); cargar(); }} />}
        ListEmptyComponent={<Text style={styles.empty}>No tienes conversaciones aún</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.item}
            onPress={() => navigation.navigate('Chat', {
              chatId: item.chat_id,
              projectId: item.project_id,
              otherUser: {
                id: item.other_user_id,
                first_name: item.other_user_first_name,
                last_name: item.other_user_last_name,
                avatar: item.other_user_avatar,
              }
            })}
          >
            <View style={styles.avatar}>
              {item.other_user_avatar ? (
                <Image source={{ uri: avatarUrl(item.other_user_avatar)! }} style={styles.avatarImg} />
              ) : (
                <Text style={styles.avatarTxt}>{item.other_user_first_name?.[0]}</Text>
              )}
            </View>
            <View style={styles.itemContent}>
              <View style={styles.itemRow}>
                <Text style={styles.name}>{item.other_user_first_name} {item.other_user_last_name}</Text>
                {item.last_message_at && (
                  <Text style={styles.time}>{new Date(item.last_message_at).toLocaleDateString('es-MX')}</Text>
                )}
              </View>
              <Text style={styles.lastMsg} numberOfLines={1}>{item.last_message || 'Sin mensajes'}</Text>
            </View>
            {item.unread_count > 0 && (
              <View style={styles.unread}>
                <Text style={styles.unreadTxt}>{item.unread_count}</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.muted },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { backgroundColor: colors.card, padding: 16, paddingTop: 56, borderBottomWidth: 1, borderBottomColor: colors.border },
  title: { fontSize: 24, fontWeight: '800', color: colors.primary },
  item: { backgroundColor: colors.card, flexDirection: 'row', padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border, alignItems: 'center' },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  avatarImg: { width: 48, height: 48, borderRadius: 24 },
  avatarTxt: { color: colors.white, fontWeight: '700', fontSize: 18 },
  itemContent: { flex: 1 },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3 },
  name: { fontWeight: '700', fontSize: 15, color: colors.foreground },
  time: { fontSize: 11, color: colors.mutedForeground },
  lastMsg: { fontSize: 13, color: colors.mutedForeground },
  unread: { backgroundColor: colors.primary, borderRadius: 12, paddingHorizontal: 7, paddingVertical: 2, marginLeft: 8 },
  unreadTxt: { color: colors.white, fontSize: 11, fontWeight: '700' },
  empty: { textAlign: 'center', color: colors.mutedForeground, marginTop: 60, fontSize: 15 },
});
