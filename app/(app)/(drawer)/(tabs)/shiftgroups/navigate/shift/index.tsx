import React, { useEffect, useMemo } from "react";
import * as Location from "expo-location";
import { View, TouchableOpacity, StyleSheet, Text } from "react-native";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import ShiftList from "./list";
import ShiftMap from "./map";
import Page from "@/components/ui/Page";
import { useShiftStore } from "@/stores/shift";
import { useUpdateLastPosition } from "@/services/shifts";
import AppHeader from "@/components/ui/AppHeader";

const ShiftScreen: React.FC = () => {
  const viewMode = "list";
  const { ongoingShift, actionType } = useShiftStore();
  const updateLastPosition = useUpdateLastPosition();

  const subtitle = useMemo(() => {
    if (actionType === "pickup") return "Recolectar estudiantes";
    if (actionType === "dropoff") return "Dejar en colegio";
    return "";
  }, [actionType]);

  // useEffect(() => {
  //   if (!ongoingShift?._id) return;
  //   const intervalId = setInterval(() => {
  //     (async () => {
  //       try {
  //         // Ensure permission (Expo Go / iOS)
  //         const { status } = await Location.getForegroundPermissionsAsync();
  //         if (status !== "granted") {
  //           const req = await Location.requestForegroundPermissionsAsync();
  //           if (req.status !== "granted") {
  //             return;
  //           }
  //         }

  //         const pos = await Location.getCurrentPositionAsync({
  //           accuracy: Location.Accuracy.Balanced,
  //           mayShowUserSettingsDialog: true,
  //         });

  //         updateLastPosition.mutate(
  //           {
  //             id: ongoingShift._id,
  //             latitude: pos.coords.latitude,
  //             longitude: pos.coords.longitude,
  //           },
  //           {
  //             onSuccess: () => {
  //               Toast.show({
  //                 type: "success",
  //                 text1: "Ubicación actualizada",
  //                 text2: "Tu posición ha sido actualizada correctamente.",
  //               });
  //             },
  //             onError: () => {
  //               Toast.show({
  //                 type: "error",
  //                 text1: "Error al actualizar ubicación",
  //                 text2:
  //                   "No se pudo actualizar tu posición. Intenta nuevamente.",
  //               });
  //             },
  //           }
  //         );
  //       } catch {
  //       }
  //     })();
  //   }, 60000);
  //   return () => clearInterval(intervalId);
  // }, [ongoingShift?._id, updateLastPosition]);

  const toggleViewMode = () => {
    //setViewMode((prev) => (prev === "list" ? "map" : "list"));
  };

  // useLayoutEffect(() => {
  //   navigation.setOptions({
  //     headerRight: () => (
  //       <TouchableOpacity style={styles.toggleButton} onPress={toggleViewMode}>
  //         <Ionicons
  //           name={viewMode === 'list' ? 'planet-outline' : 'list-outline'}
  //           size={wp('6%')}
  //           color="#fff"
  //         />
  //       </TouchableOpacity>
  //     ),
  //   });
  //   // Only depend on viewMode so button text updates
  // }, [navigation, viewMode]);

  return (
    <>
      <AppHeader
        title="Turno en Curso"
        subtitle={subtitle}
        showBack
        showBottomDivider
        showMenu
      />
      <Page>
        {!ongoingShift?._id ? (
          <View style={styles.emptyStateContainer}>
            <Text style={styles.emptyStateText}>No hay turnos en curso</Text>
          </View>
        ) : viewMode === "list" ? (
          <ShiftList />
        ) : (
          <ShiftMap />
        )}
      </Page>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  toggleButton: {
    backgroundColor: "#007AFF",
    paddingVertical: hp("1%"),
    paddingHorizontal: wp("5%"),
    borderRadius: 20,
  },
  toggleButtonText: {
    color: "#fff",
    fontSize: wp("4%"),
    fontWeight: "600",
  },
  emptyStateContainer: {
    paddingHorizontal: wp("5%"),
    paddingVertical: hp("1.5%"),
    justifyContent: "center",
    alignItems: "center",
  },
  emptyStateText: {
    fontSize: wp("5%"),
    fontWeight: "600",
    color: "rgb(56,41,58)",
    textAlign: "center",
  },
});

export default ShiftScreen;
