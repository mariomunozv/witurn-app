

import { useCallback, useEffect, useMemo, useRef } from 'react'
import { Alert, Linking } from 'react-native'
import MapView from 'react-native-maps'

export const useOngoingShiftMap = ({
  activeRouteItem,
  currentShift,
}: UseOngoingShiftMapParams) => {
  const mapRef = useRef<MapView | null>(null)
  const userLocationRef = useRef<Coordinates | null>(null)

  const activeDestination = useMemo(() => {
    if (activeRouteItem?.isShiftDestination) {
      return {
        latitude: currentShift?.shiftGroup?.address?.latitude ?? null,
        longitude: currentShift?.shiftGroup?.address?.longitude ?? null,
      }
    }

    return {
      latitude: activeRouteItem?.address?.latitude ?? null,
      longitude: activeRouteItem?.address?.longitude ?? null,
    }
  }, [activeRouteItem, currentShift])

  const handleUserLocationChange = useCallback((event: any) => {
    const coords = event?.nativeEvent?.coordinate

    if (!coords?.latitude || !coords?.longitude) return

    userLocationRef.current = {
      latitude: coords.latitude,
      longitude: coords.longitude,
    }
  }, [])

  const handleOpenExternalNavigation = useCallback(async () => {
    const destinationLatitude = activeDestination.latitude
    const destinationLongitude = activeDestination.longitude

    if (!destinationLatitude || !destinationLongitude) {
      Alert.alert('Ruta no disponible', 'No pudimos obtener las coordenadas del destino.')
      return
    }

    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${destinationLatitude},${destinationLongitude}&travelmode=driving`
    const appleMapsUrl = `http://maps.apple.com/?daddr=${destinationLatitude},${destinationLongitude}&dirflg=d`

    try {
      const canOpenGoogleMaps = await Linking.canOpenURL(googleMapsUrl)

      if (canOpenGoogleMaps) {
        await Linking.openURL(googleMapsUrl)
        return
      }

      const canOpenAppleMaps = await Linking.canOpenURL(appleMapsUrl)

      if (canOpenAppleMaps) {
        await Linking.openURL(appleMapsUrl)
        return
      }

      Alert.alert('No fue posible abrir el mapa', 'No encontramos una app de navegación disponible.')
    } catch {
      Alert.alert('No fue posible abrir el mapa', 'Ocurrió un problema al intentar abrir la navegación.')
    }
  }, [activeDestination.latitude, activeDestination.longitude])

  useEffect(() => {
    const destinationLatitude = activeDestination.latitude
    const destinationLongitude = activeDestination.longitude
    const userLatitude = userLocationRef.current?.latitude
    const userLongitude = userLocationRef.current?.longitude

    if (!destinationLatitude || !destinationLongitude || !mapRef.current) return

    if (userLatitude && userLongitude) {
      mapRef.current.fitToCoordinates(
        [
          { latitude: userLatitude, longitude: userLongitude },
          { latitude: destinationLatitude, longitude: destinationLongitude },
        ],
        {
          edgePadding: {
            top: 120,
            right: 80,
            bottom: 260,
            left: 80,
          },
          animated: true,
        }
      )
      return
    }

    mapRef.current.animateToRegion(
      {
        latitude: destinationLatitude,
        longitude: destinationLongitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      },
      500
    )
  }, [activeDestination.latitude, activeDestination.longitude])

  return {
    mapRef,
    userLocationRef,
    activeDestination,
    handleUserLocationChange,
    handleOpenExternalNavigation,
  }
}

export default useOngoingShiftMap

type Coordinates = {
  latitude?: number | null
  longitude?: number | null
}

type AddressLike = {
  latitude?: number | string | null
  longitude?: number | string | null
  [key: string]: any
}

type RouteItem = {
  childId?: string
  isShiftDestination?: boolean
  address?: AddressLike | null
}

type ShiftAddress = {
  latitude?: number | string | null
  longitude?: number | string | null
  [key: string]: any
}

type CurrentShiftLike = {
  shiftGroup?: {
    address?: ShiftAddress | null
    [key: string]: any
  } | null
  [key: string]: any
}

type UseOngoingShiftMapParams = {
  activeRouteItem?: RouteItem | null
  currentShift?: any
}