import React, { useEffect, useMemo, useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  SafeAreaView,
  Animated,
  Easing,
  RefreshControl
} from 'react-native'
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import AddAddress from './addaddress'
import { useRouter } from 'expo-router'
import { DrawerActions, useNavigation } from '@react-navigation/native'
import { useAddresses, useDeleteAddress } from '@/services/addresses/addresses'
import MenuButton from '@/components/ui/MenuButton'
import { AppPenIcon, AppPlusIcon, AppTrashIcon } from '@/components/ui/icons/BrandIcons'
import { extractPaginatedResults } from '@/utils/api'
import { toHexObjectId } from '@/utils/objectIds'
import EmptyList from '@/components/ui/EmptyList'
import { useFamilyGroupId } from '@/hooks/useFamilyGroupId'
import { showAppToast } from '@/components/ui/AppToast'

const RowSeparator = () => <View style={{ height: hp('1.2%') }} />

type AddressItem = {
  id: string
  label: string
  type: 'personal' | 'grupal'
  raw: any
}

export default function MyAddressesScreen() {
  const insets = useSafeAreaInsets()
  const {
    familyGroupId,
    isLoading: isFamilyGroupLoading,
    isFetching: isFamilyGroupFetching,
    refetch: refetchFamilyGroup,
  } = useFamilyGroupId()
  const isAddressesQueryEnabled = Boolean(familyGroupId)
  const {
    data,
    isLoading,
    error,
    refetch,
    isPending,
    isFetching,
  } = useAddresses(
    { familyGroupId },
    { enabled: isAddressesQueryEnabled }
  )
  const deleteAddress = useDeleteAddress()
  const router = useRouter()
  const navigation = useNavigation()
  const [personal, setPersonal] = useState<AddressItem[]>([])
  const [grupales, setGrupales] = useState<AddressItem[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null) // for demo like screenshot
  const [editingAddress, setEditingAddress] = useState<AddressItem | null>(null)

  const [isAddAddressOpen, setIsAddAddressOpen] = useState(false)
  const isAddressLoading = isFamilyGroupLoading || (isAddressesQueryEnabled && (isLoading || isPending))
  const isRefreshing = isFamilyGroupFetching || (isAddressesQueryEnabled && isFetching)

  const ensureFamilyGroupId = () => {
    if (familyGroupId) return true

    refetchFamilyGroup()
    showAppToast({
      type: 'error',
      title: 'Falta información',
      message: 'No se pudo identificar tu grupo familiar para cargar direcciones.',
    })
    return false
  }

  useEffect(() => {
    const results = extractPaginatedResults(data)
    if (!Array.isArray(results) || results.length === 0) {
      setPersonal([])
      setGrupales([])
      setSelectedId(null)
      return
    }

    const mapped: AddressItem[] = results.map((addr: any) => {
      const id = toHexObjectId(addr?._id ?? addr?.id) || String(addr?._id ?? addr?.id)

      // Use backend-provided type when present
      const rawType = (addr?.type ?? '').toString().toLowerCase()
      const type: 'personal' | 'grupal' =
        rawType === 'grupal' || rawType === 'group' ? 'grupal' : 'personal'

      return {
        id,
        label: addr?.name ?? addr?.queryBaseString ?? 'Sin nombre',
        type,
        raw: addr,
      }
    })

    setPersonal(mapped.filter((x) => x.type === 'personal'))
    setGrupales(mapped.filter((x) => x.type === 'grupal'))

    // If current selection no longer exists, clear it
    setSelectedId((prev) => {
      if (!prev) return prev
      return mapped.some((x) => x.id === prev) ? prev : null
    })
  }, [data])

  const onOpenAddAddress = () => {
    if (!ensureFamilyGroupId()) return
    setIsAddAddressOpen(true)
  }
  const onCloseAddAddress = () => {
    setIsAddAddressOpen(false)
    setEditingAddress(null)
  }

  const selectedItem = useMemo(() => {
    const all = [...personal, ...grupales]
    return all.find((x) => x.id === selectedId) ?? null
  }, [personal, grupales, selectedId])

  const onPressBack = () => {
    // Hook to router/navigation later
    router.back()
  }

  const onPressMenu = () => {
    navigation.dispatch(DrawerActions.toggleDrawer());
  }

  const onAddAddress = () => {
    setEditingAddress(null)
    onOpenAddAddress()
  }

  const onEditAddress = (item: AddressItem) => {
    if (!ensureFamilyGroupId()) return
    setEditingAddress(item)
    onOpenAddAddress()
  }

  const onPressItem = (id: string) => {
    setSelectedId((prev) => (prev === id ? null : id))
  }

  const onRefreshAddresses = async () => {
    if (!isAddressesQueryEnabled) {
      await refetchFamilyGroup()
      return
    }

    await refetch()
  }

  const onDeleteSelected = () => {
    if (!selectedItem) return

    // Prevent double tap / re-entrancy while list is refetching or delete is in-flight
    if ((isAddressesQueryEnabled && isPending) || deleteAddress.isPending) return
    deleteAddress.mutate(selectedItem.id, {
      onSuccess: async () => {
        setSelectedId(null)
        await refetch()
        showAppToast({
          type: 'success',
          title: 'Dirección eliminada',
          message: 'La dirección fue eliminada correctamente.',
        })
      },
      onError: () => {
        showAppToast({
          type: 'error',
          title: 'No se pudo eliminar',
          message: 'Intenta nuevamente en unos segundos.',
        })
      }
    })
  }

  const AddressRow = ({ item }: { item: AddressItem }) => {
    const isSelected = selectedId === item.id
    const anim = React.useRef(new Animated.Value(0)).current

    React.useEffect(() => {
      Animated.timing(anim, {
        toValue: isSelected ? 1 : 0,
        duration: 180,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start()
    }, [isSelected, anim])


    const translateX = anim.interpolate({
      inputRange: [0, 1],
      outputRange: [24, 0],
    })

    return (
      <View style={styles.rowWrap}>
        <Pressable
          onPress={() => onPressItem(item.id)}
          style={[styles.rowPill, isSelected ? styles.rowPillSelected : null]}
        >
          <Text style={styles.rowText} numberOfLines={1}>
            {item.label}
          </Text>
          <Text style={styles.chevron}>›</Text>
        </Pressable>

        {/* Actions overlay (same height as row) */}
        <Animated.View
          pointerEvents={isSelected ? 'auto' : 'none'}
          style={[
            styles.actionPill,
            {
              opacity: anim,
              zIndex: isSelected ? 2 : -1,
              elevation: isSelected ? 6 : 0,
              transform: [{ translateX }],
            },
          ]}
        >
          <Pressable onPress={() => setSelectedId(null)} hitSlop={20} style={styles.actionBtn}>
            <Text style={styles.actionIcon}>›</Text>
          </Pressable>

          <View style={styles.actionDivider} />

          <Pressable
            onPress={onDeleteSelected}
            hitSlop={20}
            disabled={(isAddressesQueryEnabled && isPending) || deleteAddress.isPending}
            style={[
              styles.actionBtn,
              ((isAddressesQueryEnabled && isPending) || deleteAddress.isPending) ? { opacity: 0.5 } : null
            ]}
          >
            <AppTrashIcon size={25} color="#38293A" />
          </Pressable>

          <View style={styles.actionDivider} />

          <Pressable onPress={() => onEditAddress(item)} hitSlop={20} style={styles.actionBtn}>
            <AppPenIcon size={25} color="#38293A" />
          </Pressable>
        </Animated.View>
      </View>
    )
  }

  const renderRow = (item: AddressItem) => <AddressRow item={item} />

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={[styles.headerRow, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={onPressBack} hitSlop={12} style={[styles.iconBtn, styles.iconBtnLarge]}>
          <Text style={styles.headerIcon}>‹</Text>
        </Pressable>

        <MenuButton onPress={onPressMenu} hitSlop={12} style={[styles.iconBtn, styles.iconBtnLarge]} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={Boolean(isAddressLoading || isRefreshing)}
            onRefresh={onRefreshAddresses}
          />
        }
      >
        <Text style={styles.title}>Mis Direcciones</Text>
        <View style={styles.divider} />

        {/* Personales */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Personales</Text>
          <Pressable onPress={onAddAddress} hitSlop={35} >
            <AppPlusIcon size={35} color="#38293A" />
          </Pressable>
        </View>

        <View style={styles.listWrap}>
          {isAddressLoading ? (
            <Text style={styles.emptyText}>Cargando direcciones…</Text>
          ) : (
            personal.length > 0 ? (
              personal.map((item, index) => (
                <React.Fragment key={item.id}>
                  {renderRow(item)}
                  {index < personal.length - 1 ? <RowSeparator /> : null}
                </React.Fragment>
              ))
            ) : (
              <EmptyList
                compact
                title="Sin direcciones personales"
                message="Tus direcciones personales aparecerán aquí."
                canRefresh
                onRefresh={onRefreshAddresses}
              />
            )
          )}
        </View>

        <View style={styles.divider} />

        {/* Grupales */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Grupales</Text>
          {/* <Pressable onPress={onAddGrupal} hitSlop={35}>
            <AppPlusIcon size={35} color="#38293A" />
          </Pressable> */}
        </View>

        <View style={styles.listWrap}>
          {isAddressLoading ? (
            <Text style={styles.emptyText}>Cargando direcciones…</Text>
          ) : (
            grupales.length > 0 ? (
              grupales.map((item, index) => (
                <React.Fragment key={item.id}>
                  {renderRow(item)}
                  {index < grupales.length - 1 ? <RowSeparator /> : null}
                </React.Fragment>
              ))
            ) : (
              <EmptyList
                compact
                title="Sin direcciones grupales"
                message="Las direcciones grupales aparecerán aquí."
                canRefresh
                onRefresh={onRefreshAddresses}
              />
            )
          )}
        </View>

        <View style={{ height: hp('4%') }} />
      </ScrollView>

      {isAddAddressOpen && familyGroupId ? (
        <View style={styles.fullscreenOverlay}>
          <SafeAreaView style={styles.modalSafe}>
            <View style={[styles.modalHeader, { paddingTop: insets.top + 8 }]}> 
              <Pressable onPress={onCloseAddAddress} hitSlop={20} style={styles.iconBtnLarge}>
                <Text style={styles.backIcon}>‹</Text>
              </Pressable>

              <MenuButton onPress={onPressMenu} style={[styles.burger, styles.iconBtnLarge]} />
            </View>

            <View style={styles.modalBody}>
              <AddAddress
                address={editingAddress?.raw ?? null}
                refetch={refetch}
                onCancel={onCloseAddAddress}
                familyGroupId={familyGroupId}
              />
            </View>
          </SafeAreaView>
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F5F3F4'
  },
  fullscreenOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
    elevation: 20,
    backgroundColor: '#F5F3F4'
  },
  modalSafe: {
    flex: 1,
    backgroundColor: '#F5F3F4'
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
    paddingHorizontal: wp('7%')
  },
  modalBody: {
    flex: 1
  },
  backIcon: {
    fontSize: hp('4%'),
    lineHeight: hp('4%'),
    color: '#38293A'
  },
  burger: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  headerRow: {
    paddingHorizontal: wp('7%'),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  iconBtn: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  iconBtnLarge: {
    width: 35,
    height: 35,
    alignItems: 'center',
    justifyContent: 'center'
  },
  headerIcon: {
    fontSize: hp('3.8%'),
    lineHeight: hp('3.8%'),
    color: '#38293A'
  },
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
    marginBottom: hp('1.6%')
  },
  divider: {
    height: 1,
    backgroundColor: '#38293A',
    opacity: 0.25,
    marginBottom: hp('2%')
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: hp('1.2%')
  },
  sectionTitle: {
    fontSize: hp('1.75%'),
    fontWeight: '700',
    color: '#38293A'
  },
  addBtn: {
    width: 28,
    height: 28,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#38293A',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.85
  },
  listWrap: {
    gap: hp('1.2%'),
    marginBottom: hp('2%')
  },
  rowWrap: {
    position: 'relative',
    height: hp('6%')
  },
  rowPill: {
    height: hp('6%'),
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: wp('6%'),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  rowPillSelected: {
    paddingRight: wp('30%')
  },
  rowText: {
    fontSize: hp('1.6%'),
    fontWeight: '600',
    color: '#38293A'
  },
  chevron: {
    fontSize: hp('2.2%'),
    lineHeight: hp('2.2%'),
    color: '#CFCBCD',
    fontWeight: '700'
  },
  actionPill: {
    position: 'absolute',
    right: 0,
    top: 0,
    height: hp('6%'),
    width: wp('42%'),
    borderRadius: 999,
    backgroundColor: '#CFCBCD',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    paddingHorizontal: wp('3%')
  },
  actionBtn: {
    width: wp('10%'),
    height: hp('4.4%'),
    alignItems: 'center',
    justifyContent: 'center'
  },
  actionIcon: {
    fontSize: hp('1.7%'),
    color: '#38293A',
    fontWeight: '700'
  },
  actionDivider: {
    width: 1,
    height: '55%',
    backgroundColor: '#38293A',
    opacity: 0.25
  }
  ,emptyText: {
    fontSize: hp('1.6%'),
    color: '#7A7285',
    fontWeight: '600',
    paddingVertical: hp('0.6%'),
    paddingHorizontal: wp('2%'),
  }
})
