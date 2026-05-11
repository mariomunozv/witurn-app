import React from "react";
import {
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import FamilyGroupRow from "./FamilyGroupRow";
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from "react-native-responsive-screen";
import EmptyList from "@/components/ui/EmptyList";

type FamilyGroup = {
  _id: string;
  name: string;
  userIds: string[];
  childIds: string[];
  createdAt: string;
  updatedAt: string;
  __v: number;
  isDeleted: boolean;
};

type FamilyGroupsListProps = {
  groups: FamilyGroup[];
  refetch?: () => void;
  isLoading?: boolean;
};

const FamilyGroupsList: React.FC<FamilyGroupsListProps> = ({
  groups,
  refetch,
  isLoading,
}) => {
  return (
    <FlatList
      data={groups}
      keyExtractor={(item) => "fgroup" + item._id}
      renderItem={({ item, index }) => (
        <FamilyGroupRow name={item.name} _id={item._id} />
      )}
      contentContainerStyle={{ paddingBottom: 16 }}
      refreshControl={
        <RefreshControl
          refreshing={Boolean(isLoading)}
          onRefresh={() => refetch?.()}
        />
      }
      ListEmptyComponent={
        isLoading ? (
          <ActivityIndicator
            style={{ marginTop: 32 }}
            size="large"
            color="#007bff"
          />
        ) : (
          <EmptyList
            title="No tienes tribus"
            message="Crea una tribu o espera una invitación para verla aquí."
            canRefresh={Boolean(refetch)}
            onRefresh={refetch}
          />
        )
      }
    />
  );
};

export default FamilyGroupsList;

const styles = StyleSheet.create({
  item: {
    backgroundColor: "#f0f0f0",
    padding: 16,
    marginHorizontal: wp('2%'),
    marginVertical: hp('2%'),
    borderRadius: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: "bold",
  },
  meta: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
});
