import React, { useEffect, useMemo, useRef } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, FlatList, Animated, Easing, RefreshControl } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import AppHeader from "@/components/ui/AppHeader";
import { useAuthStore } from "@/stores/authStore";
import { useShiftGroups } from "@/services/shift-groups/shiftGroups";
import { useMe, useWeeklyAgenda } from "@/services/users/users";
import { router } from "expo-router";
import { AppCalendarIcon, AppPlusIcon, AppWarningIcon } from "@/components/ui/icons/BrandIcons";
import EmptyList from "@/components/ui/EmptyList";
import { HEADER_ACTION_BUTTON_SIZE, HEADER_ACTION_ICON_SIZE } from "@/constants/HeaderButtons";

const COLORS = {
  background: "rgb(241, 240, 241)", // morado de fondo
  primary: "rgb(78, 172, 248)", // azul de los botones
  textDark: "#1B1B1B",
  menuIcon: "#FFFFFF",
};

type AgendaItemProps = {
  dayLabel: string;
  time: string;
  group: string;
  direction?: string;
  variant: "past" | "normal" | "active";
  onPress?: () => void;
};

type SkeletonBlockProps = {
  width: number | string;
  height: number;
  borderRadius?: number;
  animatedStyle: {
    opacity: Animated.Value;
  };
  style?: object;
};

const AGENDA_SKELETON_ITEMS: Array<{ id: string; variant: AgendaItemProps["variant"] }> = [
  { id: "agenda-skeleton-1", variant: "past" },
  { id: "agenda-skeleton-2", variant: "past" },
  { id: "agenda-skeleton-3", variant: "normal" },
  { id: "agenda-skeleton-4", variant: "active" },
  { id: "agenda-skeleton-5", variant: "normal" },
];

const NEXT_SHIFT_SKELETON_ITEMS: Array<{ id: string; isSkeleton: true }> = [
  { id: "next-shift-skeleton-1", isSkeleton: true },
  { id: "next-shift-skeleton-2", isSkeleton: true },
];

function SkeletonBlock({
  width,
  height,
  borderRadius = hp("1%"),
  animatedStyle,
  style,
}: SkeletonBlockProps) {
  return (
    <Animated.View
      style={[
        styles.skeletonBlock,
        animatedStyle,
        {
          width,
          height,
          borderRadius,
        },
        style,
      ]}
    />
  );
}

function AgendaItem({ dayLabel, time, group, direction, variant, onPress }: AgendaItemProps) {
  const pillStyle =
    variant === "active"
      ? styles.agendaPillActive
      : variant === "past"
      ? styles.agendaPillPast
      : styles.agendaPillNormal;

  const dayTextStyle =
    variant === "past" ? styles.agendaDayTextMuted : styles.agendaDayText;

  const timeTextStyle =
    variant === "past" ? styles.agendaTimeTextMuted : styles.agendaTimeText;

  const groupTextStyle =
    variant === "past" ? styles.agendaGroupTextMuted : styles.agendaGroupText;

  const directionTextStyle =
    variant === "past" ? styles.agendaDirectionTextMuted : styles.agendaDirectionText;

  return (
    <TouchableOpacity style={pillStyle} activeOpacity={0.82} onPress={onPress} disabled={!onPress}>
      <View>
        <Text style={dayTextStyle}>{dayLabel}</Text>
        <Text style={timeTextStyle}>{time}</Text>
      </View>

      <View style={{ alignItems: "flex-end" }}>
        <Text style={groupTextStyle}>{group}</Text>
        {!!direction && <Text style={directionTextStyle}>{direction}</Text>}
      </View>
    </TouchableOpacity>
  );
}

type NextShiftCardProps = {
  childName: string;
  time: string;
  group: string;
  direction: string;
  isLongGroupName?: boolean;
  onPress?: () => void;
};

function NextShiftCard({ childName, time, group, direction, isLongGroupName, onPress }: NextShiftCardProps) {
  return (
    <TouchableOpacity
      style={styles.nextShiftPill}
      activeOpacity={0.82}
      onPress={onPress}
      disabled={!onPress}
    >
      <View>
        <Ionicons name="chevron-back" size={hp("2.4%")} color="#FFFFFF" />
      </View>

      <View style={styles.nextShiftInfo}>
        <Text style={styles.nextShiftChild}>{childName}</Text>
        <Text style={styles.nextShiftTime}>{time}</Text>
      </View>

      <View style={{...styles.nextShiftInfoRight}}>
        <Text
          
          style={[
            styles.nextShiftGroup,
            isLongGroupName ? styles.nextShiftGroupCompact : null,
          ]}
          numberOfLines={2}
          minimumFontScale={1}
        >
          {group}
        </Text>
        <Text style={styles.nextShiftDirection}>{direction}</Text>
      </View>

      <View>
        <Ionicons name="chevron-forward" size={hp("2.4%")} color="#FFFFFF" />
      </View>
    </TouchableOpacity>
  );
}

