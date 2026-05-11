import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native'
import { DrawerActions, useIsFocused, useNavigation } from '@react-navigation/native'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { useCreateShift, useGetShifts } from '@/services/shifts'
import SliderToGo from '@/components/ui/SliderToGo'

import { useShiftStore } from '@/stores/shift'
import { APP_FONT_MEDIUM, APP_FONT_SEMIBOLD } from '@/constants/Typography'
import MenuButton from '@/components/ui/MenuButton'
import { buildFullName, uniqueByKey } from '@/utils/objectIds'
import { parseRouteJsonParam } from '@/utils/routeParams'

export default function ShiftScreen(props: ConfirmShiftProps) {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation<any>()
  const isFocused = useIsFocused()
  const isMountedRef = useRef(true)
  const [activeTab, setActiveTab] = useState<TabKey>('nomadas')
  const [showGoConfirm, setShowGoConfirm] = useState(false)
  const confirmGo = () => {
    if (!parsedShift?._id) return
    if (!isMountedRef.current) return

    const body = {
      shiftGroupId: parsedShift._id,
      children: pickupChildrenPayload,
      scheduledTime: new Date().toISOString(),
      strictAssignmentValidation: false,
    }

    createShift.mutate(body as any, {
      onSuccess: (response: any) => {
        if (!isMountedRef.current) return

        setShowGoConfirm(false)
        setActionType(parsedShift?.actionType)
        setSchoolAddress(
          parsedShift?.address?.queryBaseString ??
            parsedShift?.address?.name ??
            ''
        )
        setCreatedShiftId(response?._id ?? null)
      },
      onError: () => {
        if (!isMountedRef.current) return

        setShowGoConfirm(false)
      },
    })
  }
  const createShift = useCreateShift()
  const [createdShiftId, setCreatedShiftId] = useState<string | null>(null)
  const getShift = useGetShifts(createdShiftId ? { _id: createdShiftId } : undefined as any)
  const router = useRouter()

  const {
    setOngoingShift,
    setShiftId,
    setActionType,
    startShift,
    setChildren,
    setSchoolAddress,
    resetNavigatedToSchool,
  } = useShiftStore()

  const params = useLocalSearchParams<{ shift?: string }>()

  const hydratedCreatedShiftIdRef = useRef<string | null>(null)

  useEffect(() => {
    isMountedRef.current = true

    return () => {
      isMountedRef.current = false
    }
  }, [])

  const parsedShift = useMemo<ShiftItem | null>(() => {
    return parseRouteJsonParam<ShiftItem>(params?.shift)
  }, [params?.shift])

  React.useEffect(() => {
    if (!createdShiftId) return
    if (hydratedCreatedShiftIdRef.current === createdShiftId) return
    if (!getShift?.data) return

    let hydratedShift: any = null

    if (Array.isArray(getShift.data) && getShift.data.length > 0) {
      hydratedShift = getShift.data[0]
    } else if (!Array.isArray(getShift.data)) {
      hydratedShift = getShift.data
    }

    if (!hydratedShift?._id || hydratedShift._id !== createdShiftId) return

    hydratedCreatedShiftIdRef.current = createdShiftId

    setOngoingShift(hydratedShift)
    setShiftId(hydratedShift._id)
    setChildren(hydratedShift)
    resetNavigatedToSchool()
    startShift({ shiftId: hydratedShift._id })

    router.push('/(app)/(drawer)/(tabs)/shiftgroups/ongoingshift')
  }, [createdShiftId, getShift?.data, resetNavigatedToSchool, router, setChildren, setOngoingShift, setShiftId, startShift])

  const groupName = props.groupName ?? parsedShift?.name ?? parsedShift?.title ?? '—'
  const zoneName =
    props.zoneName ??
    (parsedShift?.actionType
      ? parsedShift.actionType === 'pickup'
        ? 'Ida'
        : 'Vuelta'
      : parsedShift?.direction === 'IDA'
        ? 'Ida'
        : parsedShift?.direction === 'VUELTA'
          ? 'Vuelta'
          : '—')

  const nomadas = useMemo(() => {
    const list =
      parsedShift?.familyGroups?.flatMap((fg) => fg.children ?? []) ?? []

    const activeOnly = list.filter((c) => c?.isActive)

    const mapped = activeOnly.map((c) => {
      const name = buildFullName(c.child?.firstName, c.child?.lastName, '')
      return {
        id: c.childId,
        name: name,
      }
    })

    return uniqueByKey(mapped, (x) => x.id)
  }, [parsedShift?.familyGroups])

  const sherpas = useMemo(() => {
    const list =
      parsedShift?.familyGroups?.flatMap((fg) => fg.members ?? []) ?? []

    const activeOnly = list.filter((m) => m?.isActive)

    const mapped = activeOnly.map((m) => {
      const name = buildFullName(m.user?.firstName, m.user?.lastName, '')
      return {
        id: m.userId,
        name: name,
      }
    })

    return uniqueByKey(mapped, (x) => x.id)
  }, [parsedShift?.familyGroups])

  const schedule = parsedShift?.schedule

  const getTodayScheduleKey = (): keyof ShiftSchedule => {
    // JS: 0=Sunday ... 6=Saturday
    const d = new Date().getDay()
    const map: Record<number, keyof ShiftSchedule> = {
      0: 'sunday',
      1: 'monday',
      2: 'tuesday',
      3: 'wednesday',
      4: 'thursday',
      5: 'friday',
      6: 'saturday',
    }
    return map[d]
  }

  const pad2 = (n: number) => String(n).padStart(2, '0')

  const getTodayAddressKey = (): keyof ShiftChildAddressByDay => {
    const d = new Date().getDay()
    const map: Record<number, keyof ShiftChildAddressByDay> = {
      0: 'sunday',
      1: 'monday',
      2: 'tuesday',
      3: 'wednesday',
      4: 'thursday',
      5: 'friday',
      6: 'saturday',
    }
    return map[d]
  }

  const pickupChildrenPayload = useMemo(() => {
    const todayKey = getTodayAddressKey()

    const allChildren =
      parsedShift?.familyGroups?.flatMap((fg) => fg.children ?? []) ?? []

    const activeChildren = allChildren.filter((child) => child?.isActive && child?.childId)

    return activeChildren.map((child, index) => ({
      childId: child.childId,
      addressId: child.address?.[todayKey] ?? '',
      order: index + 1,
    }))
  }, [parsedShift?.familyGroups])

  const goInfo = useMemo(() => {
    if (!schedule) return { shouldShowGo: false, label: '' as string }

    const key = getTodayScheduleKey()
    const slots = schedule[key] ?? []
    if (!slots.length) return { shouldShowGo: false, label: '' as string }

    const first = slots[0]
    if (typeof first?.hour !== 'number' || typeof first?.minutes !== 'number') {
      return { shouldShowGo: false, label: '' as string }
    }

    // Build today's shift datetime
    const now = new Date()
    const shiftAt = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      first.hour,
      first.minutes,
      0,
      0
    )

    const diffMs = shiftAt.getTime() - now.getTime()
    const diffMinutes = diffMs / 60000

    // Show from 240 minutes (4 hours) before until the shift time (inclusive)
    const shouldShowGo = diffMinutes >= 300 && diffMinutes <= 300 // DEBUG: 4 horas

    const label = `${pad2(first.hour)}:${pad2(first.minutes)}`
    return { shouldShowGo, label }
  }, [schedule])

  const { horarioLeft, horarioRight } = useMemo(() => {
    if (!schedule) {
      return {
        horarioLeft: '—',
        horarioRight: '—',
      }
    }

    const order: Array<[keyof ShiftSchedule, string]> = [
      ['monday', 'L'],
      ['tuesday', 'M'],
      ['wednesday', 'X'],
      ['thursday', 'J'],
      ['friday', 'V'],
      ['saturday', 'S'],
      ['sunday', 'D'],
    ]

    // Group days by their first slot time (HH:MM) so we don't repeat the same hour.
    // Example:
    // Left:  "L M J\nX\nV"
    // Right: "00:30 hrs\n13:30 hrs\n14:00 hrs"
    const groups = new Map<string, { timeLabel: string; days: string[] }>()
    const orderKeys: string[] = []

    for (const [key, dayLabel] of order) {
      const slots = schedule[key] ?? []
      if (!slots.length) continue

      const first = slots[0]
      const hh = `${first.hour}`.padStart(2, '0')
      const mm = `${first.minutes}`.padStart(2, '0')
      const timeKey = `${hh}:${mm}`
      const timeLabel = `${timeKey} hrs`

      if (!groups.has(timeKey)) {
        groups.set(timeKey, { timeLabel, days: [dayLabel] })
        orderKeys.push(timeKey)
      } else {
        groups.get(timeKey)!.days.push(dayLabel)
      }
    }

    if (!orderKeys.length) {
      return {
        horarioLeft: '—',
        horarioRight: '—',
      }
    }

    const leftLines = orderKeys.map((k) => groups.get(k)!.days.join(' '))
    const rightLines = orderKeys.map((k) => groups.get(k)!.timeLabel)

    return {
      horarioLeft: leftLines.join('\n'),
      horarioRight: rightLines.join('\n'),
    }
  }, [schedule])

  const direccion = useMemo(() => {
    const a = parsedShift?.address
    if (a) {
      const label = [a.name, a.queryBaseString].filter(Boolean).join(' · ')
      if (label) return label

      const street = [a.street, a.number].filter(Boolean).join(' ')
      const city = [a.city, a.state].filter(Boolean).join(', ')
      const pretty = [street, city].filter(Boolean).join(' · ')
      if (pretty) return pretty
    }

    if (parsedShift?.addressId) {
      return `Dirección (addressId): ${parsedShift.addressId}` // TODO: resolve addressId -> address
    }

    return '—'
  }, [parsedShift?.address, parsedShift?.addressId])

  const onOpenMenu = () => {
    navigation.dispatch(DrawerActions.openDrawer())
  }

  const onGo = () => {
    if (parsedShift?.actionType === 'dropoff') {
      router.push({
        pathname: '/(app)/(drawer)/(tabs)/shiftgroups/createshift/checklist',
        params: {
          shiftGroup: JSON.stringify(parsedShift),
        },
      })
      return
    }
    if (!parsedShift?._id) return
    if (createShift.isPending) return
    if (!isFocused || !isMountedRef.current) return

    setShowGoConfirm(true)
  }

  const leftActive = activeTab === 'nomadas'

  const buildShiftForCreateHydrate = (s: ShiftItem) => {
    // CreateShiftScreen hydrate expects: { _id, name/title, actionType, addressId, schedule, familyGroups[] }
    // Ensure `addressId` exists even when we only have populated `address`.
    const addressId =
      s.addressId ??
      (s.address && (typeof s.address._id === 'string' ? s.address._id : undefined)) ??
      // If populated address _id is not a string (Buffer-ish), fallback to stringified version
      (s.address?._id ? JSON.stringify(s.address._id) : undefined)

    // Ensure `actionType` exists even if only UI `direction` is present
    const actionType =
      s.actionType ??
      (s.direction === 'IDA' ? 'pickup' : s.direction === 'VUELTA' ? 'dropoff' : undefined)

    const familyGroups =
      (s.familyGroups ?? []).map((fg) => ({
        familyGroupId: fg.familyGroupId,
        isActive: fg.isActive,
        members: (fg.members ?? []).map((m) => ({
          userId: m.userId,
          isActive: m.isActive,
          firstName: m.user?.firstName,
          lastName: m.user?.lastName,
        })),
        children: (fg.children ?? []).map((c) => ({
          childId: c.childId,
          isActive: c.isActive,
          firstName: c.child?.firstName,
          lastName: c.child?.lastName,
        })),
      })) ?? []

    return {
      _id: s._id,
      name: s.name ?? s.title ?? '',
      title: s.title ?? s.name ?? '',
      actionType,
      addressId,
      address: s.address,
      schedule: s.schedule,
      familyGroups,
    }
  }

  return (
    <>
    <SafeAreaView style={styles.safe}>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} hitSlop={25} style={styles.headerIconBtn}>
            <Text style={styles.backIcon}>‹</Text>
          </Pressable>
          <MenuButton onPress={onOpenMenu} style={styles.headerBtn} />
        </View>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Titles */}
          <Text style={styles.group}>{groupName}</Text>
          <Text style={styles.zone}>{zoneName}</Text>
          {/* Segmented tab card */}
          <View style={{ ...styles.segmentCard, ...(leftActive ? { backgroundColor: '#FFFFFF' } : { backgroundColor: '#BDB8C0' }) }}>
            <View style={styles.segmentHeader}>
              <Pressable
                onPress={() => setActiveTab('nomadas')}
                style={[styles.segmentTabLeft, styles.segmentNomadas]}
              >
                <Text style={[styles.segmentText, leftActive ? styles.segmentTextActive : styles.segmentTextInactive]}>
                  Nómadas
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setActiveTab('sherpas')}
                style={[styles.segmentTabRight, styles.segmentSherpas]}
              >
                <Text style={[styles.segmentText, !leftActive ? styles.segmentTextActive : styles.segmentTextInactive]}>
                  Sherpas
                </Text>
              </Pressable>
            </View>
            <View
              style={[
                styles.segmentBody,
                activeTab === 'nomadas' ? styles.segmentNomadas : styles.segmentSherpas,
              ]}
            >
              {activeTab === 'nomadas' ? (
                <View style={styles.listCol}>
                  {nomadas.map((n) => (
                    <Text key={n.id} style={styles.bullet}>
                      • {n.name}
                    </Text>
                  ))}
                </View>
              ) : (
                <View style={styles.listCol}>
                  {sherpas.map((s) => (
                    <Text key={s.id} style={styles.bullet}>
                      • {s.name}
                    </Text>
                  ))}
                </View>
              )}
            </View>
          </View>
          {/* Summary rows */}
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Horario</Text>
            <Text style={styles.summaryValueMono}>{horarioLeft}</Text>
            <Text style={styles.summaryValueRight}>{horarioRight}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Dirección</Text>
            <Text style={styles.summaryValueFill} numberOfLines={1}>
              {direccion}
            </Text>
          </View>
          <Pressable
            style={styles.calendarBtn}
            onPress={() => {
              if (!parsedShift) return
              router.push({
                pathname: '/(app)/(drawer)/(tabs)/shiftgroups/myshifts/calendar' as any,
                params: { shift: JSON.stringify(parsedShift) },
              })
            }}
          >
            <Text style={styles.calendarText}>Sincronizar con Calendario</Text>
          </Pressable>
          {/* Edit button */}
          <View style={{ paddingVertical: 10 }}>

          <Pressable
            style={{...styles.editBtn }}
            
            onPress={() => {
              if (!parsedShift) return
              const shiftForEdit = buildShiftForCreateHydrate(parsedShift)

              router.push({
                pathname: '/(app)/(drawer)/(tabs)/shiftgroups/createshift',
                params: { shift: JSON.stringify(shiftForEdit) },
              })
            }}
          >
            <Text style={styles.editText}>Editar</Text>
          </Pressable>
          </View>

          {/* GO slider (renders when within the time window) */}
          
            <View style={{ marginTop: 12, paddingVertical: 20 }}>
              <SliderToGo
                label={`GO`}
                onSlideComplete={onGo}
                disabled={createShift.isPending}
              />
            </View>
          

          <View style={{ height: 18 }} />
        </ScrollView>
        
      </View>
    </SafeAreaView>
    {showGoConfirm && (
          <View style={styles.confirmOverlay}>
            <Pressable
              style={styles.confirmBackdrop}
              onPress={() => setShowGoConfirm(false)}
            />

            <View style={styles.confirmCardWrap}>
              <View style={styles.modalCard}>
                <Text style={styles.modalTitle}>Confirmar GO</Text>
                <Text style={styles.modalText}>
                  ¿Estás seguro que quieres hacer GO para este turno?
                </Text>

                <View style={styles.modalActions}>
                  <Pressable
                    style={styles.modalSecondaryButton}
                    onPress={() => setShowGoConfirm(false)}
                  >
                    <Text style={styles.modalSecondaryText}>Cancelar</Text>
                  </Pressable>

                  <Pressable
                    style={styles.modalPrimaryButton}
                    onPress={confirmGo}
                    disabled={createShift.isPending}
                  >
                    <Text style={styles.modalPrimaryText}>
                      {createShift.isPending ? 'Procesando...' : 'Sí, hacer GO'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </View>
        )}
    </>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F2F0F3',
  },
  container: {
    flex: 1,
    width: '82%',
    alignSelf: 'center',
    paddingTop: 10,
    position: 'relative',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  headerBtn: {
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  statusPill: {
    backgroundColor: '#D9D6DB',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  statusText: {
    fontSize: 12,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
  },
  burger: {
    width: 22,
    alignItems: 'flex-end',
  },
  burgerLine: {
    height: 2,
    width: 18,
    backgroundColor: '#2A2230',
    marginVertical: 2,
    borderRadius: 2,
  },
  pressed: {
    opacity: 0.7,
  },
  scrollContent: {
    paddingTop: 10,
    paddingBottom: 18,
  },
  title: {
    fontSize: 18,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2A2230',
    marginTop: 8,
  },
  group: {
    fontSize: 15,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2A2230',
    marginTop: 8,
  },
  zone: {
    fontSize: 14,
    fontFamily: APP_FONT_MEDIUM,
    color: '#7B7480',
    marginTop: 2,
    marginBottom: 14,
  },

  segmentCard: {
    width: '100%',
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 18,
  },
  segmentHeader: {
    flexDirection: 'row',
    backgroundColor: 'transparent',
  },
  segmentTabLeft: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderTopEndRadius: 20
  },
  segmentTabRight: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderTopLeftRadius: 20
  },
  segmentNomadas: {
    backgroundColor: '#BDB8C0',
    borderTopEndRadius: 20
  },
  segmentSherpas: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20
  },
  segmentText: {
    textAlign: 'center',
    fontSize: 13,
    fontFamily: APP_FONT_MEDIUM,

  },
  segmentTextActive: {
    color: '#2A2230',
  },
  segmentTextInactive: {
    color: '#7A7480', // darker gray for readability over nomadas bg
  },
  segmentBody: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',

  },

  listCol: {
    width: '100%',
  },
  bullet: {
    fontSize: 13,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
    paddingVertical: 6,
  },

  summaryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 14,
  },
  summaryLabel: {
    width: 92,
    fontSize: 14,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2A2230',
  },
  summaryValueMono: {
    flex: 1,
    fontSize: 12,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
    lineHeight: 18,
  },
  summaryValueRight: {
    width: 92,
    textAlign: 'right',
    fontSize: 12,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
    lineHeight: 18,
  },
  summaryValueFill: {
    flex: 1,
    fontSize: 12,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
    textAlign: 'right',
  },
  calendarBtn: {
    marginTop: 18,
    width: '100%',
    height: 52,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarText: {
    fontSize: 14,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
  },
  toggleRow: {
    marginTop: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
  },
  toggleLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 13,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
  },
  editBtn: {
    marginTop: 18,
    width: '100%',
    height: 52,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editText: {
    fontSize: 14,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
  },
  goBtn: {
    marginTop: 12,
    width: '100%',
    height: 64,
    borderRadius: 999,
    backgroundColor: '#2A2230',
    alignItems: 'center',
    justifyContent: 'center',
  },
  goText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  goSubText: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.85)',
  },
  headerIconBtn: {
    width: 25,
    height: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 34,
    lineHeight: 34,
    color: 'rgb(42, 34, 51)',
    marginLeft: -5,
  },
  confirmOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
    elevation: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  confirmCardWrap: {
    width: '100%',
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 20,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2A2230',
  },
  modalText: {
    marginTop: 10,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: APP_FONT_MEDIUM,
    color: '#5E5763',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  modalSecondaryButton: {
    flex: 1,
    height: 48,
    borderRadius: 999,
    backgroundColor: '#F2F0F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSecondaryText: {
    fontSize: 14,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
  },
  modalPrimaryButton: {
    flex: 1,
    height: 48,
    borderRadius: 999,
    backgroundColor: '#2A2230',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalPrimaryText: {
    fontSize: 14,
    fontFamily: APP_FONT_MEDIUM,
    color: '#FFFFFF',
  },
})


