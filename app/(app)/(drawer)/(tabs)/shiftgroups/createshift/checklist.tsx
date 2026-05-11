import React, { useMemo, useRef, useState } from 'react'
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { DrawerActions, useNavigation } from '@react-navigation/native'
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen'
import { useAddresses } from '@/services/addresses/addresses'
import { useCreateShift, useGetShifts } from '@/services/shifts'
import { useShiftStore } from '@/stores/shift'
import { APP_FONT_MEDIUM, APP_FONT_SEMIBOLD } from '@/constants/Typography'
import MenuButton from '@/components/ui/MenuButton'
import { parseRouteJsonParam } from '@/utils/routeParams'

export default function ChecklistScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const navigation = useNavigation()
  const createShift = useCreateShift()
  const [createdShiftId, setCreatedShiftId] = useState<string | null>(null)
  const getShift = useGetShifts(createdShiftId ? { _id: createdShiftId } : undefined as any)
  const {
    setOngoingShift,
    setShiftId,
    setActionType,
    startShift,
    setChildren,
    setSchoolAddress,
    resetNavigatedToSchool,
  } = useShiftStore()
  const params = useLocalSearchParams<{ shiftGroup?: string }>()

  const parsedShiftGroup = useMemo<ShiftGroupItem | null>(() => {
    return parseRouteJsonParam<ShiftGroupItem>(params?.shiftGroup)
  }, [params?.shiftGroup])

  
  const nomads: Nomad[] = useMemo(() => {
    const familyGroups = parsedShiftGroup?.familyGroups ?? []
    const seen = new Set<string>()

    return familyGroups
      .filter((familyGroup) => familyGroup?.isActive)
      .flatMap((familyGroup) => {
        const children = Array.isArray(familyGroup.children) ? familyGroup.children : []

        return children
          .filter((child) => child?.isActive)
          .map((child) => {
            const firstName = child.child?.firstName ?? ''
            const lastName = child.child?.lastName ?? ''
            const fullName = [firstName, lastName].filter(Boolean).join(' ').trim()
            const firstAddressId = Object.values(child.address ?? {}).find(Boolean)

            return {
              id: child.childId,
              childId: child.childId,
              familyGroupId: familyGroup.familyGroupId,
              name: fullName || 'Sin nombre',
              addressId: firstAddressId,
            }
          })
      })
      .filter((item) => {
        if (!item.id || seen.has(item.id)) return false
        seen.add(item.id)
        return true
      })
  }, [parsedShiftGroup])

  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const hydratedCreatedShiftIdRef = useRef<string | null>(null)

  React.useEffect(() => {
    setSelectedIds([])
  }, [nomads])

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

  const toggleNomad = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const shiftGroupTitle = parsedShiftGroup?.name ?? parsedShiftGroup?.title ?? 'Checklist'
  const directionLabel = parsedShiftGroup?.actionType === 'pickup' ? 'Ida' : 'Vuelta'

  const onPressStart = () => {
    const selectedNomads = nomads.filter((n) => selectedIds.includes(n.id))

    const body = {
      shiftGroupId: parsedShiftGroup?._id ?? '',
      children: selectedNomads.map((n, index) => ({
        childId: n.childId,
        addressId: n.addressId,
        order: index + 1,
      })),
      scheduledTime: new Date().toISOString(),
      strictAssignmentValidation: false,
    }

    createShift.mutate(body as any, {
      onSuccess: (response: any) => {

        setActionType(parsedShiftGroup?.actionType)
        setSchoolAddress(
          parsedShiftGroup?.address?.queryBaseString ??
            parsedShiftGroup?.address?.name ??
            ''
        )
        setCreatedShiftId(response?._id ?? null)
      },
      onError: () => {},
    })
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={[styles.page, { paddingTop: hp('1%') + insets.top }]}>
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

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Shift summary */}
          <View style={styles.summaryRow}>
            <Text style={styles.shiftTitle} numberOfLines={1}>
              {shiftGroupTitle}
            </Text>
            <Text style={styles.duration}>60”</Text>
          </View>

          <View style={styles.metaRow}>
            <Text style={styles.meta}>{directionLabel}</Text>
            <Text style={styles.meta}>Lunes 15:30</Text>
          </View>

          {/* Section */}
          <Text style={styles.sectionTitle}>Nómadas</Text>
          <View style={styles.divider} />

          {/* Checklist */}
          <View style={styles.list}>
            {nomads.map((n) => {
              const checked = selectedIds.includes(n.id)
              return (
                <Pressable key={n.id} onPress={() => toggleNomad(n.id)} style={styles.itemPill}>
                  <Text style={styles.itemText} numberOfLines={1}>
                    {n.name}
                  </Text>
                  <View style={[styles.checkWrap, checked ? styles.checkWrapOn : styles.checkWrapOff]}>
                    {checked ? <Text style={styles.checkMark}>✓</Text> : null}
                  </View>
                </Pressable>
              )
            })}
          </View>

          {/* Primary CTA */}
          <Pressable onPress={onPressStart} style={styles.primaryBtn}>
            <Text style={styles.primaryText}>Iniciar Turno</Text>
          </Pressable>

          <Text style={styles.helpText}>¿No puedes hacer el turno hoy?</Text>

          <Pressable onPress={() => router.back()} style={styles.cancelBtn}>
            <Text style={styles.cancelText}>Cancelar</Text>
          </Pressable>

          {/* Ad placeholder */}
          <View style={styles.adWrap}>
            <View style={styles.adBox}>
              <Text style={styles.adText}>PUBLICIDAD</Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  )
}


