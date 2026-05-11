import React, { useEffect, useState, useRef } from "react";
import {
  FlatList,
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Switch,
  Alert,
  TextInput,
  Button,
  Platform,
  ScrollView,
  Animated,
  RefreshControl,
} from "react-native";
import Toast from "react-native-toast-message";
import { Ionicons } from "@expo/vector-icons";
import { differenceInYears, parseISO } from "date-fns";
import {
  useDeactivateMember,
  useEditMember,
  useRemoveMember,
} from "@/services/shift-groups/members";
import { useDeleteChild } from "@/services/family/childrens";
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import DateTimePicker from "@react-native-community/datetimepicker";
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { AppEyeIcon, AppPenIcon } from "@/components/ui/icons/BrandIcons";
import EmptyList from "@/components/ui/EmptyList";

const ChildrenList: React.FC<ChildrenListProps> = ({
  data,
  footer,
  observable = false,
  editable = false,
  deletable = false,
  refetch,
  originType,
}) => {
  const deleteChild = useDeleteChild();
  const editChild = useEditMember();
  const deactivateChild = useDeactivateMember();
  const removeChild = useRemoveMember();
  const tabBarHeight = useBottomTabBarHeight();
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [isChildActive, setIsChildActive] = useState(true); // Placeholder state for child active status
  const modalRef = useRef<BottomSheetModal>(null);
  const editModalRef = useRef<BottomSheetModal>(null);
  // Remove editAddressesModalRef, now using sheetView
  const [addresses, setAddresses] = useState({
    monday: "",
    tuesday: "",
    wednesday: "",
    thursday: "",
    friday: "",
    saturday: "",
    sunday: "",
  });
  // Remove openAddressesAfterClose and related logic
  // Manage which content to show in the modal
  const [sheetView, setSheetView] = useState<"menu" | "addresses">("menu");
  // Form state for edit modal
  const [child, setChild] = useState({
    firstName: "",
    lastName: "",
    schoolYear: "",
    phone: "",
    addressName: "",
    birthDate: "",
  });
  const [groupData, setGroupData] = useState({
    name: "",
  });
  const [expandedChildId, setExpandedChildId] = useState<string | null>(null);

  useEffect(() => {
    if (selectedChild) {
      setChild({
        firstName: selectedChild.firstName || "",
        lastName: selectedChild.lastName || "",
        schoolYear: selectedChild.schoolYear || "",
        phone: selectedChild.phone || "",
        addressName: selectedChild.addressName || "",
        birthDate: selectedChild.birthDate || "",
      });
      setGroupData({
        name: selectedChild.groupName || "",
      });
      setAddresses({
        monday: (selectedChild as any)?.address?.monday ?? "",
        tuesday: (selectedChild as any)?.address?.tuesday ?? "",
        wednesday: (selectedChild as any)?.address?.wednesday ?? "",
        thursday: (selectedChild as any)?.address?.thursday ?? "",
        friday: (selectedChild as any)?.address?.friday ?? "",
        saturday: (selectedChild as any)?.address?.saturday ?? "",
        sunday: (selectedChild as any)?.address?.sunday ?? "",
      });
    }
  }, [selectedChild]);

  // Dynamically build modalOptions based on originType
  const modalOptions = [];
  if (originType === "shiftGroup") {
    modalOptions.push({ key: "deactivate", type: "component" });
  }
  modalOptions.push({
    key: "edit_addresses",
    label: "Editar direcciones",
    type: "edit_addresses",
  });
  modalOptions.push({ key: "delete", label: "Eliminar niño", type: "delete" });
  //modalOptions.unshift({ key: 'edit', label: 'Editar niño', type: 'edit' });

  const handleSubmit = () => {
    editModalRef.current?.dismiss();
  };

  const renderModalOption = ({ item }: { item: any }) => {
    if (
      item.type === "component" &&
      item.key === "deactivate" &&
      originType === "shiftGroup"
    ) {
      return (
        <View
          style={{
            backgroundColor: "#333",
            borderRadius: 8,
            marginTop: 12,
            marginHorizontal: 20,
            paddingVertical: 10,
            paddingHorizontal: 16,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 15 }}>
            Desactivar niño
          </Text>
          <Switch
            value={!isChildActive}
            onValueChange={onToggleChildActive}
            trackColor={{ false: "#767577", true: "#81b0ff" }}
            thumbColor={!isChildActive ? "#f44336" : "#f4f3f4"}
            style={{ transform: [{ scale: 0.85 }] }}
          />
        </View>
      );
    }

    if (item.type === "edit_addresses") {
      return (
        <TouchableOpacity
          onPress={() => {
            setSheetView("addresses");
            modalRef.current?.snapToIndex(0);
          }}
          style={{
            backgroundColor: "#333",
            borderRadius: 8,
            marginTop: 12,
            marginHorizontal: 20,
            paddingVertical: 10,
            paddingHorizontal: 16,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 15 }}>
            {item.label}
          </Text>
          <Ionicons name="map" size={22} color="#4caf50" />
        </TouchableOpacity>
      );
    }

    if (item.type === "edit") {
      return (
        <TouchableOpacity
          onPress={() => {
            // Cierra el modal de opciones y luego abre el de edición
            modalRef.current?.dismiss();
            setTimeout(() => {
              editModalRef.current?.present();
            }, 300);
          }}
          style={{
            backgroundColor: "#333",
            borderRadius: 8,
            marginTop: 12,
            marginHorizontal: 20,
            paddingVertical: 10,
            paddingHorizontal: 16,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 15 }}>
            {item.label}
          </Text>
          <Ionicons name="pencil" size={24} color="#4caf50" />
        </TouchableOpacity>
      );
    }

    if (item.type === "delete") {
      return (
        <TouchableOpacity
          onPress={() => {
            Alert.alert(
              "Confirmar eliminación",
              "¿Estás seguro de que quieres eliminar este niño?",
              [
                { text: "Cancelar", style: "cancel" },
                {
                  text: "Eliminar",
                  style: "destructive",
                  onPress: () => {
                    if (!selectedChild?._id || !selectedChild?.familyGroupId)
                      return;

                    if (originType === "shiftGroup") {
                      removeChild.mutate(
                        {
                          shiftGroupId: selectedChild.shiftGroup ?? "",
                          familyGroupId: selectedChild.familyGroupId,
                          memberType: "child",
                          memberId: selectedChild._id,
                        },
                        {
                          onError: () => {},
                        }
                      );
                    } else {
                      deleteChild.mutate(
                        {
                          childId: selectedChild._id,
                          familyGroupId: selectedChild.familyGroupId,
                        },
                        {
                          onError: () => {},
                        }
                      );
                    }

                    if (refetch) refetch();
                  },
                },
              ]
            );
          }}
          style={{
            backgroundColor: "#333",
            borderRadius: 8,
            marginTop: 12,
            marginHorizontal: 20,
            paddingVertical: 10,
            paddingHorizontal: 16,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 15 }}>
            {item.label}
          </Text>
          <Ionicons name="trash" size={24} color="#f44336" />
        </TouchableOpacity>
      );
    }

    return null;
  };

  useEffect(() => {
    if (removeChild.isSuccess || deleteChild.isSuccess) {
      Toast.show({
        type: "success",
        text1: "Éxito",
        text2: "Niño eliminado correctamente",
      });
      modalRef.current?.dismiss();
      setSelectedChild(null);
      refetch?.();
    }
  }, [removeChild.isSuccess, deleteChild.isSuccess]);

  const onToggleChildActive = () => {
    if (
      !selectedChild?._id ||
      !selectedChild?.familyGroupId ||
      !selectedChild?.shiftGroup
    )
      return;

    const newValue = !isChildActive;
    setIsChildActive(newValue);

    deactivateChild.mutate(
      {
        shiftGroupId: selectedChild?.shiftGroup,
        familyGroupId: selectedChild.familyGroupId,
        memberType: "child",
        memberId: selectedChild._id,
      },
      {
        onSuccess: () => {
          Toast.show({
            type: "success",
            text1: "Éxito",
            text2: "Niño desactivado correctamente",
          });
          modalRef.current?.dismiss();
          setSelectedChild(null);
          refetch?.();
        },
        onError: () => {
          Toast.show({
            type: "error",
            text1: "Error",
            text2: "No se pudo desactivar el niño",
          });
        },
      }
    );
  };

  const childRow = ({ item }: { item: Child }) => {
    const isExpanded = expandedChildId === item._id;

    return (
      <ChildRow
        item={item}
        isExpanded={isExpanded}
        editable={editable}
        observable={observable}
        onToggleExpand={() => {
          setExpandedChildId(isExpanded ? null : item._id);
        }}
        onOptionsPress={() => {
          setSelectedChild(item);
          modalRef.current?.present();
        }}
      />
    );
  };

  return (
    <>
      <FlatList
        data={data}
        keyExtractor={(item) => item._id}
        renderItem={childRow}
        contentContainerStyle={[
          styles.mainListContent,
          data.length === 0 ? styles.mainListContentEmpty : null,
        ]}
        refreshControl={
          refetch ? (
            <RefreshControl refreshing={false} onRefresh={() => refetch?.()} />
          ) : undefined
        }
        ListEmptyComponent={
          <EmptyList
            compact
            title="No hay nómadas"
            message="Cuando agregues nómadas aparecerán en esta lista."
            canRefresh={Boolean(refetch)}
            onRefresh={refetch}
          />
        }
      />
      {footer}
      {/* Only one modalRef modal, with dynamic snapPoints and conditional content */}
      <BottomSheetModal
        ref={modalRef}
        snapPoints={sheetView === "menu" ? ["15%", "35%"] : ["90%"]}
        bottomInset={tabBarHeight}
        backdropComponent={(props) => <BottomSheetBackdrop {...props} />}
        enablePanDownToClose
        backgroundStyle={{ backgroundColor: "#000" }}
        onDismiss={() => {
          setSheetView("menu");
        }}
      >
        {sheetView === "menu" ? (
          <BottomSheetView>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                paddingHorizontal: 20,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "bold",
                  textAlign: "center",
                  color: "#fff",
                  flex: 1,
                }}
              >
                Opciones de {selectedChild?.firstName} {selectedChild?.lastName}
              </Text>
              <TouchableOpacity
                onPress={() => modalRef.current?.dismiss()}
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 15,
                  backgroundColor: "#fff",
                  justifyContent: "center",
                  alignItems: "center",
                  marginLeft: 10,
                }}
              >
                <Ionicons name="close" size={20} color="#f44336" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={modalOptions}
              keyExtractor={(item, index) => "children" + item.key + index}
              renderItem={renderModalOption}
              ListEmptyComponent={
                <EmptyList
                  compact
                  title="Sin opciones disponibles"
                  message="No hay acciones para este nómada."
                />
              }
            />
          </BottomSheetView>
        ) : (
          // sheetView === 'addresses'
          <ScrollView contentContainerStyle={{ padding: 16 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <TouchableOpacity
                onPress={() => {
                  setSheetView("menu");
                  // Attempt to restore menu size (snap to second snap point)
                  modalRef.current?.snapToIndex(1);
                }}
                style={{
                  marginRight: 10,
                  padding: 6,
                  borderRadius: 20,
                  backgroundColor: "#222",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name="arrow-back" size={22} color="#fff" />
              </TouchableOpacity>
              <Text
                style={{
                  alignSelf: "center",
                  color: "#fff",
                  fontWeight: "bold",
                  fontSize: 16,
                }}
              >
                {`Editar direcciones de ${selectedChild?.firstName || ""} ${
                  selectedChild?.lastName || ""
                }`}
              </Text>
            </View>
            <Text style={styles.label}>Lunes</Text>
            <TextInput
              style={styles.editFormInput}
              value={addresses.monday}
              onChangeText={(t) => setAddresses((a) => ({ ...a, monday: t }))}
              placeholder="Dirección lunes"
              placeholderTextColor="#ccc"
            />
            <Text style={styles.label}>Martes</Text>
            <TextInput
              style={styles.editFormInput}
              value={addresses.tuesday}
              onChangeText={(t) => setAddresses((a) => ({ ...a, tuesday: t }))}
              placeholder="Dirección martes"
              placeholderTextColor="#ccc"
            />
            <Text style={styles.label}>Miércoles</Text>
            <TextInput
              style={styles.editFormInput}
              value={addresses.wednesday}
              onChangeText={(t) =>
                setAddresses((a) => ({ ...a, wednesday: t }))
              }
              placeholder="Dirección miércoles"
              placeholderTextColor="#ccc"
            />
            <Text style={styles.label}>Jueves</Text>
            <TextInput
              style={styles.editFormInput}
              value={addresses.thursday}
              onChangeText={(t) => setAddresses((a) => ({ ...a, thursday: t }))}
              placeholder="Dirección jueves"
              placeholderTextColor="#ccc"
            />
            <Text style={styles.label}>Viernes</Text>
            <TextInput
              style={styles.editFormInput}
              value={addresses.friday}
              onChangeText={(t) => setAddresses((a) => ({ ...a, friday: t }))}
              placeholder="Dirección viernes"
              placeholderTextColor="#ccc"
            />
            <Text style={styles.label}>Sábado</Text>
            <TextInput
              style={styles.editFormInput}
              value={addresses.saturday}
              onChangeText={(t) => setAddresses((a) => ({ ...a, saturday: t }))}
              placeholder="Dirección sábado"
              placeholderTextColor="#ccc"
            />
            <Text style={styles.label}>Domingo</Text>
            <TextInput
              style={styles.editFormInput}
              value={addresses.sunday}
              onChangeText={(t) => setAddresses((a) => ({ ...a, sunday: t }))}
              placeholder="Dirección domingo"
              placeholderTextColor="#ccc"
            />
            {/* Guardar direcciones button */}
            <Button
              title="Guardar direcciones"
              onPress={() => {
                if (
                  !selectedChild?.shiftGroup ||
                  !selectedChild?._id ||
                  !selectedChild?.familyGroupId
                )
                  return;
                editChild.mutate(
                  {
                    shiftGroupId: selectedChild?.shiftGroup,
                    familyGroupId: selectedChild.familyGroupId,
                    memberType: "child",
                    memberId: selectedChild._id,
                    address: addresses,
                  },
                  {
                    onSuccess: () => {
                      Toast.show({
                        type: "success",
                        text1: "Direcciones actualizadas",
                      });
                      setSheetView("menu");
                      modalRef.current?.dismiss();
                      setSelectedChild(null);
                      if (refetch) refetch();
                    },
                    onError: () => {
                      Toast.show({
                        type: "error",
                        text1: "No se pudieron actualizar las direcciones",
                      });
                    },
                  }
                );
              }}
            />
            <View style={{ height: 16 }} />
          </ScrollView>
        )}
      </BottomSheetModal>
      <BottomSheetModal
        ref={editModalRef}
        snapPoints={["50%"]}
        bottomInset={tabBarHeight}
        backdropComponent={(props) => <BottomSheetBackdrop {...props} />}
        enablePanDownToClose
        backgroundStyle={{ backgroundColor: "#000" }}
        onDismiss={() => {
          setSelectedChild(null);
          refetch?.();
        }}
      >
        <ScrollView contentContainerStyle={styles.editFormContainer}>
          <Text style={styles.editFormSection}>
            Editando a {child.firstName} {child.lastName}
          </Text>
          <TextInput
            style={styles.editFormInput}
            value={child.firstName}
            onChangeText={(text) =>
              setChild((c) => ({ ...c, firstName: text }))
            }
            placeholder="Nombre"
          />
          <TextInput
            style={styles.editFormInput}
            value={child.lastName}
            onChangeText={(text) => setChild((c) => ({ ...c, lastName: text }))}
            placeholder="Apellido"
          />
          <TextInput
            style={styles.editFormInput}
            value={child.schoolYear}
            onChangeText={(text) =>
              setChild((c) => ({ ...c, schoolYear: text }))
            }
            placeholder="Año escolar"
          />
          <TextInput
            style={styles.editFormInput}
            value={child.phone}
            onChangeText={(text) => setChild((c) => ({ ...c, phone: text }))}
            placeholder="Teléfono"
            keyboardType="phone-pad"
          />
          <TextInput
            style={styles.editFormInput}
            value={child.addressName}
            onChangeText={(text) =>
              setChild((c) => ({ ...c, addressName: text }))
            }
            placeholder="Dirección"
          />
          <View style={styles.editFormDateRow}>
            <Text style={{ color: "#fff" }}>Fecha nacimiento:</Text>
            <DateTimePicker
              value={child.birthDate ? new Date(child.birthDate) : new Date()}
              mode="date"
              display="default"
              onChange={(event, selectedDate) => {
                if (selectedDate) {
                  setChild((c) => ({
                    ...c,
                    birthDate: selectedDate.toISOString(),
                  }));
                }
              }}
              style={{ flex: 1 }}
            />
          </View>
          <Button title="Guardar" onPress={handleSubmit} />
        </ScrollView>
      </BottomSheetModal>
    </>
  );
};

// ChildRow component matching ParentRow expandable style
const ChildRow: React.FC<{
  item: Child;
  isExpanded: boolean;
  editable?: boolean;
  observable?: boolean;
  onToggleExpand: () => void;
  onOptionsPress: () => void;
}> = ({
  item,
  isExpanded,
  editable,
  observable,
  onToggleExpand,
  onOptionsPress,
}) => {
  const anim = useRef(new Animated.Value(0)).current;
  const calculateAge = (birth: string) => {
    return differenceInYears(new Date(), parseISO(birth));
  };
  useEffect(() => {
    Animated.timing(anim, {
      toValue: isExpanded ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isExpanded, anim]);

  const actionWidth = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [48, 140],
  });

  const rightBg = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ["#ffffff", "#c6becb"],
  });

  const {
    photoUrl,
    firstName,
    lastName,
    birthDate,
    schoolYear,
    onPress,
    onAvatarPress,
  } = item as any;

  return (
    <View style={styles.rowWrapper}>
      <View style={styles.row}>
        <TouchableOpacity
          style={styles.nameContainer}
          activeOpacity={0.8}
          onPress={() => {
            if (onPress) {
              onPress();
              return;
            }

            onToggleExpand();
          }}
        >
          <Text style={styles.name} numberOfLines={2}>
            {firstName} {lastName}
          </Text>
        </TouchableOpacity>

        <Animated.View
          style={[
            styles.rightSegment,
            { width: actionWidth, backgroundColor: rightBg },
          ]}
        >
          {!isExpanded && (
            <TouchableOpacity
              style={styles.arrowButton}
              activeOpacity={0.7}
              onPress={onToggleExpand}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={`Mostrar acciones de ${firstName} ${lastName}`}
            >
              <Ionicons name="chevron-forward" size={20} color="#b2a9b8" />
            </TouchableOpacity>
          )}
          {isExpanded && (
            <>
              {editable && (
                <TouchableOpacity style={styles.iconButton} activeOpacity={0.7}>
                  <AppPenIcon size={20} color="#57505e" />
                </TouchableOpacity>
              )}
              {observable && (
                <TouchableOpacity style={styles.iconButton} activeOpacity={0.7}>
                  <AppEyeIcon size={20} color="#2196f3" />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={styles.iconButton}
                activeOpacity={0.7}
                onPress={onOptionsPress}
              >
                <Ionicons name="ellipsis-vertical" size={20} color="#57505e" />
              </TouchableOpacity>
            </>
          )}
        </Animated.View>
      </View>
    </View>
  );
};

export default ChildrenList;

type Child = {
  _id: string;
  userId: string;
  birthDate: string;
  photoUrl: string;
  firstName: string;
  lastName: string;
  schoolYear: string;
  phone: string;
  schedule: any[];
  createdAt: string;
  updatedAt: string;
  __v: number;
  onPress?: () => void;
  onAvatarPress?: () => void;
  familyGroupId?: string;
  shiftGroup?: string;
  addressName?: string;
  groupName?: string;
};

type ChildrenListProps = {
  data: Child[];
  footer?: React.ReactNode;
  observable?: boolean;
  deletable?: boolean;
  editable?: boolean;
  onDelete?: (id: string) => void;
  refetch?: () => void;
  shiftGroup?: string;
  originType?: string;
  familyGroupId?: string;
};

const styles = StyleSheet.create({
  mainListContent: {
    paddingBottom: 10,
  },
  mainListContentEmpty: {
    flexGrow: 1,
  },
  row: {
    flexDirection: "row",
    alignItems: "stretch",
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "#ffffff",
    minHeight: hp('6%'),
  },
  rightSegment: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    alignSelf: "stretch",
  },
  nameContainer: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  arrowButton: {
    width: 48,
    justifyContent: "center",
    alignItems: "center",
  },
  iconButton: {
    paddingHorizontal: 6,
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  info: {
    marginLeft: 12,
  },
  name: {
    fontSize: 16,
    flexShrink: 1,
  },
  detail: {
    fontSize: 14,
    color: "#666",
  },
  actions: {
    flexDirection: "row",
    marginLeft: "auto",
    alignItems: "center",
  },
  icon: {
    marginLeft: 10,
  },
  rowWrapper: {
    paddingHorizontal: wp("4%"),
    marginVertical: hp("1%"),
  },
  actionButton: {
    marginVertical: 8,
    height: Dimensions.get("window").height * 0.08,
    paddingHorizontal: 16,
    backgroundColor: "#bdbdbd",
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
    justifyContent: "center",
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginVertical: 6,
    fontSize: 16,
  },
  label: {
    color: "#fff",
    fontWeight: "bold",
    marginTop: 10,
  },
  dateInput: {
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 12,
    marginTop: 6,
  },
  dateText: {
    fontSize: 16,
    color: "#000",
  },
  containerEdit: {
    borderRadius: 8,
    flex: 1,
    padding: 10,
    gap: 10,
    backgroundColor: "#2c2b2bff",
  },
  labelEdit: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
  inputEdit: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    color: "#fff",
  },
  dateInputEdit: {
    padding: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    justifyContent: "center",
  },
  dateTextEdit: {
    color: "#fff",
  },
  // Nuevos estilos para el formulario de edición
  editFormContainer: {
    padding: 16,
  },
  editFormSection: {
    alignSelf: "center",
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
    marginTop: 20,
    marginBottom: 8,
  },
  editFormInput: {
    borderWidth: 1,
    borderColor: "#FFF",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 4,
    color: "#fff",
    marginBottom: 12,
  },
  editFormDateRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
});
