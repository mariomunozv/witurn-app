
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { restClient } from '../restClient';
import { NOTIFICATIONS_QUERY_KEY } from '@/services/notifications/index';


export interface InviteUserPayload {
  userId: string;
  shiftGroupId: string;
}

export const inviteUserToShiftGroup = async (payload: InviteUserPayload) => {
  const { data } = await restClient.post('/shift-groups/invite-user', payload);
  return data?.data ?? data;
};

export const useInviteUserToShiftGroup = () => {
  return useMutation({
    mutationFn: inviteUserToShiftGroup,
  });
};

export interface InviteExternalPayload {
  email: string;
  shiftGroupId: string;
}

export const inviteExternalToShiftGroup = async (payload: InviteExternalPayload) => {
  const { data } = await restClient.post('/shift-groups/invite-external', payload);
  return data?.data ?? data;
};

export const useInviteExternalToShiftGroup = () => {
  return useMutation({
    mutationFn: inviteExternalToShiftGroup,
  });
};

export interface AcceptInvitationPayload {
  id: string;
  familyGroupId: string;
}

export const acceptInvitation = async ({ id, familyGroupId }: AcceptInvitationPayload) => {
  const { data } = await restClient.post(`/shift-groups/${id}/accept-invitation`, {
    familyGroupId,
  });
  return data?.data ?? data;
};

export const useAcceptInvitation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: acceptInvitation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['shiftGroups'] });
      queryClient.invalidateQueries({ queryKey: ['shiftGroup'] });
      queryClient.invalidateQueries({ queryKey: ['shifts+'] });
      queryClient.invalidateQueries({ queryKey: ['shifts-active'] });
      queryClient.invalidateQueries({ queryKey: ['me'] });
      queryClient.invalidateQueries({ queryKey: ['tribes'] });
    },
  });
};

export interface DeclineInvitationPayload {
  shiftGroupId: string;
}

export const declineInvitation = async ({ shiftGroupId }: DeclineInvitationPayload) => {
  const { data } = await restClient.post(`/shift-groups/${shiftGroupId}/decline-invitation`);
  return data?.data ?? data;
};

export const useDeclineInvitation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: declineInvitation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['shiftGroups'] });
      queryClient.invalidateQueries({ queryKey: ['shiftGroup'] });
      queryClient.invalidateQueries({ queryKey: ['shifts+'] });
      queryClient.invalidateQueries({ queryKey: ['shifts-active'] });
      queryClient.invalidateQueries({ queryKey: ['me'] });
      queryClient.invalidateQueries({ queryKey: ['tribes'] });
    },
  });
};
