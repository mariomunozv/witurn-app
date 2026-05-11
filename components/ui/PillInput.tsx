import React from "react";
import { TextInput, StyleSheet, TextInputProps, View } from "react-native";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";

const PillInput: React.FC<TextInputProps> = (props) => {
  return (
    <View style={styles.wrapper}>
      <TextInput
        {...props}
        placeholderTextColor="rgba(56,41,58,0.4)"
        style={[styles.input, props.style]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    alignItems: "center",
    marginBottom: hp("2%"),
  },
  input: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: hp("4%"),
    paddingVertical: hp("1.9%"),
    paddingHorizontal: wp("6%"),
    textAlign: "center",
    fontSize: hp("2.1%"),
    fontFamily: "Roobert-Medium",
    color: "rgb(56,41,58)",
    // sombra suave tipo diseño
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
});

export default PillInput;
