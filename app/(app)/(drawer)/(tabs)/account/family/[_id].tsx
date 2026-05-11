import React, { useState, useRef } from "react";
import Toast from "react-native-toast-message";
import { useNavigation } from "@react-navigation/native";
import { useLayoutEffect } from "react";
import { BottomSheetView } from "@gorhom/bottom-sheet";
import BottomModal, { BottomModalRef } from "@/components/ui/BottomModal";
import {
  Text,
  StyleSheet,
  TouchableOpacity,
  View,
  TextInput,
} from "react-native";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { useLocalSearchParams } from "expo-router";
import { useFamilyGroup } from "@/services/family/groups";
import ChildrenList from "@/components/childrens/ChildrenList";
import Page from "@/components/ui/Page";
import UpdateFamilyGroupForm from "./groups/update";
import { useUsers } from "@/services/users/users";
import { useInviteParentToFamily } from "@/services/family/parent";
import { useAuthStore } from "@/stores/authStore";
import { isValidEmail } from "@/utils/validators";
import { ParentsList } from "@/components/family/parents/ParentsList";
import AppHeader from "@/components/ui/AppHeader";
import { AppPlusIcon } from "@/components/ui/icons/BrandIcons";

const FamilyGroupScreen = () => {
  const { _id } = useLocalSearchParams();
  const { user } = useAuthStore();
  const inviteParent = useInviteParentToFamily();
  const id = (Array.isArray(_id) ? _id[0] : _id)
    ?.replace("[", "")
    .replace("]", "");
  const { data, refetch, isError, isRefetching } = useFamilyGroup(id);
  const navigation = useNavigation();
  const [expandedUsers, setExpandedUsers] = useState(true);
  const [expandedChildren, setExpandedChildren] = useState(true);
  const [inviteEmail, setInviteEmail] = useState("");
  const { data: users } = useUsers();

  const bottomSheetRef = useRef<BottomModalRef>(null);
  const addParentRef = useRef<BottomModalRef>(null);
  const handleCloseAddParentModal = () => {
    addParentRef.current?.close();
  };

  const handleCloseModal = () => {
    bottomSheetRef.current?.close();
  };

  const addParent = () => {
    if (!isValidEmail(inviteEmail)) {
      alert("Por favor ingresa un email válido");
      return;
    }
    const foundUser = users?.data?.results?.find(
      (user: any) => user.username.toLowerCase() === inviteEmail.toLowerCase()
    );
    if (!foundUser) {
      alert("El usuario no existe");
      return;
    }

    inviteParent.mutate(
      { familyGroupId: id as string, userId: foundUser._id },
      {
        onSuccess: () => {
          Toast.show({
            type: "success",
            text1: "Apoderado agregado",
            visibilityTime: 5000,
          });
          refetch();
          handleCloseAddParentModal();
        },
      }
    );
  };

  // if (!user) {
  //   return (
  //     <Page>
  //       <Text style={{ color: "white", textAlign: "center", marginTop: 20 }}>
  //         No hay usuario autenticado.
  //       </Text>
  //     </Page>
  //   );
  // }

  return (
    <View style={{ flex: 1, backgroundColor: "#F1F0F1" }}>
      <AppHeader
        variant="screen"
        //title={`Mi tribu: ${data?.name}`}
        title="Mi tribu"
        titleStyle={{ fontSize: hp('2%')}}
        showBack
        showMenu
        showBottomDivider
      />
      <Page>
        <View style={styles.container}>
          <TouchableOpacity
            onPress={() => setExpandedUsers(!expandedUsers)}
            style={styles.toggle}
            activeOpacity={0.8}
          >
            <View style={styles.toggleContent}>
              <Text style={styles.toggleText}>Sherpas</Text>
              {data?.createdByUserId === user?._id && (
                <TouchableOpacity
                  onPress={() => addParentRef.current?.present()}
                >
                  <AppPlusIcon size={20} color="#555" />
                </TouchableOpacity>
              )}
            </View>
          </TouchableOpacity>
          {expandedUsers && (
            <View style={styles.listContainer}>
              <ParentsList
                parents={
                  data?.users?.map((user: any) => {
                    return { ...user, familyGroupId: id };
                  }) || []
                }
                deletable={data?.createdByUserId === user?._id}
                refetch={refetch}
                originType="familyGroup"
              />
            </View>
          )}
          <TouchableOpacity
            onPress={() => setExpandedChildren(!expandedChildren)}
            style={styles.toggle}
            activeOpacity={0.8}
          >
            <View style={styles.toggleContent}>
              <Text style={styles.toggleText}>Nomadas</Text>
              {data?.createdByUserId === user?._id && (
                <TouchableOpacity
                  onPress={() => bottomSheetRef.current?.present()}
                >
                  <AppPlusIcon size={20} color="#555" />
                </TouchableOpacity>
              )}
            </View>
          </TouchableOpacity>
          {expandedChildren && (
            <View style={styles.listContainer}>
              <ChildrenList
                key={data?.childrenIds?.join("-")}
                data={
                  data?.children?.map((child: any) => {
                    return { ...child, familyGroupId: id };
                  }) || []
                }
                deletable={data?.createdByUserId === user?._id}
                familyGroupId={id}
                refetch={refetch}
                originType="familyGroup"
              />
            </View>
          )}
        </View>
        {isRefetching ? (
          <Text>Cargando...</Text>
        ) : (
          <BottomModal title="Agregar niño" ref={bottomSheetRef}>
            {data ? (
              <UpdateFamilyGroupForm
                familyGroup={data}
                refetch={refetch}
                closeModal={handleCloseModal}
              />
            ) : null}
          </BottomModal>
        )}

        {/* Agregar apoderado modal  */}
        <BottomModal title="Agregar apoderado" ref={addParentRef}>
          <View style={{ gap: 8 }}>
            <TextInput
              value={inviteEmail}
              onChangeText={(text) => setInviteEmail(text.toLowerCase())}
              placeholder="Email del usuario a agregar"
              placeholderTextColor="#ccc"
              style={{
                backgroundColor: "#1e1e1e",
                color: "white",
                padding: 10,
                borderRadius: 8,
              }}
            />
            <TouchableOpacity
              style={[styles.toggle, styles.addButton]}
              onPress={addParent}
            >
              <Text style={[styles.toggleText, styles.addButtonText]}>
                Agregar Apoderado
              </Text>
            </TouchableOpacity>
          </View>
        </BottomModal>
      </Page>
    </View>
  );
};

export default FamilyGroupScreen;

const styles = StyleSheet.create({
  container: {
    padding: 4,
    alignItems: "center",
    backgroundColor: "rgb(241,240,241)",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 5,
  },
  id: {
    fontSize: 16,
    color: "#444",
  },
  toggle: {
    marginVertical: hp("1.2%"),
    paddingHorizontal: wp("4%"),
    backgroundColor: "#ffffff",
    borderRadius: hp("2.8%"),
    width: wp("85%"),
    height: hp("6%"),
    alignSelf: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  toggleContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  toggleText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  item: {
    paddingVertical: 8,
    fontSize: 14,
    color: "#FFF",
  },
  addButton: {
    backgroundColor: "#4CAF50", // green tone
    marginTop: 6,
  },
  addButtonText: {
    color: "white",
    fontWeight: "bold",
  },
  listContainer: {
    width: "100%",
  },
});
