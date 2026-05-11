import React, { useMemo } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { APP_FONT_MEDIUM, APP_FONT_SEMIBOLD } from '@/constants/Typography';
import MenuButton from '@/components/ui/MenuButton';
import { buildAssignmentRows, mergeShiftPreview, parseRouteJsonParam } from '@/utils/shiftgroupsPresentation';

export default function ShiftOrganizationAutomaticScreen() {
  const router = useRouter();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ shift?: string }>();

  const shift = useMemo(() => mergeShiftPreview(parseRouteJsonParam<any>(params.shift) ?? {}), [params.shift]);
  const rows = useMemo(() => buildAssignmentRows(shift, 'automatic'), [shift]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={[styles.page, { paddingTop: insets.top + 8 }]}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} hitSlop={20} style={styles.headerIconBtn}>
            <Text style={styles.backIcon}>‹</Text>
          </Pressable>

          <MenuButton
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
            hitSlop={20}
            style={styles.headerIconBtn}
          />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.title}>Organización de Turnos</Text>
          <Text style={styles.subtitle}>Asignación Automática</Text>

          <View style={styles.listWrap}>
            {rows.map((row) => (
              <View key={row.id} style={styles.row}>
                <View style={styles.dayBlock}>
                  <Text style={styles.dayLabel}>{row.label}</Text>
                  <Text style={styles.timeLabel}>{row.time}</Text>
                </View>

                <View style={styles.assigneePill}>
                  <Text style={styles.assigneeText}>{row.assignee}</Text>
                </View>
              </View>
            ))}
          </View>

          <Pressable onPress={() => router.back()} style={styles.confirmBtn}>
            <Text style={styles.confirmText}>Confirmar</Text>
          </Pressable>

          <View style={styles.adBox}>
            <Text style={styles.adText}>PUBLICIDAD</Text>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F2F0F3',
  },
  page: {
    flex: 1,
    width: '86%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerIconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    color: '#2A2230',
    fontSize: 34,
    lineHeight: 34,
  },
  burger: {
    width: 24,
    height: 18,
    justifyContent: 'space-between',
  },
  burgerLine: {
    height: 2,
    borderRadius: 2,
    backgroundColor: '#2A2230',
  },
  scrollContent: {
    paddingTop: 12,
    paddingBottom: 24,
  },
  title: {
    color: '#2A2230',
    fontFamily: APP_FONT_SEMIBOLD,
    fontSize: 22,
  },
  subtitle: {
    color: '#2A2230',
    fontFamily: APP_FONT_MEDIUM,
    fontSize: 16,
    marginTop: 6,
  },
  listWrap: {
    marginTop: 22,
    gap: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
  },
  dayBlock: {
    width: 92,
  },
  dayLabel: {
    color: '#2A2230',
    fontFamily: APP_FONT_SEMIBOLD,
    fontSize: 16,
  },
  timeLabel: {
    color: '#2A2230',
    fontFamily: APP_FONT_MEDIUM,
    fontSize: 14,
    marginTop: 2,
  },
  assigneePill: {
    flex: 1,
    minHeight: 52,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  assigneeText: {
    color: '#2A2230',
    fontFamily: APP_FONT_MEDIUM,
    fontSize: 15,
  },
  confirmBtn: {
    marginTop: 28,
    height: 54,
    borderRadius: 999,
    backgroundColor: '#2A2230',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmText: {
    color: '#2EA7FF',
    fontFamily: APP_FONT_MEDIUM,
    fontSize: 15,
  },
  adBox: {
    marginTop: 24,
    height: 92,
    borderRadius: 12,
    backgroundColor: '#F3F0EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adText: {
    color: '#D3CEC6',
    fontFamily: APP_FONT_MEDIUM,
    fontSize: 12,
    letterSpacing: 1,
  },
});
