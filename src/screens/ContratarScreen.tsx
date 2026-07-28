import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Image } from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { endpoints } from '../config/api';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';

const METODOS = [
  { key: 'card', label: 'Tarjeta', icon: 'card-outline' },
  { key: 'paypal', label: 'PayPal', icon: 'logo-paypal' },
];
const CARD_LOGOS = [require('../../assets/payment-icons/visa.png'), require('../../assets/payment-icons/mastercard.png'), require('../../assets/payment-icons/amex.png'), require('../../assets/payment-icons/paypal.png')];

export default function ContratarScreen({ route, navigation }: any) {
  const { servicio } = route.params; const { token } = useAuth();
  const [requirements,setRequirements]=useState(''); const [paymentMethod,setPaymentMethod]=useState('card'); const [loading,setLoading]=useState(false);
  const [cardNumber,setCardNumber]=useState(''); const [cardName,setCardName]=useState(''); const [expiryDate,setExpiryDate]=useState(''); const [cvv,setCvv]=useState('');
  const precio=Number(servicio.base_price)||0; const comision=useMemo(()=>precio*.10,[precio]); const total=precio+comision;
  const formatCard=(v:string)=>v.replace(/\D/g,'').slice(0,16).replace(/(.{4})/g,'$1 ').trim();
  const formatExpiry=(v:string)=>{const n=v.replace(/\D/g,'').slice(0,4);return n.length>2?`${n.slice(0,2)}/${n.slice(2)}`:n};
  async function confirmar(){
    if(!requirements.trim()) return Alert.alert('Campos incompletos','Describe los requerimientos del proyecto.');
    if(paymentMethod==='card' && (cardNumber.replace(/\D/g,'').length!==16 || !cardName.trim() || expiryDate.length!==5 || cvv.length<3)) return Alert.alert('Datos de pago','Completa correctamente todos los datos de la tarjeta.');
    setLoading(true);
    try{
      const r=await axios.post(endpoints.contratos,{serviceId:servicio.id,freelancerId:servicio.freelancer_id,requirements:requirements.trim(),paymentMethod,amount:total.toFixed(2)},{headers:{Authorization:`Bearer ${token}`}});
      Alert.alert('Pago procesado','El contrato fue creado y el pago quedó registrado de forma segura.',[{text:'Ir a mis proyectos',onPress:()=>navigation.replace('Main',{screen:'Dashboard',params:{contratoExitoso:r.data?.contrato?.id}})}]);
    }catch(e:any){Alert.alert('No se pudo procesar',e.response?.data?.error||'Revisa tu conexión e inténtalo nuevamente.')}finally{setLoading(false)}
  }
  return <KeyboardAvoidingView style={styles.container} behavior={Platform.OS==='ios'?'padding':undefined}>
    <View style={styles.header}><TouchableOpacity onPress={()=>navigation.goBack()}><Ionicons name="arrow-back" size={22} color={colors.foreground}/></TouchableOpacity><Text style={styles.headerTitle}>Checkout</Text><Ionicons name="lock-closed" size={18} color={colors.primary}/></View>
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <View style={styles.summaryCard}><Text style={styles.summaryTitle}>{servicio.title}</Text><Text style={styles.summarySub}>Entrega estimada: {servicio.delivery_time} días</Text></View>
      <Text style={styles.sectionTitle}>Detalles del proyecto</Text>
      <TextInput style={styles.textarea} placeholder="Explica en detalle qué necesitas..." placeholderTextColor={colors.mutedForeground} value={requirements} onChangeText={setRequirements} multiline textAlignVertical="top"/>
      <Text style={styles.sectionTitle}>Método de pago</Text>
      <View style={styles.methodsRow}>{METODOS.map(m=><TouchableOpacity key={m.key} style={[styles.methodBtn,paymentMethod===m.key&&styles.methodBtnActive]} onPress={()=>setPaymentMethod(m.key)}><Ionicons name={m.icon as any} size={20} color={paymentMethod===m.key?colors.white:colors.primary}/><Text style={[styles.methodTxt,paymentMethod===m.key&&styles.methodTxtActive]}>{m.label}</Text></TouchableOpacity>)}</View>
      {paymentMethod==='card'&&<View style={styles.paymentCard}>
        <View style={styles.cardLogosRow}>{CARD_LOGOS.slice(0,3).map((l,i)=><Image key={i} source={l} style={styles.cardLogo} resizeMode="contain"/>)}</View>
        <Text style={styles.label}>Número de tarjeta</Text><TextInput style={styles.input} keyboardType="number-pad" value={cardNumber} onChangeText={v=>setCardNumber(formatCard(v))} maxLength={19} placeholder="1234 5678 9012 3456" placeholderTextColor={colors.mutedForeground}/>
        <Text style={styles.label}>Nombre del titular</Text><TextInput style={styles.input} autoCapitalize="characters" value={cardName} onChangeText={setCardName} placeholder="COMO APARECE EN LA TARJETA" placeholderTextColor={colors.mutedForeground}/>
        <View style={styles.twoCols}><View style={{flex:1}}><Text style={styles.label}>Vencimiento</Text><TextInput style={styles.input} keyboardType="number-pad" value={expiryDate} onChangeText={v=>setExpiryDate(formatExpiry(v))} maxLength={5} placeholder="MM/AA" placeholderTextColor={colors.mutedForeground}/></View><View style={{flex:1}}><Text style={styles.label}>CVV</Text><TextInput style={styles.input} keyboardType="number-pad" secureTextEntry value={cvv} onChangeText={v=>setCvv(v.replace(/\D/g,'').slice(0,4))} maxLength={4} placeholder="123" placeholderTextColor={colors.mutedForeground}/></View></View>
        <Text style={styles.demoNotice}>Pago de demostración. Los datos no se almacenan ni se envían al servidor.</Text>
      </View>}
      {paymentMethod==='paypal'&&<View style={styles.paypalBox}><Image source={CARD_LOGOS[3]} style={styles.paypalLogo} resizeMode="contain"/><Text style={styles.paypalText}>La integración es demostrativa; el contrato se registrará como pagado con PayPal.</Text></View>}
      <View style={styles.totals}><View style={styles.totalRow}><Text style={styles.totalMuted}>Servicio</Text><Text style={styles.totalMuted}>${precio.toFixed(2)}</Text></View><View style={styles.totalRow}><Text style={styles.totalMuted}>Comisión de plataforma (10%)</Text><Text style={styles.totalMuted}>${comision.toFixed(2)}</Text></View><View style={[styles.totalRow,styles.grandRow]}><Text style={styles.grandLabel}>Total</Text><Text style={styles.grandTotal}>${total.toFixed(2)} MXN</Text></View></View>
      <View style={styles.security}><Ionicons name="shield-checkmark" size={19} color={colors.primary}/><Text style={styles.securityTxt}>El pago queda protegido hasta que el proyecto finalice.</Text></View>
      <TouchableOpacity style={[styles.confirmBtn,loading&&{opacity:.65}]} onPress={confirmar} disabled={loading}>{loading?<ActivityIndicator color={colors.white}/>:<><Ionicons name="lock-closed" size={17} color={colors.white}/><Text style={styles.confirmBtnTxt}>Confirmar y pagar ${total.toFixed(2)}</Text></>}</TouchableOpacity>
    </ScrollView>
  </KeyboardAvoidingView>
}
const styles=StyleSheet.create({container:{flex:1,backgroundColor:colors.background},header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',padding:16,paddingTop:56,borderBottomWidth:1,borderBottomColor:colors.border},headerTitle:{fontSize:17,fontWeight:'800',color:colors.foreground},scroll:{padding:20,paddingBottom:45},summaryCard:{backgroundColor:colors.accent,borderRadius:14,padding:16,marginBottom:22},summaryTitle:{fontSize:17,fontWeight:'800',color:colors.foreground},summarySub:{fontSize:13,color:colors.mutedForeground,marginTop:5},sectionTitle:{fontSize:16,fontWeight:'800',color:colors.foreground,marginBottom:10,marginTop:6},textarea:{backgroundColor:colors.card,borderRadius:11,padding:14,fontSize:14,color:colors.foreground,borderWidth:1,borderColor:colors.border,minHeight:125,marginBottom:20},methodsRow:{flexDirection:'row',gap:10,marginBottom:14},methodBtn:{flex:1,borderWidth:1,borderColor:colors.border,borderRadius:10,paddingVertical:14,alignItems:'center',gap:6,backgroundColor:colors.card},methodBtnActive:{backgroundColor:colors.primary,borderColor:colors.primary},methodTxt:{fontSize:12,fontWeight:'700',color:colors.foreground},methodTxtActive:{color:colors.white},paymentCard:{borderWidth:1,borderColor:colors.border,borderRadius:13,padding:15,backgroundColor:colors.card,marginBottom:16},cardLogosRow:{flexDirection:'row',gap:12,alignItems:'center',marginBottom:12},cardLogo:{width:42,height:27},label:{fontSize:12,fontWeight:'700',color:colors.foreground,marginBottom:6,marginTop:7},input:{height:48,borderWidth:1,borderColor:colors.border,borderRadius:9,paddingHorizontal:12,color:colors.foreground,backgroundColor:colors.background},twoCols:{flexDirection:'row',gap:12},demoNotice:{fontSize:11,color:colors.mutedForeground,lineHeight:16,marginTop:12},paypalBox:{alignItems:'center',borderWidth:1,borderColor:colors.border,borderRadius:13,padding:18,marginBottom:16,backgroundColor:colors.card},paypalLogo:{width:95,height:36},paypalText:{fontSize:12,color:colors.mutedForeground,textAlign:'center',marginTop:8,lineHeight:17},totals:{backgroundColor:colors.muted,borderRadius:13,padding:16,marginTop:4},totalRow:{flexDirection:'row',justifyContent:'space-between',marginBottom:10},totalMuted:{fontSize:13,color:colors.mutedForeground},grandRow:{borderTopWidth:1,borderTopColor:colors.border,paddingTop:13,marginBottom:0},grandLabel:{fontSize:16,fontWeight:'800',color:colors.foreground},grandTotal:{fontSize:18,fontWeight:'900',color:colors.primary},security:{flexDirection:'row',alignItems:'center',gap:8,paddingVertical:15},securityTxt:{fontSize:12,color:colors.mutedForeground,flex:1},confirmBtn:{backgroundColor:colors.primary,borderRadius:11,padding:16,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:8},confirmBtnTxt:{color:colors.white,fontWeight:'800',fontSize:15}});
