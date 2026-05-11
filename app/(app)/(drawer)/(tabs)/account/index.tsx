import React from "react";
import { View, StyleSheet, TouchableOpacity, Text } from "react-native";
import { useRouter } from "expo-router";
import Page from "@/components/ui/Page";
import AppHeader from "@/components/ui/AppHeader";
import { useFamilyGroups } from "@/services/family/groups";

export default function AccountScreen() {
  const router = useRouter();
  const { data, isLoading, isError, error, refetch } = useFamilyGroups();
  return (
    <>
      <AppHeader showMenu backgroundColor="rgb(56, 41, 58)" menuColor="white" />
      <View style={styles.root}>
        <Page backgroundColor="rgb(56, 41, 58)">
          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={[styles.primaryButton, { marginBottom: 24 }]}
              onPress={() => router.push(`/account/mytribu`)}
            >
              <Text style={styles.buttonText}>Mi Tribu</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.primaryButton, { marginBottom: 24 }]}
              onPress={() => router.push("/account/myaddresses")}
            >
              <Text style={styles.buttonText}>Mis Direcciones</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => router.push("/account/myavailability")}
            >
              <Text style={styles.buttonText}>Mi Disponibilidad</Text>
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
    backgroundColor: "rgb(78, 172, 248)",
    borderRadius: 40,
    height: 72,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    color: "#111",
    fontSize: 26,
    fontWeight: "600",
    textAlign: "center",
  },
});