function AgendaSkeletonItem({
  variant,
  animatedStyle,
}: {
  variant: AgendaItemProps["variant"];
  animatedStyle: {
    opacity: Animated.Value;
  };
}) {
  const pillStyle =
    variant === "active"
      ? styles.agendaPillActive
      : variant === "past"
      ? styles.agendaPillPast
      : styles.agendaPillNormal;

  return (
    <View style={pillStyle}>
      <View>
        <SkeletonBlock width={wp("18%")} height={hp("1.7%")} animatedStyle={animatedStyle} />
        <SkeletonBlock
          width={wp("12%")}
          height={hp("1.5%")}
          animatedStyle={animatedStyle}
          style={styles.skeletonSpacingSm}
        />
      </View>

      <View style={styles.skeletonRightColumn}>
        <SkeletonBlock width={wp("28%")} height={hp("1.5%")} animatedStyle={animatedStyle} />
        <SkeletonBlock
          width={wp("12%")}
          height={hp("1.4%")}
          animatedStyle={animatedStyle}
          style={styles.skeletonSpacingXs}
        />
      </View>
    </View>
  );
}

function NextShiftSkeletonCard({
  animatedStyle,
}: {
  animatedStyle: {
    opacity: Animated.Value;
  };
}) {
  return (
    <View style={styles.nextShiftPill}>
      <SkeletonBlock width={hp("1.6%")} height={hp("1.6%")} borderRadius={999} animatedStyle={animatedStyle} />

      <View style={styles.nextShiftInfo}>
        <SkeletonBlock width={wp("20%")} height={hp("1.6%")} animatedStyle={animatedStyle} />
        <SkeletonBlock
          width={wp("12%")}
          height={hp("1.5%")}
          animatedStyle={animatedStyle}
          style={styles.skeletonSpacingSm}
        />
      </View>

      <View style={styles.nextShiftInfoRight}>
        <SkeletonBlock width={wp("26%")} height={hp("1.6%")} animatedStyle={animatedStyle} />
        <SkeletonBlock
          width={wp("10%")}
          height={hp("1.5%")}
          animatedStyle={animatedStyle}
          style={styles.skeletonSpacingSm}
        />
      </View>

      <SkeletonBlock width={hp("1.6%")} height={hp("1.6%")} borderRadius={999} animatedStyle={animatedStyle} />
    </View>
  );
}

