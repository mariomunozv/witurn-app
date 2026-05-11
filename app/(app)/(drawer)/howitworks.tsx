import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import AppHeader from '@/components/ui/AppHeader';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';

const HowItWorksScreen: React.FC = () => {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <AppHeader
        title="¿Cómo Funciona?"
        showBack
        showMenu={false}
        titleStyle={styles.title}
      />

      <View style={styles.container}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
        {/* ¿Qué es witurn? */}
        <Text style={[styles.sectionLink, { color: 'rgb(78, 173, 249)' }]}>
          ¿Qué es witurn?
        </Text>

        <View style={[styles.separator, { backgroundColor: theme.border }]} />

        <Text style={[styles.paragraph, { color: theme.text }]}>
          Witurn es una app que te ayuda a coordinar los turnos escolares de forma
          simple, segura y colaborativa. Facilita la comunicación entre familias,
          optimiza los trayectos y reduce el estrés del día a día.
        </Text>

        {/* Primeros Pasos */}
        <Text style={[styles.sectionLink, { color: 'rgb(78, 173, 249)' }]}>
          Primeros Pasos
        </Text>

        <View style={[styles.separator, { backgroundColor: theme.border }]} />

        <View style={styles.stepsContainer}>
          <Text style={[styles.stepText, { color: theme.text }]}>
            1. Crea tu cuenta y completa tu perfil con tu información y la de tus hijos.
          </Text>

          <Text style={[styles.stepText, { color: theme.text }]}>
            2. Forma tu tribu, invitando a otras familias con las que compartes ruta o colegio.
          </Text>

          <Text style={[styles.stepText, { color: theme.text }]}>
            3. Organiza los turnos fácilmente, confirmando disponibilidad y recibiendo
            notificaciones en tiempo real.
          </Text>
        </View>

        {/* Bloque de publicidad */}
        <View style={styles.adContainer}>
          <Text style={styles.adText}>PUBLICIDAD</Text>
        </View>
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: wp(6),
    paddingTop: hp(0),
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: hp(4),
  },
  sectionLink: {
    marginTop: hp(4),
    fontSize: hp(2.4),
    fontFamily: 'Roobert-Medium',
  },
  separator: {
    height: hp(0.15),
    marginTop: hp(2),
    marginBottom: hp(3),
    backgroundColor: '#D1D1D1',
  },
  paragraph: {
    fontFamily: 'Roobert-Medium',
    fontSize: hp(2.2),
    lineHeight: hp(3.2),
  },
  stepsContainer: {
    marginTop: hp(1),
    gap: hp(2.2),
  },
  stepText: {
    fontFamily: 'Roobert-Medium',
    fontSize: hp(2.2),
    lineHeight: hp(3.2),
  },
  adContainer: {
    marginTop: hp(6),
    width: '100%',
    height: hp(22),
    borderRadius: wp(4),
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  adText: {
    fontFamily: 'Roobert-Medium',
    fontSize: hp(2.1),
    letterSpacing: 1,
    color: '#C0C0C0',
  },
  title: {
    fontFamily: 'Roobert-SemiBold',
  },
});

export default HowItWorksScreen;
