import { useAddresses } from '@/services/addresses/addresses'
import { useAuthStore } from '@/stores/authStore'
import React, { useEffect, useMemo, useState } from 'react'
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  Switch,
  Pressable,
  ScrollView,
  FlatList,
  RefreshControl,
} from 'react-native'
import { useShallow } from 'zustand/react/shallow'
import { APP_FONT_MEDIUM, APP_FONT_SEMIBOLD } from '@/constants/Typography'
import EmptyList from '@/components/ui/EmptyList'


type AddressApi = {
  _id: string
  createdAt?: string
  updatedAt?: string
  userId?: string
  type: 'personal' | 'grupal'
  queryBaseString: string
  name: string
  default?: boolean
  street: string
  number?: string
  city?: string
  state?: string
  latitude?: string
  longitude?: string
}

type AddressRow = {
  id: string
  label: string
  enabled: boolean
  raw: AddressApi
}

type AddressPostPayload = {
  _id?: string
  label?: string
  userId: string
  type: 'personal' | 'grupal'
  name: string
  street: string
  number?: string
  city?: string
  state?: string
  queryBaseString?: string
  latitude?: string
  longitude?: string
  default?: boolean
}

type AddAddressProps = {
  title?: string
  sectionTitle?: string
  addresses?: AddressRow[]
  onToggle?: (id: string, enabled: boolean) => void
  onAddAddress?: (payload: AddressPostPayload | null) => void
  onSelectAddress?: (payload: AddressPostPayload | null) => void
  userId?: string
  addressType?: 'personal' | 'grupal'
  familyGroupId: string
  selectedAddressId?: string | null
}

