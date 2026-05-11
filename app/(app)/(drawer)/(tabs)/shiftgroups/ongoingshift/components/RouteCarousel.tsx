import React from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import RouteCard from './RouteCard'
import { ongoingShiftStyles as styles } from '../styles'
import { getStatusMeta } from '../utils/shiftPresentation'
import EmptyList from '@/components/ui/EmptyList'

const RouteCarousel = ({
  routeItems,
  activeRouteItem,
  isPickup,
  allDelivered,
  hasOnRouteChild,
  cardActionLabel,
  shiftTitle,
  shiftDestinationName,
  scheduleLabel,
  actionType,
  onSelectItem,
  onExpandSheet,
  onSos,
  onMainAction,
  onNavigate,
  onFinish,
}: RouteCarouselProps) => {
  const insets = useSafeAreaInsets()

  if (!routeItems?.length) {
    return (
      <View style={styles.emptyRouteCard}>
        <View style={styles.cardHandle} />
        <EmptyList
          compact
          title="No hay nómadas en ruta"
          message="Cuando el turno tenga una ruta activa aparecerá aquí."
        />
      </View>
    )
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={StyleSheet.flatten([
        styles.routeCarouselContent,
        { paddingBottom: insets.bottom },
      ])}
    >
      {routeItems.map((item, index) => {
        const isActive = activeRouteItem?.childId === item?.childId
        const statusMeta = getStatusMeta(item?.status, actionType)

        return (
          <RouteCard
            key={item?.childId || `route-item-${index}`}
            item={item}
            isActive={isActive}
            isPickup={isPickup}
            allDelivered={allDelivered}
            hasOnRouteChild={hasOnRouteChild}
            cardActionLabel={cardActionLabel}
            shiftTitle={shiftTitle}
            shiftDestinationName={shiftDestinationName}
            scheduleLabel={scheduleLabel}
            statusMeta={statusMeta}
            onSelect={() => {
              onSelectItem(item?.childId)
              onExpandSheet()
            }}
            onSos={() => onSos(item?.childId)}
            onMainAction={() => onMainAction(item?.childId)}
            onNavigate={onNavigate}
            onFinish={onFinish}
          />
        )
      })}
    </ScrollView>
  )
}

export default RouteCarousel

// ---------------- TYPES ----------------

type RouteItem = {
  childId?: string
  status?: string
  order?: number
  isShiftDestination?: boolean
  child?: {
    firstName?: string
    lastName?: string
  }
  address?: any
}

type RouteCarouselProps = {
  routeItems: RouteItem[]
  activeRouteItem?: RouteItem | null
  isPickup: boolean
  allDelivered: boolean
  hasOnRouteChild: boolean
  cardActionLabel: string
  shiftTitle: string
  shiftDestinationName: string
  scheduleLabel: string
  actionType?: string
  onSelectItem: (childId?: string) => void
  onExpandSheet: () => void
  onSos: (childId?: string) => void
  onMainAction: (childId?: string) => void
  onNavigate: () => void
  onFinish: () => void
}
