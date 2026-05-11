

import { useMutation } from '@tanstack/react-query';
import { restClient } from '../restClient';

export const deleteParent = async ({
  familyGroupId,
  userId,
}: {
  familyGroupId: string;
  userId: string;
}) => {
  try {
    const { data } = await restClient.delete(`/family-groups/${familyGroupId}/users`, {
      data: { userId },
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const useDeleteParent = () => {
  return useMutation({
    mutationFn: deleteParent,
  });
};


export const inviteParentToFamily = async ({
  familyGroupId,
  userId,
}: {
  familyGroupId: string;
  userId: string;
}) => {
  try {
    const { data } = await restClient.put(`/family-groups/${familyGroupId}/users`, {
      userId,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const useInviteParentToFamily = () => {
  return useMutation({
    mutationFn: inviteParentToFamily,
  });
};
