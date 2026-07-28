import React from 'react';
import OnboardingScreen from './OnboardingScreen';

// Reutiliza el onboarding para poder verlo de nuevo desde Perfil, sin tocar el flag persistente
export default function VerIntroScreen({ navigation }: any) {
  return <OnboardingScreen onFinish={() => navigation.goBack()} />;
}
