import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';

import Page from '@/components/ui/Page';
import AppHeader from '@/components/ui/AppHeader';

const TEXT_DARK = 'rgb(56,41,58)';
const TEXT_MUTED = 'rgba(56,41,58,0.7)';

export default function SecurityScreen() {
  return (
    <Page>
      <AppHeader
        title="Seguridad"
        showBack
        showMenu={false}
        titleStyle={styles.title}
      />

      <View style={styles.container}>
        <View style={styles.divider} />

        <Text style={styles.description}>
          Revisa las opciones de acceso y privacidad para mantener tu cuenta
          protegida.
        </Text>

        <TouchableOpacity activeOpacity={0.85} style={styles.pill}>
          <Text style={styles.pillTitle}>Cambiar contraseña</Text>
          <Text style={styles.pillSubtitle}>Actualiza tus credenciales de acceso</Text>
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.85} style={styles.pill}>
          <Text style={styles.pillTitle}>Sesiones activas</Text>
          <Text style={styles.pillSubtitle}>Gestiona dispositivos vinculados</Text>
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.85} style={styles.pill}>
          <Text style={styles.pillTitle}>Privacidad y datos</Text>
          <Text style={styles.pillSubtitle}>Consulta cómo protegemos tu información</Text>
        </TouchableOpacity>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: wp('6%'),
  },
  title: {
    fontFamily: 'Roobert-SemiBold',
  },
  divider: {
    height: 1,
    width: '100%',
    backgroundColor: 'rgba(56,41,58,0.2)',
  },
  description: {
    marginTop: hp('2.5%'),
    marginBottom: hp('3.5%'),
    color: TEXT_DARK,
    fontFamily: 'Roobert-Medium',
    fontSize: hp('2.1%'),
    lineHeight: hp('3%'),
  },
  pill: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: hp('3.6%'),
    paddingVertical: hp('1.8%'),
    paddingHorizontal: wp('6%'),
    marginBottom: hp('1.8%'),
  },
  pillTitle: {
    color: TEXT_DARK,
    fontFamily: 'Roobert-SemiBold',
    fontSize: hp('2%'),
  },
  pillSubtitle: {
    marginTop: hp('0.4%'),
    color: TEXT_MUTED,
    fontFamily: 'Roobert-Medium',
    fontSize: hp('1.7%'),
    lineHeight: hp('2.2%'),
  },
});
