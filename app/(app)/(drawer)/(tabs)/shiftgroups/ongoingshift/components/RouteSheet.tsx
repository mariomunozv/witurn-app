import React from 'react'
import { Animated, Pressable, Text, View } from 'react-native'
import { heightPercentageToDP as hp } from 'react-native-responsive-screen'

import RouteCarousel from './RouteCarousel'
import { ongoingShiftStyles as styles } from '../styles'

const RouteSheet = ({
  insetsBottom,
  sheetTranslateY,
  sheetPanResponder,
  toggleSheet,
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
}: RouteSheetProps) => {
  return (
    <View style={[styles.floatingRouteWrap, { bottom: insetsBottom + hp('4%'), zIndex: 1000 }]}>
      <Animated.View
        style={[
          styles.sheetAnimatedWrap,
          { transform: [{ translateY: sheetTranslateY }] },
        ]}
      >
        {routeItems.length === 0 ? (
          <View style={styles.emptyRouteCard}>
            <Pressable
              {...sheetPanResponder.panHandlers}
              style={styles.dragHandleArea}
              onPress={() => toggleSheet()}
            >
              <View style={styles.cardHandle} />
            </Pressable>
            <Text style={styles.emptyRouteTitle}>Ruta vacía</Text>
            <Text style={styles.emptyRouteText}>No hay paradas cargadas para este turno.</Text>
          </View>
        ) : (
          <View style={styles.routeDeckWrap}>
            <Pressable
              {...sheetPanResponder.panHandlers}
              style={styles.dragHandleArea}
              onPress={() => toggleSheet()}
            >
              <View style={styles.routeDeckHeader}>
                <View style={styles.routeDeckHandle} />
              </View>
            </Pressable>

            <RouteCarousel
              routeItems={routeItems}
              activeRouteItem={activeRouteItem}
              isPickup={isPickup}
              allDelivered={allDelivered}
              hasOnRouteChild={hasOnRouteChild}
              cardActionLabel={cardActionLabel}
              shiftTitle={shiftTitle}
              shiftDestinationName={shiftDestinationName}
              scheduleLabel={scheduleLabel}
              actionType={actionType}
              onSelectItem={onSelectItem}
              onExpandSheet={onExpandSheet}
              onSos={onSos}
              onMainAction={onMainAction}
              onNavigate={onNavigate}
              onFinish={onFinish}
            />
          </View>
        )}
      </Animated.View>
    </View>
  )
}

export default RouteSheet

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

type RouteSheetProps = {
  insetsBottom: number
  sheetTranslateY: Animated.Value
  sheetPanResponder: any
  toggleSheet: () => void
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