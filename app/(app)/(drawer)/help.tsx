import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';

import Page from '@/components/ui/Page';
import AppHeader from '@/components/ui/AppHeader';

const TEXT_DARK = 'rgb(56,41,58)';
const ACCENT_BLUE = 'rgb(78, 173, 249)';

export default function HelpScreen() {
  return (
    <Page>
      <AppHeader
        title="Ayuda"
        showBack
        showMenu={false}
        titleStyle={styles.title}
      />

      <View style={styles.container}>
        <View style={styles.divider} />

        <Text style={styles.description}>
          Estamos aquí para ayudarte con cualquier duda sobre tu cuenta, tus
          turnos o el uso general de Witurn.
        </Text>

        <Text style={styles.sectionTitle}>Canales de ayuda</Text>

        <TouchableOpacity activeOpacity={0.85} style={styles.pill}>
          <Text style={styles.pillText}>soporte@witurn.cl</Text>
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.85} style={styles.pill}>
          <Text style={styles.pillText}>Centro de Ayuda</Text>
        </TouchableOpacity>

        <View style={styles.adContainer}>
          <Text style={styles.adText}>PUBLICIDAD</Text>
        </View>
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
    color: TEXT_DARK,
    fontFamily: 'Roobert-Medium',
    fontSize: hp('2.1%'),
    lineHeight: hp('3%'),
  },
  sectionTitle: {
    marginTop: hp('4%'),
    marginBottom: hp('2%'),
    color: ACCENT_BLUE,
    fontFamily: 'Roobert-Medium',
    fontSize: hp('2.4%'),
  },
  pill: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: hp('3.6%'),
    minHeight: hp('6.5%'),
    paddingHorizontal: wp('6%'),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp('1.8%'),
  },
  pillText: {
    color: TEXT_DARK,
    fontFamily: 'Roobert-Medium',
    fontSize: hp('2%'),
    textAlign: 'center',
  },
  adContainer: {
    marginTop: hp('4%'),
    width: '100%',
    height: hp('18%'),
    borderRadius: hp('1.5%'),
    backgroundColor: 'rgba(255,255,255,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  adText: {
    color: 'rgba(56,41,58,0.22)',
    fontFamily: 'Roobert-Medium',
    fontSize: hp('2%'),
    letterSpacing: 1,
  },
});
