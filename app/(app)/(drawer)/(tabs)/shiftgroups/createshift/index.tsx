import { useNavigation, router, useLocalSearchParams } from 'expo-router'
import { DrawerActions } from '@react-navigation/native'
import React, { useRef, useState, useEffect, useMemo } from 'react'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  Modal,
  StyleSheet,
  Pressable,
  ScrollView,
  StatusBar,
  InteractionManager,
} from 'react-native'
import AddSherpaScreen from './addsherpa'
import AddNomadeScreen from './addnomade'
import AddAddress from './address'
import ShiftScheduleScreen from './shiftschedule'
import { APP_FONT_MEDIUM, APP_FONT_SEMIBOLD } from '@/constants/Typography'
import MenuButton from '@/components/ui/MenuButton'
import EmptyList from '@/components/ui/EmptyList'
import { AppPenIcon, AppPlusIcon } from '@/components/ui/icons/BrandIcons'
import { buildFullName, toStableSerializedId } from '@/utils/objectIds'
import { parseRouteJsonParam } from '@/utils/routeParams'
import {
  createDefaultWeeklySchedule,
  getDayInitial,
  toWeeklySchedule,
  type WeeklySchedule,
} from '@/utils/weeklySchedule'
import { showAppToast } from '@/components/ui/AppToast'
import { useFamilyGroupId } from '@/hooks/useFamilyGroupId'

type Person = {
  id: string
  name: string
}

