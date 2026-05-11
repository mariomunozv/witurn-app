import React, { useMemo, useState } from 'react';
import { Button, StyleSheet, ScrollView, Text, View } from 'react-native';
import { useCreateFamilyGroup } from '@/services/family/groups';
import { useAuthStore } from '@/stores/authStore';
import PillInput from '@/components/ui/PillInput';


export default function CreateFamilyGroupForm({ refetch, closeModal }: CreateFamilyGroupFormProps) {
  const { user } = useAuthStore();
  const createFamilyGroup = useCreateFamilyGroup()
  
  const [group, setGroup] = useState({
    groupName: '',
    description: '',
  });

  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [touched, setTouched] = useState({ groupName: false, description: false });

  const errors = useMemo(() => {
    const groupNameError =
      (attemptedSubmit || touched.groupName) && group.groupName.trim().length === 0
        ? 'Este campo es obligatorio'
        : '';

    const descriptionError =
      (attemptedSubmit || touched.description) && group.description.trim().length === 0
        ? 'Este campo es obligatorio'
        : '';

    return {
      groupName: groupNameError,
      description: descriptionError,
    };
  }, [attemptedSubmit, touched, group.groupName, group.description]);

  const canSubmit = useMemo(() => {
    return group.groupName.trim().length > 0 && group.description.trim().length > 0;
  }, [group.groupName, group.description]);

  const handleSubmit = () => {
    setAttemptedSubmit(true);

    if (!canSubmit) return;

    const familyGroup = {
      name: group.groupName.trim(),
      description: group.description.trim(),
      userIds: [user!._id],
    };

    createFamilyGroup.mutate(familyGroup, {
      onSuccess: () => {
        refetch?.();
        closeModal?.();
      },
    });
  };


  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.field}>
        <PillInput
          value={group.groupName}
          onChangeText={(text) => setGroup((g) => ({ ...g, groupName: text }))}
          placeholder="Nombre del grupo"
          onBlur={() => setTouched((t) => ({ ...t, groupName: true }))}
          style={errors.groupName ? styles.inputError : undefined}
        />
        {errors.groupName ? (
          <Text style={styles.errorText}>{errors.groupName}</Text>
        ) : null}
      </View>

      <View style={styles.field}>
        <PillInput
          value={group.description}
          onChangeText={(text) => setGroup((g) => ({ ...g, description: text }))}
          placeholder="Descripción"
          onBlur={() => setTouched((t) => ({ ...t, description: true }))}
          style={errors.description ? styles.inputError : undefined}
        />
        {errors.description ? (
          <Text style={styles.errorText}>{errors.description}</Text>
        ) : null}
      </View>
      <Button title="Guardar" onPress={handleSubmit} disabled={!canSubmit} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  field: {
    marginBottom: 12,
  },
  inputError: {
    borderWidth: 1,
    borderColor: 'rgba(220, 53, 69, 0.7)',
  },
  errorText: {
    marginTop: 6,
    marginLeft: 6,
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(220, 53, 69, 0.9)',
  },
});

interface CreateFamilyGroupFormProps {
  refetch?: () => void;
  closeModal?: () => void;
}