export default function AccountScreen() {
  useMe();
  const user = useAuthStore((state) => state.user);
  const skeletonOpacity = useRef(new Animated.Value(0.52)).current;
  const {
    data,
    isLoading: isShiftGroupsLoading,
    isFetching: isShiftGroupsFetching,
    refetch: refetchShiftGroups,
  } = useShiftGroups();
  const {
    data: weeklySchedule,
    isLoading: isWeeklyAgendaLoading,
    isFetching: isWeeklyAgendaFetching,
    refetch: refetchWeeklyAgenda,
  } = useWeeklyAgenda() as {
    data?: {
      nextShiftToday?: NextShiftTodayItem[];
    };
    isLoading: boolean;
    isFetching: boolean;
    refetch: () => void;
  };

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(skeletonOpacity, {
          toValue: 0.9,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(skeletonOpacity, {
          toValue: 0.52,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [skeletonOpacity]);

  const weeklyAgenda = useMemo(() => buildWeeklyAgenda(data), [data]);
  const shiftGroupsById = useMemo(() => {
    const map = new Map<string, ShiftGroup>();

    if (!Array.isArray(data)) {
      return map;
    }

    data.forEach((shiftGroup) => {
      const id = String(shiftGroup?._id ?? "");
      if (!id) return;
      map.set(id, shiftGroup);
    });

    return map;
  }, [data]);
  const nextShiftToday = Array.isArray(weeklySchedule?.nextShiftToday)
    ? weeklySchedule.nextShiftToday
    : [];
  const showAgendaSkeleton = isShiftGroupsLoading && weeklyAgenda.length === 0;
  const showNextShiftSkeleton = isWeeklyAgendaLoading && nextShiftToday.length === 0;
  const nextShiftListData: NextShiftListItem[] = showNextShiftSkeleton
    ? NEXT_SHIFT_SKELETON_ITEMS
    : nextShiftToday;
  const isHomeRefreshing = isShiftGroupsFetching || isWeeklyAgendaFetching;
  const refreshHomeData = () => {
    refetchShiftGroups();
    refetchWeeklyAgenda();
  };
  const skeletonAnimatedStyle = useMemo(
    () => ({
      opacity: skeletonOpacity,
    }),
    [skeletonOpacity]
  );

  const goToShiftDetail = (shiftGroupId?: string) => {
    const normalizedId = String(shiftGroupId ?? "");
    if (!normalizedId) return;

    const shiftGroup = shiftGroupsById.get(normalizedId);

    if (shiftGroup) {
      router.push({
        pathname: "/(app)/(drawer)/(tabs)/shiftgroups/myshifts/shift",
        params: { shift: JSON.stringify(shiftGroup) },
      });
      return;
    }

    router.push({
      pathname: "/shiftgroups/[_id]",
      params: { _id: normalizedId },
    });
  };
    
  return (
    <>
      <AppHeader
        variant="home"
        title={`Hola\n${user?.firstName || ''}`}
        subtitle="¡Bienvenido a Witurn!"
        showMenu
        showBottomDivider
        rightActions={
          <View style={styles.rightActionsRow}>
            <TouchableOpacity onPress={() => router.push("/shiftgroups/createshift")} style={styles.squareButton} activeOpacity={0.8}>
              <AppPlusIcon size={HEADER_ACTION_ICON_SIZE} color="rgb(56,41,58)" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.squareButtonAlert} activeOpacity={0.8}>
              <AppWarningIcon size={HEADER_ACTION_ICON_SIZE} color="rgb(78,172,248)" />
            </TouchableOpacity>
          </View>
        }
      />
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isHomeRefreshing}
              onRefresh={refreshHomeData}
            />
          }
        >
          {/* Mi agenda semanal */}
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Mi agenda semanal</Text>
            <View style={styles.calendarButton}>
              <AppCalendarIcon size={HEADER_ACTION_ICON_SIZE} color="rgb(56,41,58)" />
            </View>
          </View>

          <View style={styles.agendaList}>
            {showAgendaSkeleton
              ? AGENDA_SKELETON_ITEMS.map((item) => (
                  <AgendaSkeletonItem
                    key={item.id}
                    variant={item.variant}
                    animatedStyle={skeletonAnimatedStyle}
                  />
                ))
              : weeklyAgenda.length > 0
                ? weeklyAgenda.map((item) => (
                    <AgendaItem
                      key={item.id}
                      dayLabel={item.dayLabel}
                      time={item.time}
                      group={item.group}
                      direction={item.direction}
                      variant={item.variant as any}
                      onPress={() => goToShiftDetail(item.shiftGroupId)}
                    />
                  ))
                : (
                  <EmptyList
                    compact
                    title="No hay agenda semanal"
                    message="Tus turnos programados aparecerán aquí."
                    canRefresh
                    onRefresh={refreshHomeData}
                  />
                )}
          </View>

          {(showNextShiftSkeleton || !!nextShiftToday.length) && (
            <>
              <Text style={styles.sectionTitleSecondary}>Próximos turnos de hoy</Text>

              <FlatList
                data={nextShiftListData}
                keyExtractor={(item, index) =>
                  isNextShiftSkeletonItem(item)
                    ? `${item.id}-${index}`
                    : `${item.shiftGroupId}-${item.time}-${index}`
                }
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.nextShiftListContent}
                ItemSeparatorComponent={() => <View style={styles.nextShiftSeparator} />}
                renderItem={({ item }) => {
                  if (isNextShiftSkeletonItem(item)) {
                    return <NextShiftSkeletonCard animatedStyle={skeletonAnimatedStyle} />;
                  }

                  const firstChild = item.children?.[0];
                  const childName = firstChild?.firstName || "Sin nombre";
                  const groupLabel = item.shiftGroupName || "Sin grupo";
                  const directionLabel = getDirectionLabel(item.actionType);

                  return (
                    <NextShiftCard
                      childName={childName}
                      time={item.time}
                      group={groupLabel}
                      direction={directionLabel}
                      isLongGroupName={groupLabel.length > 22}
                      onPress={() => goToShiftDetail(item.shiftGroupId)}
                    />
                  );
                }}
              />
            </>
          )}
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: wp("6%"),
    paddingTop: hp("0%"),
    paddingBottom: hp("1%"),
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: hp("2%"),
  },
  calendarButton: {
    width: HEADER_ACTION_BUTTON_SIZE,
    height: HEADER_ACTION_BUTTON_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    fontFamily: "Roobert-Medium",
    fontSize: hp("2.6%"),
    color: COLORS.textDark,
  },
  sectionTitleSecondary: {
    fontFamily: "Roobert-Medium",
    fontSize: hp("2.4%"),
    color: COLORS.textDark,
    marginTop: hp("3.5%"),
    marginBottom: hp("2%"),
  },
  agendaList: {
    gap: hp("1.4%"),
  },
  agendaPillPast: {
    backgroundColor: "rgba(0,0,0,0.04)",
    borderRadius: hp("4%"),
    paddingVertical: hp("1.2%"),
    paddingHorizontal: wp("5%"),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  agendaPillNormal: {
    backgroundColor: "rgba(56, 41, 58, 0.35)",
    borderRadius: hp("4%"),
    paddingVertical: hp("1.2%"),
    paddingHorizontal: wp("5%"),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  agendaPillActive: {
    backgroundColor: COLORS.primary,
    borderRadius: hp("4%"),
    paddingVertical: hp("1.2%"),
    paddingHorizontal: wp("5%"),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  agendaDayText: {
    fontFamily: "Roobert-Medium",
    fontSize: hp("2%"),
    color: COLORS.textDark,
  },
  agendaDayTextMuted: {
    fontFamily: "Roobert-Medium",
    fontSize: hp("2%"),
    color: "rgba(27,27,27,0.45)",
  },
  agendaTimeText: {
    fontFamily: "Roobert-Medium",
    fontSize: hp("1.8%"),
    color: COLORS.textDark,
    marginTop: hp("0.4%"),
  },
  agendaTimeTextMuted: {
    fontFamily: "Roobert-Medium",
    fontSize: hp("1.8%"),
    color: "rgba(27,27,27,0.45)",
    marginTop: hp("0.4%"),
  },
  agendaGroupText: {
    fontFamily: "Roobert-Medium",
    fontSize: hp("1.8%"),
    color: COLORS.textDark,
    textAlign: "right",
  },
  agendaGroupTextMuted: {
    fontFamily: "Roobert-Medium",
    fontSize: hp("1.8%"),
    color: "rgba(27,27,27,0.45)",
    textAlign: "right",
  },
  agendaDirectionText: {
    fontFamily: "Roobert-Medium",
    fontSize: hp("1.6%"),
    color: COLORS.textDark,
    textAlign: "right",
    marginTop: hp("0.2%"),
  },
  agendaDirectionTextMuted: {
    fontFamily: "Roobert-Medium",
    fontSize: hp("1.6%"),
    color: "rgba(27,27,27,0.45)",
    textAlign: "right",
    marginTop: hp("0.2%"),
  },
  nextShiftPill: {
    width: wp("88%"),
    marginTop: hp("1%"),
    borderRadius: hp("4%"),
    backgroundColor: "rgb(56,41,58)",
    paddingVertical: hp("1.2%"),
    paddingHorizontal: wp("4%"),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  nextShiftInfo: {
    flex: 1,
    marginLeft: wp("4%"),
  },
  nextShiftInfoRight: {
    flex: 1.25,
    alignItems: "flex-end",
    marginRight: wp("4%"),
    minWidth: 0,
  },
  nextShiftChild: {
    fontFamily: "Roobert-Medium",
    fontSize: hp("1.8%"),
    color: "#FFFFFF",
  },
  nextShiftTime: {
    fontFamily: "Roobert-Medium",
    fontSize: hp("1.8%"),
    color: "#FFFFFF",
    marginTop: hp("0.2%"),
  },
  nextShiftGroup: {
    fontFamily: "Roobert-Medium",
    fontSize: hp("1.8%"),
    color: "#FFFFFF",
    textAlign: "right",
    flexShrink: 1,
    maxWidth: "100%",
  },
  nextShiftGroupCompact: {
    fontSize: hp("1.55%"),
  },
  nextShiftDirection: {
    fontFamily: "Roobert-Medium",
    fontSize: hp("1.8%"),
    color: "#FFFFFF",
    marginTop: hp("0.2%"),
  },
  nextShiftListContent: {
    paddingTop: hp("0.4%"),
    paddingBottom: hp("1%"),
  },
  nextShiftSeparator: {
    width: wp("3%"),
  },
  skeletonBlock: {
    backgroundColor: "rgba(255,255,255,0.65)",
  },
  skeletonRightColumn: {
    alignItems: "flex-end",
  },
  skeletonSpacingSm: {
    marginTop: hp("0.5%"),
  },
  skeletonSpacingXs: {
    marginTop: hp("0.3%"),
  },
  squareButton: {
    width: HEADER_ACTION_BUTTON_SIZE,
    height: HEADER_ACTION_BUTTON_SIZE,
    borderRadius: hp("1.2%"),
    borderWidth: 2,
    borderColor: "rgb(56,41,58)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: wp("2%"),
  },
  squareButtonAlert: {
    width: HEADER_ACTION_BUTTON_SIZE,
    height: HEADER_ACTION_BUTTON_SIZE,
    borderRadius: hp("1.2%"),
    backgroundColor: "rgb(56,41,58)",
    justifyContent: "center",
    alignItems: "center",
  },
  rightActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("1.5%"),
  },
});


type ShiftGroupScheduleItem = {
  hour?: number;
  minutes?: number;
  description?: string;
};

type ShiftGroup = {
  _id: string;
  name: string;
  actionType?: string;
  startDate?: string;
  endDate?: string;
  schedule?: Partial<Record<DayKey, ShiftGroupScheduleItem[]>>;
  address?: {
    name?: string;
  };
};

type WeeklyAgendaItem = {
  id: string;
  shiftGroupId: string;
  dayLabel: string;
  time: string;
  group: string;
  direction: string;
  variant: "past" | "normal" | "active";
};

type NextShiftTodayChild = {
  childId: string;
  firstName?: string;
  address?: string;
};

type NextShiftTodayItem = {
  time: string;
  shiftGroupId: string;
  shiftGroupName: string;
  actionType?: string;
  children?: NextShiftTodayChild[];
};

type NextShiftListItem = NextShiftTodayItem | { id: string; isSkeleton: true };

type DayKey =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

const DAY_CONFIG: Array<{ key: DayKey; dayLabel: string }> = [
  { key: "monday", dayLabel: "Lunes" },
  { key: "tuesday", dayLabel: "Martes" },
  { key: "wednesday", dayLabel: "Miércoles" },
  { key: "thursday", dayLabel: "Jueves" },
  { key: "friday", dayLabel: "Viernes" },
  { key: "saturday", dayLabel: "Sábado" },
  { key: "sunday", dayLabel: "Domingo" },
];

const WEEKDAY_INDEX_BY_KEY: Record<DayKey, number> = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

function padTime(value?: number) {
  return String(value ?? 0).padStart(2, "0");
}

function formatTime(item?: ShiftGroupScheduleItem) {
  if (typeof item?.hour !== "number") return "--:--";
  return `${padTime(item.hour)}:${padTime(item.minutes)}`;
}

function getDirectionLabel(actionType?: string, description?: string) {
  const normalizedDescription = description?.trim();
  if (normalizedDescription) {
    return normalizedDescription.toUpperCase();
  }

  if (actionType === "dropoff") return "IDA";
  if (actionType === "pickup") return "VUELTA";

  return "";
}

function isNextShiftSkeletonItem(item: NextShiftListItem): item is { id: string; isSkeleton: true } {
  return "isSkeleton" in item;
}

function isShiftActiveForDate(shiftGroup: ShiftGroup, currentDate: Date) {
  const startDate = shiftGroup.startDate ? new Date(shiftGroup.startDate) : null;
  const endDate = shiftGroup.endDate ? new Date(shiftGroup.endDate) : null;

  if (startDate && currentDate < startDate) return false;
  if (endDate && currentDate > endDate) return false;

  return true;
}

function buildWeeklyAgenda(data?: ShiftGroup[]): WeeklyAgendaItem[] {
  if (!Array.isArray(data) || data.length === 0) {
    return [];
  }

  const today = new Date();
  const todayIndex = today.getDay();

  return DAY_CONFIG.flatMap(({ key, dayLabel }) => {
    const matchingShift = data.find((shiftGroup) => {
      if (!isShiftActiveForDate(shiftGroup, today)) return false;
      const dayEntries = shiftGroup.schedule?.[key];
      return Array.isArray(dayEntries) && dayEntries.length > 0;
    });

    const scheduleEntry = matchingShift?.schedule?.[key]?.[0];
    if (!matchingShift || !scheduleEntry) {
      return [];
    }

    const dayIndex = WEEKDAY_INDEX_BY_KEY[key];

    let variant: "past" | "normal" | "active" = "normal";
    if (dayIndex < todayIndex) {
      variant = "past";
    } else if (dayIndex === todayIndex) {
      variant = "active";
    }

    return [{
      id: `${matchingShift._id}-${key}`,
      shiftGroupId: matchingShift._id,
      dayLabel,
      time: formatTime(scheduleEntry),
      group: matchingShift.address?.name || matchingShift.name,
      direction: getDirectionLabel(matchingShift.actionType, scheduleEntry.description),
      variant,
    }];
  });
}
