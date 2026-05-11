import {
  useInviteExternalToShiftGroup,
  useInviteUserToShiftGroup,
} from '@/services/shift-groups/invitations';
import React, { useMemo, useState } from 'react'
import {
  SafeAreaView,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Pressable,
  View,
  TextInput,
} from 'react-native'
import { showAppToast } from '@/components/ui/AppToast';
import { APP_FONT_MEDIUM, APP_FONT_SEMIBOLD } from '@/constants/Typography';
import { getInitialsFromName, toHexObjectId, uniqueById } from '@/utils/objectIds';
import { isValidEmail } from '@/utils/validators';

type Person = { id: string; name: string }

type AddSherpaScreenProps = {
  users?: any[]
  onSelect?: (p: Person) => void
  getStableId?: (rawId: any) => string
  buildFullName?: (firstName?: string, lastName?: string) => string
  sherpas?: Person[]
  onRemove?: (p: Person) => void
  invitedEmails?: string[]
  onAddInvitedEmail?: (email: string) => void
  onRemoveInvitedEmail?: (email: string) => void
  shiftGroupId?: string
}

const AddSherpaScreen = ({
  users,
  onSelect,
  getStableId,
  buildFullName,
  sherpas,
  onRemove,
  invitedEmails,
  onAddInvitedEmail,
  onRemoveInvitedEmail,
  shiftGroupId,
}: AddSherpaScreenProps) => {
  const inviteUser = useInviteUserToShiftGroup()
  const inviteExternal = useInviteExternalToShiftGroup()
  const [email, setEmail] = useState('')

  const toObjectIdHex = (rawId: any) => {
    const hex = toHexObjectId(rawId)
    if (hex) return hex

    // fallback to provided getStableId or string conversion
    const stable = getStableId?.(rawId)
    return typeof stable === 'string' ? stable : ''
  }

  const getUserKey = (u: any) => {
    // Prefer backend string ids when present (matches hydrated sherpas userId)
    if (u?.userId) return String(u.userId)

    // Common case: Mongo ObjectId coming as { buffer: { data: number[] } }
    if (u?._id) {
      const hex = toObjectIdHex(u._id)
      return hex ? String(hex) : String(getStableId?.(u._id) ?? u._id)
    }

    return ''
  }

  const toPerson = (u: any): Person => {
    const id = getUserKey(u)
    const name =
      buildFullName?.(u?.firstName, u?.lastName) ??
      ((`${u?.firstName ?? ''} ${u?.lastName ?? ''}`.trim()) || u?.name || 'Sin nombre')
    return { id, name }
  }

  const normalizeSherpa = (s: any): Person => {
    const raw = s?.userId ?? s?.id ?? ''
    const id = toObjectIdHex(raw) || String(raw || '')
    const name =
      s?.name ??
      buildFullName?.(s?.firstName, s?.lastName) ??
      ((`${s?.firstName ?? ''} ${s?.lastName ?? ''}`.trim()) || s?.name || 'Sin nombre')
    return { id, name }
  }

  const handleSelectUser = (person: Person, isSelected: boolean) => {
    if (isSelected) {
      onRemove?.(person)
      return
    }

    if (!shiftGroupId) {
      onSelect?.(person)
      return
    }

    inviteUser.mutate(
      {
        userId: person.id,
        shiftGroupId,
      },
      {
        onSuccess: () => {
          onSelect?.(person)
          showAppToast({
            type: 'success',
            title: 'Sherpa invitado',
            message: 'La invitación fue enviada al usuario seleccionado.',
          })
        },
        onError: (error: any) => {
          showAppToast({
            type: 'error',
            title: 'No se pudo invitar al sherpa',
            message:
              error?.response?.data?.message ??
              error?.message ??
              'Inténtalo nuevamente.',
          })
        },
      }
    )
  }

  const onPressInviteEmail = () => {
    const normalizedEmail = email.trim().toLowerCase()

    if (!normalizedEmail) {
      showAppToast({
        type: 'error',
        title: 'Ingresa un email',
        message: 'Necesitamos un email válido para enviar la invitación.',
      })
      return
    }

    if (!isValidEmail(normalizedEmail)) {
      showAppToast({
        type: 'error',
        title: 'Email inválido',
        message: 'Revisa el formato antes de continuar.',
      })
      return
    }

    if (!shiftGroupId) {
      if (invitedEmails?.includes(normalizedEmail)) {
        showAppToast({
          type: 'info',
          title: 'Email ya agregado',
          message: 'Ese email ya está en la lista de invitados.',
        })
        return
      }

      onAddInvitedEmail?.(normalizedEmail)
      setEmail('')
      return
    }

    inviteExternal.mutate(
      {
        email: normalizedEmail,
        shiftGroupId,
      },
      {
        onSuccess: (response: any) => {
          setEmail('')
          showAppToast({
            type: 'success',
            title: response?.isNewUser ? 'Invitación enviada por email' : 'Sherpa invitado',
            message:
              response?.message ??
              (response?.isNewUser
                ? 'Se envió una invitación al email indicado.'
                : 'La invitación fue enviada al usuario existente.'),
          })
        },
        onError: (error: any) => {
          showAppToast({
            type: 'error',
            title: 'No se pudo enviar la invitación',
            message:
              error?.response?.data?.message ??
              error?.message ??
              'Inténtalo nuevamente.',
          })
        },
      }
    )
  }
  // Phone-based invitations are intentionally disabled while this flow
  // is standardized on email-only invites.
  // const onPressInvitePhone = () => {}

  const normalizedSelected = useMemo(
    () => uniqueById((sherpas ?? []).map(normalizeSherpa)),
    [sherpas]
  )

  const normalizedUsers = useMemo(
    () => uniqueById((users ?? []).map(toPerson)),
    [users]
  )

  // Merge: prefer richer object (with name), deduplicate by id even if coming from different sources
  const mergedOptions = useMemo(() => {
    const map = new Map<string, Person>()

    const upsert = (p: Person) => {
      if (!p?.id) return
      const prev = map.get(p.id)

      if (!prev) {
        map.set(p.id, p)
        return
      }

      const prevName = (prev.name ?? '').trim()
      const nextName = (p.name ?? '').trim()

      // Prefer a non-empty, non-placeholder name
      const isPlaceholder = (n: string) => !n || n === 'Sin nombre'
      if (isPlaceholder(prevName) && !isPlaceholder(nextName)) {
        map.set(p.id, p)
      }
    }

    normalizedUsers.forEach(upsert)
    normalizedSelected.forEach(upsert)

    return Array.from(map.values())
  }, [normalizedSelected, normalizedUsers])

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.container}>
        {/* Title */}
        <Text style={styles.title}>Agregar Sherpa</Text>

        {/* Mi Tribu */}
        <Text style={styles.sectionTitle}>Mi Tribu</Text>
        <View style={styles.divider} />

        {mergedOptions.map((p) => {
          const initials = getInitialsFromName(p.name)
          const isSelected = normalizedSelected.some((s: Person) => s.id === p.id)
          const isInvitingSelectedUser =
            inviteUser.isPending && inviteUser.variables?.userId === p.id

          return (
            <Pressable
              key={p.id}
              style={styles.row}
              onPress={() => handleSelectUser(p, isSelected)}
              disabled={isInvitingSelectedUser}
            >
              <View style={styles.avatarWrap}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>

              <Text style={styles.rowText}>{p.name}</Text>

              <View style={isSelected ? styles.pillRemove : styles.pill}>
                <Text style={isSelected ? styles.pillRemoveText : styles.pillText}>
                  {isInvitingSelectedUser ? 'Invitando...' : isSelected ? 'Quitar' : 'Agregar'}
                </Text>
              </View>
            </Pressable>
          )
        })}

        {/* Otras Tribus */}
        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Otras Tribus</Text>
        <View style={styles.divider} />

        <View style={styles.addRow}>
          <TextInput
            value={email}
            onChangeText={(text) => setEmail(text.toLowerCase())}
            placeholder="Email"
            placeholderTextColor="#8C8693"
            style={styles.input}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
          />
          <Pressable
            onPress={onPressInviteEmail}
            style={[
              styles.addBtn,
              shiftGroupId && inviteExternal.isPending ? styles.addBtnDisabled : null,
            ]}
            disabled={shiftGroupId ? inviteExternal.isPending : false}
          >
            <Text style={styles.addBtnText}>
              {shiftGroupId && inviteExternal.isPending ? 'Enviando...' : 'Agregar'}
            </Text>
          </Pressable>
        </View>
        {Array.isArray(invitedEmails) && invitedEmails.length > 0 ? (
          <View style={styles.invitedList}>
            {invitedEmails.map((invitedEmail) => (
              <View key={invitedEmail} style={styles.row}>
                <View style={styles.avatarWrap}>
                  <Text style={styles.avatarText}>@</Text>
                </View>

                <Text style={styles.rowText}>{invitedEmail}</Text>

                <Pressable
                  onPress={() => onRemoveInvitedEmail?.(invitedEmail)}
                  style={styles.pillRemove}
                >
                  <Text style={styles.pillRemoveText}>Quitar</Text>
                </Pressable>
              </View>
            ))}
          </View>
        ) : null}
        {/*
        <View style={styles.addRow}>
          <TextInput
            placeholder="Teléfono Móvil"
            placeholderTextColor="#8C8693"
            style={styles.input}
          />
          <Pressable onPress={onPressInvitePhone} style={styles.addBtn}>
            <Text style={styles.addBtnText}>Agregar</Text>
          </Pressable>
        </View>
        */}

        {/* Publicidad placeholder */}
        <View style={styles.ad}>
          <Text style={styles.adText}>PUBLICIDAD</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F2F0F3',
    marginHorizontal: 10,
  },
  invitedList: {
    marginTop: 12,
  },
  container: {
    width: '90%',
    alignSelf: 'center',
    paddingTop: 12,
    paddingBottom: 24,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  backIcon: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2E2833',
  },
  burgerLine: {
    width: 22,
    height: 2,
    backgroundColor: '#2E2833',
    marginVertical: 2,
    borderRadius: 2,
  },

  title: {
    fontSize: 22,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2E2833',
    marginBottom: 20,
  },

  sectionTitle: {
    fontSize: 15,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2E2833',
  },
  divider: {
    height: 1,
    backgroundColor: '#BEB9C2',
    marginVertical: 10,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  avatarWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#2E2833',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 14,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2E2833',
  },
  rowText: {
    flex: 1,
    fontSize: 14,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2E2833',
  },
  pill: {
    backgroundColor: '#2EA7FF',
    borderRadius: 14,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  pillText: {
    fontSize: 12,
    fontFamily: APP_FONT_MEDIUM,
    color: '#FFFFFF',
  },
  pillRemove: {
    backgroundColor: '#2A2230',
    borderRadius: 14,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  pillRemoveText: {
    fontSize: 12,
    fontFamily: APP_FONT_MEDIUM,
    color: '#FFFFFF',
  },

  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
  },
  input: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 14,
    color: '#2E2833',
    borderWidth: 1,
    borderColor: '#E0DDE3',
  },
  inputDisabled: {
    backgroundColor: '#ECE8EE',
    color: '#8C8693',
  },
  addBtn: {
    marginLeft: 10,
    backgroundColor: '#2EA7FF',
    borderRadius: 22,
    paddingVertical: 12,
    paddingHorizontal: 18,
  },
  addBtnDisabled: {
    backgroundColor: '#A7D9FF',
  },
  addBtnText: {
    fontSize: 14,
    fontFamily: APP_FONT_MEDIUM,
    color: '#FFFFFF',
  },
  helperText: {
    marginTop: 10,
    fontSize: 12,
    fontFamily: APP_FONT_MEDIUM,
    color: '#7A7480',
  },

  ad: {
    marginTop: 28,
    height: 120,
    backgroundColor: '#FAF7F2',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adText: {
    fontSize: 12,
    fontFamily: APP_FONT_MEDIUM,
    color: '#C9C4BC',
  },
})

export default AddSherpaScreen
