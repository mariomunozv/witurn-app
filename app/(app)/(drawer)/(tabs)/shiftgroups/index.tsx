import React, { useCallback, useMemo } from "react";
import { View, StyleSheet, TouchableOpacity, Text } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import Page from "@/components/ui/Page";
import AppHeader from "@/components/ui/AppHeader";
import { useGetShifts } from "@/services/shifts";
import { useShiftStore } from "@/stores/shift";
import { APP_FONT_MEDIUM } from "@/constants/Typography";

export default function ShiftsScreen() {
  const router = useRouter();
  const { data: shifts, refetch } = useGetShifts()
  const { ongoingShift, setOngoingShift } = useShiftStore()

  useFocusEffect(
    useCallback(() => {
      refetch()
    }, [refetch])
  )

  const fetchedOngoingShift = useMemo(() => {
    if (!Array.isArray(shifts)) return null

    return (
      shifts.find((shift: any) => shift?.status === "active") ??
      shifts.find((shift: any) => shift?.status === "in_progress") ??
      null
    )
  }, [shifts])

  const currentOngoingShift = ongoingShift ?? fetchedOngoingShift

  useFocusEffect(
    useCallback(() => {
      if (ongoingShift) return
      if (!fetchedOngoingShift) return

      setOngoingShift(fetchedOngoingShift)
    }, [fetchedOngoingShift, ongoingShift, setOngoingShift])
  )

  const isOngoingShiftDisabled = !currentOngoingShift
  
  return (
    <>
      <AppHeader showMenu />
      <View style={styles.root}>
        <Page backgroundColor="rgb(78, 172, 248)">
          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={[styles.primaryButton, { marginBottom: 24 }]}
              onPress={() => router.push("/shiftgroups/myshifts")}
            >
              <Text style={styles.buttonText}>Mis Turnos</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.primaryButton, { marginBottom: 24 }]}
              onPress={() => router.push("/shiftgroups/createshift")}
            >
              <Text style={styles.buttonText}>Crear Turno</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.primaryButton,
                isOngoingShiftDisabled && styles.primaryButtonDisabled,
              ]}
              disabled={isOngoingShiftDisabled}
              onPress={() => router.push("/shiftgroups/ongoingshift")}
            >
              <Text style={styles.buttonText}>Turno en Curso</Text>
            </TouchableOpacity>
          </View>
        </Page>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "rgb(56, 41, 58)" },
  buttonsContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  primaryButton: {
    backgroundColor: "rgb(64,46,67)",
    borderRadius: 40,
    height: 72,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  primaryButtonDisabled: {
    opacity: 0.45,
  },
  buttonText: {
    color: "#22B3FF",
    fontSize: 26,
    fontFamily: APP_FONT_MEDIUM,
    textAlign: "center",
  },
});
