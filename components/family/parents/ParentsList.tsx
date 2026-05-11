import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Animated,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import { FlatList } from "react-native";
import { useAuthStore } from "@/stores/authStore";
import { useDeleteParent } from "@/services/family/parent";
import { useRemoveMember } from "@/services/shift-groups/members";
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { AppPenIcon, AppTrashIcon } from "@/components/ui/icons/BrandIcons";
import EmptyList from "@/components/ui/EmptyList";

export const ParentsList: React.FC<ParentsListProps> = ({
  parents,
  deletable = false,
  editable = false,
  observable = false,
  refetch,
  footer,
  originType,
  shiftGroup,
}) => {
  const { user } = useAuthStore(); // Assuming you have a user context or store to get the current user
  const deleteParent = useDeleteParent(); // Assuming you have a hook for deleting parents
  const removeParent = useRemoveMember();
  const modalRef = useRef<BottomSheetModal>(null);
  const tabBarHeight = useBottomTabBarHeight();
  const [selectedParent, setSelectedParent] = React.useState<Parent | null>(
    null
  );
  const [expandedParentId, setExpandedParentId] = React.useState<string | null>(
    null
  );

  useEffect(() => {
    if (deleteParent.isSuccess || removeParent.isSuccess) {
      refetch?.(); // Refetch the data after a successful deletion
    }
  }, [deleteParent.isSuccess, refetch, removeParent.isSuccess]);

  const handleDeleteParent = (parentId: string, familyGroupId: string) => {
    if (!familyGroupId) return;
    if (originType === "familyGroup") {
      deleteParent.mutate({ userId: parentId, familyGroupId: familyGroupId });
      if (refetch) refetch();
    } else {
      if (!shiftGroup) {
        return;
      }
      removeParent.mutate({
        shiftGroupId: shiftGroup,
        familyGroupId: familyGroupId,
        memberType: "user",
        memberId: parentId,
      });
      if (refetch) refetch();
    }
  };

  return (
    <>
      <FlatList
        data={parents}
        keyExtractor={(item, index) => item._id + index}
        renderItem={({ item }) => (
          <ParentRow
            item={item}
            isExpanded={expandedParentId === item._id}
            editable={editable}
            onToggleExpand={() =>
              setExpandedParentId(
                expandedParentId === item._id ? null : item._id
              )
            }
            onDeletePress={() => {
              if (!item || item._id === user?._id) return;
              Alert.alert(
                "Confirmar eliminación",
                "¿Estás seguro de que quieres eliminar a este apoderado?",
                [
                  { text: "Cancelar", style: "cancel" },
                  {
                    text: "Eliminar",
                    style: "destructive",
                    onPress: () => {
                      handleDeleteParent(
                        item._id,
                        item.familyGroupId || ""
                      );
                      modalRef.current?.dismiss();
                    },
                  },
                ]
              );
            }}
            onEditPress={() => {}}
          />
        )}
        contentContainerStyle={[
          styles.mainListContent,
          parents.length === 0 ? styles.mainListContentEmpty : null,
        ]}
        refreshControl={
          refetch ? (
            <RefreshControl refreshing={false} onRefresh={() => refetch?.()} />
          ) : undefined
        }
        ListEmptyComponent={
          <EmptyList
            compact
            title="No hay sherpas"
            message="Cuando agregues sherpas aparecerán en esta lista."
            canRefresh={Boolean(refetch)}
            onRefresh={refetch}
          />
        }
      />
      <BottomSheetModal
        ref={modalRef}
        snapPoints={["50%", "70%"]}
        bottomInset={tabBarHeight}
        backdropComponent={(props) => <BottomSheetBackdrop {...props} />}
        enablePanDownToClose
        backgroundStyle={{ backgroundColor: "#000" }}
      >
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
              Opciones del apoderado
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

          <View
            style={{
              backgroundColor: "#333",
              borderRadius: 8,
              marginTop: 12,
              marginHorizontal: 20,
              paddingVertical: 10,
            }}
          >
          </View>
        </BottomSheetView>
      </BottomSheetModal>
    </>
  );
};

type ParentsListProps = {
  parents: Parent[];
  editable?: boolean;
  observable?: boolean;
  deletable?: boolean;
  refetch?: () => void;
  footer?: React.ReactNode;
  originType: "familyGroup" | "shiftGroup";
  shiftGroup?: string;
};

type Parent = {
  _id: string;
  photoUrl: string;
  firstName: string;
  lastName: string;
  identificationNumber: string;
  username: string;
  familyGroupId?: string;
};

type ParentRowProps = {
  item: Parent;
  isExpanded: boolean;
  editable?: boolean;
  onToggleExpand: () => void;
  onDeletePress: () => void;
  onEditPress?: () => void;
};

const ParentRow: React.FC<ParentRowProps> = ({
  item,
  isExpanded,
  editable,
  onToggleExpand,
  onDeletePress,
  onEditPress,
}) => {
  const anim = useRef(new Animated.Value(0)).current;
  const { user } = useAuthStore()
  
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

  return (
    <View style={styles.rowWrapper}>
      <View style={styles.row}>
        <TouchableOpacity
          style={styles.nameContainer}
          activeOpacity={0.8}
          onPress={onToggleExpand}
        >
          <Text style={styles.name} numberOfLines={2}>
            {item.firstName} {item.lastName}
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
              accessibilityLabel={`Mostrar acciones de ${item.firstName} ${item.lastName}`}
            >
              <Ionicons name="chevron-forward" size={20} color="#b2a9b8" />
            </TouchableOpacity>
          )}

          {isExpanded && (
            <>
              <TouchableOpacity
                style={styles.iconButton}
                activeOpacity={0.7}
                disabled={user?._id === item?._id}
                onPress={onDeletePress}
              >
                <AppTrashIcon size={20} color="red" />
              </TouchableOpacity>

              {editable && (
                <TouchableOpacity
                  style={styles.iconButton}
                  activeOpacity={0.7}
                  onPress={onEditPress}
                >
                  <AppPenIcon size={20} color="#57505e" />
                </TouchableOpacity>
              )}
            </>
          )}
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  mainListContent: {
    paddingBottom: 16,
  },
  mainListContentEmpty: {
    flexGrow: 1,
  },
  rowWrapper: {
    paddingHorizontal: wp('4%'),
    marginVertical: hp('1%'),
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: hp("2.8%"),
    overflow: "hidden",
    backgroundColor: "#ffffff",
    minHeight: hp('6%'),
  },
  nameContainer: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  name: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
    flexShrink: 1,
  },
  rightSegment: {
    height: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
  },
  arrowButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    backgroundColor: "#ffffff",
    alignSelf: "stretch",
  },
  iconButton: {
    paddingHorizontal: 10,
  },
});
