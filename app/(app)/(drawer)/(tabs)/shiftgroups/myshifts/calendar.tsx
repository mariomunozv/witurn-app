import React, { useMemo } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { APP_FONT_MEDIUM, APP_FONT_SEMIBOLD } from '@/constants/Typography';
import MenuButton from '@/components/ui/MenuButton';
import {
  buildWorkWeekCalendar,
  getShiftDirectionLabel,
  getShiftGroupName,
  mergeShiftPreview,
  parseRouteJsonParam,
} from '@/utils/shiftgroupsPresentation';

export default function ShiftCalendarScreen() {
  const router = useRouter();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ shift?: string }>();

  const shift = useMemo(() => mergeShiftPreview(parseRouteJsonParam<any>(params.shift) ?? {}), [params.shift]);
  const { headers, weeks } = useMemo(() => buildWorkWeekCalendar(shift), [shift]);
  const group = getShiftGroupName(shift);
  const direction = getShiftDirectionLabel(shift);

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
          <Text style={styles.group}>{group}</Text>
          <Text style={styles.zone}>{direction}</Text>

          <View style={styles.calendarCard}>
            <View style={styles.headerRow}>
              {headers.map((header) => (
                <View key={header} style={styles.headerCell}>
                  <Text style={styles.headerText}>{header}</Text>
                </View>
              ))}
            </View>

            {weeks.map((week, index) => (
              <View key={`week-${index}`} style={styles.weekRow}>
                {week.map((cell, cellIndex) => (
                  <View key={`cell-${index}-${cellIndex}`} style={styles.dayCell}>
                    {cell ? (
                      <>
                        <Text style={styles.dayNumber}>{String(cell.day).padStart(2, '0')}</Text>
                        {cell.isScheduled ? (
                          <>
                            <Text style={styles.assigneeName} numberOfLines={2}>
                              {cell.assignee}
                            </Text>
                            <Text style={styles.assigneeTime}>({cell.time})</Text>
                          </>
                        ) : (
                          <Text style={styles.emptyLabel}>Sin turno</Text>
                        )}
                      </>
                    ) : null}
                  </View>
                ))}
              </View>
            ))}
          </View>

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
    width: '88%',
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
  group: {
    color: '#2A2230',
    fontFamily: APP_FONT_SEMIBOLD,
    fontSize: 22,
  },
  zone: {
    color: '#2A2230',
    fontFamily: APP_FONT_MEDIUM,
    fontSize: 18,
    marginTop: 4,
    marginBottom: 18,
  },
  calendarCard: {
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingTop: 10,
  },
  headerCell: {
    flex: 1,
    alignItems: 'center',
    paddingBottom: 10,
  },
  headerText: {
    color: '#2A2230',
    fontFamily: APP_FONT_SEMIBOLD,
    fontSize: 16,
  },
  weekRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: 'rgba(56, 41, 58, 0.08)',
  },
  dayCell: {
    flex: 1,
    minHeight: 112,
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderRightWidth: 1,
    borderRightColor: 'rgba(56, 41, 58, 0.08)',
  },
  dayNumber: {
    color: '#2A2230',
    fontFamily: APP_FONT_SEMIBOLD,
    fontSize: 16,
  },
  assigneeName: {
    color: '#2A2230',
    fontFamily: APP_FONT_MEDIUM,
    fontSize: 13,
    marginTop: 8,
  },
  assigneeTime: {
    color: '#2A2230',
    fontFamily: APP_FONT_MEDIUM,
    fontSize: 12,
    marginTop: 2,
  },
  emptyLabel: {
    color: '#807887',
    fontFamily: APP_FONT_MEDIUM,
    fontSize: 12,
    marginTop: 10,
  },
  adBox: {
    marginTop: 20,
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
