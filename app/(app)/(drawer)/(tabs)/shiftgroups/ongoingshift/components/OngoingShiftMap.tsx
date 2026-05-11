import React from 'react'
import MapView, { Marker } from 'react-native-maps'

const OngoingShiftMap = ({
  mapRef,
  currentShift,
  routeItems,
  activeRouteItem,
  onUserLocationChange,
  onMapPress,
  onMapDrag,
  onMarkerPress,
}: OngoingShiftMapProps) => {
  return (
    <MapView
      ref={mapRef}
      style={{ flex: 1 }}
      showsUserLocation
      followsUserLocation={false}
      onUserLocationChange={onUserLocationChange}
      onTouchStart={onMapPress}
      onPress={onMapPress}
      onPanDrag={onMapDrag}
      initialRegion={{
        latitude:
          parseFloat(
            currentShift?.shiftGroup?.address?.latitude ??
              currentShift?.children?.[0]?.address?.latitude ??
              '-33.4489'
          ),
        longitude:
          parseFloat(
            currentShift?.shiftGroup?.address?.longitude ??
              currentShift?.children?.[0]?.address?.longitude ??
              '-70.6693'
          ),
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }}
    >
      {routeItems.map((c: any) => {
        if (c?.isShiftDestination) return null

        const lat = parseFloat(c?.address?.latitude)
        const lng = parseFloat(c?.address?.longitude)

        if (!lat || !lng) return null

        return (
          <Marker
            key={c.childId}
            coordinate={{ latitude: lat, longitude: lng }}
            pinColor={
              c.childId === activeRouteItem?.childId
                ? '#FF8A3D'
                : c?.status === 'delivered'
                  ? '#62B26F'
                  : '#8E8795'
            }
            onPress={() => onMarkerPress(c.childId)}
            title={`${c.child?.firstName ?? ''} ${c.child?.lastName ?? ''}`}
            description={c.address?.name ?? c.address?.queryBaseString}
          />
        )
      })}

      {!!currentShift?.shiftGroup?.address?.latitude && !!currentShift?.shiftGroup?.address?.longitude && (
        <Marker
          coordinate={{
            latitude: parseFloat(currentShift.shiftGroup.address.latitude),
            longitude: parseFloat(currentShift.shiftGroup.address.longitude),
          }}
          pinColor="#4F46E5"
          title={currentShift?.shiftGroup?.address?.name ?? 'Destino final'}
          description={currentShift?.shiftGroup?.address?.queryBaseString}
        />
      )}
    </MapView>
  )
}

export default OngoingShiftMap

// ---------------- TYPES ----------------

type OngoingShiftMapProps = {
  mapRef: React.RefObject<MapView | null>
  currentShift?: any
  routeItems: any[]
  activeRouteItem?: any
  onUserLocationChange: (event: any) => void
  onMapPress: (event?: any) => void
  onMapDrag: () => void
  onMarkerPress: (childId?: string) => void
}