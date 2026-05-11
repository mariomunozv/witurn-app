import React from "react";
import {
  FlatList,
  Text,
  View,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import EmptyList from "@/components/ui/EmptyList";

const ShiftGroupsList: React.FC<ShiftGroupsListProps> = ({
  data,
  footer,
  onRefresh,
  refreshing,
  redirectTo,
}) => {
  const renderItem = ({ item }: { item: ShiftGroup }) => {
    const actionLabel = item.actionType === "dropoff" ? "IDA" : "VUELTA";

    return (
      <TouchableOpacity
        style={styles.row}
        onPress={() => redirectTo(item._id, item.actionType)}
        activeOpacity={0.8}
      >
        <View style={styles.leftColumn}>
          <Text style={styles.leftTop} numberOfLines={2}>{item.name}</Text>
          <Text style={styles.leftBottom} numberOfLines={2}>{item.description}</Text>
        </View>

        <View style={styles.rightColumn}>
          <Text style={styles.rightTop} numberOfLines={2}>{item.address}</Text>
          <Text style={styles.rightBottom}>{actionLabel}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <FlatList
      data={data ?? []}
      keyExtractor={(item) => "sgroup" + item._id}
      renderItem={renderItem}
      contentContainerStyle={styles.listContent}
      ListFooterComponent={
        refreshing ? (
          <ActivityIndicator
            size="large"
            color="#4caf50"
            style={{ marginVertical: 16 }}
          />
        ) : (
          footer
        )
      }
      ListEmptyComponent={
        refreshing ? null : (
          <EmptyList
            title="No hay grupos de turno"
            message="Cuando tengas grupos disponibles aparecerán aquí."
            canRefresh={Boolean(onRefresh)}
            onRefresh={onRefresh}
          />
        )
      }
      refreshControl={
        <RefreshControl
          refreshing={refreshing ?? false}
          onRefresh={onRefresh}
        />
      }
    />
  );
};

export default ShiftGroupsList;

type ShiftGroup = {
  _id: string;
  name: string;
  description: string;
  address: string;
  route: string;
  actionType: "dropoff" | "pickup";
};

type ShiftGroupsListProps = {
  data?: ShiftGroup[];
  footer?: React.ReactElement;
  onRefresh?: () => void;
  refreshing?: boolean;
  redirectTo: (id: string, actionType: string) => void;
};

const styles = StyleSheet.create({
  listContent: {
    paddingTop: hp("1.5%"),
    paddingBottom: hp("3%"),
    alignItems: "center",
    rowGap: hp("1.4%"),
  },
  row: {
    width: "90%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(56,41,58,0.35)",
    borderRadius: hp("5%"),
    paddingVertical: hp("2%"),
    paddingHorizontal: wp("5%"),
  },
  leftColumn: {
    flex: 1,
    minWidth: 0,
    justifyContent: "center",
    paddingRight: wp("4%"),
  },
  rightColumn: {
    flex: 1,
    minWidth: 0,
    justifyContent: "center",
    alignItems: "flex-end",
  },
  leftTop: {
    fontSize: hp("2.2%"),
    fontWeight: "600",
    color: "rgb(56,41,58)",
  },
  leftBottom: {
    marginTop: hp("0.4%"),
    fontSize: hp("2.1%"),
    fontWeight: "600",
    color: "rgb(56,41,58)",
  },
  rightTop: {
    fontSize: hp("2.2%"),
    fontWeight: "600",
    color: "rgb(56,41,58)",
  },
  rightBottom: {
    marginTop: hp("0.4%"),
    fontSize: hp("2.1%"),
    fontWeight: "600",
    color: "rgb(56,41,58)",
  },
});
