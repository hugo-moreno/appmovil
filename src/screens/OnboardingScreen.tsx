import React, { useRef, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, Dimensions, TouchableOpacity, Image
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    icon: 'search-outline' as const,
    title: 'Encuentra el servicio ideal',
    text: 'Explora servicios creados por estudiantes de la UTSC para estudiantes de la UTSC.',
  },
  {
    icon: 'chatbubbles-outline' as const,
    title: 'Contrata y chatea al instante',
    text: 'Contrata un servicio, conversa directo con el freelancer y da seguimiento a tu proyecto.',
  },
  {
    icon: 'shield-checkmark-outline' as const,
    title: 'Plataforma exclusiva y segura',
    text: 'Solo estudiantes verificados de la UTSC. Paga, califica y construye tu reputación.',
  },
];

export default function OnboardingScreen({ onFinish }: { onFinish: () => void }) {
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList>(null);

  async function finalizar() {
    await AsyncStorage.setItem('onboarding_seen', 'true');
    onFinish();
  }

  function siguiente() {
    if (index < SLIDES.length - 1) {
      listRef.current?.scrollToIndex({ index: index + 1 });
      setIndex(index + 1);
    } else {
      finalizar();
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.skipBtn} onPress={finalizar}>
        <Text style={styles.skipTxt}>Saltar</Text>
      </TouchableOpacity>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(_, i) => String(i)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const newIndex = Math.round(e.nativeEvent.contentOffset.x / width);
          setIndex(newIndex);
        }}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <View style={styles.iconCircle}>
              <Ionicons name={item.icon} size={64} color={colors.primary} />
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.text}>{item.text}</Text>
          </View>
        )}
      />

      <View style={styles.dotsRow}>
        {SLIDES.map((_, i) => (
          <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
        ))}
      </View>

      <TouchableOpacity style={styles.nextBtn} onPress={siguiente}>
        <Text style={styles.nextBtnTxt}>{index === SLIDES.length - 1 ? 'Comenzar' : 'Siguiente'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  skipBtn: { position: 'absolute', top: 56, right: 24, zIndex: 10 },
  skipTxt: { color: colors.mutedForeground, fontSize: 14, fontWeight: '600' },
  slide: { width, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, paddingTop: 80 },
  iconCircle: {
    width: 140, height: 140, borderRadius: 70, backgroundColor: colors.accent,
    justifyContent: 'center', alignItems: 'center', marginBottom: 36
  },
  title: { fontSize: 22, fontWeight: '800', color: colors.foreground, textAlign: 'center', marginBottom: 14 },
  text: { fontSize: 15, color: colors.mutedForeground, textAlign: 'center', lineHeight: 22 },
  dotsRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 24 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border },
  dotActive: { backgroundColor: colors.primary, width: 22 },
  nextBtn: { backgroundColor: colors.primary, borderRadius: 12, padding: 16, alignItems: 'center', marginHorizontal: 24, marginBottom: 40 },
  nextBtnTxt: { color: colors.white, fontWeight: '700', fontSize: 16 },
});
