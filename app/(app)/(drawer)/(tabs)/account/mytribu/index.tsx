import React, { useMemo, useState, useCallback, useEffect, useRef } from 'react'
import { Pressable, StyleSheet, View, Text, Modal, SafeAreaView, ScrollView, Animated, Easing, Alert, RefreshControl } from 'react-native'
import { router } from 'expo-router'
import { useNavigation } from '@react-navigation/native'
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import AddSherpaScreen from './addsherpa'
import AddEditNomadaScreen from './addeditnomada'
import { useMyTribe } from '@/services/tribes/tribes'
import { useDeleteChildFromTribe } from '@/services/family/childrens'
import MenuButton from '@/components/ui/MenuButton'
import { AppPenIcon, AppPlusIcon, AppTrashIcon } from '@/components/ui/icons/BrandIcons'
import { toHexObjectId } from '@/utils/objectIds'
import EmptyList from '@/components/ui/EmptyList'
import { showAppToast } from '@/components/ui/AppToast'

type TribuGroup = 'sherpas' | 'nomadas'

type TribuPerson = {
  id: string
  name: string
  group: TribuGroup
  raw: any
}

export default function MyTribuScreen() {
  const deleteChild = useDeleteChildFromTribe()
  const navigation = useNavigation()
  const insets = useSafeAreaInsets()
  const { data, refetch, isFetching } = useMyTribe()
  const asArray = (val: any) => (Array.isArray(val) ? val : [])
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const [isAddSherpaOpen, setIsAddSherpaOpen] = useState(false)

  const [isAddNomadaOpen, setIsAddNomadaOpen] = useState(false)
  const [editingNomada, setEditingNomada] = useState<any | null>(null)

  const onOpenAddSherpa = useCallback(() => {
    setIsAddSherpaOpen(true)
  }, [])

  const onCloseAddSherpa = useCallback(() => {
    setIsAddSherpaOpen(false)
  }, [])

  const onOpenAddNomada = useCallback(() => {
    setIsAddNomadaOpen(true)
  }, [])

  const onCloseAddNomada = useCallback(() => {
    setIsAddNomadaOpen(false)
    setEditingNomada(null)
  }, [])

  const openDrawerFromModal = useCallback(
    (closeModal: () => void) => {
      // Por ahora cerramos el modal para evitar que el drawer quede por debajo.
      closeModal()
      ;(navigation as any)?.openDrawer?.()
    },
    [navigation]
  )

  const sherpas = useMemo<TribuPerson[]>(() => {
    const list = asArray((data as any)?.users)
    return list.map((u: any) => {
      const id = toHexObjectId(u?._id ?? u?.id) || String(u?._id ?? u?.id)
      const firstName = (u?.firstName ?? '').toString().trim()
      const lastName = (u?.lastName ?? '').toString().trim()
      const username = (u?.username ?? '').toString().trim()
      const name = `${firstName} ${lastName}`.trim() || username || 'Sherpa'
      return { id, name, group: 'sherpas', raw: u }
    })
  }, [data])

  const nomadas = useMemo<TribuPerson[]>(() => {
    const list = asArray((data as any)?.children)
    return list.map((c: any) => {
      const id = toHexObjectId(c?._id ?? c?.id) || String(c?._id ?? c?.id)
      const firstName = (c?.firstName ?? '').toString().trim()
      const lastName = (c?.lastName ?? '').toString().trim()
      const schoolYear = (c?.schoolYear ?? '').toString().trim()
      const baseName = `${firstName} ${lastName}`.trim() || 'Nómada'
      const name = schoolYear ? `${baseName} · ${schoolYear}` : baseName
      return { id, name, group: 'nomadas', raw: c }
    })
  }, [data])

  const onPressBack = useCallback(() => {
    router.back()
  }, [])

  const onPressMenu = useCallback(() => {
    ;(navigation as any)?.openDrawer?.()
  }, [navigation])

  const onPressAddSherpa = useCallback(() => {
    onOpenAddSherpa()
  }, [onOpenAddSherpa])

  const onPressAddNomada = useCallback(() => {
    setEditingNomada(null)
    onOpenAddNomada()
  }, [onOpenAddNomada])

  const onPressItem = useCallback((id: string) => {
    setSelectedId((prev) => (prev === id ? null : id))
  }, [])

  const onPressEdit = useCallback((person: TribuPerson) => {
    // For now we only open the Nómada modal in edit mode when the selected row is a Nómada.
    if (person.group === 'nomadas') {
      setEditingNomada(person.raw)
      onOpenAddNomada()
      return
    }
    // TODO: conectar edición Sherpas
  }, [onOpenAddNomada])

  const onPressDelete = useCallback((person: TribuPerson) => {
    if (person.group !== 'nomadas') {
      showAppToast({
        type: 'info',
        title: 'Pronto disponible',
        message: 'La eliminación de sherpas aún no está disponible.',
      })
      return
    }

    const familyGroupId = (data as any)?._id
    const childId = person?.raw?._id ?? person?.raw?.childId ?? person?.id

    if (!familyGroupId || !childId) {
      showAppToast({
        type: 'error',
        title: 'Falta información',
        message: 'No se encontró la información necesaria para eliminar el nómada.',
      })
      return
    }

    Alert.alert(
      'Eliminar nómada',
      `¿Seguro que quieres eliminar a ${person.name}?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            deleteChild.mutate(
              {
                familyGroupId,
                childId,
              },
              {
                onSuccess: () => {
                  showAppToast({
                    type: 'success',
                    title: 'Nómada eliminado',
                    message: 'El nómada fue eliminado correctamente.',
                  })
                  setSelectedId(null)
                  refetch?.()
                },
                onError: () => {
                  showAppToast({
                    type: 'error',
                    title: 'No se pudo eliminar',
                    message: 'Intenta nuevamente en unos segundos.',
                  })
                },
              }
            )
          },
        },
      ]
    )
  }, [data, deleteChild, refetch])

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + hp('2%'), hp('3%')) },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={() => refetch()}
          />
        }
      >
      {/* Header */}
     
         <View style={{ paddingTop: insets.top, paddingBottom: 20, justifyContent: 'space-between', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10 }}>
            <Pressable onPress={onPressBack} hitSlop={20} style={styles.iconBtnLarge}>
              <Text style={styles.backIcon}>‹</Text>
            </Pressable>
            <MenuButton
              onPress={() => openDrawerFromModal(onCloseAddNomada)}
              style={[styles.burger, styles.iconBtnLarge]}
            />
      </View>

      {/* Title */}
      <Text style={styles.title}>
        Mi Tribu
      </Text>

      <View style={styles.divider} />

      {/* Sherpas header (add disabled for now) */}
      <View style={[styles.rowBetween, { marginTop: hp('2.2%') }]}>
        <Text style={styles.sectionTitle}>
          Sherpas
        </Text>
        {/* <PlusIcon width={35} height={35} /> */}
      </View>

      <View style={styles.listContent}>
        {sherpas.length === 0 ? (
          <EmptyList
            compact
            title="No hay sherpas"
            message="Tus sherpas aparecerán aquí."
            canRefresh
            onRefresh={refetch}
          />
        ) : (
          sherpas.map((item, index) => {
            const isSelected = selectedId === item.id
            return (
              <React.Fragment key={item.id}>
                <View style={styles.rowContainer}>
                  <TribuRow
                    label={item.name}
                    onPress={() => onPressItem(item.id)}
                    selected={isSelected}
                  />

                  <ActionPill
                    visible={isSelected}
                    onPressDelete={() => onPressDelete(item)}
                    onPressEdit={() => onPressEdit(item)}
                  />
                </View>

                {index < sherpas.length - 1 && <View style={styles.rowSeparator} />}
              </React.Fragment>
            )
          })
        )}
      </View>

      <View style={[styles.divider, { marginTop: hp('3.3%') }]} />

      {/* Section: Nómadas */}
      <SectionHeader title="Nómadas" onPressAdd={onPressAddNomada} />

      <View style={styles.listContent}>
        {nomadas.length === 0 ? (
          <EmptyList
            compact
            title="No hay nómadas"
            message="Tus nómadas aparecerán aquí."
            canRefresh
            onRefresh={refetch}
          />
        ) : (
          nomadas.map((item, index) => {
            const isSelected = selectedId === item.id
            return (
              <React.Fragment key={item.id}>
                <View style={styles.rowContainer}>
                  <TribuRow
                    label={item.name}
                    onPress={() => onPressItem(item.id)}
                    selected={isSelected}
                  />

                  <ActionPill
                    visible={isSelected}
                    onPressDelete={() => onPressDelete(item)}
                    onPressEdit={() => onPressEdit(item)}
                  />
                </View>

                {index < nomadas.length - 1 && <View style={styles.rowSeparator} />}
              </React.Fragment>
            )
          })
        )}
      </View>

      </ScrollView>

      {/* Full-screen modal: Add Sherpa */}
      <Modal
        visible={isAddSherpaOpen}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={onCloseAddSherpa}
      >
        <SafeAreaView style={styles.modalSafe}>
          <View
            style={[
              styles.modalHeader,
              { paddingTop: 8 }
            ]}
          >
            <Pressable onPress={onCloseAddSherpa} hitSlop={20} style={styles.iconBtnLarge}>
              <Text style={styles.backIcon}>‹</Text>
            </Pressable>
            <MenuButton
              onPress={() => openDrawerFromModal(onCloseAddSherpa)}
              style={[styles.burger, styles.iconBtnLarge]}
            />
          </View>
          <View style={styles.modalBody}>
            <AddSherpaScreen refetchTribe={refetch} />
          </View>
        </SafeAreaView>
      </Modal>

      {/* Full-screen modal: Add Nómada */}
      <Modal
        visible={isAddNomadaOpen}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={onCloseAddNomada}
      >
        <SafeAreaView style={styles.modalSafe}>
          <View style={[styles.modalHeader, { paddingTop: 8 }]}>
            <Pressable onPress={onCloseAddNomada} hitSlop={20} style={styles.iconBtnLarge}>
              <Text style={styles.backIcon}>‹</Text>
            </Pressable>
            <MenuButton
              onPress={() => openDrawerFromModal(onCloseAddNomada)}
              style={[styles.burger, styles.iconBtnLarge]}
            />
          </View>

          <View style={styles.modalBody}>
            <AddEditNomadaScreen
              nomada={editingNomada}
              //onCancel={onCloseAddNomada}
              setIsAddNomadaOpen={setIsAddNomadaOpen}
              refetchTribe={refetch}
              tribeId={(data as any)?._id}
            />
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  )
}

function SectionHeader({
  title,
  onPressAdd
}: {
  title: string
  onPressAdd: () => void
}) {
  return (
    <View style={[styles.rowBetween, { marginTop: hp('2.2%') }]}>
      <Text style={styles.sectionTitle}>
        {title}
      </Text>

      <Pressable onPress={onPressAdd} hitSlop={35} >
        {/* Placeholder ícono + (lo importas tú después) */}
        <AppPlusIcon size={35} color="#38293A" />
      </Pressable>
    </View>
  )
}

function TribuRow({
  label,
  onPress,
  selected
}: {
  label: string
  onPress: () => void
  selected?: boolean
}) {
  return (
    <View style={[styles.row, selected && styles.rowSelected]}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.rowMainPressable,
          pressed && styles.rowPressed,
        ]}
      >
        <Text style={styles.rowText}>
          {label}
        </Text>
      </Pressable>

      {!selected && (
        <Pressable
          onPress={onPress}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={`Mostrar acciones de ${label}`}
          style={({ pressed }) => [
            styles.chevronButton,
            pressed && styles.rowPressed,
          ]}
        >
          <Text style={{ fontSize: hp('2.4%'), color: '#38293A', opacity: 0.35 }}>
            ›
          </Text>
        </Pressable>
      )}
    </View>
  )
}

function ActionPill({
  style,
  visible,
  onPressDelete,
  onPressEdit
}: {
  style?: any
  visible: boolean
  onPressDelete: () => void
  onPressEdit: () => void
}) {
  const progress = useRef(new Animated.Value(visible ? 1 : 0)).current

  useEffect(() => {
    Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start()
  }, [progress, visible])

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [wp('10%'), 0],
  })

  return (
    <Animated.View
      pointerEvents={visible ? 'auto' : 'none'}
      style={[
        styles.actionPill,
        style,
        {
          opacity: progress,
          zIndex: visible ? 2 : -1,
          elevation: visible ? 6 : 0,
          transform: [{ translateX }],
        },
      ]}
    >
      <View style={[styles.rowBetween, { paddingHorizontal: wp('5%'), flex: 1 }]}> 
        <Pressable onPress={onPressDelete} hitSlop={10} style={styles.actionIconBtn}>
          <AppTrashIcon size={25} color="#38293A" />
        </Pressable>

        <View style={styles.actionDivider} />

        <Pressable onPress={onPressEdit} hitSlop={10} style={styles.actionIconBtn}>
          <AppPenIcon size={25} color="#38293A" />
        </Pressable>
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F3F4',
    paddingHorizontal: wp('7%'),
    paddingTop: 0
  },
  scrollContent: {
    flexGrow: 1,
  },
  modalSafe: {
    flex: 1,
    backgroundColor: '#F2F0F3'
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
    paddingHorizontal: 30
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
    width: wp('10%'),
    height: wp('10%'),
    alignItems: 'center',
    justifyContent: 'center'
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  text: {
    color: '#38293A'
  },
  title: {
    fontSize: hp('2.6%'),
    fontWeight: '700',
    color: '#38293A',
    marginBottom: hp('1%')
  },
  sectionTitle: {
    fontSize: hp('2.2%'),
    fontWeight: '700',
    color: '#38293A'
  },
  rowText: {
    fontSize: hp('2%'),
    fontWeight: '600',
    color: '#38293A'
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
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.12)'
  },
  listContent: {
    paddingTop: hp('1.6%'),
  },
  row: {
    width: '100%',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.75)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  rowSelected: {
    paddingRight: wp('42%'),
  },
  rowMainPressable: {
    flex: 1,
    minWidth: 0,
    paddingVertical: hp('1.6%'),
    paddingLeft: wp('5%'),
    paddingRight: wp('2%'),
  },
  rowPressed: {
    opacity: 0.85
  },
  chevronButton: {
    alignSelf: 'stretch',
    minWidth: wp('12%'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowContainer: {
    position: 'relative',
    height: hp('6.4%'),
    justifyContent: 'center',
  },
  rowSeparator: {
    height: hp('1.4%'),
  },
  actionPill: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: wp('42%'),
    borderRadius: 999,
    backgroundColor: 'rgba(225,225,225,0.92)',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(56,41,58,0.12)',

    // iOS shadow
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },

    // Android
    elevation: 6,
    overflow: 'hidden',
  },
  actionIconBtn: {
    width: wp('12%'),
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center'
  },
  actionDivider: {
    width: 1,
    height: '60%',
    backgroundColor: 'rgba(56,41,58,0.18)'
  }
})
