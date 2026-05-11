import React, { useMemo } from 'react'
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native'
import { APP_FONT_MEDIUM, APP_FONT_SEMIBOLD } from '@/constants/Typography'
import { getInitialsFromName, toHexObjectId, uniqueById } from '@/utils/objectIds'

type Person = { id: string; name: string }

type AddNomadeScreenProps = {
  children?: any[]
  onSelect?: (p: Person) => void
  getStableId?: (rawId: any) => string
  buildFullName?: (firstName?: string, lastName?: string) => string
  nomadas?: Person[]
  onRemove?: (p: Person) => void
}

export default function AddNomadeScreen({
  children,
  onSelect,
  getStableId,
  buildFullName,
  nomadas,
  onRemove,
}: AddNomadeScreenProps) {
  const toObjectIdHex = (rawId: any) => {
    const hex = toHexObjectId(rawId)
    if (hex) return hex

    const stable = getStableId?.(rawId)
    return typeof stable === 'string' ? stable : ''
  }

  const getChildKey = (c: any) => {
    if (c?.childId) return String(c.childId)
    if (c?._id) {
      const hex = toObjectIdHex(c._id)
      return hex ? String(hex) : String(getStableId?.(c._id) ?? c._id)
    }
    return ''
  }

  const toPersonFromChild = (c: any): Person => {
    const id = getChildKey(c)
    const name =
      buildFullName?.(c?.firstName, c?.lastName) ??
      ((`${c?.firstName ?? ''} ${c?.lastName ?? ''}`.trim()) || c?.name || 'Sin nombre')
    return { id, name }
  }

  const normalizeNomada = (n: any): Person => {
    const raw = n?.childId ?? n?.id ?? ''
    const id = toObjectIdHex(raw) || String(raw || '')
    const name =
      n?.name ??
      buildFullName?.(n?.firstName, n?.lastName) ??
      ((`${n?.firstName ?? ''} ${n?.lastName ?? ''}`.trim()) || n?.name || 'Sin nombre')
    return { id, name }
  }

  const normalizedSelected = useMemo(
    () => uniqueById((nomadas ?? []).map(normalizeNomada)),
    [nomadas]
  )

  const normalizedChildren = useMemo(
    () => uniqueById((children ?? []).map(toPersonFromChild)),
    [children]
  )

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
      const isPlaceholder = (s: string) => !s || s === 'Sin nombre'
      if (isPlaceholder(prevName) && !isPlaceholder(nextName)) {
        map.set(p.id, p)
      }
    }

    normalizedChildren.forEach(upsert)
    normalizedSelected.forEach(upsert)

    return Array.from(map.values())
  }, [normalizedChildren, normalizedSelected])

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Title */}
          <Text style={styles.title}>Agregar Nómada</Text>

          {/* Section */}
          <Text style={styles.sectionTitle}>Mi Tribu</Text>
          <View style={styles.divider} />

          {/* List */}
          <View style={styles.list}>
            {mergedOptions.map((p) => {
              const initials = getInitialsFromName(p.name)
              const isSelected = normalizedSelected.some((n: Person) => n.id === p.id)

              return (
                <Pressable
                  key={p.id}
                  style={styles.row}
                  onPress={() => {
                    if (isSelected) onRemove?.(p)
                    else onSelect?.(p)
                  }}
                >
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{initials}</Text>
                  </View>

                  <Text style={styles.name} numberOfLines={1}>
                    {p.name}
                  </Text>

                  <View style={isSelected ? styles.pillRemove : styles.pill}>
                    <Text style={isSelected ? styles.pillRemoveText : styles.pillText}>
                      {isSelected ? 'Quitar' : 'Agregar'}
                    </Text>
                  </View>
                </Pressable>
              )
            })}
          </View>

          {/* Spacer to mimic layout and leave room for ad */}
          <View style={{ height: 28 }} />

          {/* Ad placeholder */}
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
  backIcon: {
    fontSize: 30,
    lineHeight: 30,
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
  scrollContent: {
    paddingTop: 8,
    paddingBottom: 18,
  },
  title: {
    fontSize: 18,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2A2230',
    marginTop: 14,
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 14,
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
    paddingVertical: 10,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#2A2230',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    backgroundColor: 'transparent',
  },
  avatarText: {
    fontSize: 14,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2A2230',
  },
  name: {
    flex: 1,
    fontSize: 14,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
    marginRight: 12,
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
  adBox: {
    height: 90,
    width: '100%',
    backgroundColor: '#FAF8F6',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adText: {
    fontSize: 12,
    fontFamily: APP_FONT_MEDIUM,
    color: '#D7D3D8',
    letterSpacing: 1,
  },
})
