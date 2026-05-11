import React, { useEffect, useMemo, useRef } from 'react';
import { View, StyleSheet, Platform, Text, ActivityIndicator, Image } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE, LatLng } from 'react-native-maps';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useGetShifts } from '@/services/shifts';
import { BottomSheetModal, BottomSheetView } from '@gorhom/bottom-sheet';
import { TouchableOpacity } from 'react-native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';

/**
 * Recursively walk an object and extract any coordinates from common key names.
 * Accepts shapes like: { lat, lng }, { latitude, longitude }, { location: { lat, lon } }, etc.
 */
function collectCoordinates(obj: AnyObj, rootPath: string[] = []): MarkerItem[] {
  const results: MarkerItem[] = [];

  if (!obj || typeof obj !== 'object') return results;

  // Helper to push if valid
  const pushCoord = (candidate: any, meta: Partial<MarkerItem> = {}) => {
    if (!candidate) return;
    const lat = candidate.lat ?? candidate.latitude ?? candidate.Latitude ?? candidate.LAT ?? candidate.LATITUDE;
    const lng = candidate.lng ?? candidate.lon ?? candidate.long ?? candidate.longitude ?? candidate.Lng ?? candidate.LON ?? candidate.LONGITUDE;

    if (isNumber(lat) && isNumber(lng)) {
      results.push({
        id: [...rootPath, meta.id || Math.random().toString(36).slice(2)].join('/'),
        title: meta.title,
        subtitle: meta.subtitle,
        coordinate: { latitude: lat, longitude: lng },
        role: (meta.role as MarkerItem['role']) || 'other',
        status: meta.status,
        order: meta.order,
      });
    }
  };

  // direct lat/lng on current object
  pushCoord(obj);

  // children arrays or nested objects
  if (Array.isArray(obj)) {
    obj.forEach((item, idx) => {
      results.push(
        ...collectCoordinates(item, [...rootPath, String(idx)])
      );
    });
    return results;
  }

  // Special-case known shapes in `shift` schema: children with maybe coordinates
  if (obj.children && Array.isArray(obj.children)) {
    obj.children.forEach((c: AnyObj, idx: number) => {
      // attempt direct read from child
      pushCoord(c, {
        id: c.childId || c._id || `child-${idx}`,
        title: c.child?.firstName ? `${c.child.firstName} ${c.child?.lastName ?? ''}`.trim() : 'Niño/a',
        subtitle: c.address,
        role: 'child',
        status: c.status,
        order: isNumber(c.order) ? c.order : undefined,
      });

      // common nested keys that might hold coordinates
      const likelyKeys = ['geo', 'location', 'coords', 'coordinate'];
      for (const k of likelyKeys) {
        if (c[k]) {
          pushCoord(c[k], {
            id: c.childId || c._id || `child-${idx}-${k}`,
            title: c.child?.firstName ? `${c.child.firstName} ${c.child?.lastName ?? ''}`.trim() : 'Niño/a',
            subtitle: c.address,
            role: 'child',
            status: c.status,
            order: isNumber(c.order) ? c.order : undefined,
          });
        }
      }

      // recurse into the rest of the object
      results.push(
        ...collectCoordinates(c, [...rootPath, 'children', String(idx)])
      );
    });
  }

  // Generic recursion for all other nested objects
  Object.entries(obj).forEach(([key, value]) => {
    if (key === 'children') return; // already processed specifically
    if (value && typeof value === 'object') {
      // If an object looks like { lat, lng } it will be handled by pushCoord above when collectCoordinates runs.
      results.push(
        ...collectCoordinates(value as AnyObj, [...rootPath, key])
      );
    }
  });

  return dedupeMarkers(results);
}