type TabKey = 'nomadas' | 'sherpas'

type ConfirmShiftProps = {
  // optional, for later integration
  turnoName?: string
  groupName?: string
  zoneName?: string
}

type ShiftScheduleItem = {
  hour: number
  minutes: number
  description?: string
}

type ShiftSchedule = {
  monday: ShiftScheduleItem[]
  tuesday: ShiftScheduleItem[]
  wednesday: ShiftScheduleItem[]
  thursday: ShiftScheduleItem[]
  friday: ShiftScheduleItem[]
  saturday: ShiftScheduleItem[]
  sunday: ShiftScheduleItem[]
}

type PopulatedUser = {
  _id?: any
  username?: string
  firstName?: string
  lastName?: string
  photoUrl?: string
  identificationNumber?: string
}

type PopulatedChild = {
  _id?: any
  birthDate?: string
  photoUrl?: string
  firstName?: string
  lastName?: string
  schoolYear?: string
  addresses?: any[]
  defaultAddress?: any
}

type PopulatedAddress = {
  _id?: any
  type?: 'personal' | 'grupal'
  queryBaseString?: string
  name?: string
  default?: boolean
  street?: string
  number?: string
  city?: string
  state?: string
  latitude?: string
  longitude?: string
  createdAt?: string
  updatedAt?: string
}