const CreateShiftScreen = () => {
  const insets = useSafeAreaInsets()
  const [segment, setSegment] = useState<'ida' | 'vuelta'>('ida')
  const [title, setTitle] = useState('Crear Turno')
  const navigation = useNavigation()
  const [turnoName, setTurnoName] = useState('')
  const [isEditingTurnName, setIsEditingTurnName] = useState(false)
  const [isAddSherpaOpen, setIsAddSherpaOpen] = useState(false)
  const [isAddNomadeOpen, setIsAddNomadeOpen] = useState(false)
  const [isShiftScheduleOpen, setIsShiftScheduleOpen] = useState(false)
  const [isAddressOpen, setIsAddressOpen] = useState(false)
  const turnNameInputRef = useRef<TextInput>(null)
  const { familyGroupId, tribeData: data, refetch: refetchFamilyGroup } = useFamilyGroupId()

  // --- BEGIN Edit-mode hydration (parse shift param, fill initial state) ---
  const params = useLocalSearchParams()
  const shiftParam = params?.shift
  const parsedShift = useMemo(() => parseRouteJsonParam<any>(shiftParam), [shiftParam])

  const didHydrateRef = useRef(false)

  useEffect(() => {
    if (!parsedShift || didHydrateRef.current) return
    didHydrateRef.current = true
    // ✅ 1) Name
    setTurnoName(parsedShift.name || parsedShift.title || '')
    setTitle(parsedShift.name ? 'Editar Turno' : 'Crear Turno')
    // ✅ 2) Segment from actionType
    // Backend: pickup | dropoff  -> UI: ida | vuelta
    if (parsedShift.actionType === 'pickup') setSegment('ida')
    else if (parsedShift.actionType === 'dropoff') setSegment('vuelta')

    // ✅ 3) Address
    // If the shift was sent with `address`, prefer showing its queryBaseString.
    if (parsedShift.addressId) {
      setSelectedAddress({
        _id: String(parsedShift.addressId),
        label:   `${String(parsedShift?.address?.name)} - ${String(parsedShift?.address?.queryBaseString ?? 'Dirección seleccionada')}`,
      })
    }

    // ✅ 4) Schedule -> WeeklySchedule
    // We use the first slot time for each day if present.
    const scheduleFromShift = parsedShift.schedule
    if (scheduleFromShift) {
      setSchedule(toWeeklySchedule(scheduleFromShift))
    }

    // ✅ 5) Sherpas & Nómadas from familyGroups
    // Sherpas = members, Nómadas = children.
    // Prefer names coming directly in parsedShift.familyGroups (firstName/lastName),
    // fallback to tribe data if missing.
    const usersList = (data as any)?.users ?? []
    const childrenList = (data as any)?.children ?? []

    const userById = new Map<string, any>(
      usersList.map((u: any) => [toStableSerializedId(u?._id), u])
    )
    const childById = new Map<string, any>(
      childrenList.map((c: any) => [toStableSerializedId(c?._id), c])
    )

    const sherpaMap = new Map<string, Person>()
    const nomadaMap = new Map<string, Person>()
    ;(parsedShift.familyGroups ?? []).forEach((fg: any) => {
     
      ;(fg.members ?? [])
        .filter((m: any) => m?.isActive)
        .forEach((m: any) => {
          const id = String(m.userId)
          const fallback = userById.get(toStableSerializedId(id)) ?? userById.get(id)
          const first = m.firstName ?? m.user?.firstName ?? fallback?.firstName
          const last = m.lastName ?? m.user?.lastName ?? fallback?.lastName
          const name = buildFullName(first, last)
          sherpaMap.set(id, { id, name })
        })

      ;(fg.children ?? [])
        .filter((c: any) => c?.isActive)
        .forEach((c: any) => {
          const id = String(c.childId)
          const fallback = childById.get(toStableSerializedId(id)) ?? childById.get(id)
          const first = c.firstName ?? c.child?.firstName ?? fallback?.firstName
          const last = c.lastName ?? c.child?.lastName ?? fallback?.lastName
          const name = buildFullName(first, last)
          nomadaMap.set(id, { id, name })
        })
    })

    setSherpas(Array.from(sherpaMap.values()))
    setNomadas(Array.from(nomadaMap.values()))
  }, [parsedShift, data])
  // --- END Edit-mode hydration ---

  // Sherpas and Nómadas state
  const [sherpas, setSherpas] = useState<Person[]>([])
  const [invitedSherpaEmails, setInvitedSherpaEmails] = useState<string[]>([])
  const [nomadas, setNomadas] = useState<Person[]>([])
  const [selectedAddress, setSelectedAddress] = useState<{ _id: string; label: string } | null>(null)
  const existingShiftGroupId = String(parsedShift?._id ?? parsedShift?.id ?? '')

  // Handler to select a Sherpa and close modal
  const onSelectSherpa = (p: Person) => {
    setSherpas((prev) => (prev.some((x) => x.id === p.id) ? prev : [...prev, p]))
    setIsAddSherpaOpen(false)
  }

  const onRemoveSherpa = (p: Person) => {
    setSherpas((prev) => prev.filter((x) => x.id !== p.id))
  }

  const onAddInvitedSherpaEmail = (email: string) => {
    setInvitedSherpaEmails((prev) => (prev.includes(email) ? prev : [...prev, email]))
  }

  const onRemoveInvitedSherpaEmail = (email: string) => {
    setInvitedSherpaEmails((prev) => prev.filter((item) => item !== email))
  }

  // Handler to select a Nómada and close modal
  const onSelectNomada = (p: Person) => {
    setNomadas((prev) => (prev.some((x) => x.id === p.id) ? prev : [...prev, p]))
    //setIsAddNomadeOpen(false)
  }

  const onRemoveNomada = (p: Person) => {
    setNomadas((prev) => prev.filter((x) => x.id !== p.id))
  }

  const [schedule, setSchedule] = useState<WeeklySchedule>(createDefaultWeeklySchedule())

  const onUpdateSchedule = (next: WeeklySchedule) => {
    setSchedule(next)
    setIsShiftScheduleOpen(false)
  }

  const address = selectedAddress?.label ?? 'Selecciona una dirección'

  const onCancel = () => {
    navigation.goBack()
  }

  const onOpenMenu = () => {
  navigation.dispatch(DrawerActions.openDrawer())
}

  // Helper to open drawer after closing modal, so drawer doesn't open under the native Modal
  const openDrawerFromModal = (closeModal: () => void) => {
    // RN Modal renders above the navigation tree; close it first, then open the drawer.
    closeModal()
    InteractionManager.runAfterInteractions(() => {
      requestAnimationFrame(() => {
        navigation.dispatch(DrawerActions.openDrawer())
      })
    })
  }

  const onEditTurnName = () => {
    setIsEditingTurnName(true)
    // Espera el render del input antes de hacer focus
    requestAnimationFrame(() => {
      turnNameInputRef.current?.focus()
    })
  }

  const onAddSherpa = () => {
    setIsAddSherpaOpen(true)
  }

  const onCloseAddSherpa = () => {
    setIsAddSherpaOpen(false)
  }

  const onAddNomada = () => {
    setIsAddNomadeOpen(true)
  }

  const onCloseAddNomade = () => {
    setIsAddNomadeOpen(false)
  }

  const onEditSchedule = () => {
    setIsShiftScheduleOpen(true)
  }

  const onCloseShiftSchedule = () => {
    setIsShiftScheduleOpen(false)
  }

  const onEditAddress = () => {
    if (!familyGroupId) {
      refetchFamilyGroup()
      showAppToast({
        type: 'error',
        title: 'Falta información',
        message: 'No se pudo identificar tu grupo familiar para cargar direcciones.',
      })
      return
    }

    setIsAddressOpen(true)
  }

  const onCloseAddress = () => {
    setIsAddressOpen(false)
  }

  const onCreatePreTurno = () => {
    if (!familyGroupId) {
      refetchFamilyGroup()
      showAppToast({
        type: 'error',
        title: 'Falta información',
        message: 'No se pudo identificar tu grupo familiar para crear el turno.',
      })
      return
    }

    const payload: any = {
      ...(parsedShift?._id ? { _id: String(parsedShift._id) } : {}),
      name: turnoName,
      familyGroupId,
      childrenIds: nomadas.map((n) => n.id),
      ...(segment === 'ida'
        ? { pickupAddressId: selectedAddress?._id }
        : { dropoffAddressId: selectedAddress?._id }),
    }

    // If this screen was opened to edit an existing shift, pass the id forward.
    // Some callers may provide `id` instead of `_id`.
    const shiftId = parsedShift?._id ?? parsedShift?.id
    if (shiftId) {
      payload._id = String(shiftId)
    }

    // Construct preview object with richer info for UI
    const preview: any = {
      ...(shiftId ? { _id: String(shiftId) } : {}),
      name: turnoName,
      actionType: segment === 'ida' ? 'pickup' : 'dropoff',
      addressId: selectedAddress?._id,
      address: {
        queryBaseString: selectedAddress?.label,
      },
      schedule,
      sherpas,
      invitedEmails: invitedSherpaEmails,
      nomadas,
    }

    router.push({
      pathname: '/shiftgroups/createshift/confirmshift',
      params: {
        payload: JSON.stringify(payload),
        preview: JSON.stringify(preview),
        invitedEmails: JSON.stringify(invitedSherpaEmails),
        ...(shiftId ? { edit: 'true' } : {}),
      },
    })
  }

  const syncSelectedAddress = (selected: any) => {
    if (!selected) {
      setSelectedAddress(null)
      return
    }

    setSelectedAddress({
      _id: String(selected._id),
      label: String(selected.label ?? selected.name ?? 'Dirección'),
    })
  }

  const onAddAddress = (selected: any) => {
    syncSelectedAddress(selected)
    setIsAddressOpen(false)
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.container, { paddingTop: insets.top }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={onCancel} style={({ pressed }) => [styles.cancelBtn, pressed && styles.pressed]}>
            <Text style={styles.cancelText}>Cancelar</Text>
          </Pressable>

          <MenuButton
            onPress={onOpenMenu}
            hitSlop={35}
            style={({ pressed }) => [styles.burger, pressed && styles.pressed]}
          />
        </View>

        {/* Title */}
        <Text style={styles.title}>{title}</Text>

        {/* Segmented */}
        <View style={styles.segmentWrap}>
          <View style={styles.segment}
          >
            <Pressable
              onPress={() => setSegment('ida')}
              style={({ pressed }) => [
                styles.segmentItem,
                segment === 'ida' && styles.segmentItemActive,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.segmentText, segment === 'ida' && styles.segmentTextActive]}>Turno de Ida</Text>
            </Pressable>

            <Pressable
              onPress={() => setSegment('vuelta')}
              style={({ pressed }) => [
                styles.segmentItem,
                segment === 'vuelta' && styles.segmentItemActive,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.segmentText, segment === 'vuelta' && styles.segmentTextActive]}>Turno de Vuelta</Text>
            </Pressable>
          </View>
        </View>

        {/* Turn name row */}
        <View style={styles.rowBetween}>
     
            <View style={styles.turnNameEditWrap}>
              <TextInput
                ref={turnNameInputRef}
                value={turnoName}
                onChangeText={setTurnoName}
                onBlur={() => setIsEditingTurnName(false)}
                style={styles.turnNameInput}
                placeholder="Nombre del Turno"
                placeholderTextColor="#7A7480"
                returnKeyType="done"
                onSubmitEditing={() => setIsEditingTurnName(false)}
              />
            </View>

          <Pressable
            onPress={onEditTurnName}
            hitSlop={25}
            style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
          >
            <AppPenIcon size={30} color="#2E2833" />
          </Pressable>
        </View>

        {/* Sherpas section */}
        <SectionHeader title="Sherpas" onAdd={onAddSherpa} />
        {sherpas.map((p) => (
          <Chip key={p.id} label={p.name} />
        ))}
        {invitedSherpaEmails.map((email) => (
          <Chip key={email} label={email} />
        ))}

        {/* Nómadas section */}
        <SectionHeader title="Nómadas" onAdd={onAddNomada} />
        {nomadas.map((p) => (
          <Chip key={p.id} label={p.name} />
        ))}

        {/* Horario */}
        <View style={[styles.rowBetween, styles.sectionTop]}
        >
          <Text style={styles.sectionTitle}>Horario</Text>
          <Pressable
            onPress={onEditSchedule}
            hitSlop={25}
            style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
          >
            <AppPenIcon size={30} color="#2E2833" />
          </Pressable>
        </View> 

        <View style={styles.scheduleWrap}>
          {schedule.isWeekEnabled && (
            schedule.weekDays.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scheduleListContent}
              >
                {schedule.weekDays.map((item) => (
                  <View key={item.id} style={styles.scheduleCard}>
                    <Text style={styles.scheduleCardDay} numberOfLines={1}>
                      {getDayInitial(item.id, item.label)}
                    </Text>
                    <Text style={styles.scheduleCardTime} numberOfLines={1}>
                      {item.time}
                    </Text>
                  </View>
                ))}
              </ScrollView>
            ) : (
                <EmptyList
                  compact
                  style={styles.scheduleEmpty}
                  title="Sin días configurados"
                  message="Configura los días de semana para verlos aquí."
                />
            )
          )}

          {schedule.isWeekendEnabled && (
            schedule.weekendDays.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scheduleListContent}
              >
                {schedule.weekendDays.map((item) => (
                  <View key={item.id} style={styles.scheduleCard}>
                    <Text style={styles.scheduleCardDay} numberOfLines={1}>
                      {getDayInitial(item.id, item.label)}
                    </Text>
                    <Text style={styles.scheduleCardTime} numberOfLines={1}>
                      {item.time}
                    </Text>
                  </View>
                ))}
              </ScrollView>
            ) : (
                <EmptyList
                  compact
                  style={styles.scheduleEmpty}
                  title="Sin días configurados"
                  message="Configura los días de fin de semana para verlos aquí."
                />
            )
          )}

          {!schedule.isWeekEnabled && !schedule.isWeekendEnabled && (
            <Text style={styles.address}>Sin horario seleccionado</Text>
          )}
        </View>

        {/* Dirección */}
        <View style={[styles.rowBetween, styles.sectionTop]}
        >
          <Text style={styles.sectionTitle}>Dirección</Text>
          <Pressable
            onPress={onEditAddress}
            hitSlop={25}
            style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
          >
            <AppPenIcon size={30} color="#2E2833" />
          </Pressable>
        </View>
        <Text style={styles.address}>{address}</Text>

        {/* CTA */}
        <Pressable
          onPress={onCreatePreTurno}
          style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
        >
          <Text style={styles.ctaText}>
            {parsedShift?._id ? 'Editar Pre-Turno' : 'Crear Pre-Turno'}
          </Text>
        </Pressable>

        <View style={{ height: 24 }} />
      </ScrollView>

      {/* Full-screen modal: Add Sherpa */}
      <Modal
        visible={isAddSherpaOpen}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={onCloseAddSherpa}
      >
        <SafeAreaView style={styles.modalSafe}>
          <View style={styles.modalHeader}>
            <Pressable onPress={onCloseAddSherpa} hitSlop={20}>
              <Text style={styles.backIcon}>‹</Text>
            </Pressable>
            <MenuButton
              onPress={() => openDrawerFromModal(onCloseAddSherpa)}
              hitSlop={20}
              style={styles.burger}
            />
          </View>
          <View style={styles.modalBody}>
            <AddSherpaScreen
              users={data?.users ?? []}
              sherpas={sherpas}
              onSelect={onSelectSherpa}
              onRemove={onRemoveSherpa}
              invitedEmails={invitedSherpaEmails}
              onAddInvitedEmail={onAddInvitedSherpaEmail}
              onRemoveInvitedEmail={onRemoveInvitedSherpaEmail}
              getStableId={toStableSerializedId}
              buildFullName={buildFullName}
              shiftGroupId={existingShiftGroupId || undefined}
            />
          </View>
        </SafeAreaView>
      </Modal>

      {/* Full-screen modal: Add Nómada */}
      <Modal
        visible={isAddNomadeOpen}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={onCloseAddNomade}
      >
        <SafeAreaView style={styles.modalSafe}>
          <View style={styles.modalHeader}>
            <Pressable onPress={onCloseAddNomade} hitSlop={20}>
              <Text style={styles.backIcon}>‹</Text>
            </Pressable>
            <MenuButton
              onPress={() => openDrawerFromModal(onCloseAddNomade)}
              hitSlop={20}
              style={styles.burger}
            />
          </View>

          <View style={styles.modalBody}>
            <AddNomadeScreen
              children={data?.children ?? []}
              nomadas={nomadas}
              onSelect={onSelectNomada}
              onRemove={onRemoveNomada}
              getStableId={toStableSerializedId}
              buildFullName={buildFullName}
            />
          </View>
        </SafeAreaView>
      </Modal>

      {/* Full-screen modal: Horario del Turno */}
      <Modal
        visible={isShiftScheduleOpen}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={onCloseShiftSchedule}
      >
        <SafeAreaView style={styles.modalSafe}>
          <View style={styles.modalHeader}>
            <Pressable onPress={onCloseShiftSchedule} hitSlop={35}>
              <Text style={styles.backIcon}>‹</Text>
            </Pressable>
            <MenuButton
              onPress={() => openDrawerFromModal(onCloseShiftSchedule)}
              hitSlop={20}
              style={styles.burger}
            />
          </View>

          <View style={styles.modalBody}>
            <ShiftScheduleScreen schedule={schedule} onChange={onUpdateSchedule} />
          </View>
        </SafeAreaView>
      </Modal>
      {/* Full-screen modal: Dirección */}
      <Modal
        visible={isAddressOpen}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={onCloseAddress}
      >
        <SafeAreaView style={styles.modalSafe}>
          <View style={styles.modalHeader}>
            <Pressable onPress={onCloseAddress} hitSlop={35}>
              <Text style={styles.backIcon}>‹</Text>
            </Pressable>
            <MenuButton
              onPress={() => openDrawerFromModal(onCloseAddress)}
              hitSlop={20}
              style={styles.burger}
            />
          </View>

          <View style={styles.modalBody}>
            <AddAddress
              familyGroupId={familyGroupId}
              selectedAddressId={selectedAddress?._id ?? null}
              onSelectAddress={syncSelectedAddress}
              onAddAddress={onAddAddress}
            />
          </View>
        </SafeAreaView>
      </Modal>

    </SafeAreaView>
  )
}

