import { Ionicons } from "@expo/vector-icons";
import Page from "@/components/ui/Page";
import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Linking,
  Alert,
} from "react-native";
import DraggableFlatList, {
  RenderItemParams,
} from "react-native-draggable-flatlist";
import { BottomSheetModal, BottomSheetFlatList } from "@gorhom/bottom-sheet";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useRouter } from "expo-router";
import { useNavigation } from "@react-navigation/native";
import { useFinishShift } from "@/services/shifts";
import { useShiftStore } from "@/stores/shift";
import { navigators } from "@/helpers/navigators";
import { useMarkShiftChildDone } from "@/services/shifts/child";
import Toast from "react-native-toast-message";
import AppHeader from "@/components/ui/AppHeader";
import EmptyList from "@/components/ui/EmptyList";
import type { Child } from "./mockedData";

type IoniconName = React.ComponentProps<typeof Ionicons>["name"];
// dropoff es ir a dejar al colegio
// pickup es ir a buscar al colegio y dejar en casas
const ShiftList = () => {
  const {
    children,
    setChildDelivered,
    setChildOnRoute,
    setChildrenArray,
    navigatedToSchool,
    markNavigatedToSchool,
    actionType,
    ongoingShift,
    clearStore,
    setOngoingShift,
    schoolAddress,
  } = useShiftStore();
  const navigation = useNavigation();
  const tabBarHeight = useBottomTabBarHeight();
  const finishShift = useFinishShift();
  const markChildDelivered = useMarkShiftChildDone();
  const [currentChildToNavigate, setCurrentChildToNavigate] = useState<Child | null>(null);
  const modalRef = useRef<BottomSheetModal>(null);
  const snapPoints = ["25%"];
  const router = useRouter();


  const openModal = (child: Child | null = null) => {
    setCurrentChildToNavigate(child);
    modalRef.current?.present();
  };

  const handleNavigatorSelect = async (scheme: string) => {
    if (!currentChildToNavigate) {
      modalRef.current?.dismiss();
      return;
    }
    const child = currentChildToNavigate;
    const addressEncoded = encodeURIComponent(child.address);
    const url = scheme + addressEncoded;

    const supported = await Linking.canOpenURL(url);
    if (supported) {
      Linking.openURL(url);
      if (currentChildToNavigate?.key === "school-destination") {
        markNavigatedToSchool();
      }
      const pendingChildIndex = children.findIndex((c) => c.key === child.key);
      if (
        pendingChildIndex !== -1 &&
        children[pendingChildIndex].status === "pending"
      ) {
        setChildOnRoute(child.key);
      }
    } else {
      alert(`No se puede abrir la aplicación seleccionada.`);
    }
    modalRef.current?.dismiss();
  };

  const renderItem = ({ item, drag, isActive }: RenderItemParams<Child>) => {
    let iconName: IoniconName = "time-outline";
    let iconColor: string = "#000";
    switch (item.status) {
      case "pending":
        iconName = "time-outline";
        iconColor = "#FFA500";
        break;
      case "on_route":
        iconName = "car-outline";
        iconColor = "#2196F3";
        break;
      case "delivered":
        iconName = "checkmark-circle-outline";
        iconColor = "#4CAF50";
        break;
    }

    // Determine address to display based on type (string or object)
    const todayKey = new Date()
      .toLocaleDateString("en-US", { weekday: "long" })
      .toLowerCase();
    const displayAddress =
      typeof item.address === "string"
        ? item.address
        : item.address?.[todayKey] || "";

    return (
      <TouchableOpacity
        style={[styles.row, { backgroundColor: isActive ? "#ccc" : "#f9f9f9" }]}
        onLongPress={drag}
      >
        <View style={styles.row}>
          <Image source={{ uri: item.photoUrl }} style={styles.avatar} />
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.address}>{displayAddress}</Text>
          </View>
          <Ionicons name={iconName} size={20} color={iconColor} />
        </View>
      </TouchableOpacity>
    );
  };

  const renderNavigatorItem = ({ item }: { item: (typeof navigators)[0] }) => (
    <TouchableOpacity
      style={styles.navigatorItem}
      onPress={() => handleNavigatorSelect(item.scheme)}
    >
      <Ionicons
        name={item.icon as IoniconName}
        size={24}
        color="#333"
        style={{ marginRight: 12 }}
      />
      <Text style={styles.navigatorText}>{item.name}</Text>
    </TouchableOpacity>
  );

  const onStartNavigationPress = () => {
    const pendingChild = children.find((child) => child.status === "pending");
    if (pendingChild) {
      openModal(pendingChild);
    }
  };

  const onReturnToNavigationPress = () => {
    const onRouteChild = children.find((child) => child.status === "on_route");
    if (onRouteChild) {
      openModal(onRouteChild);
    }
  };

  const onAdvanceToNext = () => {
    const onRouteIndex = children.findIndex(
      (child) => child.status === "on_route"
    );
    if (onRouteIndex === -1) return;

    const updated = [...children];
    updated[onRouteIndex] = { ...updated[onRouteIndex], status: "delivered" };

    const nextPending = updated.find((child) => child.status === "pending");
    if (nextPending) {
      openModal(nextPending);
    }

    setChildrenArray(updated);
  };

  const total = children.length;
  const deliveredCount = children.filter(
    (c) => c.status === "delivered"
  ).length;
  const pendingCount = children.filter((c) => c.status === "pending").length;
  const onRouteChild = children.find((c) => c.status === "on_route");
  const isDropoff = actionType === "dropoff";
  const onRouteCount = children.filter((c) => c.status === "on_route").length;

  // Center the header title and keep the toggle on the right
  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitleAlign: "center",
    });
  }, [navigation]);

  return (
    <>
      
      <Page>
        <DraggableFlatList
          data={children}
          onDragEnd={({ data }) => setChildrenArray(data)}
          keyExtractor={(item) => "childs" + item.key}
          renderItem={renderItem}
          contentContainerStyle={children.length === 0 ? styles.listEmptyContent : undefined}
          ListEmptyComponent={
            <EmptyList
              title="No hay nómadas en ruta"
              message="Cuando el turno tenga nómadas asignados aparecerán aquí."
            />
          }
        />
        {pendingCount === total && (
          <TouchableOpacity
            onPress={onStartNavigationPress}
            style={styles.primaryPillButton}
          >
            <Text style={styles.primaryPillButtonText}>Iniciar navegación</Text>
          </TouchableOpacity>
        )}

        {onRouteChild && (
          <>
            <TouchableOpacity
              onPress={onReturnToNavigationPress}
              style={styles.buttonBlue}
            >
              <Text style={styles.buttonText}>Volver a navegación</Text>
            </TouchableOpacity>
            {/* Pasar al siguiente */}
            {children.filter((c) => c.status === "on_route").length === 1 &&
              pendingCount > 0 && (
                <TouchableOpacity
                  onPress={() => {
                    const onRouteIndex = children.findIndex(
                      (c) => c.status === "on_route"
                    );
                    const nextPendingIndex = children.findIndex(
                      (c) => c.status === "pending"
                    );
                    if (onRouteIndex === -1 || nextPendingIndex === -1) return;
                    Alert.alert(
                      `${children[onRouteIndex].name} ya está en ${
                        actionType === "pickup" ? "su casa" : "el auto"
                      }`,
                      "¿Quieres continuar con el siguiente niño?",
                      [
                        {
                          text: "Cancelar",
                          style: "cancel",
                        },
                        {
                          text: "Continuar",
                          onPress: () => {
                            if (!ongoingShift?._id) return;
                            const deliveredKey = children[onRouteIndex].key;
                            const nextKey = children[nextPendingIndex].key;
                            markChildDelivered.mutate(
                              { id: ongoingShift._id, childId: deliveredKey },
                              {
                                onSuccess: () => {
                                  Toast.show({
                                    type: "success",
                                    text1: "Niño actualizado",
                                  });
                                  setChildDelivered(deliveredKey);
                                  setChildOnRoute(nextKey);
                                  openModal(children[nextPendingIndex]);
                                },
                                onError: (error) => {
                                  Toast.show({
                                    type: "error",
                                    text1: "Error",
                                    text2: "No se pudo actualizar el niño",
                                  });
                                },
                              }
                            );
                          },
                        },
                      ]
                    );
                  }}
                  style={styles.buttonGreen}
                >
                  <Text style={styles.buttonText}>Pasar al siguiente</Text>
                </TouchableOpacity>
              )}
          </>
        )}

        {isDropoff && pendingCount === 0 && onRouteCount === 1 && (
          <TouchableOpacity
            onPress={() => {
              const onRoute = children.find((c) => c.status === "on_route");
              if (!onRoute || !ongoingShift?._id) return;
              // Marcar el último niño on_route como delivered en backend
              markChildDelivered.mutate(
                { id: ongoingShift._id, childId: onRoute.key },
                {
                  onSuccess: () => {
                    // Actualizar store local
                    setChildDelivered(onRoute.key);
                    // Abrir modal para navegar al colegio
                    openModal({
                      key: "school-destination",
                      name: "Colegio",
                      address: schoolAddress || "",
                      location: { lat: 0, lng: 0 },
                      photoUrl: "",
                      status: "pending",
                    });
                  },
                  onError: (error) => {
                    Toast.show({
                      type: "error",
                      text1: "Error",
                      text2: "No se pudo actualizar el niño",
                    });
                  },
                }
              );
            }}
            style={styles.buttonBlue}
          >
            <Text style={styles.buttonText}>Ir al colegio</Text>
          </TouchableOpacity>
        )}

        {(isDropoff
          ? pendingCount === 0 && navigatedToSchool
          : onRouteChild && deliveredCount === total - 1) && (
          <TouchableOpacity
            onPress={() => {
              if (actionType === "dropoff") {
                Alert.alert(
                  "Confirmación",
                  "¿Todos los niños entraron al colegio?",
                  [
                    {
                      text: "Cancelar",
                      style: "cancel",
                    },
                    {
                      text: "Sí, finalizar turno",
                      onPress: () => {
                        if (!ongoingShift?._id) return;
                        finishShift.mutate(
                          { id: ongoingShift._id },
                          {
                            onSuccess: () => {
                              Toast.show({
                                type: "success",
                                text1: "Turno finalizado",
                                text2: "Se cerró correctamente.",
                              });
                              // Update ongoingShift status before clearing store
                              if (ongoingShift) {
                                setOngoingShift({
                                  ...ongoingShift,
                                  status: "finished",
                                });
                              }
                              clearStore();
                              router.replace("/shiftgroups/navigate");
                            },
                            onError: (error) => {
                              Toast.show({
                                type: "error",
                                text1: "Error al finalizar",
                                text2: "Intenta nuevamente.",
                              });
                            },
                          }
                        );
                      },
                    },
                  ]
                );
              } else {
                const onRoute = children.find((c) => c.status === "on_route");
                // 1) Mark the on_route child as delivered if present.
                if (onRoute) {
                  setChildDelivered(onRoute.key);
                }
                // 2) Finish the shift, with same handlers as dropoff branch.
                if (!ongoingShift?._id) return;
                finishShift.mutate(
                  { id: ongoingShift._id },
                  {
                    onSuccess: () => {
                      Toast.show({
                        type: "success",
                        text1: "Turno finalizado",
                        text2: "Se cerró correctamente.",
                      });
                      // Update ongoingShift status before clearing store
                      if (ongoingShift) {
                        setOngoingShift({
                          ...ongoingShift,
                          status: "finished",
                        });
                      }
                      clearStore();
                      router.replace("/shiftgroups/navigate");
                    },
                    onError: (error) => {
                      Toast.show({
                        type: "error",
                        text1: "Error al finalizar",
                        text2: "Intenta nuevamente.",
                      });
                    },
                  }
                );
              }
            }}
            style={styles.buttonGreen}
          >
            <Text style={styles.buttonText}>Finalizar turno</Text>
          </TouchableOpacity>
        )}
        <BottomSheetModal
          ref={modalRef}
          index={0}
          snapPoints={snapPoints}
          enablePanDownToClose
          bottomInset={tabBarHeight}
        >
          <BottomSheetFlatList
            data={navigators}
            keyExtractor={(item) => item.name}
            renderItem={renderNavigatorItem}
            contentContainerStyle={styles.navigatorListContent}
            ListEmptyComponent={
              <EmptyList
                compact
                title="Sin aplicaciones de navegación"
                message="No encontramos navegadores disponibles para abrir la ruta."
              />
            }
          />
        </BottomSheetModal>
      </Page>
    </>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 18, fontWeight: "bold", marginBottom: 12 },
  listEmptyContent: {
    flexGrow: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  name: {
    flex: 1,
    fontSize: 16,
  },
  address: {
    fontSize: 12,
    color: "#666",
  },
  navigatorItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  navigatorText: {
    fontSize: 16,
    color: "#333",
  },
  navigatorListContent: {
    paddingHorizontal: 16,
  },
  primaryPillButton: {
    marginTop: 16,
    alignSelf: "center",
    width: "90%",
    backgroundColor: "rgb(56, 41, 58)",
    borderRadius: 999,
    paddingVertical: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  primaryPillButtonText: {
    textAlign: "center",
    color: "rgb(78, 173, 249)",
    fontWeight: "600",
    fontSize: 16,
  },
  buttonBlue: {
    alignSelf: "center",
    width: "90%",
    backgroundColor: "#2196F3",
    borderRadius: 999,
    paddingVertical: 16,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
  },
  buttonGreen: {
    alignSelf: "center",
    width: "90%",
    backgroundColor: "rgb(56, 41, 58)",
    borderRadius: 999,
    paddingVertical: 16,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
  },
  buttonText: {
    textAlign: "center",
    color: 'rgb(241, 240, 241)',
    fontWeight: "600",
    fontSize: 16,
  },
});

export default ShiftList;
