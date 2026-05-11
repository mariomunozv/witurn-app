import React, { use, useLayoutEffect, useState } from 'react';
import Toast from 'react-native-toast-message';
import { View, TextInput, Text, Button, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useCreateChild, usePutChildIntoFamilyGroup } from '@/services/family/childrens';
import { useNavigation } from 'expo-router';
import { useAuthStore } from '@/stores/authStore';

export default function UpdateFamilyGroupForm({ familyGroup, refetch, closeModal }: UpdateFamilyGroupFormProps) {
  const { user } = useAuthStore();
  const navigation = useNavigation();

  const [groupData, setGroupData] = useState({
    name: typeof familyGroup.name === 'string' ? familyGroup.name : '',
    createdBy: typeof familyGroup.createdByUser?.username === 'string' ? familyGroup.createdByUser.username : '',
    createdAt: familyGroup.createdAt ? new Date(familyGroup.createdAt).toLocaleDateString() : '',
  });

  const createChild = useCreateChild()
  const putChildIntoFamilyGroup = usePutChildIntoFamilyGroup();

  const [child, setChild] = useState({
    userId: '',
    photoKey: '',
    birthDate: '',
    firstName: '',
    lastName: '',
    schoolYear: '',
    phone: '',
    addressName: '',
  });

  const handleSubmit = async () => {
    const childData = {
      //userId: user!._id,
      birthDate: child.birthDate,
      firstName: child.firstName,
      lastName: child.lastName,
      schoolYear: child.schoolYear,
      phone: child.phone,
      //addresses: [{ name: child.addressName }], 
      //addresses: [],
      //schedule: [],
    };

    try {
      const createdChild = await createChild.mutateAsync(childData);
      const childId = createdChild?.data?._id;
      
      if (!childId) throw new Error('No se pudo obtener el ID del hijo creado');

      Toast.show({
        type: 'success',
        text1: 'Niño creado exitosamente',
      });

      const updatedFamily = await putChildIntoFamilyGroup.mutateAsync({
        familyGroupId: familyGroup._id,
        childId,
      });
      if (updatedFamily) {
        Toast.show({
          type: 'success',
          text1: 'Niño agregado a grupo familiar correctamente',
        });
      }

      refetch?.();
      closeModal?.();
      setChild({
        userId: '',
        photoKey: '',
        birthDate: '',
        firstName: '',
        lastName: '',
        schoolYear: '',
        phone: '',
        addressName: '',
      });
    } catch {
      Toast.show({
        type: 'error',
        text1: 'Error al crear o agregar niño',
        visibilityTime: 5000,
      });
    }
  };

  useLayoutEffect(() => {
    navigation.setOptions({ title: 'Editar grupo familiar' });
  }, [navigation]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.section}>Grupo Familiar</Text>
      <TextInput
        style={styles.input}
        value={groupData.name}
        editable={false}
        placeholder="Nombre del grupo"
      />

      <Text style={styles.section}>Datos del Hijo</Text>
      <TextInput
        style={styles.input}
        value={child.firstName}
        onChangeText={text => setChild(c => ({ ...c, firstName: text }))}
        placeholder="Nombre"
      />
      <TextInput
        style={styles.input}
        value={child.lastName}
        onChangeText={text => setChild(c => ({ ...c, lastName: text }))}
        placeholder="Apellido"
      />
      <TextInput
        style={styles.input}
        value={child.schoolYear}
        onChangeText={text => setChild(c => ({ ...c, schoolYear: text }))}
        placeholder="Año escolar"
      />
      <TextInput
        style={styles.input}
        value={child.phone}
        onChangeText={text => setChild(c => ({ ...c, phone: text }))}
        placeholder="Teléfono"
        keyboardType="phone-pad"
      />
      <TextInput
        style={styles.input}
        value={child.addressName}
        onChangeText={text => setChild(c => ({ ...c, addressName: text }))}
        placeholder="Dirección"
      />
      <View style={styles.dateRow}>
        <Text style={{ color: '#38293A', fontWeight: '500', marginRight: 12 }}>
          Fecha nacimiento:
        </Text>
        <DateTimePicker
          value={child.birthDate ? new Date(child.birthDate) : new Date()}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            if (selectedDate) {
              setChild(c => ({ ...c, birthDate: selectedDate.toISOString() }));
            }
          }}
          style={{ flex: 1 }}
        />
      </View>

      <Button title="Guardar" color="#2E2137" onPress={handleSubmit} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
    backgroundColor: '#F1F0F1', // rgb(241, 240, 241)
  },
  section: {
    alignSelf: 'flex-start',
    color: '#38293A',
    fontWeight: '700',
    fontSize: 20,
    marginTop: 16,
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 0,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 999,
    color: '#38293A',
    marginBottom: 16,
    fontSize: 16,
    // ligera sombra para simular tarjeta
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 20,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
});

interface UpdateFamilyGroupFormProps {
  familyGroup: Record<string, any>;
  refetch?: () => void;
  closeModal?: () => void;
}
