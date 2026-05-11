import { useRouter } from "expo-router";
import React from "react";
import { Text, View, TouchableOpacity, StyleSheet } from "react-native";
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from "react-native-responsive-screen";
type FamilyGroupRowProps = {
  name: string;
  _id: string;
};

const FamilyGroupRow: React.FC<FamilyGroupRowProps> = ({
  name,
  _id,
}) => {
  const router = useRouter();
  return (
    <View style={styles.rowWrapper}>
      <View style={styles.row}>
        <TouchableOpacity
          onPress={() => router.push({ pathname: "/account/family/[_id]", params: { _id } })}
          activeOpacity={0.8}
          style={styles.nameContainer}
        >
          <Text style={styles.label} numberOfLines={2}>
            {name}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    fontSize: 16,
    fontWeight: "500",
    justifyContent: "center",
    textAlign: "center",
    alignSelf: "center"
  },
  rowWrapper: {
    paddingHorizontal: wp("4%"),
    marginVertical: hp("1%"),
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: hp("2.8%"),
    overflow: "hidden",
    backgroundColor: "#ffffff",
    minHeight: hp("6%"),
  },
  nameContainer: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 14,
    paddingHorizontal: 20,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default FamilyGroupRow;
