

import React, { useMemo, useState } from 'react'
import {
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { DrawerActions, useNavigation } from '@react-navigation/native'
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen'

import { useAddresses } from '@/services/addresses/addresses'
import MenuButton from '@/components/ui/MenuButton'
import { extractPaginatedResults } from '@/utils/api'
import { parseRouteJsonParam } from '@/utils/routeParams'

type DirectionKey = 'ida' | 'vuelta'

type DayKey = 'Lunes' | 'Martes' | 'Miércoles' | 'Jueves' | 'Viernes'

type DayRow = {
  day: DayKey
  ida: string
  vuelta: string
}

const BG_COLOR = 'rgb(241, 240, 241)'
const PRIMARY_DARK = 'rgb(56, 41, 58)'
const TEXT_DARK = 'rgb(42, 34, 51)'
const DIVIDER = 'rgba(56, 41, 58, 0.20)'
const PILL_BG = 'rgba(255,255,255,0.95)'
const BTN_LIGHT = 'rgba(207, 203, 205, 1)'
const ACCENT = 'rgb(25, 184, 255)'

export default function EditAddressScreen() {
  const router = useRouter()
  const navigation = useNavigation()

  // Expected params:
  // - address: JSON.stringify(addressObject)
  // - name: (optional) simple string
  const params = useLocalSearchParams<{ address?: string; name?: string }>()
  const addressFromParam = parseRouteJsonParam<any>(params.address)

  const headerName =
    (addressFromParam?.name as string | undefined) ||
    (typeof params.name === 'string' ? params.name : undefined) ||
    'Casa'

  // Fetch available addresses to populate the picker (optional, but aligns with the rest of the app)
  const { data } = useAddresses({ limit: 100, page: 0 })

  const addressOptions = useMemo(() => {
    const results = extractPaginatedResults<any>(data)
    const names = Array.isArray(results)
      ? results
          .map((x) => x?.name)
          .filter((x) => typeof x === 'string' && x.trim().length > 0)
      : []

    // Ensure unique + add N/A.
    const unique = Array.from(new Set(names))
    return ['N/A', ...unique]
  }, [data])

  const [rows, setRows] = useState<DayRow[]>([
    { day: 'Lunes', ida: 'Casa Mamá', vuelta: 'Casa Mamá' },
    { day: 'Martes', ida: 'Casa Mamá', vuelta: 'Casa Abuelos' },
    { day: 'Miércoles', ida: 'Casa Mamá', vuelta: 'Casa Papá' },
    { day: 'Jueves', ida: 'Casa Papá', vuelta: 'Casa Mamá' },
    { day: 'Viernes', ida: 'N/A', vuelta: 'Casa Mamá' },
  ])

  const [pickerOpen, setPickerOpen] = useState(false)
  const [pickerTarget, setPickerTarget] = useState<{ day: DayKey; dir: DirectionKey } | null>(null)

  const openPicker = (day: DayKey, dir: DirectionKey) => {
    setPickerTarget({ day, dir })
    setPickerOpen(true)
  }

  const closePicker = () => {
    setPickerOpen(false)
    setPickerTarget(null)
  }

  const selectValue = (value: string) => {
    if (!pickerTarget) return

    setRows((prev) =>
      prev.map((r) => {
        if (r.day !== pickerTarget.day) return r
        return pickerTarget.dir === 'ida' ? { ...r, ida: value } : { ...r, vuelta: value }
      })
    )

    closePicker()
  }

  const onPressCancel = () => {
    router.back()
  }

  const onPressSave = () => {
    // TODO: send rows + addressFromParam to backend
    // Example payload shape:
    // { address: addressFromParam, schedule: rows }
    router.back()
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.page}>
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
          {/* Titles */}
          <Text style={styles.title}>Direcciones</Text>
          <Text style={styles.subtitle}>{headerName}</Text>
          <View style={styles.divider} />

          {/* Table header */}
          <View style={styles.tableHeader}>
            <View style={{ width: wp('28%') }} />
            <Text style={styles.colHeader}>Ida</Text>
            <Text style={styles.colHeader}>Vuelta</Text>
          </View>

          {/* Rows */}
          <View style={styles.table}>
            {rows.map((r) => (
              <View key={r.day} style={styles.tableRow}>
                <Text style={styles.dayLabel}>{r.day}</Text>

                <Pressable onPress={() => openPicker(r.day, 'ida')} style={styles.pill}>
                  <Text style={styles.pillText} numberOfLines={1}>
                    {r.ida}
                  </Text>
                </Pressable>

                <Pressable onPress={() => openPicker(r.day, 'vuelta')} style={styles.pill}>
                  <Text style={styles.pillText} numberOfLines={1}>
                    {r.vuelta}
                  </Text>
                </Pressable>
              </View>
            ))}
          </View>

          {/* Buttons */}
          <View style={styles.actions}>
            <Pressable onPress={onPressCancel} style={[styles.actionBtn, styles.cancelBtn]}>
              <Text style={[styles.actionText, styles.cancelText]}>Canelar</Text>
            </Pressable>

            <Pressable onPress={onPressSave} style={[styles.actionBtn, styles.saveBtn]}>
              <Text style={[styles.actionText, styles.saveText]}>Guardar</Text>
            </Pressable>
          </View>

          {/* Ad placeholder */}
          <View style={styles.adWrap}>
            <View style={styles.adBox}>
              <Text style={styles.adText}>PUBLICIDAD</Text>
            </View>
          </View>
        </ScrollView>
      </View>

      {/* Picker modal */}
      <Modal visible={pickerOpen} transparent animationType="fade" onRequestClose={closePicker}>
        <Pressable style={styles.modalOverlay} onPress={closePicker}>
          <Pressable style={styles.modalCard} onPress={() => null}>
            <Text style={styles.modalTitle}>Seleccionar dirección</Text>

            <ScrollView style={{ maxHeight: hp('40%') }} showsVerticalScrollIndicator={false}>
              {addressOptions.map((opt) => (
                <Pressable key={opt} onPress={() => selectValue(opt)} style={styles.modalItem}>
                  <Text style={styles.modalItemText}>{opt}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: BG_COLOR,
  },
  page: {
    flex: 1,
    paddingHorizontal: wp('7%'),
    paddingTop: hp('1%'),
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
  title: {
    marginTop: hp('1%'),
    fontSize: 22,
    fontWeight: '800',
    color: TEXT_DARK,
  },
  subtitle: {
    marginTop: hp('2.2%'),
    fontSize: 18,
    fontWeight: '800',
    color: TEXT_DARK,
  },
  divider: {
    marginTop: hp('2%'),
    height: 1,
    backgroundColor: DIVIDER,
  },
  tableHeader: {
    marginTop: hp('3.2%'),
    flexDirection: 'row',
    alignItems: 'center',
  },
  colHeader: {
    width: wp('32%'),
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '800',
    color: TEXT_DARK,
  },
  table: {
    marginTop: hp('1.8%'),
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: hp('1.2%'),
  },
  dayLabel: {
    width: wp('28%'),
    fontSize: 16,
    fontWeight: '800',
    color: TEXT_DARK,
  },
  pill: {
    width: wp('32%'),
    height: hp('5.2%'),
    borderRadius: 999,
    backgroundColor: PILL_BG,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp('3%'),
    marginLeft: wp('2%'),
  },
  pillText: {
    fontSize: 14,
    fontWeight: '700',
    color: PRIMARY_DARK,
  },
  actions: {
    marginTop: hp('4%'),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionBtn: {
    width: wp('38%'),
    height: hp('6.6%'),
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtn: {
    backgroundColor: BTN_LIGHT,
  },
  saveBtn: {
    backgroundColor: PRIMARY_DARK,
  },
  actionText: {
    fontSize: 16,
    fontWeight: '900',
  },
  cancelText: {
    color: PRIMARY_DARK,
  },
  saveText: {
    color: ACCENT
  },
  adWrap: {
    marginTop: hp('4%'),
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
    fontWeight: '800',
    color: 'rgba(56, 41, 58, 0.18)',
    letterSpacing: 0.8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
    justifyContent: 'flex-end',
    padding: wp('6%'),
  },
  modalCard: {
    backgroundColor: BG_COLOR,
    borderRadius: 16,
    paddingVertical: hp('2%'),
    paddingHorizontal: wp('5%'),
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: TEXT_DARK,
    marginBottom: hp('1.2%'),
  },
  modalItem: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 12,
    paddingVertical: hp('1.4%'),
    paddingHorizontal: wp('4%'),
    marginBottom: hp('1%'),
  },
  modalItemText: {
    fontSize: 14,
    fontWeight: '800',
    color: PRIMARY_DARK,
  },
})
