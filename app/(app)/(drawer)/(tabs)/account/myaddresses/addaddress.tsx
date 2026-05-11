import React, { useEffect, useMemo, useRef, useState } from 'react'
import { View, Text, StyleSheet, TextInput, Pressable, ScrollView } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import MapView, { Marker, Region } from 'react-native-maps'
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen'
import GoogleAutocomplete from '@/components/ui/GoogleAutocomplete'
import { useCreateAddress, useUpdateAddress } from '@/services/addresses/addresses'
import { useGoogleLatLng } from '@/hooks/google/useGoogleLatLng'
import { useAuthStore } from '@/stores/authStore'
import { useShallow } from 'zustand/react/shallow'
import { showAppToast } from '@/components/ui/AppToast'

type AddressKind = 'personal' | 'grupal'

type Props = {
  onCancel?: () => void
  refetch?: () => void
  address?: any
  familyGroupId: string
}

export default function AddAddress({ onCancel, refetch, address, familyGroupId }: Props) {
  const [nombre, setNombre] = useState('')
  const getLatLng = useGoogleLatLng()
  const [addressText, setAddress] = useState('')
  const [kind, setKind] = useState<AddressKind>('personal')
  const createAddress = useCreateAddress()
  const editAddress = useUpdateAddress()
  const { user } = useAuthStore(useShallow((state) => ({ user: state.user })))
  const resolvedFamilyGroupId = familyGroupId.trim()
  const [pin, setPin] = useState<{ latitude: number; longitude: number }>({
    latitude: -33.4489,
    longitude: -70.6693
  })
  const mapRef = useRef<MapView | null>(null)

  const insets = useSafeAreaInsets()

  const [selectedAddressMeta, setSelectedAddressMeta] = useState<{
    street: string
    number: string
    city: string
    state: string
    queryBaseString: string
  }>({
    street: '',
    number: '',
    city: '',
    state: '',
    queryBaseString: ''
  })

  useEffect(() => {
    if (!address) return

    setNombre((address?.name ?? '').toString())
    setAddress((address?.queryBaseString ?? '').toString())
    setSelectedAddressMeta({
      street: (address?.street ?? address?.queryBaseString ?? '').toString(),
      number: (address?.number ?? '').toString(),
      city: (address?.city ?? '').toString(),
      state: (address?.state ?? '').toString(),
      queryBaseString: (address?.queryBaseString ?? address?.street ?? '').toString(),
    })

    // Map backend type to local kind
    const t = (address?.type ?? 'personal').toString()
    setKind(t === 'grupal' || t === 'group' ? 'grupal' : 'personal')

    const lat = address?.latitude
    const lon = address?.longitude
    const latN = typeof lat === 'string' ? parseFloat(lat) : lat
    const lonN = typeof lon === 'string' ? parseFloat(lon) : lon
    if (Number.isFinite(latN) && Number.isFinite(lonN)) {
      setPin({ latitude: latN, longitude: lonN })
    }
  }, [address])

  const region: Region = useMemo(
    () => ({
      latitude: pin.latitude,
      longitude: pin.longitude,
      latitudeDelta: 0.015,
      longitudeDelta: 0.015
    }),
    [pin.latitude, pin.longitude]
  )

  useEffect(() => {
    if (!mapRef.current) return

    mapRef.current.animateToRegion(region, 350)
  }, [region])

  const canSave = useMemo(() => nombre.trim().length > 0, [nombre])
  const handleCancel = () => {
    onCancel?.()
  }

  const handleSave = () => {
    if (!canSave) return

    // Prevent double submit
    if (createAddress.isPending || editAddress.isPending) return

    const addressId = (address?.id ?? address?._id ?? '').toString()
    const isEdit = Boolean(addressId)
    const backendType = kind === 'grupal' ? 'grupal' : 'personal'

    if (!resolvedFamilyGroupId) {
      showAppToast({
        type: 'error',
        title: 'Falta información',
        message: 'No se pudo identificar tu grupo familiar para guardar la dirección.',
      })
      return
    }

    const payload = {
      userId: user?._id,
      type: backendType,
      name: nombre.trim(),
      street: (selectedAddressMeta.street || addressText).trim(),
      number: selectedAddressMeta.number.trim(),
      city: selectedAddressMeta.city.trim(),
      state: selectedAddressMeta.state.trim(),
      queryBaseString: (selectedAddressMeta.queryBaseString || addressText).trim(),
      latitude: pin.latitude.toString(),
      longitude: pin.longitude.toString(),
      default: true,
      familyGroupId: resolvedFamilyGroupId,
    }

    if (isEdit) {
      editAddress.mutate(
        { addressId, payload },
        {
          onSuccess: async () => {
            showAppToast({
              type: 'success',
              title: 'Dirección actualizada',
              message: 'La dirección fue actualizada correctamente.',
            })
            await (refetch?.() as any)
            onCancel?.()
          },
          onError: () => {
            showAppToast({
              type: 'error',
              title: 'No se pudo actualizar',
              message: 'Intenta nuevamente en unos segundos.',
            })
          },
        }
      )
      return
    }

    createAddress.mutate(payload as any, {
      onSuccess: async () => {
        showAppToast({
          type: 'success',
          title: 'Dirección creada',
          message: 'La dirección fue creada correctamente.',
        })
        await (refetch?.() as any)
        onCancel?.()
      },
      onError: () => {
        showAppToast({
          type: 'error',
          title: 'No se pudo crear',
          message: 'Intenta nuevamente en unos segundos.',
        })
      },
    })
  }


  return (
    <ScrollView
      contentContainerStyle={[styles.content, { paddingBottom: hp('3%') + insets.bottom }]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Agregar Dirección</Text>

      <View style={styles.fieldWrap}>
        <TextInput
          value={nombre}
          onChangeText={setNombre}
          placeholder="Nombre (Ej. Casa, Trabajo, etc.)"
          placeholderTextColor="#B8B5B6"
          style={styles.input}
          returnKeyType="done"
        />
      </View>
      <View style={styles.fieldWrap}>
        <GoogleAutocomplete
          value={addressText}
          onChangeText={setAddress}
          placeholder="Dirección (Ej. Av. Siempre Viva 123)"
          onSelectPrediction={async (prediction) => {
            const fullText = prediction?.text?.text ?? ''
            const mainText = prediction?.structuredFormat?.mainText?.text ?? ''
            const secondaryText = prediction?.structuredFormat?.secondaryText?.text ?? ''

            const mainParts = mainText.trim().split(/\s+/)
            const maybeNumber = mainParts.length > 1 ? mainParts[mainParts.length - 1] : ''
            const hasNumericEnding = /\d+[A-Za-z-]*$/.test(maybeNumber)
            const street = hasNumericEnding ? mainParts.slice(0, -1).join(' ') : mainText
            const number = hasNumericEnding ? maybeNumber : ''

            const secondaryParts = secondaryText
              .split(',')
              .map((part: string) => part.trim())
              .filter(Boolean)

            const city = secondaryParts[0] ?? ''
            const state = secondaryParts[1] ?? secondaryParts[0] ?? ''

            setAddress(fullText)
            setSelectedAddressMeta({
              street: street || fullText,
              number,
              city,
              state,
              queryBaseString: fullText,
            })

            try {
              const coords = await getLatLng.mutateAsync(prediction.placeId)

              if (coords?.latitude != null && coords?.longitude != null) {
                setPin({
                  latitude: coords.latitude,
                  longitude: coords.longitude,
                })
              }
            } catch {
            }
          }}
        />
      </View>

      {/* Toggle pill */}
      <View style={styles.toggleWrap}>
        <Pressable
          onPress={() => setKind('personal')}
          style={[styles.toggleBtn, kind === 'personal' && styles.toggleBtnActive]}
          hitSlop={10}
        >
          <Text style={[styles.toggleText, kind === 'personal' && styles.toggleTextActive]}>
            Dirección Personal
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setKind('grupal')}
          style={[styles.toggleBtn, kind === 'grupal' && styles.toggleBtnActive]}
          hitSlop={10}
        >
          <Text style={[styles.toggleText, kind === 'grupal' && styles.toggleTextActive]}>
            Dirección Grupal
          </Text>
        </Pressable>
      </View>
      <View style={styles.mapCard}>
        <MapView
          ref={mapRef}
          style={styles.map}
          region={region}
          onPress={(e) => {
            const { latitude, longitude } = e.nativeEvent.coordinate
            setPin({ latitude, longitude })
          }}
        >
          <Marker coordinate={pin} />
        </MapView>

        {/* Minimal right-side controls placeholder to resemble the mock */}
        <View style={styles.mapControls}>
          <View style={styles.mapControlDot} />
          <View style={styles.mapControlDot} />
        </View>
      </View>

      <View style={styles.actionsRow}>
        <Pressable onPress={handleCancel} style={[styles.btn, styles.btnCancel]} hitSlop={12}>
          <Text style={styles.btnCancelText}>Cancelar</Text>
        </Pressable>

        <Pressable
          onPress={handleSave}
          style={[styles.btn, styles.btnPrimary, !canSave && styles.btnPrimaryDisabled]}
          disabled={!canSave}
          hitSlop={12}
        >
          <Text style={styles.btnPrimaryText}>Guardar</Text>
        </Pressable>
      </View>

      {/* Publicidad placeholder */}
      <View style={styles.adWrap}>
        <Text style={styles.adText}>PUBLICIDAD</Text>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: wp('7%'),
    paddingTop: hp('1%'),
    paddingBottom: hp('3%')
  },
  title: {
    fontSize: hp('2.2%'),
    lineHeight: hp('2.6%'),
    fontWeight: '700',
    color: '#38293A',
    marginBottom: hp('2%')
  },
  fieldWrap: {
    marginBottom: hp('1.6%')
  },
  input: {
    height: hp('6.2%'),
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: wp('6%'),
    fontSize: hp('1.65%'),
    color: '#38293A'
  },
  toggleWrap: {
    height: hp('5.2%'),
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    padding: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: hp('3%')
  },
  toggleBtn: {
    flex: 1,
    height: '100%',
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center'
  },
  toggleBtnActive: {
    backgroundColor: '#CFCBCD'
  },
  toggleText: {
    fontSize: hp('1.35%'),
    fontWeight: '700',
    color: '#38293A',
    opacity: 0.85
  },
  toggleTextActive: {
    opacity: 1
  },
  mapCard: {
    height: hp('24%'),
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#E7E5E6',
    marginBottom: hp('3%')
  },
  map: {
    flex: 1
  },
  mapControls: {
    position: 'absolute',
    right: wp('3%'),
    top: hp('2%'),
    width: wp('10%'),
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    paddingVertical: hp('1%'),
    gap: hp('1%')
  },
  mapControlDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#F5F3F4',
    borderWidth: 1,
    borderColor: '#CFCBCD'
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: hp('2%'),
    marginBottom: hp('3%')
  },
  btn: {
    height: hp('5.8%'),
    width: wp('38%'),
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center'
  },
  btnCancel: {
    backgroundColor: '#CFCBCD'
  },
  btnCancelText: {
    color: '#38293A',
    fontSize: hp('1.7%'),
    fontWeight: '600'
  },
  btnPrimary: {
    backgroundColor: '#38293A'
  },
  btnPrimaryDisabled: {
    opacity: 0.6
  },
  btnPrimaryText: {
    color: '#00AFFF',
    fontSize: hp('1.7%'),
    fontWeight: '700'
  },
  adWrap: {
    marginTop: hp('2%'),
    height: hp('12%'),
    borderRadius: 10,
    backgroundColor: '#F3F1E8',
    alignItems: 'center',
    justifyContent: 'center'
  },
  adText: {
    color: '#D2CEC4',
    fontWeight: '700',
    letterSpacing: 1
  }
})

