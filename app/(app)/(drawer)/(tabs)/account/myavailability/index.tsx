import React, { useMemo, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { useWeeklyAgenda } from '@/services/users/users';
import MenuButton from '@/components/ui/MenuButton';

type TabKey = 'available' | 'unavailable';

type Block = {
  id: string;
  // 0..4 => L M X J V
  dayIndex: number;
  // minutes from 00:00
  startMin: number;
  endMin: number;
};

type AgendaSchedule = {
  time: string;
  shiftGroupId: string;
  shiftGroupName: string;
  actionType: string;
  isMyTurn: boolean;
};

type AgendaDay = {
  dayOfWeek: string;
  dayName: string;
  date: string;
  schedules: AgendaSchedule[];
};

type WeeklyAgendaResponse = {
  agenda?: AgendaDay[];
};

const BORDER = '#2F9BFF';
const TEXT = '#2A2233';
const MUTED = '#7A7285';
const BG = '#F5F1F6';
const PILL_BG = '#FFFFFF';
const PILL_ACTIVE = '#BDB7C3';
const BLOCK = '#9A959F';

const DAYS = ['L', 'M', 'X', 'J', 'V'] as const;

const TIMELINE_START_HOUR = 5;
const TIMELINE_END_HOUR = 24;
const TIMELINE_START_MINUTES = TIMELINE_START_HOUR * 60;
const TIMELINE_END_MINUTES = TIMELINE_END_HOUR * 60;
const TIMELINE_MINUTES = TIMELINE_END_MINUTES - TIMELINE_START_MINUTES;
const TIMELABEL_STEP_HOURS = 2;
const TIME_LABELS = Array.from(
  { length: Math.ceil((TIMELINE_END_HOUR - TIMELINE_START_HOUR) / TIMELABEL_STEP_HOURS) },
  (_, idx) => {
    const hour = TIMELINE_START_HOUR + idx * TIMELABEL_STEP_HOURS;
    return `${String(hour).padStart(2, '0')}:00`;
  },
);

export default function MyAvailabilityScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { data } = useWeeklyAgenda() as { data?: WeeklyAgendaResponse };
  const [tab, setTab] = useState<TabKey>('available');

  // Layout constants
  const horizontalPadding = 22;
  const headerIconHitSlop = 25;

  const timeColWidth = 70;
  const gridPadding = 0;
  const gridWidth = Math.min(380, width - horizontalPadding * 2);
  const dayColWidth = (gridWidth - timeColWidth - gridPadding * 2) / 5;
  const headerRowHeight = 54;
  const bandCount = TIME_LABELS.length;
  const bandHeight = 44;
  const gridHeight = headerRowHeight + bandCount * bandHeight;

  const blocks: Block[] = useMemo(() => {
    const agenda = Array.isArray(data?.agenda) ? data.agenda : [];

    const dayIndexMap: Record<string, number> = {
      monday: 0,
      tuesday: 1,
      wednesday: 2,
      thursday: 3,
      friday: 4,
    };

    const busyBlocksByDay = new Map<number, Array<{ startMin: number; endMin: number }>>();

    agenda.forEach((day) => {
      const dayIndex = dayIndexMap[day.dayOfWeek];
      if (typeof dayIndex !== 'number') {
        return;
      }

      const schedules = Array.isArray(day.schedules) ? day.schedules : [];

      schedules.forEach((schedule) => {
        if (!schedule?.time) {
          return;
        }

        const [hourText, minuteText] = schedule.time.split(':');
        const hour = Number(hourText);
        const minutes = Number(minuteText);

        if (Number.isNaN(hour) || Number.isNaN(minutes)) {
          return;
        }

        const absoluteStartMin = hour * 60 + minutes;
        const durationMinutes = 120;
        const absoluteEndMin = Math.min(absoluteStartMin + durationMinutes, TIMELINE_END_MINUTES);

        if (absoluteEndMin <= TIMELINE_START_MINUTES || absoluteStartMin >= TIMELINE_END_MINUTES) {
          return;
        }

        const startMin = Math.max(absoluteStartMin, TIMELINE_START_MINUTES) - TIMELINE_START_MINUTES;
        const endMin = Math.max(absoluteEndMin, TIMELINE_START_MINUTES) - TIMELINE_START_MINUTES;
        const current = busyBlocksByDay.get(dayIndex) ?? [];
        current.push({ startMin, endMin });
        busyBlocksByDay.set(dayIndex, current);
      });
    });

    const mergeRanges = (ranges: Array<{ startMin: number; endMin: number }>) => {
      if (ranges.length === 0) return [];

      const sorted = [...ranges].sort((a, b) => a.startMin - b.startMin);
      const merged: Array<{ startMin: number; endMin: number }> = [sorted[0]];

      for (let i = 1; i < sorted.length; i += 1) {
        const current = sorted[i];
        const last = merged[merged.length - 1];

        if (current.startMin <= last.endMin) {
          last.endMin = Math.max(last.endMin, current.endMin);
        } else {
          merged.push({ ...current });
        }
      }

      return merged;
    };

    if (tab === 'unavailable') {
      return Array.from(busyBlocksByDay.entries()).flatMap(([dayIndex, ranges]) => {
        return mergeRanges(ranges).map((range, idx) => ({
          id: `unavailable-${dayIndex}-${idx}`,
          dayIndex,
          startMin: range.startMin,
          endMin: range.endMin,
        }));
      });
    }

    return DAYS.flatMap((_, dayIndex) => {
      const mergedBusyRanges = mergeRanges(busyBlocksByDay.get(dayIndex) ?? []);

      if (mergedBusyRanges.length === 0) {
        return [
          {
            id: `available-${dayIndex}-full`,
            dayIndex,
            startMin: 0,
            endMin: TIMELINE_MINUTES,
          },
        ];
      }

      const availableRanges: Block[] = [];
      let cursor = 0;

      mergedBusyRanges.forEach((range, idx) => {
        if (range.startMin > cursor) {
          availableRanges.push({
            id: `available-${dayIndex}-${idx}-before`,
            dayIndex,
            startMin: cursor,
            endMin: range.startMin,
          });
        }

        cursor = Math.max(cursor, range.endMin);
      });

      if (cursor < TIMELINE_MINUTES) {
        availableRanges.push({
          id: `available-${dayIndex}-after`,
          dayIndex,
          startMin: cursor,
          endMin: TIMELINE_MINUTES,
        });
      }

      return availableRanges;
    });
  }, [data, tab]);

  const renderBlocks = () => {
    return blocks.map((b) => {
      // Convert minutes to Y within the bands area (excluding header row).
      const startRatio = b.startMin / TIMELINE_MINUTES;
      const endRatio = b.endMin / TIMELINE_MINUTES;

      const top = headerRowHeight + startRatio * (bandCount * bandHeight);
      const heightPx = Math.max(18, (endRatio - startRatio) * (bandCount * bandHeight));

      const left = timeColWidth + b.dayIndex * dayColWidth;
      const blockWidth = dayColWidth;

      return (
        <View
          key={b.id}
          pointerEvents="none"
          style={[
            styles.block,
            {
              left: left + 8,
              top: top + 1,
              width: blockWidth - 16,
              height: Math.max(26, heightPx),
            },
          ]}
        />
      );
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View
        style={[
          styles.container,
          {
            paddingHorizontal: horizontalPadding,
            paddingTop: insets.top + 10,
          },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={headerIconHitSlop}
            style={styles.headerIconBtn}
          >
            <Text style={styles.headerIcon}>‹</Text>
          </Pressable>

          <MenuButton
            onPress={() => navigation.dispatch(DrawerActions.toggleDrawer())}
            hitSlop={headerIconHitSlop}
            style={styles.headerIconBtn}
          />
        </View>

        <Text style={styles.title}>Mi Disponibilidad</Text>

        {/* Tabs */}
        <View style={styles.tabsWrap}>
          <View style={styles.tabsPill}>
            <Pressable
              onPress={() => setTab('available')}
              style={[styles.tabBtn, tab === 'available' ? styles.tabActiveLeft : null]}
            >
              <Text style={[styles.tabText, tab === 'available' ? styles.tabTextActive : null]}>
                Disponible
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setTab('unavailable')}
              style={[styles.tabBtn, tab === 'unavailable' ? styles.tabActiveRight : null]}
            >
              <Text style={[styles.tabText, tab === 'unavailable' ? styles.tabTextActive : null]}>
                No Disponible
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Grid */}
        <ScrollView
          style={styles.calendarScroll}
          contentContainerStyle={[
            styles.calendarScrollContent,
            {
              paddingBottom: Math.max(insets.bottom + 24, 32),
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              styles.gridWrap,
              {
                width: gridWidth,
                height: gridHeight,
              },
            ]}
          >
          {/* Table header row */}
          <View style={[styles.row, { height: headerRowHeight }]}>
            <View style={[styles.timeCellHeader, { width: timeColWidth, height: headerRowHeight }]} />

            {DAYS.map((d, idx) => (
              <View
                key={d}
                style={[
                  styles.dayHeaderCell,
                  {
                    width: dayColWidth,
                    height: headerRowHeight,
                    borderRightWidth: idx === DAYS.length - 1 ? 0 : StyleSheet.hairlineWidth,
                  },
                ]}
              >
                <View style={styles.dayCircle}>
                  <Text style={styles.dayCircleText}>{d}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Bands */}
          {Array.from({ length: bandCount }).map((_, bandIdx) => {
            const isLast = bandIdx === bandCount - 1;
            return (
              <View
                key={`band-${bandIdx}`}
                style={[
                  styles.row,
                  {
                    height: bandHeight,
                    borderBottomWidth: isLast ? 0 : StyleSheet.hairlineWidth,
                  },
                ]}
              >
                {/* Time column */}
                <View
                  style={[
                    styles.timeCell,
                    {
                      width: timeColWidth,
                      height: bandHeight,
                      borderRightWidth: StyleSheet.hairlineWidth,
                    },
                  ]}
                >
                  <Text style={styles.timeText}>{TIME_LABELS[bandIdx]}</Text>
                </View>

                {/* Day columns */}
                {DAYS.map((d, dayIdx) => (
                  <View
                    key={`${d}-${bandIdx}`}
                    style={{
                      width: dayColWidth,
                      height: bandHeight,
                      borderRightWidth: dayIdx === DAYS.length - 1 ? 0 : StyleSheet.hairlineWidth,
                      borderRightColor: BORDER,
                    }}
                  />
                ))}
              </View>
            );
          })}


          {/* Blocks overlay */}
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            {renderBlocks()}
          </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: BG,
  },
  container: {
    flex: 1,
    paddingTop: 10,
    alignItems: 'flex-start',
  },
  calendarScroll: {
    width: '100%',
    flex: 1,
  },
  calendarScrollContent: {
    alignItems: 'center',
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    paddingBottom: 10,
  },
  headerIconBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIcon: {
    fontSize: 30,
    color: TEXT,
    marginTop: -2,
  },
  burger: {
    width: 24,
    height: 18,
    justifyContent: 'space-between',
  },
  burgerLine: {
    height: 2,
    backgroundColor: TEXT,
    borderRadius: 2,
  },
  title: {
    marginTop: 10,
    marginBottom: 18,
    fontSize: 20,
    fontWeight: '600',
    color: TEXT,
  },
  tabsWrap: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 18,
  },
  tabsPill: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: PILL_BG,
    borderRadius: 999,
    padding: 4,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  tabBtn: {
    flex: 1,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActiveLeft: {
    backgroundColor: PILL_ACTIVE,
  },
  tabActiveRight: {
    backgroundColor: PILL_ACTIVE,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: MUTED,
  },
  tabTextActive: {
    color: TEXT,
  },
  gridWrap: {
    alignSelf: 'center',
    marginTop: 6,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  row: {
    flexDirection: 'row',
    borderBottomColor: BORDER,
  },
  timeCellHeader: {
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: BORDER,
  },
  dayHeaderCell: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRightColor: BORDER,
  },
  dayCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: TEXT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleText: {
    color: BORDER,
    fontSize: 14,
    fontWeight: '800',
  },
  timeCell: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRightColor: BORDER,
  },
  timeText: {
    color: TEXT,
    fontSize: 12,
    fontWeight: '600',
  },
  block: {
    position: 'absolute',
    backgroundColor: BLOCK,
    borderRadius: 22,
    opacity: 0.95,
  },
});
