import React, { useState, useRef, useMemo, useCallback, useEffect } from "react";
import {
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  Dimensions,
  View,
} from "react-native";
import { ScrollView, TextInput } from "react-native-gesture-handler";
import { useNavigation } from "@react-navigation/native";
import { useLocalSearchParams } from "expo-router";
import Toast from "react-native-toast-message";
import DropdownSelect from "react-native-input-select";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";

import Page from "@/components/ui/Page";
import BottomModal, { BottomModalRef } from "@/components/ui/BottomModal";
import PillInput from "@/components/ui/PillInput";
import ChildrenList from "@/components/childrens/ChildrenList";
import { ParentsList } from "@/components/family/parents/ParentsList";

import { useAuthStore } from "@/stores/authStore";
import { useUsers } from "@/services/users/users";
import { useShiftGroup } from "@/services/shift-groups/shiftGroups";
import { useFamilyGroup } from "@/services/family/groups";
import { useInviteUserToShiftGroup } from "@/services/shift-groups/invitations";
import { useAddMember } from "@/services/shift-groups/members";

import { isValidEmail } from "@/utils/validators";
import AppHeader from "@/components/ui/AppHeader";
import { AppPlusIcon } from "@/components/ui/icons/BrandIcons";

const ShiftGroup = () => {
  const { user } = useAuthStore();
  const { data: users } = useUsers();
  const { _id } = useLocalSearchParams();
  const id = Array.isArray(_id) ? _id[0] : _id;
  const { data, refetch } = useShiftGroup(id);
  const navigation = useNavigation();
  const inviteParentToshiftGroup = useInviteUserToShiftGroup();
  const addMember = useAddMember();
  // Get myFamilyGroup and familyGroupId for the authenticated user
  const myFamilyGroup = data?.familyGroups?.find((group: any) =>
    group.members?.some((member: any) => member.user?._id === user?._id)
  );
  const familyGroupId = myFamilyGroup?.familyGroupId;
  const { data: family } = useFamilyGroup(familyGroupId);

  const [expandedUsers, setExpandedUsers] = useState(true);
  const [expandedChildren, setExpandedChildren] = useState(true);
  const [inviteEmail, setInviteEmail] = useState("");
  // Estado para guardar los niños seleccionados
  const [memeberSelected, setMemberSelected] = useState<string[]>([]);
  const [addressByChild, setAddressByChild] = useState<{
    [key: string]: string;
  }>({});

  const handleChangeMemberSelected = useCallback((val: string[]) => {
    setMemberSelected(val);
  }, []);

  const handleAddressChange = useCallback(
    (childId: string, address: string) => {
      setAddressByChild((prev) => ({ ...prev, [childId]: address }));
    },
    []
  );

  const dropdownOptionsChildren = useMemo(() => {
    return (
      family?.children
        ?.filter(
          (child: any) =>
            !data?.familyGroups?.some((group: any) =>
              group.children?.some(
                (gChild: any) => gChild.child._id === child._id
              )
            )
        )
        .map((child: any) => ({
          label: child.firstName + " " + child.lastName,
          value: child._id,
        })) || []
    );
  }, [family?.children, data?.familyGroups]);

  const dropdownOptionsParents = useMemo(() => {
    return (
      family?.users
        ?.filter(
          (user: any) =>
            !data?.familyGroups?.some((group: any) =>
              group.members?.some((member: any) => member.user._id === user._id)
            )
        )
        .map((user: any) => ({
          label: `${user.firstName} ${user.lastName}`,
          value: user._id,
        })) || []
    );
  }, [family?.users, data?.familyGroups]);

  const addParentRef = useRef<BottomModalRef>(null);
  const inviteParentRef = useRef<BottomModalRef>(null);
  const addChildRef = useRef<BottomModalRef>(null);

  const handleCloseInviteParentModal = () => {
    addParentRef.current?.close();
  };
  const handleAddMember = async (isChild: boolean) => {
    if (!id) return;
    if (isChild) {
      // Filter dropdownOptionsChildren to those with a non-empty address from addressByChild
      const selectedChildren = dropdownOptionsChildren.filter(
        (item: any) =>
          !!addressByChild[item.value] &&
          addressByChild[item.value].trim().length > 0
      );
      const successList: string[] = [];
      const errorList: string[] = [];
      // For each, perform addMember.mutate and await all
      await Promise.all(
        selectedChildren.map((item: any) => {
          const address = addressByChild[item.value].trim();

          return new Promise<void>((resolve) => {
            addMember.mutate(
              {
                shiftGroupId: id,
                familyGroupId,
                memberType: "child",
                memberId: item.value,
                defaultAddress: address,
                address: {
                  monday: address,
                  tuesday: address,
                  wednesday: address,
                  thursday: address,
                  friday: address,
                  saturday: address,
                  sunday: address,
                },
              },
              {
                onSuccess: () => {
                  successList.push(item.value);
                  addChildRef.current?.close();
                  refetch();
                  resolve();
                },
                onError: (error) => {
                  errorList.push(item.value);
                  resolve();
                },
              }
            );
          });
        })
      );
      // After all done
      if (errorList.length === 0) {
        Toast.show({
          type: "success",
          text1: "Niños agregados correctamente",
          visibilityTime: 5000,
        });
      } else if (successList.length > 0 && errorList.length > 0) {
        Toast.show({
          type: "info",
          text1: "Algunos niños fueron agregados, otros fallaron",
          visibilityTime: 5000,
        });
      } else if (successList.length === 0) {
        Toast.show({
          type: "error",
          text1: "Error al agregar niños",
          visibilityTime: 5000,
        });
      }
      // Always log errorList
      // If at least one success: clear addresses (modal already closed above)
      if (successList.length > 0) {
        setAddressByChild({});
      }
    } else {
      const successList: string[] = [];
      const errorList: string[] = [];
      memeberSelected.forEach((childId) => {
        addMember.mutate(
          {
            shiftGroupId: id,
            familyGroupId,
            memberType: "user",
            memberId: childId,
          },
          {
            onSuccess: () => {
              successList.push(childId);
              Toast.show({
                type: "success",
                text1: `Apoderado agregado correctamente`,
                visibilityTime: 5000,
              });
              addParentRef.current?.close();
              refetch();
            },
            onError: (error) => {
              errorList.push(childId);
              Toast.show({
                type: "error",
                text1: `Error al agregar Apoderado`,
                visibilityTime: 5000,
              });
            },
          }
        );
      });
    }
  };

  return (
    <>
    <AppHeader title="Grupo Turno" subtitle={data?.name} showBack showMenu showBottomDivider/>
    <Page>
      <ScrollView
        style={{ height: "100%" }}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <TouchableOpacity
          onPress={() => setExpandedUsers(!expandedUsers)}
          style={styles.toggle}
          activeOpacity={0.8}
        >
          <View style={styles.toggleContent}>
            <Text style={styles.toggleText}>Sherpas</Text>
            {data?.createdByUserId === user?._id && (
              <Pressable
                hitSlop={10}
                onPress={(event) => {
                  event.stopPropagation();
                  addParentRef.current?.present();
                }}
              >
                <AppPlusIcon size={20} color="#555" />
              </Pressable>
            )}
          </View>
        </TouchableOpacity>

        {expandedUsers && (
          <View style={styles.listContainer}>
            <ParentsList
              originType="shiftGroup"
              shiftGroup={id}
              refetch={refetch}
              parents={
                data?.familyGroups?.flatMap(
                  (group: any) =>
                    group.members?.map((member: { user: any }) => {
                      return {
                        ...member,
                        familyGroupId: group.familyGroupId,
                        firstName: member.user.firstName,
                        lastName: member.user.lastName,
                        phone: member.user.phone,
                        photoUrl: member.user.photoUrl,
                        username: member.user.username,
                        identificationNumber: member.user.identificationNumber,
                        _id: member.user._id,
                      };
                    }) || []
                ) || []
              }
              deletable
              footer={
                <>
                  <TouchableOpacity
                    style={[styles.toggle, styles.addButton]}
                    onPress={() => addParentRef.current?.present()}
                  >
                    <Text style={[styles.toggleText, styles.addButtonText]}>
                      Agregar apoderado
                    </Text>
                  </TouchableOpacity>
                  {data?.createdByUserId &&
                    user?._id &&
                    data.createdByUserId === user._id && (
                      <TouchableOpacity
                        style={[styles.toggle, styles.addButton]}
                        onPress={() => inviteParentRef.current?.present()}
                      >
                        <Text style={[styles.toggleText, styles.addButtonText]}>
                          Invitar apoderado
                        </Text>
                      </TouchableOpacity>
                    )}
                </>
              }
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
              <Pressable
                hitSlop={10}
                onPress={(event) => {
                  event.stopPropagation();
                  addChildRef.current?.present();
                }}
              >
                <AppPlusIcon size={20} color="#555" />
              </Pressable>
            )}
          </View>
        </TouchableOpacity>

        {expandedChildren && (
          <View style={styles.listContainer}>
            <ChildrenList
              refetch={refetch}
              originType="shiftGroup"
              data={
                data?.familyGroups?.flatMap(
                  (group: any) =>
                    group.children?.map((child: { child: any }) => ({
                      ...child,
                      _id: child.child._id,
                      shiftGroup: id,
                      familyGroupId: group.familyGroupId,
                      firstName: child.child.firstName,
                      lastName: child.child.lastName,
                      birthDate:
                        child.child.birthDate || new Date().toISOString(),
                      schoolYear: child.child.schoolYear || "N/A",
                      photoUrl: child.child.photoUrl,
                    })) || []
                ) || []
              }
              deletable
            />
          </View>
        )}

        <BottomModal ref={inviteParentRef} title="Invitar apoderado">
          <View style={{ gap: 8 }}>
            <PillInput
              value={inviteEmail}
              onChangeText={(text) => setInviteEmail(text.toLowerCase())}
              placeholder="Email del usuario a agregar"
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <TouchableOpacity
              style={[styles.toggle, styles.addButton]}
              onPress={() => {
                if (!isValidEmail(inviteEmail)) {
                  Toast.show({
                    type: "error",
                    text1: "Por favor ingresa un email válido",
                    visibilityTime: 5000,
                  });
                  return;
                }

                const foundUser = users?.data?.results?.find(
                  (user: any) =>
                    user.username.toLowerCase() === inviteEmail.toLowerCase()
                );

                if (!foundUser) {
                  Toast.show({
                    type: "error",
                    text1: "Apoderado no encontrado",
                    visibilityTime: 5000,
                  });
                  return;
                }

                inviteParentToshiftGroup.mutate(
                  { shiftGroupId: id as string, userId: foundUser._id },
                  {
                    onSuccess: () => {
                      Toast.show({
                        type: "success",
                        text1: "Apoderado invitado",
                        visibilityTime: 5000,
                      });
                      refetch();
                      handleCloseInviteParentModal();
                    },
                    onError: (error) => {
                      Toast.show({
                        type: "error",
                        text1: "Error al agregar apoderado",
                        visibilityTime: 5000,
                      });
                      handleCloseInviteParentModal();
                    },
                  }
                );
              }}
            >
              <Text style={[styles.toggleText, styles.addButtonText]}>
                Invitar
              </Text>
            </TouchableOpacity>
          </View>
        </BottomModal>
        <BottomModal ref={addChildRef} title="Agregar niño">
          <ScrollView
            keyboardShouldPersistTaps="handled"
            style={{ maxHeight: Dimensions.get("window").height * 0.75 }}
            contentContainerStyle={{
              paddingHorizontal: 10,
              paddingTop: 4,
              paddingBottom: 140,
            }}
          >
            <Text
              style={{
                fontSize: hp(2),
                color: 'rgb(56, 41, 58)',
                paddingBottom: 10,
                textAlign: "center",
              }}
            >
              Los niños que cuenten con una direccion valida pueden ser
              agregados al grupo turno.
            </Text>
            {dropdownOptionsChildren.length === 0 ? (
              <Text
                style={{ padding: 10, color: "white", textAlign: "center" }}
              >
                Sin opciones disponibles
              </Text>
            ) : (
              dropdownOptionsChildren.map((item: any) => {
                const address = addressByChild[item.value]?.trim() || "";
                // A child is selected if its address is non-empty
                return (
                  <View
                    key={item.value}
                    style={{
                      flexDirection: "column",
                      alignItems: "flex-start",
                      paddingVertical: 6,
                      paddingHorizontal: 10,
                      width: "100%",
                    }}
                  >
                    <Text style={{ color: 'rgb(56, 41, 58)', marginBottom: hp(1) }}>
                      {item.label}
                    </Text>
                    <PillInput
                      placeholder="Dirección"
                      placeholderTextColor="#888"
                      value={addressByChild[item.value] || ""}
                      onChangeText={(text) =>
                        handleAddressChange(item.value, text)
                      }
                      multiline
                      style={{ textAlign: "left", fontSize: hp(1.5) }}
                    />
                  </View>
                );
              })
            )}
            <TouchableOpacity
              style={[
                styles.addChildrenButton,
                Object.values(addressByChild).filter(
                  (addr) => !!addr && addr.trim().length > 0
                ).length === 0 && { opacity: 0.5 },
              ]}
              onPress={() => handleAddMember(true)}
              disabled={
                Object.values(addressByChild).filter(
                  (addr) => !!addr && addr.trim().length > 0
                ).length === 0
              }
            >
              <Text style={styles.addChildrenButtonText}>
                Agregar niños
              </Text>
            </TouchableOpacity>
            <View style={{ height: 40 }} />
          </ScrollView>
        </BottomModal>
        <BottomModal ref={addParentRef} title="Agregar apoderado">
          <View>
            {dropdownOptionsParents.length === 0 ? (
              <Text
                style={{ padding: 10, color: "white", textAlign: "center" }}
              >
                Sin opciones disponibles
              </Text>
            ) : (
              <DropdownSelect
                options={dropdownOptionsParents}
                isMultiple
                selectedValue={memeberSelected}
                onValueChange={(value: any) =>
                  handleChangeMemberSelected(value)
                }
                placeholder="Selecciona apoderados para agregar"
              />
            )}
            <TouchableOpacity
              style={[
                styles.toggle,
                styles.addButton,
                dropdownOptionsParents.length === 0 && { opacity: 0.5 },
              ]}
              onPress={() => handleAddMember(false)}
              disabled={dropdownOptionsParents.length === 0}
            >
              <Text style={[styles.toggleText, styles.addButtonText]}>
                Agregar apoderados
              </Text>
            </TouchableOpacity>
          </View>
        </BottomModal>
      </ScrollView>
    </Page>
    </>
  );
};

export default ShiftGroup;

const styles = StyleSheet.create({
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
  addButton: {
    backgroundColor: "#4CAF50", // green tone
    marginTop: 12,
  },
  addButtonText: {
    color: 'rgb(241, 240, 241)',
    fontWeight: "bold",
  },
  addChildrenButton: {
    marginTop: 12,
    alignSelf: "center",
    width: wp("85%"),
    backgroundColor: 'rgb(56, 41, 58)',
    borderRadius: hp("4%"),
    paddingVertical: hp("1.9%"),
    justifyContent: "center",
    alignItems: "center",
  },
  addChildrenButtonText: {
    fontSize: hp("2%"),
    fontWeight: "500",
    color: 'rgb(78, 173, 249)',
  },
  listContainer: {
    width: "94%",
    alignSelf: "center",
  },
});