const SectionHeader = ({
  title,
  onAdd,
}: {
  title: string
  onAdd: () => void
}) => {
  return (
    <View style={[styles.rowBetween, styles.sectionTop]}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Pressable
        onPress={onAdd}
        hitSlop={30}
      >
        <AppPlusIcon size={30} color="#2E2833" />
      </Pressable>
    </View>
  )
}

const Chip = ({ label }: { label: string }) => {
  return (
    <View style={styles.chip}>
      <Text style={styles.chipText}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F2F0F3',
  },
  scroll: {
    flex: 1,
  },
  container: {
    width: '82%',
    alignSelf: 'center',
    paddingTop: 10,
  },
  modalSafe: {
    flex: 1,
    backgroundColor: '#F2F0F3',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
    paddingBottom: 10,
    paddingHorizontal: 30,
  },
  modalBody: {
    flex: 1,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    paddingBottom: 10,
  },
  cancelBtn: {
    backgroundColor: '#D9D6DB',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
  },
  cancelText: {
    fontSize: 13,
    color: '#3A3440',
    fontFamily: APP_FONT_MEDIUM,
  },

  burger: {
    width: 44,
    height: 36,
    borderRadius: 10,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingRight: 6,
  },
  title: {
    fontSize: 22,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2E2833',
    marginTop: 4,
    marginBottom: 14,
  },

  segmentWrap: {
    alignItems: 'center',
    marginBottom: 18,
  },
  segment: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 4,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#E0DDE3',
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentItemActive: {
    backgroundColor: '#D9D6DB',
  },
  segmentText: {
    fontSize: 14,
    color: '#5B5561',
    fontFamily: APP_FONT_MEDIUM,
  },
  segmentTextActive: {
    color: '#2E2833',
  },

  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 4,
    justifyContent: 'space-between',
  },

  turnName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '800',
    color: '#2E2833',
    marginBottom: 4,
    paddingRight: 10,
  },
  turnNumber: {
    fontWeight: '900',
  },
  turnNameEditWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 10,
  },
  turnNameInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2E2833',
    paddingVertical: 0,
    paddingHorizontal: 0,
  },

  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTop: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2E2833',
  },

  addBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: '#2E2833',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: {
    fontSize: 18,
    color: '#2E2833',
    fontWeight: '900',
    marginTop: -1,
  },

  chip: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#E0DDE3',
  },
  chipText: {
    fontSize: 14,
    color: '#2E2833',
    fontFamily: APP_FONT_MEDIUM,
  },

  scheduleWrap: {
    marginTop: 10,
  },
  scheduleListContent: {
    paddingVertical: 6,
    paddingRight: 6,
  },
  scheduleEmpty: {
    minHeight: 70,
    paddingHorizontal: 0,
  },
  scheduleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E0DDE3',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 56,
  },
  scheduleCardDay: {
    fontSize: 12,
    color: '#4A4450',
    fontFamily: APP_FONT_SEMIBOLD,
    marginBottom: 2,
  },
  scheduleCardTime: {
    fontSize: 12,
    color: '#2E2833',
    fontFamily: APP_FONT_MEDIUM,
  },

  address: {
    marginTop: 10,
    fontSize: 13,
    color: '#4A4450',
    fontFamily: APP_FONT_MEDIUM,
  },

  cta: {
    marginTop: 22,
    backgroundColor: '#2B2230',
    borderRadius: 28,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.995 }],
  },
  ctaText: {
    fontSize: 14,
    color: '#2EA7FF',
    fontFamily: APP_FONT_MEDIUM,
  },
backIcon: {
  fontSize: 28,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2E2833',
  },
  pressed: {
    opacity: 0.85,
  },
})

export default CreateShiftScreen
