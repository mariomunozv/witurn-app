import { useRef } from "react";
import { TouchableOpacity } from "react-native";
import { View, Text, StyleSheet } from "react-native";
import { useFamilyGroups } from "@/services/family/groups";
import FamilyGroupsList from "@/components/family/family-groups/FamilyGroupsList";
import React from "react";
import Page from "@/components/ui/Page";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import CreateFamilyGroupForm from "./groups/create";
import { useMe } from "@/services/users/users";
import AppHeader from "@/components/ui/AppHeader";
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from "react-native-responsive-screen";
import { AppPlusIcon } from "@/components/ui/icons/BrandIcons";

export default function FamilyDashboardScreen() {
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  useMe();

  const { data, isLoading, refetch } = useFamilyGroups();

  const tabBarHeight = useBottomTabBarHeight();
  const snapPoints = React.useMemo(() => ["60%", "90%"], []);

  const handleCloseModal = () => {
    bottomSheetRef.current?.close();
  };

  return (
    <>
      <AppHeader title="Mis Tribus" showBack showMenu showBottomDivider/>
      <Page>
        <View style={styles.container}>
          <FamilyGroupsList
            isLoading={isLoading}
            refetch={refetch}
            groups={data || []}
          />
          <TouchableOpacity
            onPress={() => {
              bottomSheetRef.current?.present();
            }}
            style={styles.fab}
          >
            <AppPlusIcon size={24} color="#fff" />
          </TouchableOpacity>
        </View>
        <BottomSheetModal
          ref={bottomSheetRef}
          snapPoints={snapPoints}
          bottomInset={tabBarHeight}
          enablePanDownToClose
          backgroundStyle={{ backgroundColor: 'rgb(241, 240, 241)' }}
          backdropComponent={(props) => <BottomSheetBackdrop {...props} />}
        >
          <BottomSheetView style={{ padding: 16 }}>
            <View style={{ alignItems: "center", marginBottom: 12 }}>
              <Text style={{ color: 'rgb(56, 41, 58)', fontSize: 18, fontWeight: "bold" }}>
                Crear grupo familiar
              </Text>
            </View>
            <CreateFamilyGroupForm
              refetch={refetch}
              closeModal={handleCloseModal}
            />
          </BottomSheetView>
        </BottomSheetModal>
      </Page>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: hp("0%") },
  fab: {
    position: "absolute",
    bottom: hp("-2%"),
    right: 20,
    backgroundColor: "#007AFF",
    borderRadius: 30,
    width: wp('15%'),
    height: hp('7%'),
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
  }
});
