import React from 'react'
import { Pressable, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ongoingShiftStyles as styles } from '../styles'

const RouteCard = ({
  item,
  isActive,
  isPickup,
  allDelivered,
  hasOnRouteChild,
  cardActionLabel,
  shiftTitle,
  shiftDestinationName,
  scheduleLabel,
  statusMeta,
  onSelect,
  onSos,
  onMainAction,
  onNavigate,
  onFinish,
}: RouteCardProps) => {
  const insets = useSafeAreaInsets()
  const isFinalDestination = !!item?.isShiftDestination
  const fullName = `${item?.child?.firstName ?? ''} ${item?.child?.lastName ?? ''}`.trim() || 'Sin nombre'
  const title = isFinalDestination ? shiftDestinationName : fullName
  const eyebrow = isFinalDestination ? 'Destino final' : 'Turno en curso'
  const addressLine = item?.address?.query
    || [item?.address?.street, item?.address?.number].filter(Boolean).join(' ')
    || item?.address?.commune
    || 'Dirección no disponible'
  const isDeliveredChild = item?.status === 'delivered' && !isFinalDestination

  const showMainButton = isDeliveredChild
    ? false
    : isFinalDestination
      ? isPickup && allDelivered && isActive
      : !hasOnRouteChild
        ? !!cardActionLabel
        : isActive && !!cardActionLabel

  const mainButtonLabel = isFinalDestination
    ? 'Finalizar turno'
    : !hasOnRouteChild
      ? isPickup
        ? 'Iniciar retiro'
        : 'Iniciar ruta'
      : cardActionLabel

  const showNavigateButton = isDeliveredChild
    ? false
    : isFinalDestination
      ? isPickup && allDelivered && isActive
      : item?.status === 'on_route'

  return (
    <Pressable
      style={[
        styles.routeCard,
        isActive && styles.routeCardActive,
      ]}
      onPress={onSelect}
    >
      <View style={styles.routeCardTopRow}>
        <View style={styles.routeCardTopLeft}>
          <Text style={styles.routeCardEyebrow}>{eyebrow}</Text>
          <Text style={styles.routeCardShiftTitle} numberOfLines={1}>
            {isFinalDestination ? shiftDestinationName : shiftTitle}
          </Text>
        </View>

        <View style={styles.routeCardProgressPill}>
          <Text style={styles.routeCardProgressText}>{statusMeta.label}</Text>
        </View>
      </View>

      <View style={styles.routeCardHeroRow}>
        <View style={styles.routeCardHeroContent}>
          <Text style={styles.routeCardOrder} numberOfLines={1}>
            {title}
          </Text>

          <Text style={styles.routeCardAddress} numberOfLines={2}>
            {addressLine}
          </Text>
        </View>
      </View>

      <View style={styles.routeCardMetaChipsRow}>
        <View style={styles.routeCardInfoChip}>
          <Text style={styles.routeCardInfoChipText}>Orden {item?.order ?? '-'}</Text>
        </View>

        <View style={styles.routeCardInfoChip}>
          <Text style={styles.routeCardInfoChipText}>{scheduleLabel}</Text>
        </View>
      </View>

      <View style={styles.routeCardDivider} />

      <View style={styles.actionsBlock}>
        <View style={styles.actionsRowFloating}>
          <Pressable
            style={styles.sosButton}
            onPress={onSos}
          >
            <Text style={styles.sosText}>SOS</Text>
          </Pressable>

          {showMainButton && (
            <Pressable
              style={styles.mainActionButton}
              onPress={isFinalDestination ? onFinish : onMainAction}
            >
              <Text style={styles.mainActionText}>{mainButtonLabel}</Text>
            </Pressable>
          )}
        </View>

        {showNavigateButton && (
          <Pressable
            style={styles.navigateButtonFull}
            onPress={onNavigate}
          >
            <Text style={styles.navigateText}>
              {isFinalDestination ? `Navegar a ${shiftDestinationName}` : 'Navegar'}
            </Text>
          </Pressable>
        )}
      </View>
      <View style={{ height: insets.bottom }} />
    </Pressable>
  )
}

export default RouteCard

type RouteCardItem = {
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

type StatusMeta = {
  label: string
  tone: 'neutral' | 'warning' | 'info' | 'success'
}

type RouteCardProps = {
  item: RouteCardItem
  isActive: boolean
  isPickup: boolean
  allDelivered: boolean
  hasOnRouteChild: boolean
  cardActionLabel: string
  shiftTitle: string
  shiftDestinationName: string
  scheduleLabel: string
  statusMeta: StatusMeta
  onSelect: () => void
  onSos: () => void
  onMainAction: () => void
  onNavigate: () => void
  onFinish: () => void
}