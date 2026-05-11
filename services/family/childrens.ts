import { useMutation, useQuery } from '@tanstack/react-query';
import { restClient } from '../restClient';

type ChildToTribePayload = {
  childId?: string;
  photoUrl: string;
  birthDate: string;
  firstName: string;
  lastName: string;
  schoolYear: string;
  phone: string;
  documentNumber?: string;
  guardianIds?: string[];
  addressIds: string[];
  defaultAddressId: string;
};

export const deleteChild = async ({
  familyGroupId,
  childId,
}: {
  familyGroupId: string;
  childId: string;
}) => {
  try {
    const { data } = await restClient.delete(`/family-groups/${familyGroupId}/children`, {
      data: { childId },
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const useDeleteChild = () => {
  return useMutation({
    mutationFn: deleteChild,
  });
};


export const getChildrens = async () => {
  try {
    const { data } = await restClient.get(`/children`);
    return data.data.results;
  } catch (error) {
    throw error;
  }
};

export const useChildrens = () => {
  return useQuery({
    queryKey: ['childrens'],
    queryFn: () => getChildrens(),
  });
};


export const putChildIntoFamilyGroup = async ({
  familyGroupId,
  childId,
}: {
  familyGroupId: string;
  childId: string;
}) => {
  try {
    const { data } = await restClient.put(`/family-groups/${familyGroupId}/children`, {
      childId,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const usePutChildIntoFamilyGroup = () => {
  return useMutation({
    mutationFn: putChildIntoFamilyGroup,
  });
};

export const createChild = async (childData: any) => {
  try {
    const { data } = await restClient.post('/children', childData);
    return data;
  } catch (error) {
    throw error;
  }
};

export const useCreateChild = () => {
  return useMutation({
    mutationFn: createChild,
  });
};


export const createChildToTribe = async ({
  familyGroupId,
  payload,
}: {
  familyGroupId: string;
  payload: ChildToTribePayload;
}) => {
  try {
    const { data } = await restClient.post(
      `/family-groups/${familyGroupId}/children`,
      payload
    );
    return data;
  } catch (error) {
    throw error;
  }
};

export const useCreateChildToTribe = () => {
  return useMutation({
    mutationFn: createChildToTribe,
  });
};

export const editChildToTribe = async ({
  familyGroupId,
  payload,
}: {
  familyGroupId: string;
  payload: ChildToTribePayload;
}) => {
  try {
    if (!payload.childId) {
      throw new Error('childId is required to edit a child');
    }

    const { childId, ...body } = payload;

    const { data } = await restClient.put(
      `/children/${childId}`,
      body
    );
    return data;
  } catch (error) {
    throw error;
  }
};

export const useEditChildToTribe = () => {
  return useMutation({
    mutationFn: editChildToTribe,
  });
};

export const deleteChildFromTribe = async ({
  familyGroupId,
  childId,
}: {
  familyGroupId: string;
  childId: string;
}) => {
  try {
    const { data } = await restClient.delete(
      `/family-groups/${familyGroupId}/children`,
      {
        data: { childId },
      }
    );

    return data;
  } catch (error) {
    throw error;
  }
};

export const useDeleteChildFromTribe = () => {
  return useMutation({
    mutationFn: deleteChildFromTribe,
  });
};
