import React from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useMe } from '@/services/users/users';

const BG_COLOR = 'rgb(241, 240, 241)';
const PRIMARY_DARK = 'rgb(56, 41, 58)';
const TEXT_DARK = 'rgb(42, 34, 51)';
const DIVIDER = 'rgba(56, 41, 58, 0.20)';
const PILL_BG = 'rgba(255,255,255,0.95)';
const PILL_TEXT = 'rgb(58, 50, 67)';
const INITIALS = 'rgb(25, 184, 255)';

type FieldRowProps = {
  label: string;
  value: string;
};

function FieldRow({ label, value }: FieldRowProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.pill}>
        <Text style={styles.pillText} numberOfLines={1}>
          {value}
        </Text>
      </View>
    </View>
  );
}

export default function MyAccountScreen() {
  const router = useRouter();
  const { data } = useMe()

  const user = data?.data ?? data

  const firstName = user?.firstName ?? ''
  const lastName = user?.lastName ?? ''
  const email = user?.username ?? ''
  const phone = user?.phone ?? ''
  const language = 'Español'

  const initials = `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}`.toUpperCase()

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.page}>
        {/* Header back */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} hitSlop={25} style={styles.backBtn}>
            <Text style={styles.backIcon}>‹</Text>
          </Pressable>
        </View>

        {/* Title */}
        <Text style={styles.title}>Mi Cuenta</Text>
        <View style={styles.divider} />

        {/* Avatar row */}
        <View style={[styles.row, styles.avatarRow]}>
          <Text style={styles.label}>Foto perfil</Text>
          <View style={styles.avatarWrapper}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials || ' '}</Text>
            </View>
          </View>
        </View>

        {/* Fields */}
        <FieldRow label="Nombre" value={firstName} />
        <FieldRow label="Apellidos" value={lastName} />
        <FieldRow label="Email" value={email} />
        <FieldRow label="Tel. Móvil" value={phone} />
        <FieldRow label="Contraseña" value="Cambiar Contraseña" />
        <FieldRow label="Idioma" value={language} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: BG_COLOR,
  },
  page: {
    flex: 1,
    paddingHorizontal: wp(7),
    paddingTop: hp(1),
  },
  header: {
    height: hp(6),
    justifyContent: 'center',
  },
  backBtn: {
    width: wp(12),
    height: wp(12),
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  backIcon: {
    fontSize: 34,
    lineHeight: 34,
    color: TEXT_DARK,
  },
  title: {
    marginTop: hp(1),
    fontSize: 22,
    fontFamily: 'Roobert-SemiBold',
    color: TEXT_DARK,
  },
  divider: {
    marginTop: hp(1.2),
    height: 1,
    backgroundColor: DIVIDER,
  },
  row: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: hp(2.6),
  },
  label: {
    width: wp(28),
    fontSize: 16,
    fontFamily: 'Roobert-SemiBold',
    color: TEXT_DARK,
  },
  pill: {
    width: wp(58),
    height: hp(5.8),
    borderRadius: 999,
    backgroundColor: PILL_BG,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp(4),
  },
  avatarWrapper: {
    width: wp(58),
    alignItems: 'center',
  },
  pillText: {
    fontSize: 14,
    fontFamily: 'Roobert-Medium',
    color: PILL_TEXT,
  },
  avatarRow: {
    marginTop: hp(4),
  },
  avatar: {
    width: wp(26),
    height: wp(26),
    borderRadius: wp(13),
    backgroundColor: PRIMARY_DARK,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 34,
    fontFamily: 'Roobert-Medium',
    color: INITIALS,
    letterSpacing: 1,
  },
});