/**
 * Helper to keep the spacing close to the mock:
 * - In "Buscar en Mapa" mode, the CTA pushes content down, so buttons should appear lower.
 * - In map mode, we keep buttons just below the map.
 *
 * We keep this as a function so styles remain static (RN StyleSheet requires constants).
 */
function extractCoords(payload: any): { latitude: number; longitude: number } | null {
  if (!payload) return null

  // Nominatim/OpenStreetMap commonly returns an array of results
  if (Array.isArray(payload)) {
    if (payload.length === 0) return null
    return extractCoords(payload[0])
  }

  // Helper to coerce number-like strings
  const toNum = (v: any) => {
    if (typeof v === 'number') return v
    if (typeof v === 'string') {
      const n = parseFloat(v)
      return Number.isFinite(n) ? n : null
    }
    return null
  }

  // 1) { latitude, longitude } (number or string)
  const lat1 = toNum(payload.latitude)
  const lon1 = toNum(payload.longitude)
  if (lat1 != null && lon1 != null) {
    return { latitude: lat1, longitude: lon1 }
  }

  // 2) { lat, lng } (number or string)
  const lat2 = toNum(payload.lat)
  const lon2 = toNum(payload.lng)
  if (lat2 != null && lon2 != null) {
    return { latitude: lat2, longitude: lon2 }
  }

  // 3) OpenStreetMap/Nominatim: { lat: "…", lon: "…" }
  const lat3 = toNum(payload.lat)
  const lon3 = toNum(payload.lon)
  if (lat3 != null && lon3 != null) {
    return { latitude: lat3, longitude: lon3 }
  }

  // 4) Sometimes the payload is wrapped
  if (payload.data) return extractCoords(payload.data)

  // 5) Google-like: { results: [{ geometry: { location: { lat, lng }}}]}
  const loc = payload?.results?.[0]?.geometry?.location
  if (loc) return extractCoords(loc)

  // 6) { location: { ... } }
  if (payload.location) return extractCoords(payload.location)

  return null
}