export default function AddAddress({
  title = 'Agregar Dirección',
  sectionTitle = 'Grupales',
  onToggle,
  onAddAddress,
  onSelectAddress,
  addressType = 'grupal',
  familyGroupId,
  selectedAddressId,
}: AddAddressProps) {
  const { data, refetch, isFetching } = useAddresses({ familyGroupId })
  const { user } = useAuthStore(useShallow((state) => ({ user: state.user })))


  const [local, setLocal] = useState<AddressRow[]>([])

  const rowsFromApi = useMemo(() => {
    const list = (Array.isArray(data) ? data : []) as AddressApi[]
    return list
      .filter((a) => a?.type === addressType)
      .map((a) => ({
        id: String(a._id),
        label: `${a.name}`,
        enabled: Boolean(a.default),
        raw: a,
      }))
  }, [data, addressType])

  useEffect(() => {
    if (!rowsFromApi.length) {
      setLocal([])
      return
    }

    setLocal((prev) => {
      if (selectedAddressId) {
        return rowsFromApi.map((r) => ({ ...r, enabled: r.id === selectedAddressId }))
      }

      // keep user's selection if any, otherwise use defaults from API
      const prevSelectedId = prev.find((p) => p.enabled)?.id
      if (prevSelectedId) {
        return rowsFromApi.map((r) => ({ ...r, enabled: r.id === prevSelectedId }))
      }
      // If multiple defaults exist, keep only the first as enabled
      const firstDefaultId = rowsFromApi.find((r) => r.enabled)?.id
      if (firstDefaultId) {
        return rowsFromApi.map((r) => ({ ...r, enabled: r.id === firstDefaultId }))
      }
      return rowsFromApi
    })
  }, [rowsFromApi, selectedAddressId])

  const buildPayload = (row: AddressRow | null): AddressPostPayload | null => {
    if (!row) return null

    const a = row.raw

    const base: AddressPostPayload = {
      _id: a._id,
      label: row.label,
      userId: user?._id ?? '',
      type: addressType as 'personal' | 'grupal',
      name: (a.name ?? '').toString(),
      street: (a.street ?? '').toString(),
    }

    const number = (a.number ?? '').toString().trim()
    const city = (a.city ?? '').toString().trim()
    const state = (a.state ?? '').toString().trim()
    const queryBaseString = (a.queryBaseString ?? a.street ?? '').toString().trim()

    if (number) base.number = number
    if (city) base.city = city
    if (state) base.state = state
    if (queryBaseString) base.queryBaseString = queryBaseString

    const latitude = (a.latitude ?? '').toString().trim()
    const longitude = (a.longitude ?? '').toString().trim()
    if (latitude) base.latitude = latitude
    if (longitude) base.longitude = longitude

    if (typeof a.default === 'boolean') base.default = a.default

    return base
  }

  const handleToggle = (id: string, enabled: boolean) => {
    const nextSelected = enabled
      ? buildPayload(local.find((address) => address.id === id) ?? null)
      : null

    setLocal((prev) =>
      prev.map((a) => {
        if (a.id === id) return { ...a, enabled }
        // If enabling one address, disable all others
        if (enabled) return { ...a, enabled: false }
        return a
      })
    )
    onToggle?.(id, enabled)
    onSelectAddress?.(nextSelected)
  }

  const selected = local.find((a) => a.enabled) ?? null

  const payload = buildPayload(selected)

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetching}
              onRefresh={() => {
                refetch()
              }}
            />
          }
        >
          <Text style={styles.title}>{title}</Text>

          <Text style={styles.sectionTitle}>{sectionTitle}</Text>
          <View style={styles.divider} />

          <FlatList
            data={local}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <EmptyList
                compact
                title="No hay direcciones"
                message="Agrega una dirección para poder seleccionarla."
                canRefresh
                onRefresh={() => {
                  refetch()
                }}
              />
            }
            renderItem={({ item }) => (
              <View style={styles.row}>
                <Text style={styles.rowText} numberOfLines={1}>
                  {item.label}
                </Text>

                <Switch
                  value={item.enabled}
                  onValueChange={(v) => handleToggle(item.id, v)}
                  trackColor={{ false: '#D3CFD6', true: '#2B2230' }}
                  thumbColor={'#FFFFFF'}
                  ios_backgroundColor="#D3CFD6"
                />
              </View>
            )}
          />

          <View style={{ height: 26 }} />

          <Text style={styles.helperText}>¿No está en la lista?</Text>

          <Pressable
            onPress={() => onAddAddress?.(payload)}
            disabled={!payload}
            style={({ pressed }) => [
              styles.addBtn,
              pressed && { opacity: 0.9 },
              !payload && { opacity: 0.5 },
            ]}
          >
            <Text style={styles.addBtnText}>Agregar Dirección</Text>
          </Pressable>

          <View style={{ height: 22 }} />

          <View style={styles.adBox}>
            <Text style={styles.adText}>PUBLICIDAD</Text>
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
    width: '90%',
    alignSelf: 'center',
    paddingTop: 10,
    paddingHorizontal: 10
  },
  scrollContent: {
    paddingTop: 8,
    paddingBottom: 18,
  },
  title: {
    fontSize: 16,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2A2230',
    marginTop: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2A2230',
    marginBottom: 10,
  },
  divider: {
    height: 1,
    width: '100%',
    backgroundColor: '#A8A3AC',
    marginBottom: 14,
  },
  list: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  rowText: {
    flex: 1,
    fontSize: 14,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
    marginRight: 14,
  },
  helperText: {
    textAlign: 'center',
    fontSize: 13,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
    marginBottom: 14,
  },
  addBtn: {
    height: 56,
    borderRadius: 30,
    backgroundColor: '#2A2230',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: {
    fontSize: 13,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2EA7FF',
    letterSpacing: 0.2,
  },
  adBox: {
    height: 84,
    borderRadius: 12,
    backgroundColor: '#EFECE8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adText: {
    fontSize: 10,
    fontFamily: APP_FONT_MEDIUM,
    color: '#D0CBC6',
    letterSpacing: 0.8,
  },
})
