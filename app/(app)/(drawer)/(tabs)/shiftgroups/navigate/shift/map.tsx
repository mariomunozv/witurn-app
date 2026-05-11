import React, { useMemo, useRef, useEffect, useState } from 'react';
import { StyleSheet, View, FlatList, Image, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker } from 'react-native-maps';
import type { Region } from 'react-native-maps';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import type { Child } from './mockedData';
import { useShiftStore } from '@/stores/shift';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import * as Location from 'expo-location';
import { useGetCoordinatesFromAddress } from '@/services/location/openstreetmap';
import { AppCarIcon } from '@/components/ui/icons/BrandIcons';
import EmptyList from '@/components/ui/EmptyList';

const CARD_WIDTH = wp(75);
const CARD_SPACING = wp(3);

const EXTRA_LIFT = hp(2);

const ShiftMap = () => {
  const mapRef = useRef<MapView | null>(null);
  const { children, setChildrenArray } = useShiftStore();

  // Build list of addresses to geocode (filter out empty)
  const addresses = useMemo(() => children.map(c => (typeof c.address === 'string' ? c.address : '')).filter(Boolean), [children]);

  // Geocode all addresses in parallel using OpenStreetMap Nominatim (limited to Chile 'CL')
  const { data: coordsList, isFetching } = useGetCoordinatesFromAddress(addresses, 'CL', {
    enabled: addresses.length > 0,
    staleTime: 60_000,
  });

  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();

  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [highAccuracy, setHighAccuracy] = useState<boolean>(true);
  const watcherRef = useRef<Location.LocationSubscription | null>(null);
  const firstFixCenteredRef = useRef<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      // Stop previous watcher if exists
      if (watcherRef.current) {
        watcherRef.current.remove();
        watcherRef.current = null;
      }

      const subscription = await Location.watchPositionAsync(
        {
          accuracy: highAccuracy ? Location.Accuracy.High : Location.Accuracy.Balanced,
          timeInterval: 3000,
          distanceInterval: 10,
          mayShowUserSettingsDialog: true,
        },
        (loc) => {
          if (!isMounted) return;
          const coords = loc.coords;
          const next = { latitude: coords.latitude, longitude: coords.longitude };
          setCurrentLocation(next);
          if (!firstFixCenteredRef.current && next) {
            firstFixCenteredRef.current = true;
            mapRef.current?.animateToRegion(
              {
                latitude: next.latitude,
                longitude: next.longitude,
                latitudeDelta: 0.02,
                longitudeDelta: 0.02,
              },
              500,
            );
          }
        },
      );
      watcherRef.current = subscription;
    })();

    return () => {
      isMounted = false;
      if (watcherRef.current) {
        watcherRef.current.remove();
        watcherRef.current = null;
      }
    };
  }, [highAccuracy]);

  useEffect(() => {
    if (!coordsList || !Array.isArray(coordsList)) return;

    // Only proceed if at least one child has no location yet
    const someMissing = children.some(c => !c?.location || c.location.lat == null || c.location.lng == null);
    if (!someMissing) return;

    const byAddress = new Map<string, { lat: number | null; lon: number | null }>();
    coordsList.forEach(item => byAddress.set(item.address, { lat: item.lat, lon: item.lon }));

    const withLocations = children.map(c => {
      const addr = typeof c.address === 'string' ? c.address : '';
      const found = byAddress.get(addr);
      if (found && found.lat != null && found.lon != null) {
        return { ...c, location: { lat: found.lat, lng: found.lon } };
      }
      return c;
    });

    setChildrenArray(withLocations);
  }, [coordsList, children, setChildrenArray]);

  const initialRegion: Region = useMemo(
    () => ({
      latitude: children[0]?.location?.lat ?? -33.4489,
      longitude: children[0]?.location?.lng ?? -70.6693,
      latitudeDelta: 0.03,
      longitudeDelta: 0.03,
    }),
    [children],
  );

  const animateToChild = (child: Child) => {
    const region: Region = {
      latitude: child?.location?.lat || 0,
      longitude: child?.location?.lng || 0,
      latitudeDelta: 0.02,
      longitudeDelta: 0.02,
    };
    mapRef.current?.animateToRegion(region, 500);
  };

  const centerOnMe = () => {
    if (currentLocation) {
      mapRef.current?.animateToRegion(
        {
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        },
        500
      );
    }
  };

  const viewabilityConfig = useMemo(() => ({ viewAreaCoveragePercentThreshold: 60 }), []);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: Array<{ item: Child }> }) => {
      const first = viewableItems[0]?.item;
      if (first) animateToChild(first);
    },
  );

  if (isFetching) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <>
      <MapView ref={mapRef} style={styles.map} initialRegion={initialRegion} showsMyLocationButton={true} >
        {children.map((child) => (
          <Marker
            key={child.key}
            coordinate={{
              latitude: child?.location?.lat || 0,
              longitude: child?.location?.lng || 0,
            }}
            title={child.name}
            description={child.address}
          />
        ))}
        {currentLocation && (
          <Marker coordinate={currentLocation}>
            <AppCarIcon size={32} color="#d13a37" />
          </Marker>
        )}
      </MapView>

      {/* Floating precision toggle button */}
      {/* <TouchableOpacity
        activeOpacity={0.7}
        style={[
          styles.fab,
          {
            right: wp(5),
            top: insets.top + hp(2),
            backgroundColor: highAccuracy ? '#e6fff1' : '#fff',
            borderColor: highAccuracy ? '#17a34a' : '#ddd',
          },
        ]}
        onPress={() => setHighAccuracy((v) => !v)}
      >
        <Ionicons
          name="speedometer-outline"
          size={wp(6)}
          color={highAccuracy ? '#17a34a' : 'black'}
        />
      </TouchableOpacity> */}

      {/* Floating center on me button */}
      <TouchableOpacity
        activeOpacity={0.7}
        style={[
          styles.fab,
          { right: wp(5), top: insets.top },
        ]}
        onPress={centerOnMe}
      >
        <Ionicons name="locate" size={wp(6)} color="black" />
      </TouchableOpacity>

      {/* Card carousel over the map */}
      <View style={[styles.carouselContainer, { bottom: insets.bottom + tabBarHeight + EXTRA_LIFT }]} pointerEvents="box-none">
        <FlatList
          data={children}
          keyExtractor={(item) => item.key}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carouselContent}
          snapToAlignment="start"
          decelerationRate="fast"
          pagingEnabled
          snapToInterval={CARD_WIDTH + CARD_SPACING}
          ListEmptyComponent={
            <EmptyList
              compact
              style={styles.carouselEmpty}
              title="No hay nómadas en ruta"
              message="Cuando el turno tenga nómadas asignados aparecerán en el mapa."
            />
          }
          renderItem={({ item }) => {
            const onStartNavigationPress = () => {
              // Implement start navigation logic here or pass as prop
            };
            const onReturnToNavigationPress = () => {
              // Implement return to navigation logic here or pass as prop
            };
            return (
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => animateToChild(item)}
                style={[styles.card]}
              >
                <View style={styles.cardHeader}>
                  <Image source={{ uri: item.photoUrl }} style={styles.avatar} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.status}>{item.status}</Text>
                  </View>
                </View>
                <Text style={styles.address} numberOfLines={2}>
                  {item.address}
                </Text>

                {/* {pendingCount === total && (
                  <TouchableOpacity
                    onPress={onStartNavigationPress}
                    style={styles.buttonGreen}
                  >
                    <Text style={styles.buttonText}>Iniciar navegación</Text>
                  </TouchableOpacity>
                )} */}

                {/* {onRouteChild && (
                  <>
                    <TouchableOpacity
                      onPress={onReturnToNavigationPress}
                      style={styles.buttonBlue}
                    >
                      <Text style={styles.buttonText}>Volver a navegación</Text>
                    </TouchableOpacity>
                    {children.filter(c => c.status === 'on_route').length === 1 && pendingCount > 0 && (
                      <TouchableOpacity
                        onPress={() => {
                          const onRouteIndex = children.findIndex(c => c.status === 'on_route');
                          const nextPendingIndex = children.findIndex(c => c.status === 'pending');
                          if (onRouteIndex === -1 || nextPendingIndex === -1) return;
                          Alert.alert(
                            `${children[onRouteIndex].name} ya está en ${shiftGroupData?.actionType === 'pickup' ? 'su casa' : 'el auto'}`,
                            '¿Quieres continuar con el siguiente niño?',
                            [
                              { text: 'Cancelar', style: 'cancel' },
                              {
                                text: 'Continuar',
                                onPress: () => {
                                  const updated = [...children];
                                  const deliveredChildKey = updated[onRouteIndex].key;
                                  updated[onRouteIndex] = { ...updated[onRouteIndex], status: 'delivered' };
                                  updated[nextPendingIndex] = { ...updated[nextPendingIndex], status: 'on_route' };

                                  if (shiftId) {
                                    markShiftChildDone.mutate(
                                      { id: shiftId, childId: deliveredChildKey },
                                      {
                                        onSuccess: () => {
                                          setChildren(updated);
                                          setChildDelivered(deliveredChildKey);
                                          openModal(updated[nextPendingIndex]);
                                        },
                                        onError: (error: any) => {
                                          Toast.show({
                                            type: 'error',
                                            text1: 'Error',
                                            text2: error?.message || 'No se pudo marcar como entregado',
                                          });
                                        },
                                      }
                                    );
                                  } else {
                                    // Fallback si no tenemos shiftId disponible
                                    setChildren(updated);
                                    openModal(updated[nextPendingIndex]);
                                  }
                                }
                              },
                            ]
                          );
                        }}
                        style={styles.buttonGreen}
                      >
                        <Text style={styles.buttonText}>Pasar al siguiente</Text>
                      </TouchableOpacity>
                    )}
                  </>
                )} */}

                {/* {onRouteChild && deliveredCount === total - 1 && (
                  <TouchableOpacity
                    onPress={() => {
                      if (shiftGroupData?.actionType === 'dropoff') {
                        Alert.alert(
                          'Confirmación',
                          '¿Todos los niños entraron al colegio?',
                          [
                            { text: 'Cancelar', style: 'cancel' },
                            {
                              text: 'Sí, finalizar turno',
                              onPress: () => {
                                const updated = children.map(child =>
                                  child.status === 'on_route' ? { ...child, status: 'delivered' } : child
                                );
                                setChildren(updated);
                              },
                            },
                          ]
                        );
                      } else {
                        const updated = children.map(child =>
                          child.status === 'on_route' ? { ...child, status: 'delivered' } : child
                        );
                        setChildren(updated);
                      }
                    }}
                    style={styles.buttonGreen}
                  >
                    <Text style={styles.buttonText}>Finalizar turno</Text>
                  </TouchableOpacity>
                )} */}

              </TouchableOpacity>
            );
          }}
          viewabilityConfig={viewabilityConfig}
          onViewableItemsChanged={onViewableItemsChanged.current}
        />
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1, width: '100%', height: '100%' },
  fab: {
    position: 'absolute',
    backgroundColor: '#fff',
    borderRadius: wp(7),
    padding: wp(3.2),
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 3,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#ddd',
  },
  carouselContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  carouselContent: { paddingHorizontal: wp(4) },
  carouselEmpty: {
    width: CARD_WIDTH,
    minHeight: hp(12),
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  card: {
    width: CARD_WIDTH,
    padding: wp(3),
    marginRight: CARD_SPACING,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: hp(1) },
  avatar: { width: wp(11), height: wp(11), borderRadius: wp(5.5), marginRight: wp(2.5) },
  name: { fontSize: wp(4.2), fontWeight: '600' },
  status: { fontSize: wp(3), opacity: 0.7 },
  address: { fontSize: wp(3.2), opacity: 0.9 },
  buttonGreen: {
    backgroundColor: '#17a34a',
    paddingVertical: hp(1),
    paddingHorizontal: wp(4),
    borderRadius: 8,
    marginTop: hp(1),
    alignItems: 'center',
  },
  buttonBlue: {
    backgroundColor: '#1e90ff',
    paddingVertical: hp(1),
    paddingHorizontal: wp(4),
    borderRadius: 8,
    marginTop: hp(1),
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: wp(3.5),
  },
});

export default ShiftMap;
