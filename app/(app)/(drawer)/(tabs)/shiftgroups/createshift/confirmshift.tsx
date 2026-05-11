import React, { useMemo, useState } from 'react'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Alert,
} from 'react-native'
import { DrawerActions, useNavigation } from '@react-navigation/native'
import { useCreateShiftGroup, useUpdateShiftGroup } from '@/services/shift-groups/shiftGroups'
import { router, useLocalSearchParams } from 'expo-router'
import { APP_FONT_MEDIUM, APP_FONT_SEMIBOLD } from '@/constants/Typography'
import MenuButton from '@/components/ui/MenuButton'
import { showAppToast } from '@/components/ui/AppToast'
import { inviteExternalToShiftGroup } from '@/services/shift-groups/invitations'
import { getRouteParamString, parseRouteJsonParam } from '@/utils/routeParams'
import { buildBackendScheduleFromRaw, buildCompactHorarioColumns } from '@/utils/weeklySchedule'

type TabKey = 'nomadas' | 'sherpas'

export default function ConfirmShiftScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation<any>()
  const createShiftGroup = useCreateShiftGroup()
  const updateShiftGroup = useUpdateShiftGroup()
  const [activeTab, setActiveTab] = useState<TabKey>('nomadas')
  const [isSendingInvites, setIsSendingInvites] = useState(false)

  const params = useLocalSearchParams()

  const editParam = getRouteParamString((params as any)?.edit)
  const isEdit = editParam === 'true' || editParam === '1'

  const payloadParam = getRouteParamString((params as any)?.payload)
  const previewParam = getRouteParamString((params as any)?.preview)
  const invitedEmailsParam = getRouteParamString((params as any)?.invitedEmails)

  const parsedPayload: any = useMemo(() => parseRouteJsonParam(payloadParam), [payloadParam])
  const parsedPreview: any = useMemo(() => parseRouteJsonParam(previewParam), [previewParam])
  const invitedEmails = useMemo(() => {
    const parsed = parseRouteJsonParam<any>(invitedEmailsParam)
    return Array.isArray(parsed)
      ? parsed.map((item: any) => String(item ?? '').trim().toLowerCase()).filter(Boolean)
      : []
  }, [invitedEmailsParam])

  const preview = parsedPreview ?? {}

  const turnoTitle = String(preview?.name ?? parsedPayload?.name ?? 'Turno')
  const screenTitle = 'Crear Turno'
  const groupName = turnoTitle

  const zoneName =
    preview?.actionType === 'pickup'
      ? 'Ida'
      : preview?.actionType === 'dropoff'
      ? 'Vuelta'
      : parsedPayload?.pickupAddressId
      ? 'Ida'
      : parsedPayload?.dropoffAddressId
      ? 'Vuelta'
      : 'Vuelta'

  const nomadas = useMemo(() => {
    const arr: any[] = Array.isArray(preview?.nomadas) ? preview.nomadas : []
    return arr
      .map((x) => {
        if (!x) return null
        if (typeof x === 'string') return { id: x, name: x }
        const id = String(x.id ?? x.childId ?? x._id ?? '')
        const name = String(x.name ?? '')
        return id ? { id, name: name || id } : null
      })
      .filter(Boolean) as { id: string; name: string }[]
  }, [parsedPreview])

  const sherpas = useMemo(() => {
    const arr: any[] = Array.isArray(preview?.sherpas) ? preview.sherpas : []
    const members = arr
      .map((x) => {
        if (!x) return null
        if (typeof x === 'string') return { id: x, name: x }
        const id = String(x.id ?? x.userId ?? x._id ?? '')
        const name = String(x.name ?? '')
        return id ? { id, name: name || id } : null
      })
      .filter(Boolean) as { id: string; name: string }[]

    const emailInvitees = invitedEmails.map((email) => ({
      id: `email:${email}`,
      name: email,
    }))

    return [...members, ...emailInvitees]
  }, [invitedEmails, parsedPreview])
  const direccion = String(
    preview?.address?.queryBaseString ??
      preview?.addressId ??
      parsedPayload?.pickupAddressId ??
      parsedPayload?.dropoffAddressId ??
      'Dirección'
  )

  const horario = useMemo(() => {
    // Prefer preview.schedule (WeeklySchedule) when present; otherwise try payload/preview backend schedule.
    const raw =
      preview?.schedule ??
      parsedPayload?.schedule ??
      parsedPreview?.schedule

    return buildCompactHorarioColumns(raw)
  }, [preview, parsedPayload, parsedPreview])

  const horarioLeft = horario.left
  const horarioRight = horario.right

  const formatMutationError = (err: any) => {
    if (!err) return 'Error desconocido'
    const anyErr = err as any

    const message =
      anyErr?.message ??
      anyErr?.error ??
      anyErr?.response?.data?.message ??
      anyErr?.response?.data?.error ??
      anyErr?.response?.data ??
      anyErr?.data?.message ??
      anyErr?.data ??
      undefined

    try {
      return typeof message === 'string' ? message : JSON.stringify(message, null, 2)
    } catch {
      return String(message ?? err)
    }
  }

  const alertMutationError = (title: string, err: any) => {
    const msg = formatMutationError(err)
    Alert.alert(title, msg.slice(0, 4000))
  }

  const onCancel = () => {
    if (navigation.canGoBack?.()) navigation.goBack()
  }

  const onOpenMenu = () => {
    navigation.dispatch(DrawerActions.openDrawer())
  }

  const onEdit = () => {
    // placeholder: you can navigate back to edit flow later
    if (navigation.canGoBack?.()) navigation.goBack()
  }

  const onSendInvite = () => {
    if (!parsedPayload || typeof parsedPayload !== 'object') return
    if (createShiftGroup.isPending || updateShiftGroup.isPending || isSendingInvites) return

    const actionType: 'pickup' | 'dropoff' =
      preview?.actionType === 'pickup' || parsedPayload?.pickupAddressId
        ? 'pickup'
        : 'dropoff'

    const rawSchedule =
      preview?.schedule ??
      parsedPayload?.schedule ??
      parsedPreview?.schedule

    const schedule = buildBackendScheduleFromRaw(rawSchedule, actionType)

    const startDate = new Date().toISOString()
    const endDate = new Date('2050-12-31T23:59:59.999Z').toISOString()

    if (isEdit) {
      const shiftGroupId = String(parsedPayload?._id ?? '')
      if (!shiftGroupId) return
      const childrenIds = Array.isArray(parsedPayload?.childrenIds)
        ? parsedPayload.childrenIds.map((id: any) => String(id)).filter(Boolean)
        : []

      const familyGroupId = String(parsedPayload?.familyGroupId ?? '')

      const updatePayload: any = {
        name: parsedPayload.name,
        familyGroupId,
        childrenIds,
        addressId: String(parsedPayload.pickupAddressId ?? parsedPayload.dropoffAddressId ?? ''),
        schedule,
        actionType,
        startDate,
        endDate,
      }

      updateShiftGroup.mutate(
        { shiftGroupId, payload: updatePayload },
        {
          onSuccess: () => {
            router.push('/(app)/(drawer)/(tabs)/shiftgroups/myshifts') // navigate to list after update
            //if (navigation.canGoBack?.()) navigation.goBack()
          },
          onError: (err: any) => {
            alertMutationError('Error al editar turno', err)
          },
        }
      )
      return
    }

    const createPayload: any = {
      ...parsedPayload,
      addressId: String(
        preview?.addressId ??
          parsedPayload?.addressId ??
          parsedPayload?.pickupAddressId ??
          parsedPayload?.dropoffAddressId ??
          ''
      ),
      schedule,
      actionType,
      startDate,
      endDate,
    }

    createShiftGroup.mutate(createPayload, {
      onSuccess: async (createdShiftGroup: any) => {
        const createdShiftGroupId = String(createdShiftGroup?._id ?? '')

        if (createdShiftGroupId && invitedEmails.length > 0) {
          setIsSendingInvites(true)

          const results = await Promise.allSettled(
            invitedEmails.map((email) =>
              inviteExternalToShiftGroup({
                email,
                shiftGroupId: createdShiftGroupId,
              })
            )
          )

          const invitedOk = invitedEmails.filter((_, index) => results[index]?.status === 'fulfilled')
          const invitedError = invitedEmails.filter((_, index) => results[index]?.status === 'rejected')

          if (invitedOk.length > 0) {
            showAppToast({
              type: invitedError.length > 0 ? 'info' : 'success',
              title: invitedError.length > 0 ? 'Invitaciones enviadas parcialmente' : 'Invitaciones enviadas',
              message: `Emails invitados: ${invitedOk.join(', ')}`,
              visibilityTime: 4500,
            })
          }

          if (invitedError.length > 0) {
            showAppToast({
              type: 'error',
              title: 'Algunos emails no pudieron ser invitados',
              message: invitedError.join(', '),
              visibilityTime: 4500,
            })
          }
        }

        router.push({
          pathname: '/(app)/(drawer)/(tabs)/shiftgroups/createshift/shift',
          params: {
            shift: JSON.stringify(createdShiftGroup ?? {}),
            preview: JSON.stringify(preview ?? {}),
          },
        })
      },
      onError: (err: any) => {
        alertMutationError('Error al enviar invitación', err)
      },
      onSettled: () => {
        setIsSendingInvites(false)
      },
    })
  }

  const leftActive = activeTab === 'nomadas'

  return (
    <SafeAreaView style={styles.safe}>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={onCancel}
            style={({ pressed }) => [styles.cancelPill, pressed && styles.pressed]}
            hitSlop={10}
          >
            <Text style={styles.cancelText}>Cancelar</Text>
          </Pressable>

          <MenuButton onPress={onOpenMenu} hitSlop={20} style={styles.headerBtn} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Titles */}
          <Text style={styles.title}>{screenTitle}</Text>
          <Text style={styles.group}>{groupName}</Text>
          <Text style={styles.zone}>{zoneName}</Text>

          {/* Segmented tab card */}
          <View style={{...styles.segmentCard, ...(leftActive ? { backgroundColor: '#FFFFFF' } : { backgroundColor: '#BDB8C0' })}}>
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
                  {nomadas.map((p) => (
                    <Text key={p.id} style={styles.bullet}>
                      • {p.name}
                    </Text>
                  ))}
                </View>
              ) : (
                <View style={styles.listCol}>
                  {sherpas.map((p) => (
                    <Text key={p.id} style={styles.bullet}>
                      • {p.name}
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

          <View style={{ height: 22 }} />

          <Text style={styles.question}>¿Está todo correcto?</Text>

          <View style={{ height: 14 }} />

          <View style={styles.actions}>
            {!isEdit && (
              <Pressable
                onPress={onEdit}
                style={({ pressed }) => [styles.btnGhost, pressed && styles.pressed]}
              >
                <Text style={styles.btnGhostText}>Editar</Text>
              </Pressable>
            )}
            <Pressable
              onPress={onSendInvite}
              disabled={createShiftGroup.isPending || updateShiftGroup.isPending || isSendingInvites}
              style={({ pressed }) => [styles.btnPrimary, pressed && styles.pressed]}
            >
              <Text style={styles.btnPrimaryText}>
                {isSendingInvites
                  ? 'Enviando invitaciones...'
                  : createShiftGroup.isPending || updateShiftGroup.isPending
                  ? isEdit
                    ? 'Editando...'
                    : 'Creando...'
                  : isEdit
                  ? 'Editar Turno'
                  : 'Enviar Invitación'}
              </Text>
            </Pressable>
          </View>

          <View style={{ height: 18 }} />
        </ScrollView>
      </View>
    </SafeAreaView>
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
  cancelPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  cancelText: {
    fontSize: 12,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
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

  question: {
    textAlign: 'center',
    fontSize: 14,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2A2230',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  btnGhost: {
    flex: 1,
    height: 44,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnGhostText: {
    fontSize: 13,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
  },
  btnPrimary: {
    flex: 1,
    height: 44,
    borderRadius: 999,
    backgroundColor: '#BDB8C0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPrimaryText: {
    fontSize: 13,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
  },
})
