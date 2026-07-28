import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { endpoints } from '../config/api';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';

export default function PagosScreen({ navigation }: any) {
  const { token } = useAuth();
  const [pagos, setPagos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const cargar = useCallback(async () => {
    try {
      const res = await axios.get(endpoints.pagos, { headers: { Authorization: `Bearer ${token}` } });
      setPagos(res.data.pagos || []);
    } catch (e: any) { Alert.alert('Error', e.response?.data?.error || 'No se pudo cargar el historial'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [token]);
  useEffect(() => { cargar(); }, [cargar]);
  const etiqueta = (s: string) => ({ pending: 'Pendiente', held: 'En garantía', completed: 'Completado', released: 'Liberado', refunded: 'Reembolsado' }[s] || s || 'Procesado');
  return <View style={styles.container}>
    <View style={styles.header}><TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={23} color={colors.foreground}/></TouchableOpacity><Text style={styles.title}>Mis pagos</Text><View style={{width:23}}/></View>
    <ScrollView contentContainerStyle={styles.scroll} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {setRefreshing(true); cargar();}}/>}>
      {loading ? <ActivityIndicator color={colors.primary} style={{marginTop:40}}/> : pagos.length === 0 ? <View style={styles.empty}><Ionicons name="receipt-outline" size={40} color={colors.mutedForeground}/><Text style={styles.emptyTitle}>No hay pagos registrados</Text></View> : pagos.map(p => <View key={p.id} style={styles.card}>
        <View style={styles.row}><Text style={styles.service} numberOfLines={2}>{p.service_title || 'Servicio'}</Text><Text style={styles.amount}>${Number(p.amount || 0).toFixed(2)}</Text></View>
        <Text style={styles.freelancer}>Freelancer: {p.freelancer_first_name} {p.freelancer_last_name}</Text>
        <View style={[styles.row,{marginTop:12}]}><View style={styles.badge}><Text style={styles.badgeTxt}>{etiqueta(p.status)}</Text></View><Text style={styles.date}>{p.created_at ? new Date(p.created_at).toLocaleDateString('es-MX') : ''}</Text></View>
        <Text style={styles.method}>Método: {p.payment_method || p.method || 'Pago simulado'}</Text>
      </View>)}
    </ScrollView>
  </View>;
}
const styles=StyleSheet.create({container:{flex:1,backgroundColor:colors.muted},header:{paddingTop:56,paddingBottom:16,paddingHorizontal:18,backgroundColor:colors.white,flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderBottomWidth:1,borderBottomColor:colors.border},title:{fontSize:18,fontWeight:'800',color:colors.foreground},scroll:{padding:16},card:{backgroundColor:colors.card,borderRadius:14,padding:16,marginBottom:12},row:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:12},service:{flex:1,fontSize:15,fontWeight:'800',color:colors.foreground},amount:{fontSize:17,fontWeight:'800',color:colors.primary},freelancer:{fontSize:13,color:colors.mutedForeground,marginTop:6},badge:{backgroundColor:colors.accent,borderRadius:20,paddingHorizontal:9,paddingVertical:4},badgeTxt:{fontSize:11,fontWeight:'700',color:colors.primary},date:{fontSize:11,color:colors.mutedForeground},method:{fontSize:12,color:colors.mutedForeground,marginTop:10},empty:{backgroundColor:colors.card,borderRadius:14,padding:32,alignItems:'center'},emptyTitle:{fontSize:15,fontWeight:'700',color:colors.foreground,marginTop:9}});
