

import { useCallback, useMemo, useState } from 'react'

export const useOngoingShiftController = ({ currentShift }: UseOngoingShiftControllerParams) => {
  const isPickup = currentShift?.actionType === 'pickup'

  const [childrenState, setChildrenState] = useState<Child[]>(currentShift?.children ?? [])
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null)

  const routeSourceChildren = useMemo(() => {
    if (!childrenState?.length) return []

    return [...childrenState].sort(
      (a, b) => Number(a?.order ?? 0) - Number(b?.order ?? 0)
    )
  }, [childrenState])

  const childRouteItems = useMemo(() => routeSourceChildren, [routeSourceChildren])

  const hasPendingChildren = useMemo(() => {
    return childRouteItems.some((item) => item?.status === 'pending')
  }, [childRouteItems])

  const onRouteChild = useMemo(() => {
    return childRouteItems.find((item) => item?.status === 'on_route')
  }, [childRouteItems])

  const deliveredCount = useMemo(() => {
    return childRouteItems.filter((item) => item?.status === 'delivered').length
  }, [childRouteItems])

  const allDelivered = useMemo(() => {
    return childRouteItems.length > 0 && deliveredCount === childRouteItems.length
  }, [childRouteItems.length, deliveredCount])

  const activeRouteItem = useMemo(() => {
    if (selectedChildId) {
      return childRouteItems.find((item) => item.childId === selectedChildId) ?? null
    }

    if (onRouteChild) return onRouteChild

    return childRouteItems.find((item) => item.status === 'pending') ?? childRouteItems[0] ?? null
  }, [childRouteItems, onRouteChild, selectedChildId])

  const setOngoingChildStatus = useCallback((childId?: string, status?: Child['status']) => {
    if (!childId || !status) return

    setChildrenState((prev) =>
      prev.map((child) =>
        child.childId === childId
          ? {
              ...child,
              status,
            }
          : child
      )
    )
  }, [])

  const handlePickupAction = useCallback(() => {
    if (!onRouteChild && hasPendingChildren) {
      const firstPending = childRouteItems.find((item) => item?.status === 'pending')

      if (firstPending?.childId) {
        setOngoingChildStatus(firstPending.childId, 'on_route')
      }
      return
    }

    if (onRouteChild?.childId) {
      setOngoingChildStatus(onRouteChild.childId, 'delivered')

      const nextPending = childRouteItems.find(
        (item) => item.childId !== onRouteChild.childId && item.status === 'pending'
      )

      if (nextPending?.childId) {
        setOngoingChildStatus(nextPending.childId, 'on_route')
      }
    }
  }, [childRouteItems, hasPendingChildren, onRouteChild, setOngoingChildStatus])

  const handleDropoffAction = useCallback(() => {
    if (!onRouteChild && hasPendingChildren) {
      const firstPending = childRouteItems.find((item) => item?.status === 'pending')

      if (firstPending?.childId) {
        setOngoingChildStatus(firstPending.childId, 'on_route')
      }
      return
    }

    if (onRouteChild?.childId) {
      setOngoingChildStatus(onRouteChild.childId, 'delivered')

      const nextPending = childRouteItems.find(
        (item) => item.childId !== onRouteChild.childId && item.status === 'pending'
      )

      if (nextPending?.childId) {
        setOngoingChildStatus(nextPending.childId, 'on_route')
      }
    }
  }, [childRouteItems, hasPendingChildren, onRouteChild, setOngoingChildStatus])

  const handleMainAction = useCallback(() => {
    if (isPickup) {
      handlePickupAction()
      return
    }

    handleDropoffAction()
  }, [handleDropoffAction, handlePickupAction, isPickup])

  const cardActionLabel = useMemo(() => {
    if (!onRouteChild && hasPendingChildren) {
      return isPickup ? 'Iniciar retiro' : 'Iniciar ruta'
    }

    if (onRouteChild) {
      return isPickup ? 'Siguiente retiro' : 'Siguiente parada'
    }

    if (allDelivered) {
      return 'Finalizar turno'
    }

    return ''
  }, [allDelivered, hasPendingChildren, isPickup, onRouteChild])

  return {
    isPickup,
    routeItems: childRouteItems,
    activeRouteItem,
    selectedChildId,
    setSelectedChildId,
    onRouteChild,
    hasPendingChildren,
    deliveredCount,
    allDelivered,
    cardActionLabel,
    handleMainAction,
  }
}

export default useOngoingShiftController

type Child = {
  childId?: string
  order?: number
  status?: 'pending' | 'on_route' | 'delivered'
  child?: {
    firstName?: string
    lastName?: string
  }
  address?: any
}

type ShiftGroup = {
  address?: any
}

type CurrentShift = {
  actionType?: 'pickup' | 'dropoff'
  shiftGroup?: ShiftGroup
  children?: Child[]
}

type UseOngoingShiftControllerParams = {
  currentShift?: CurrentShift | null
}