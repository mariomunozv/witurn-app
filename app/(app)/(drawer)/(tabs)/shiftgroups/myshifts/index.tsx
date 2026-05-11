import React, { useMemo } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  FlatList,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useShiftGroups } from '@/services/shift-groups/shiftGroups';
import type { ShiftItem, ShiftGroupApi } from './interfaces';
import { APP_FONT_MEDIUM, APP_FONT_SEMIBOLD } from '@/constants/Typography';
import MenuButton from '@/components/ui/MenuButton';
import EmptyList from '@/components/ui/EmptyList';



const BG_COLOR = 'rgb(241, 240, 241)';
const PRIMARY_DARK = 'rgb(56, 41, 58)';
const TEXT_DARK = 'rgb(42, 34, 51)';
const MUTED_DIVIDER = 'rgba(56, 41, 58, 0.20)';
const ACTIVE_PILL = 'rgba(154, 149, 159, 1)';
const INACTIVE_PILL = 'rgba(220, 218, 223, 1)';
const CTA_TEXT = 'rgb(25, 184, 255)';

export default function MyShiftsScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { data, refetch, isFetching } = useShiftGroups()

  const items: ShiftItem[] = useMemo(() => {
    const list = (Array.isArray(data) ? data : []) as ShiftGroupApi[]
    return list.map((s) => ({
      id: s._id,
      title: s.name,
      direction: s.actionType === 'pickup' ? 'IDA' : 'VUELTA',
      active: Boolean(s.isActive),
      ...s
    }))
  }, [data])

  const goToShift = (shift: ShiftItem) => {
    router.push({
      pathname: '/(app)/(drawer)/(tabs)/shiftgroups/myshifts/shift',
      params: { shift: JSON.stringify(shift) },
    });
  };

  const active = items.filter((x) => x.active);
  const inactive = items.filter((x) => !x.active);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.page}
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={() => refetch()}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} hitSlop={25} style={styles.headerIconBtn}>
            <Text style={styles.backIcon}>‹</Text>
          </Pressable>

          <MenuButton
            onPress={() => navigation.dispatch(DrawerActions.toggleDrawer())}
            hitSlop={25}
            style={styles.headerIconBtn}
          />
        </View>

        {/* Title */}
        <Text style={styles.title}>Mis Turnos</Text>
        <View style={styles.divider} />

        {/* Activos */}
        <Text style={styles.sectionTitle}>Activos</Text>
        <View style={styles.list}>
          <FlatList
            data={active}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <Pressable onPress={() => goToShift(item)} style={[styles.pill, styles.pillActive]}>
                <Text style={styles.pillLeft} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.pillRight}>{item.direction}</Text>
              </Pressable>
            )}
            ItemSeparatorComponent={() => <View style={{ height: hp(1.6) }} />}
            ListEmptyComponent={
              <EmptyList
                compact
                title="No hay turnos activos"
                message="Tus turnos activos aparecerán aquí."
                canRefresh
                onRefresh={refetch}
              />
            }
          />
        </View>

        <View style={[styles.divider, { marginTop: hp(2.6) }]} />

        {/* Inactivos */}
        <Text style={[styles.sectionTitle, { marginTop: hp(2.3) }]}>Inactivos</Text>
        <View style={styles.list}>
          <FlatList
            data={inactive}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <Pressable onPress={() => goToShift(item)} style={[styles.pill, styles.pillInactive]}>
                <Text style={styles.pillLeft} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.pillRight}>{item.direction}</Text>
              </Pressable>
            )}
            ItemSeparatorComponent={() => <View style={{ height: hp(1.6) }} />}
            ListEmptyComponent={
              <EmptyList
                compact
                title="No hay turnos inactivos"
                message="Los turnos finalizados o pausados aparecerán aquí."
                canRefresh
                onRefresh={refetch}
              />
            }
          />
        </View>

        {/* Bottom CTA */}
        <View style={styles.bottom}>
          <Text style={styles.bottomTitle}>¿No está en la lista?</Text>
          <Pressable
            onPress={() => {
              router.push('/shiftgroups/createshift');
            }}
            style={styles.ctaBtn}
          >
            <Text style={styles.ctaText}>Crear Turno</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: BG_COLOR,
  },
  page: {
    paddingHorizontal: wp(7),
    paddingTop: hp(1),
    paddingBottom: hp(4),
  },
  header: {
    width: '100%',
    height: hp(6),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerIconBtn: {
    width: wp(12),
    height: wp(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 34,
    lineHeight: 34,
    color: TEXT_DARK,
    marginLeft: -wp(2),
  },
  burger: {
    width: 24,
    height: 18,
    justifyContent: 'space-between',
  },
  burgerLine: {
    height: 2,
    backgroundColor: TEXT_DARK,
    borderRadius: 2,
  },
  title: {
    marginTop: hp(1),
    fontSize: 22,
    fontFamily: APP_FONT_SEMIBOLD,
    color: TEXT_DARK,
  },
  divider: {
    marginTop: hp(1.2),
    height: 1,
    backgroundColor: MUTED_DIVIDER,
  },
  sectionTitle: {
    marginTop: hp(2.2),
    fontSize: 18,
    fontFamily: APP_FONT_SEMIBOLD,
    color: TEXT_DARK,
  },
  list: {
    marginTop: hp(1.6),
  },
  pill: {
    width: '100%',
    height: hp(6.6),
    borderRadius: 999,
    paddingHorizontal: wp(7),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pillActive: {
    backgroundColor: ACTIVE_PILL,
  },
  pillInactive: {
    backgroundColor: INACTIVE_PILL,
  },
  pillLeft: {
    flex: 1,
    fontSize: 15,
    fontFamily: APP_FONT_MEDIUM,
    color: PRIMARY_DARK,
    paddingRight: wp(3),
  },
  pillRight: {
    fontSize: 15,
    fontFamily: APP_FONT_MEDIUM,
    color: PRIMARY_DARK,
    letterSpacing: 0.4,
  },
  bottom: {
    marginTop: hp(4),
    alignItems: 'center',
  },
  bottomTitle: {
    fontSize: 18,
    fontFamily: APP_FONT_SEMIBOLD,
    color: TEXT_DARK,
    marginBottom: hp(2.2),
  },
  ctaBtn: {
    width: '100%',
    height: hp(7),
    borderRadius: 999,
    backgroundColor: PRIMARY_DARK,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    fontSize: 16,
    fontFamily: APP_FONT_MEDIUM,
    color: CTA_TEXT,
  },
});
