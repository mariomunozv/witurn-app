import React, { useCallback, useState, useRef, useMemo, useEffect } from 'react'
import Page from '@/components/ui/Page';
import { useShiftGroups } from '@/services/shift-groups/shiftGroups';
import ShiftGroupsList from '@/components/shiftgroups/ShiftGroupsList';
import { useRouter } from 'expo-router';
import { useCreateShift, useGetShifts, useUpdateLastPosition } from '@/services/shifts';
import Toast from 'react-native-toast-message';
import { Alert } from 'react-native';
import { useShiftStore } from '@/stores/shift';
import { useFocusEffect } from '@react-navigation/native';
import { useAuthStore } from '@/stores/authStore';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BottomSheetBackdrop, BottomSheetModal, BottomSheetView } from '@gorhom/bottom-sheet';
import MapView, { PROVIDER_GOOGLE, Marker } from 'react-native-maps';
import { Platform } from 'react-native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import AppHeader from '@/components/ui/AppHeader';

export default function Navigate() {
  const updateLastPosition = useUpdateLastPosition()
  const { data, isFetching, refetch } = useShiftGroups();
  const { user } = useAuthStore()
  const { data: shifts, refetch: refetchShifts } = useGetShifts() 
  
  const router = useRouter();
  const createShift = useCreateShift()
  const { setOngoingShift, ongoingShift, setActionType, markNavigatedToSchool,setSchoolAddress, setChildren } = useShiftStore();
  const [activeShiftNotUser, setActiveShiftNotUser] = useState<any | null>(null);

  const [isMapSheetOpen, setIsMapSheetOpen] = useState(false);

  const mapSheetRef = useRef<BottomSheetModal>(null);
  const tabBarHeight = useBottomTabBarHeight();

  const MAP_HEIGHT = hp('40%'); // px – ajusta si quieres otro alto
  const snapPoints = useMemo<(string | number)[]>(() => [MAP_HEIGHT], []);

  const [isMapReady, setIsMapReady] = useState(false);
  const mapRef = useRef<MapView | null>(null);

  useFocusEffect(
    useCallback(() => {
      let timeoutId: ReturnType<typeof setTimeout> | null = null;
      refetchShifts();
      try {
        const list = Array.isArray(shifts) ? shifts : [];
        const active = list.find((s: any) => s?.status === 'active');
        if (active && user?._id) {
          if (active.userId === user._id) {
            setActiveShiftNotUser(null);
            setOngoingShift(active);
            Toast.show({
              type: 'info',
              text1: 'Turno en curso',
              text2: 'Redirigiendo...',
            });
            timeoutId = setTimeout(() => {
              router.push('/shiftgroups/navigate/shift');
            }, 2000);
          } else {
            Toast.show({
              type: 'info',
              text1: 'Turno en curso',
              text2: 'Puedes usar el boton para mas detalles',
            });
            setActiveShiftNotUser(active);
          }
        } else {
          setActiveShiftNotUser(null);
        }
      } catch (e) {
        // noop
      }
      return () => {
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
      };
    }, [ongoingShift?._id, ongoingShift?.status, shifts, user?._id, refetchShifts])
  );
  
  const redirectTo = (_id: string, actionType: string) => {
    if (actionType === 'dropoff') {
      Alert.alert(
        'Confirmar',
        '¿Deseas crear turno para ir a dejar?',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Sí, crear turno',
            onPress: () => {
              const selectedGroup = data?.find((group: any) => group._id === _id);
              if (selectedGroup) {
                const todayKey = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
                const children: { childId: string; address: string; order: number }[] =
                  selectedGroup.familyGroups?.flatMap((fg: any) =>
                    fg.children?.map((child: any, index: number) => ({
                      childId: child.childId,
                      address: child.address?.[todayKey] || '',
                      order: index
                    })) || []
                  ) || [];
                if (children.length === 0) {
                  Alert.alert("El grupo turno no cuenta con niños, por lo tanto no se puede crear un turno.");
                  return;
                }
                createShift.mutate({
                  shiftGroupId: _id,
                  children,
                  scheduledTime: new Date().toISOString(),
                }, {
                  onSuccess: (shift) => {
                    setChildren(shift)
                    setSchoolAddress(selectedGroup.address);
                    markNavigatedToSchool();
                    setOngoingShift(shift);
                    setActionType(actionType);
                    router.push({
                      pathname: '/shiftgroups/navigate/shift',
                    });
                  },
                  onError: (error: any) => {
                    Toast.show({
                      type: 'error',
                      text1: 'Error',
                      text2: error?.message || 'Ocurrió un error al crear el turno',
                    });
                  }
                });
              }
            }
          }
        ]
      );
      return;
    }
    router.push({
      pathname: '/shiftgroups/[_id]',
      params: { _id },
    });
  };

  const lastPos = activeShiftNotUser?.lastPosition;
  const region = {
    latitude: lastPos?.latitude || -33.4489,
    longitude: lastPos?.longitude || -70.6693,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  };

  useEffect(() => {
    if (!isMapReady || !lastPos?.latitude || !lastPos?.longitude) return;
    try {
      mapRef.current?.animateCamera({
        center: { latitude: lastPos.latitude, longitude: lastPos.longitude },
        zoom: 15,
      }, { duration: 500 });
    } catch {}
  }, [isMapReady, lastPos?.latitude, lastPos?.longitude]);

  return (
    <>
    <AppHeader title="Crear Turno" subtitle='Selecciona un grupo turno' showBack showMenu />
    <Page>
      <ShiftGroupsList
        data={data}
        onRefresh={refetch}
        refreshing={isFetching}
        redirectTo={(...args) => {
          if (!isMapSheetOpen) redirectTo(...args);
        }}
      />
      {activeShiftNotUser && (
        <TouchableOpacity
          style={[
            styles.floatingButton,
            Platform.OS === 'ios' ? { bottom: 64 } : null,
          ]}
          onPress={() => mapSheetRef.current?.present()}
          activeOpacity={0.8}
        >
          <Ionicons name="map" size={28} color="#fff" />
        </TouchableOpacity>
      )}
    </Page>
    <BottomSheetModal
      ref={mapSheetRef}
      snapPoints={snapPoints}
      bottomInset={tabBarHeight}
      enablePanDownToClose
      backdropComponent={(props) => <BottomSheetBackdrop {...props} />}
      onChange={(index) => setIsMapSheetOpen(index >= 0)}
    >
      <BottomSheetView>
        <MapView
          ref={mapRef}
          provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
          style={{ width: '100%', height: MAP_HEIGHT }}
          loadingEnabled
          cacheEnabled={Platform.OS === 'android'}
          onMapReady={() => setIsMapReady(true)}
          onLayout={() => setIsMapReady((v) => v || true)}
          initialRegion={region}
        >
          {lastPos?.latitude && lastPos?.longitude && (
            <Marker coordinate={{ latitude: lastPos.latitude, longitude: lastPos.longitude }}>
              <Ionicons name="car" size={28} color="#007AFF" />
            </Marker>
          )}
        </MapView>
      </BottomSheetView>
    </BottomSheetModal>
    </>
  );
}

const styles = StyleSheet.create({
  floatingButton: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    backgroundColor: '#007AFF',
    borderRadius: 32,
    padding: 18,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    zIndex: 10,
  },
});
