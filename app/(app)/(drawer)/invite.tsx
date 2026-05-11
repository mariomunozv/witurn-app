import React, { useMemo, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { router } from "expo-router";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";

import Page from "@/components/ui/Page";
import AppHeader from "@/components/ui/AppHeader";
import PillInput from "@/components/ui/PillInput";

export default function InviteScreen() {
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");

  const canSubmit = useMemo(() => {
    const hasEmail = email.trim().length > 0;
    const hasMobile = mobile.trim().length > 0;
    return hasEmail || hasMobile;
  }, [email, mobile]);

  const onSubmit = () => {
    // UI-only mock: you can wire this to your API later.
    // Keep behaviour simple for now.
    router.back();
  };

  return (
    <Page>
      <AppHeader
        title="Invita a un amigo"
        showBack
        showMenu={false}
        titleStyle={styles.title}
      />
      <View style={styles.container}>
        <View style={styles.titleBlock}>
          <View style={styles.divider} />

          <Text style={styles.description}>
            Invita a otras familias a unirse a Witurn y{"\n"}
            hagan juntos los trayectos más fáciles,{"\n"}
            seguros y sostenibles.
          </Text>
        </View>

        <View style={styles.form}>
          <PillInput
            placeholder="Email"
            value={email}
            onChangeText={(t) => setEmail(t.toLowerCase())}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Text style={styles.orText}>o</Text>

          <PillInput
            placeholder="Teléfono Móvil"
            value={mobile}
            onChangeText={setMobile}
            keyboardType="phone-pad"
          />
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onSubmit}
          disabled={!canSubmit}
          style={[styles.primaryButton, !canSubmit && { opacity: 0.5 }]}
        >
          <Text style={styles.primaryButtonText}>Enviar Invitación</Text>
        </TouchableOpacity>

        <View style={styles.adContainer}>
          <Text style={styles.adText}>PUBLICIDAD</Text>
        </View>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: wp("6%"),
    paddingTop: -hp("2%"),
  },

  titleBlock: {
    marginTop: hp("1%"),
  },

  title: {
    fontSize: hp("3%"),
    fontFamily: "Roobert-SemiBold",
    color: "rgb(56,41,58)",
  },

  divider: {
    height: 2,
    backgroundColor: "rgba(56,41,58,0.25)",
    width: "100%",
  },

  description: {
    marginTop: hp("2%"),
    fontSize: hp("2.05%"),
    fontFamily: "Roobert-Medium",
    color: "rgb(56,41,58)",
    lineHeight: hp("2.7%"),
  },

  form: {
    marginTop: hp("4%"),
    width: "100%",
    alignSelf: "center",
  },

  orText: {
    textAlign: "center",
    marginVertical: hp("1%"),
    fontSize: hp("2.1%"),
    fontFamily: "Roobert-Medium",
    color: "rgb(56,41,58)",
    opacity: 0.8,
  },

  primaryButton: {
    marginTop: hp("5%"),
    alignSelf: "center",
    width: wp("88%"),
    backgroundColor: "rgb(56, 41, 58)",
    borderRadius: hp("5%"),
    paddingVertical: hp("2.1%"),
    justifyContent: "center",
    alignItems: "center",
  },

  primaryButtonText: {
    fontSize: hp("2.15%"),
    fontFamily: "Roobert-Medium",
    color: "rgb(78, 173, 249)",
  },

  adContainer: {
    marginTop: hp("4%"),
    alignSelf: "center",
    width: wp("88%"),
    height: hp("16%"),
    borderRadius: hp("1.5%"),
    backgroundColor: "rgba(255,255,255,0.6)",
    borderWidth: 1,
    borderColor: "rgba(56,41,58,0.12)",
    justifyContent: "center",
    alignItems: "center",
  },

  adText: {
    fontSize: hp("2%"),
    fontFamily: "Roobert-Medium",
    color: "rgba(56,41,58,0.25)",
    letterSpacing: 1,
  },
});
