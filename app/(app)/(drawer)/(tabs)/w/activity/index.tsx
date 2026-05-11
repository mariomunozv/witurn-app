import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLayoutEffect } from 'react';
import React from 'react';
import Page from '@/components/ui/Page';
import { useNavigation, useRouter } from 'expo-router';
import { useGetShifts } from '@/services/shifts';
import { AppPlusIcon } from '@/components/ui/icons/BrandIcons';
import EmptyList from '@/components/ui/EmptyList';

export default function ShiftGroups() {
  const navigation = useNavigation()
  const { data, isFetching, refetch } = useGetShifts();
  const router = useRouter();

  useLayoutEffect(() => {
    navigation.setOptions({ title: 'Mis turnos' });
  }, [navigation]);

  const redirectTo = (_id: string) => {
    router.push({ pathname: '/w/activity/shift/_id', params: { _id } });
  };

  const formatDate = (iso?: string) => {
    try { return iso ? new Date(iso).toLocaleString('es-CL') : '-'; } catch { return '-'; }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'active': return '#fff7ecff';
      case 'completed': return '#4caf50';
      case 'pending': return '#9e9e9e';
      default: return '#9e9e9e';
    }
  };

  const renderItem = ({ item }: { item: any }) => {
    const total = Array.isArray(item?.children) ? item.children.length : 0;
    const done = Array.isArray(item?.children) ? item.children.filter((c: any) => c.status === 'done').length : 0;
    const pending = total - done;
    const groupName = item?.shiftGroup?.name ?? 'Sin nombre';
    const start = formatDate(item?.startTime);
    const finish = formatDate(item?.finishTime);
    const statusColor = getStatusColor(item?.status);

    return (
      <TouchableOpacity style={styles.card} onPress={() => {
        redirectTo(item?._id)}}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle} numberOfLines={1}>{groupName}</Text>
          <View style={[styles.statusPill, { backgroundColor: statusColor }]}>
            <Text style={styles.statusText}>{item?.status ?? '—'}</Text>
          </View>
        </View>

        <View style={styles.cardRow}>
          <Ionicons name="time-outline" size={16} color="#666" />
          <Text style={styles.cardMeta} numberOfLines={1}>Inicio: {start}</Text>
        </View>

        {item?.finishTime ? (
          <View style={styles.cardRow}>
            <Ionicons name="checkmark-done-outline" size={16} color="#666" />
            <Text style={styles.cardMeta} numberOfLines={1}>Fin: {finish}</Text>
          </View>
        ) : null}

        <View style={[styles.cardRow, { marginTop: 6 }] }>
          <Ionicons name="people-outline" size={16} color="#666" />
          <Text style={styles.cardMeta}>Niños: {total} • Hechos: {done} • Pendientes: {pending}</Text>
        </View>

        {item?.lastPosition?.updatedAt && (
          <View style={styles.cardRow}>
            <Ionicons name="navigate-outline" size={16} color="#666" />
            <Text style={styles.cardMeta} numberOfLines={1}>Últ. posición: {formatDate(item?.lastPosition?.updatedAt)}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (isFetching) {     
    return (
      <Page>
        <ActivityIndicator />
      </Page>
    );
  }

  return (
    <Page>
      <View style={styles.container}>
        <Text style={styles.title}>Mis turnos</Text>
        <FlatList
          data={Array.isArray(data) ? data : []}
          keyExtractor={(item: any) => "shift" + item?._id}
          renderItem={renderItem}
          contentContainerStyle={{ gap: 12, paddingBottom: 80, paddingHorizontal: 4 }}
          onRefresh={refetch}
          refreshing={isFetching}
          ListEmptyComponent={
            <EmptyList
              title="No tienes turnos"
              message="Tus turnos activos o recientes aparecerán aquí."
              canRefresh
              onRefresh={refetch}
            />
          }
        />
        <TouchableOpacity style={styles.fab} onPress={() => router.push('/shiftgroups/createshift')}>
          <AppPlusIcon size={28} color="#ffffff" />
        </TouchableOpacity>
      </View>
    </Page>
    
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    position: 'relative',
  },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: 'absolute',
  },
  button: {
    backgroundColor: '#4caf50',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#4caf50',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.5,
  },
  modalCloseButton: {
    marginTop: 20,
    padding: 12,
    backgroundColor: '#e53935',
    borderRadius: 8,
    alignItems: 'center',
  },
  modalCloseButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  contentContainer: {
    flex: 1,
    padding: 36,
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#e0e0e0',
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontSize: 16, fontWeight: '600', flex: 1, marginRight: 8 },
  statusPill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  statusText: { color: '#fff', fontSize: 12, fontWeight: '700', textTransform: 'capitalize' },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  cardMeta: { color: '#555', fontSize: 13 },
});