type ShiftFamilyGroupMember = {
  userId: string
  isActive: boolean
  joinedAt?: string
  invitationStatus?: string
  shiftCount?: number
  user?: PopulatedUser
}

type ShiftChildAddressByDay = Partial<{
  monday: string
  tuesday: string
  wednesday: string
  thursday: string
  friday: string
  saturday: string
  sunday: string
}>

type ShiftFamilyGroupChild = {
  childId: string
  address?: ShiftChildAddressByDay
  isActive: boolean
  addedAt?: string
  child?: PopulatedChild
}

type ShiftFamilyGroup = {
  familyGroupId: string
  members: ShiftFamilyGroupMember[]
  children: ShiftFamilyGroupChild[]
  isActive: boolean
  addedAt?: string
  familyGroup?: {
    _id?: any
    name?: string
    createdByUserId?: string
  }
}

type ShiftItem = {
  // UI mapped fields (from list screen)
  id?: string
  title?: string
  direction?: 'IDA' | 'VUELTA'
  active?: boolean

  // API fields
  _id: string
  name: string
  description?: string
  createdAt?: string
  updatedAt?: string
  createdByUserId?: string
  addressId?: string
  actionType?: 'pickup' | 'dropoff'
  schedule?: ShiftSchedule
  familyGroups?: ShiftFamilyGroup[]
  pendingInvitation?: string[]
  isActive?: boolean
  startDate?: string
  endDate?: string

  // populated fields (when populate=true)
  address?: PopulatedAddress
  createdByUser?: PopulatedUser
  pendingInvitationUsers?: PopulatedUser | PopulatedUser[]
}