function dedupeMarkers(items: MarkerItem[]): MarkerItem[] {
  const seen = new Set<string>();
  const out: MarkerItem[] = [];
  for (const m of items) {
    const key = `${m.coordinate.latitude.toFixed(6)},${m.coordinate.longitude.toFixed(6)}:${m.role}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(m);
    }
  }
  return out;
}

function computeInitialRegion(coords: LatLng[] | undefined) {
  if (!coords || coords.length === 0) {
    // Fallback: Santiago, CL
    return {
      latitude: -33.4489,
      longitude: -70.6693,
      latitudeDelta: 0.2,
      longitudeDelta: 0.2,
    };
  }
  if (coords.length === 1) {
    return {
      latitude: coords[0].latitude,
      longitude: coords[0].longitude,
      latitudeDelta: 0.08,
      longitudeDelta: 0.08,
    };
  }
  // If multiple points, guess a reasonable delta; we'll also fit later.
  const avgLat = coords.reduce((a, c) => a + c.latitude, 0) / coords.length;
  const avgLng = coords.reduce((a, c) => a + c.longitude, 0) / coords.length;
  return {
    latitude: avgLat,
    longitude: avgLng,
    latitudeDelta: 0.35,
    longitudeDelta: 0.35,
  };
}

export default function ShiftMapScreen() {
  const bottomTabHeight = useBottomTabBarHeight()
  const params = useLocalSearchParams<{ _id: string }>();
  const mapRef = useRef<MapView | null>(null);
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(() => ['25%', '50%'], []);
  const { data: shiftData, isLoading } = useGetShifts({ _id: params._id });

  const markers: MarkerItem[] = useMemo(() => {
    if (shiftData && Array.isArray(shiftData) && shiftData[0]) {
      return collectCoordinates(shiftData[0] as AnyObj);
    }
    return [];
  }, [shiftData]);

  const orderedChildMarkers = useMemo(() => {
    return markers
      .filter(m => m.role === 'child')
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [markers]);

  const initialRegion = useMemo(() => computeInitialRegion(markers.map(m => m.coordinate)), [markers]);

  const openSheet = () => bottomSheetRef.current?.present();

  useEffect(() => {
    if (!mapRef.current || markers.length === 0) return;
    // Fit to markers on mount
    setTimeout(() => {
      try {
        mapRef.current?.fitToCoordinates(markers.map(m => m.coordinate), {
          edgePadding: { top: 150, right: 150, bottom: 150, left: 150 },
          animated: true,
        });
      } catch {}
    }, 250);
  }, [markers]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text>Cargando ubicaciones...</Text>
      </View>
    );
  }

  const lastPosition = shiftData && Array.isArray(shiftData) ? shiftData[0]?.lastPosition : undefined;
  const hasLastPosition =
    !!lastPosition &&
    isNumber(lastPosition.latitude) &&
    isNumber(lastPosition.longitude);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={initialRegion}
        showsUserLocation
        showsMyLocationButton
      >
        {orderedChildMarkers.map((m) => (
          <Marker
            key={m.id}
            coordinate={m.coordinate}
            title={m.title || 'Punto'}
            description={m.subtitle || m.status}
            pinColor={m.status === 'done' ? 'green' : 'red'}
          />
        ))}

        {orderedChildMarkers.length > 1 && (
          <Polyline
            coordinates={orderedChildMarkers.map((m) => m.coordinate)}
            strokeWidth={4}
          />
        )}

        {markers.filter(m => m.role !== 'child').map((m) => (
          <Marker
            key={m.id}
            coordinate={m.coordinate}
            title={m.title || 'Ubicación'}
            description={m.subtitle}
            pinColor={'blue'}
          />
        ))}

        {hasLastPosition && (
          <Marker
            coordinate={{
              latitude: lastPosition.latitude as number,
              longitude: lastPosition.longitude as number,
            }}
            title="Última posición"
          >
            {/* <Image
              source={require('@/assets/icons/car.png')}
              style={{ width: 32, height: 32, resizeMode: 'contain' }}
            /> */}
          </Marker>
        )}
      </MapView>

      {/* Floating button to open sheet */}
      <TouchableOpacity style={styles.fab} onPress={openSheet} activeOpacity={0.8}>
        <Text style={styles.fabText}>ℹ️</Text>
      </TouchableOpacity>

      {/* BottomSheet with basic shift info */}
      <BottomSheetModal bottomInset={bottomTabHeight} ref={bottomSheetRef} snapPoints={snapPoints} enablePanDownToClose>
        <BottomSheetView style={styles.sheetContent}>
          <Text style={styles.sheetTitle}>Detalle del Shift</Text>
          {Array.isArray(shiftData) && shiftData[0] ? (
            <>
              {shiftData[0].shiftGroup?.name ? (
                <Text style={styles.sheetRow}><Text style={styles.sheetLabel}>Grupo:</Text> {shiftData[0].shiftGroup.name}</Text>
              ) : null}
              {shiftData[0].status ? (
                <Text style={styles.sheetRow}><Text style={styles.sheetLabel}>Estado:</Text> {String(shiftData[0].status)}</Text>
              ) : null}
              {shiftData[0].startTime ? (
                <Text style={styles.sheetRow}><Text style={styles.sheetLabel}>Inicio:</Text> {new Date(shiftData[0].startTime).toLocaleString()}</Text>
              ) : null}
              {shiftData[0].finishTime ? (
                <Text style={styles.sheetRow}><Text style={styles.sheetLabel}>Término:</Text> {new Date(shiftData[0].finishTime).toLocaleString()}</Text>
              ) : null}
              <Text style={[styles.sheetRow, { marginTop: 8 }]}><Text style={styles.sheetLabel}>Niños/as:</Text> {Array.isArray(shiftData[0].children) ? shiftData[0].children.length : 0}</Text>

              {Array.isArray(shiftData[0].children) && shiftData[0].children.length > 0 ? (
                <View style={{ marginTop: 8 }}>
                  {[...shiftData[0].children]
                    .sort((a: any, b: any) => (a?.order ?? 0) - (b?.order ?? 0))
                    .map((c: any, idx: number) => {
                      const icon = c?.status === 'done' ? '✅' : '⏳';
                      const name = [c?.child?.firstName, c?.child?.lastName].filter(Boolean).join(' ');
                      const addr = c?.address ? ` — ${c.address}` : '';
                      const ord = Number.isFinite(c?.order) ? c.order : idx + 1;
                      return (
                        <Text key={c?.childId || idx} style={styles.childRow}>
                          {icon} {ord}. {name || 'Niño/a'} — {c?.status || 'pending'}{addr}
                        </Text>
                      );
                    })}
                </View>
              ) : null}
            </>
          ) : (
            <Text>No hay información del shift.</Text>
          )}
        </BottomSheetView>
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fab: {
    position: 'absolute',
    right: 16,
    top: 16,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 24,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  fabText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  sheetContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  sheetRow: {
    fontSize: 14,
    marginBottom: 4,
  },
  sheetLabel: {
    fontWeight: '600',
  },
  childRow: {
    fontSize: 13,
    marginBottom: 3,
  },
});



type AnyObj = Record<string, any>;

type MarkerItem = {
  id: string;
  title?: string;
  subtitle?: string;
  coordinate: LatLng;
  role: 'child' | 'shift' | 'other';
  status?: string;
  order?: number;
};

function isNumber(n: any) {
  return typeof n === 'number' && !isNaN(n) && isFinite(n);
}
