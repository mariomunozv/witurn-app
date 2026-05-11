import React, { useEffect, useMemo, useState } from 'react'
import { SafeAreaView, Text, View, Pressable } from 'react-native'
import { useRouter } from 'expo-router'
import { DrawerActions, useNavigation } from '@react-navigation/native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useShiftStore } from '@/stores/shift'
import { useFinishShift } from '@/services/shifts'

import OngoingShiftMap from './components/OngoingShiftMap'
import RouteSheet from './components/RouteSheet'
import useRouteSheet from './hooks/useRouteSheet'
import useOngoingShiftMap from './hooks/useOngoingShiftMap'
import { ongoingShiftStyles as styles } from './styles'
import MenuButton from '@/components/ui/MenuButton'

export default function OngoingShiftScreen() {
  const router = useRouter()
  const {
    ongoingShift,
    setOngoingChildStatus,
    setOngoingShiftStatus,
    endShift,
    actionType,
    clearOngoingShift,
  } = useShiftStore()
  const finishRoute = useFinishShift()
  const currentShift = useMemo(() => ongoingShift ?? null, [ongoingShift])
  const isPickup = actionType === 'pickup'
  const routeSourceChildren = useMemo(() => {
    if (Array.isArray(currentShift?.children) && currentShift.children.length > 0) {
      return currentShift.children
    }

    if (Array.isArray(ongoingShift?.children) && ongoingShift.children.length > 0) {
      return ongoingShift.children
    }

    return []
  }, [currentShift, ongoingShift])

  const navigation = useNavigation()
  const insets = useSafeAreaInsets()
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null)

  const {
    sheetTranslateY,
    toggleSheet,
    snapSheet,
    sheetPanResponder,
  } = useRouteSheet()

  const childRouteItems = useMemo(() => {
    if (!Array.isArray(routeSourceChildren) || routeSourceChildren.length === 0) return []

    return [...routeSourceChildren].sort(
      (a: any, b: any) => Number(a?.order ?? 0) - Number(b?.order ?? 0)
    )
  }, [routeSourceChildren])

  const allDelivered = useMemo(() => {
    return childRouteItems.length > 0 && childRouteItems.every((item: any) => item?.status === 'delivered')
  }, [childRouteItems])

  const shiftDestinationItem = useMemo(() => {
    if (!isPickup || !currentShift?.shiftGroup?.address) return null

    return {
      childId: '__shift_destination__',
      order: childRouteItems.length + 1,
      status: allDelivered ? 'on_route' : 'pending',
      child: {
        firstName: 'Colegio',
        lastName: '',
      },
      address: currentShift.shiftGroup.address,
      isShiftDestination: true,
    }
  }, [allDelivered, childRouteItems.length, currentShift, isPickup])

  const routeItems = useMemo(() => {
    if (!shiftDestinationItem) {
      return childRouteItems
    }

    const alreadyHasFinalDestination = childRouteItems.some((item: any) => {
      if (item?.isShiftDestination) return true

      const itemAddressId = item?.address?._id ?? item?.address?.id ?? item?.addressId
      const shiftAddressId = currentShift?.shiftGroup?.address?._id ?? currentShift?.shiftGroup?.address?.id

      return !!itemAddressId && !!shiftAddressId && itemAddressId === shiftAddressId
    })

    if (alreadyHasFinalDestination) {
      return childRouteItems
    }

    if (childRouteItems.length === 0) {
      return [shiftDestinationItem]
    }

    return [...childRouteItems, shiftDestinationItem]
  }, [childRouteItems, currentShift, shiftDestinationItem])

  const hasPendingChildren = useMemo(() => {
    return childRouteItems.some((item: any) => item?.status === 'pending')
  }, [childRouteItems])

  const onRouteChild = useMemo(() => {
    return childRouteItems.find((item: any) => item?.status === 'on_route')
  }, [childRouteItems])

  const hasOnRoute = useMemo(() => {
    return routeItems.some((item: any) => item?.status === 'on_route')
  }, [routeItems])

  const deliveredCount = useMemo(() => {
    return childRouteItems.filter((item: any) => item?.status === 'delivered').length
  }, [childRouteItems])

  const isLastOnRouteStep = useMemo(() => {
    return !!onRouteChild && deliveredCount === childRouteItems.length - 1
  }, [onRouteChild, deliveredCount, childRouteItems.length])

  const activeRouteItem = useMemo(() => {
    if (selectedChildId) {
      const selectedItem = routeItems.find((item: any) => item?.childId === selectedChildId)
      if (selectedItem) return selectedItem
    }

    if (onRouteChild) return onRouteChild

    if (isPickup && allDelivered && shiftDestinationItem) {
      return shiftDestinationItem
    }

    return routeItems.find((item: any) => item?.status === 'pending') ?? routeItems[0]
  }, [allDelivered, isPickup, onRouteChild, routeItems, selectedChildId, shiftDestinationItem])

  useEffect(() => {
    if (!routeItems.length) {
      setSelectedChildId(null)
      return
    }

    if (onRouteChild?.childId) {
      setSelectedChildId(onRouteChild.childId)
      return
    }

    if (isPickup && allDelivered && shiftDestinationItem?.childId) {
      setSelectedChildId(shiftDestinationItem.childId)
      return
    }

    setSelectedChildId((current) => {
      if (current && routeItems.some((item: any) => item?.childId === current)) {
        return current
      }

      return routeItems.find((item: any) => item?.status === 'pending')?.childId ?? routeItems[0]?.childId ?? null
    })
  }, [allDelivered, isPickup, onRouteChild, routeItems, shiftDestinationItem])


  const shiftDestinationName = currentShift?.shiftGroup?.address?.name ?? 'destino final'

  const {
    mapRef,
    handleUserLocationChange,
    handleOpenExternalNavigation,
  } = useOngoingShiftMap({
    activeRouteItem,
    currentShift,
  })

  const cardActionLabel = isPickup
    ? !onRouteChild && hasPendingChildren
      ? 'Iniciar retiro'
      : onRouteChild
        ? 'Siguiente retiro'
        : allDelivered
          ? 'Siguiente ruta'
          : ''
    : !onRouteChild && hasPendingChildren
      ? 'Iniciar ruta'
      : isLastOnRouteStep
        ? 'Finalizar ruta'
        : onRouteChild
          ? 'Siguiente ruta'
          : allDelivered
            ? 'Finalizar turno'
            : ''


  const finalizeShiftAndGoHome = () => {
    const shiftId = currentShift?._id

    const completeLocally = () => {
      setOngoingShiftStatus('completed')
      endShift()
      clearOngoingShift()
      router.dismissAll()
      router.replace('/(app)/(drawer)/(tabs)')
    }

    if (!shiftId) {
      completeLocally()
      return
    }

    finishRoute.mutate(
      { id: shiftId },
      {
        onSuccess: () => {
          completeLocally()
        },
        onError: () => {
          completeLocally()
        },
      }
    )
  }

  const handleDropoffAction = (selectedChildId?: string) => {
    // 1) Start route: no child currently on_route, take selected pending or first pending
    if (!onRouteChild && hasPendingChildren) {
      const selectedPending = selectedChildId
        ? routeItems.find((item: any) => item?.childId === selectedChildId && item?.status === 'pending')
        : undefined

      const firstPending = selectedPending ?? routeItems.find((item: any) => item?.status === 'pending')

      if (firstPending?.childId) {
        setOngoingChildStatus(firstPending.childId, 'on_route')
      }
      return
    }

    // 2) Advance route: current on_route becomes delivered, next pending becomes on_route
    if (onRouteChild?.childId) {
      setOngoingChildStatus(onRouteChild.childId, 'delivered')

      const remainingPending = routeItems.find(
        (item: any) => item?.childId !== onRouteChild.childId && item?.status === 'pending'
      )

      if (remainingPending?.childId) {
        setOngoingChildStatus(remainingPending.childId, 'on_route')
        return
      }
      finalizeShiftAndGoHome()
      return
    }

    // 3) Finish shift when everything is delivered
    if (allDelivered) {
      finalizeShiftAndGoHome()
    }
  }

  const handlePickupAction = (selectedChildId?: string) => {
    const selectedItem = selectedChildId
      ? routeItems.find((item: any) => item?.childId === selectedChildId)
      : undefined

    // 1) Start pickup: no child currently on_route, take selected pending or first pending
    if (!onRouteChild && hasPendingChildren) {
      const selectedPending = selectedChildId
        ? childRouteItems.find((item: any) => item?.childId === selectedChildId && item?.status === 'pending')
        : undefined

      const firstPending = selectedPending ?? childRouteItems.find((item: any) => item?.status === 'pending')

      if (firstPending?.childId) {
        setOngoingChildStatus(firstPending.childId, 'on_route')
      }
      return
    }

    // 2) Advance pickup: current on_route becomes delivered (a bordo), next pending becomes on_route
    if (onRouteChild?.childId) {
      setOngoingChildStatus(onRouteChild.childId, 'delivered')

      const remainingPending = childRouteItems.find(
        (item: any) => item?.childId !== onRouteChild.childId && item?.status === 'pending'
      )

      if (remainingPending?.childId) {
        setOngoingChildStatus(remainingPending.childId, 'on_route')
        return
      }

      return
    }

    // 3) Final destination card: navigate first, finish from that card button
    if (allDelivered && selectedItem?.isShiftDestination) {
      handleOpenExternalNavigation()
    }
  }

  const handleMainAction = (selectedChildId?: string) => {
    if (actionType === 'pickup') {
      handlePickupAction(selectedChildId)
      return
    }

    handleDropoffAction(selectedChildId)
  }

  const shiftTitle = currentShift?.shiftGroup?.name ?? 'Turno en curso'
  const scheduleLabel = currentShift?.scheduledTime
    ? new Date(currentShift.scheduledTime).toLocaleString('es-CL', {
        weekday: 'long',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
    : ''

  useEffect(() => {
    if (!hasOnRoute) {
      snapSheet('expanded')
    }
  }, [hasOnRoute, snapSheet])



  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.page}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top }]}>
          <Pressable onPress={() => router.back()} hitSlop={25} style={styles.headerIconBtn}>
            <Text style={styles.backIcon}>‹</Text>
          </Pressable>

          <MenuButton
            onPress={() => navigation.dispatch(DrawerActions.toggleDrawer())}
            hitSlop={25}
            style={styles.headerIconBtn}
          />
        </View>

        <View style={styles.mapScreen}>
          <OngoingShiftMap
            mapRef={mapRef}
            currentShift={currentShift}
            routeItems={routeItems}
            activeRouteItem={activeRouteItem}
            onUserLocationChange={handleUserLocationChange}
            onMapPress={() => snapSheet('collapsed')}
            onMapDrag={() => snapSheet('collapsed')}
            onMarkerPress={(childId) => setSelectedChildId(childId ?? null)}
          />

          <RouteSheet
            insetsBottom={insets.bottom}
            sheetTranslateY={sheetTranslateY}
            sheetPanResponder={sheetPanResponder}
            toggleSheet={toggleSheet}
            routeItems={routeItems}
            activeRouteItem={activeRouteItem}
            isPickup={!!isPickup}
            allDelivered={allDelivered}
            hasOnRouteChild={!!onRouteChild}
            cardActionLabel={cardActionLabel}
            shiftTitle={shiftTitle}
            shiftDestinationName={shiftDestinationName}
            scheduleLabel={scheduleLabel}
            actionType={actionType}
            onSelectItem={(childId) => setSelectedChildId(childId ?? null)}
            onExpandSheet={() => snapSheet('expanded')}
            onSos={() => {}}
            onMainAction={(childId) => handleMainAction(childId)}
            onNavigate={handleOpenExternalNavigation}
            onFinish={finalizeShiftAndGoHome}
          />
        </View>
      </View>
    </SafeAreaView>
  )
}