const BG_COLOR = 'rgb(241, 240, 241)'
const PRIMARY_DARK = 'rgb(56, 41, 58)'
const TEXT_DARK = 'rgb(42, 34, 51)'
const DIVIDER = 'rgba(56, 41, 58, 0.20)'
const PILL_BG = 'rgba(255,255,255,0.95)'
const ACCENT = 'rgb(25, 184, 255)'
const MUTED = 'rgba(56, 41, 58, 0.55)'
const DISABLED = 'rgba(207, 203, 205, 1)'

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: BG_COLOR,
  },
  page: {
    flex: 1,
    paddingHorizontal: wp('7%'),
  },
  header: {
    width: '100%',
    height: hp('6%'),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerIconBtn: {
    width: wp('12%'),
    height: wp('12%'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 34,
    lineHeight: 34,
    color: TEXT_DARK,
    marginLeft: -wp('2%'),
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
  scrollContent: {
    paddingBottom: hp('4%'),
  },
  summaryRow: {
    marginTop: hp('1.2%'),
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  shiftTitle: {
    flex: 1,
    fontSize: 18,
    fontFamily: APP_FONT_SEMIBOLD,
    color: TEXT_DARK,
    paddingRight: wp('4%'),
  },
  duration: {
    fontSize: 16,
    fontFamily: APP_FONT_MEDIUM,
    color: TEXT_DARK,
  },
  metaRow: {
    marginTop: hp('0.8%'),
    flexDirection: 'row',
    gap: wp('7%'),
  },
  meta: {
    fontSize: 14,
    fontFamily: APP_FONT_MEDIUM,
    color: MUTED,
  },
  sectionTitle: {
    marginTop: hp('2.4%'),
    fontSize: 16,
    fontFamily: APP_FONT_SEMIBOLD,
    color: TEXT_DARK,
  },
  divider: {
    marginTop: hp('1.2%'),
    height: 1,
    backgroundColor: DIVIDER,
  },
  list: {
    marginTop: hp('1.8%'),
    gap: hp('1.6%'),
  },
  itemPill: {
    width: '100%',
    height: hp('6.2%'),
    borderRadius: 999,
    backgroundColor: PILL_BG,
    paddingHorizontal: wp('6%'),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemText: {
    flex: 1,
    fontSize: 14,
    fontFamily: APP_FONT_MEDIUM,
    color: PRIMARY_DARK,
    paddingRight: wp('3%'),
  },
  checkWrap: {
    width: hp('3.6%'),
    height: hp('3.6%'),
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkWrapOn: {
    backgroundColor: PILL_BG,
    borderWidth: 2,
    borderColor: ACCENT,
  },
  checkWrapOff: {
    backgroundColor: PILL_BG,
    borderWidth: 2,
    borderColor: 'rgba(56, 41, 58, 0.12)',
  },
  checkMark: {
    fontSize: 16,
    fontWeight: '900',
    color: ACCENT,
    marginTop: -1,
  },
  primaryBtn: {
    marginTop: hp('3%'),
    width: '70%',
    alignSelf: 'center',
    height: hp('6.2%'),
    borderRadius: 999,
    backgroundColor: ACCENT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    fontSize: 15,
    fontFamily: APP_FONT_MEDIUM,
    color: PRIMARY_DARK,
  },
  helpText: {
    marginTop: hp('2.4%'),
    textAlign: 'center',
    fontSize: 14,
    fontFamily: APP_FONT_SEMIBOLD,
    color: MUTED,
  },
  cancelBtn: {
    marginTop: hp('1.6%'),
    width: '70%',
    alignSelf: 'center',
    height: hp('6.2%'),
    borderRadius: 999,
    backgroundColor: DISABLED,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.55,
  },
  cancelText: {
    fontSize: 15,
    fontFamily: APP_FONT_MEDIUM,
    color: PRIMARY_DARK,
  },
  adWrap: {
    marginTop: hp('3.2%'),
  },
  adBox: {
    width: '100%',
    height: hp('18%'),
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adText: {
    fontSize: 14,
    fontFamily: APP_FONT_MEDIUM,
    color: 'rgba(56, 41, 58, 0.18)',
    letterSpacing: 0.8,
  },
})

type Nomad = {
  id: string
  childId: string
  familyGroupId: string
  name: string
  addressId?: string
}

type PopulatedChild = {
  _id?: any
  photoUrl?: string
  firstName?: string
  lastName?: string
}

type ShiftFamilyGroupChild = {
  childId: string
  isActive: boolean
  addedAt?: string
  address?: Partial<Record<string, string>>
  child?: PopulatedChild
}

type ShiftFamilyGroup = {
  familyGroupId: string
  children: ShiftFamilyGroupChild[]
  isActive: boolean
}

type ShiftGroupItem = {
  _id: string
  name?: string
  title?: string
  actionType?: 'pickup' | 'dropoff'
  familyGroups?: ShiftFamilyGroup[]
  address?: {
    queryBaseString?: string
    name?: string
  }
}
