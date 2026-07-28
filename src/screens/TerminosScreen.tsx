import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

export default function TerminosScreen({ navigation }: any) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Términos y condiciones</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.h1}>SkillBridge</Text>
        <Text style={styles.updated}>Última actualización: 2026</Text>

        <Text style={styles.h2}>1. Sobre la plataforma</Text>
        <Text style={styles.p}>
          SkillBridge es una plataforma marketplace freelance exclusiva para estudiantes de la
          Universidad Tecnológica Santa Catarina (UTSC), que conecta a estudiantes freelancers con
          estudiantes que buscan contratar servicios profesionales.
        </Text>

        <Text style={styles.h2}>2. Elegibilidad</Text>
        <Text style={styles.p}>
          El uso de SkillBridge está reservado exclusivamente para estudiantes activos de la UTSC.
          Al registrarte, confirmas que perteneces a la comunidad universitaria.
        </Text>

        <Text style={styles.h2}>3. Cuentas de usuario</Text>
        <Text style={styles.p}>
          Eres responsable de mantener la confidencialidad de tu contraseña y de toda actividad
          realizada bajo tu cuenta. Notifica de inmediato cualquier uso no autorizado.
        </Text>

        <Text style={styles.h2}>4. Servicios y pagos</Text>
        <Text style={styles.p}>
          Los freelancers son responsables de la calidad y entrega de los servicios publicados.
          Los pagos procesados dentro de la plataforma quedan sujetos a los términos acordados
          entre cliente y freelancer al momento de la contratación.
        </Text>

        <Text style={styles.h2}>5. Conducta esperada</Text>
        <Text style={styles.p}>
          Se espera un trato respetuoso entre todos los usuarios. Está prohibido el uso de la
          plataforma para actividades fraudulentas, acoso o contenido inapropiado.
        </Text>

        <Text style={styles.h2}>6. Privacidad</Text>
        <Text style={styles.p}>
          Tus datos personales se usan únicamente para el funcionamiento de la plataforma y no se
          comparten con terceros ajenos a la UTSC sin tu consentimiento.
        </Text>

        <Text style={styles.h2}>7. Modificaciones</Text>
        <Text style={styles.p}>
          Estos términos pueden actualizarse periódicamente. El uso continuo de la plataforma
          implica la aceptación de los cambios realizados.
        </Text>

        <Text style={styles.footer}>SkillBridge — Proyecto académico UTSC</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, paddingTop: 56, borderBottomWidth: 1, borderBottomColor: colors.border
  },
  headerTitle: { fontSize: 16, fontWeight: '700', color: colors.foreground },
  scroll: { padding: 24, paddingBottom: 48 },
  h1: { fontSize: 24, fontWeight: '800', color: colors.primary, marginBottom: 4 },
  updated: { fontSize: 12, color: colors.mutedForeground, marginBottom: 24 },
  h2: { fontSize: 15, fontWeight: '700', color: colors.foreground, marginTop: 18, marginBottom: 8 },
  p: { fontSize: 14, color: colors.mutedForeground, lineHeight: 21 },
  footer: { textAlign: 'center', color: colors.mutedForeground, fontSize: 12, marginTop: 32 },
});
