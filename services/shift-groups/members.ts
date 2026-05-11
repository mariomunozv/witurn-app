

import { useMutation } from '@tanstack/react-query';
import { restClient } from '../restClient';

const addMember = async (payload: {
  shiftGroupId: string;
  familyGroupId: string;
  memberType: 'user' | 'child';
  memberId: string;
  defaultAddress?: string;
  address?: {
    monday: string;
    tuesday: string;
    wednesday: string;
    thursday: string;
    friday: string;
    saturday: string;
    sunday: string;
  };
}) => {
  const { data } = await restClient.post('/shift-groups/add-member', payload);
  return data;
};

export const useAddMember = () =>
  useMutation({
    mutationFn: addMember,
  });

const removeMember = async (payload: {
  shiftGroupId: string;
  familyGroupId: string;
  memberType: 'user' | 'child';
  memberId: string;
}) => {
  const { data } = await restClient.delete('/shift-groups/remove-member', { data: payload });
  return data;
};

export const useRemoveMember = () =>
  useMutation({
    mutationFn: removeMember,
  });


const deactivateMember = async ({
  shiftGroupId,
  ...payload
}: {
  shiftGroupId: string;
  familyGroupId: string;
  memberType: 'user' | 'child';
  memberId: string;
}) => {
  const { data } = await restClient.post(`/shift-groups/${shiftGroupId}/deactivate-member`, payload);
  return data;
};

export const useDeactivateMember = () =>
  useMutation({
    mutationFn: deactivateMember,
  });

// EditMember types and functions
export type EditMemberPayload = {
  shiftGroupId: string;
  familyGroupId: string;
  memberType: 'user' | 'child';
  memberId: string;
  address: {
    monday: string;
    tuesday: string;
    wednesday: string;
    thursday: string;
    friday: string;
    saturday: string;
    sunday: string;
  };
  availabilityInGroup?: {
    monday: { startHour: number; startMinutes: number; endHour: number; endMinutes: number }[];
    tuesday: { startHour: number; startMinutes: number; endHour: number; endMinutes: number }[];
    wednesday: { startHour: number; startMinutes: number; endHour: number; endMinutes: number }[];
    thursday: { startHour: number; startMinutes: number; endHour: number; endMinutes: number }[];
    friday: { startHour: number; startMinutes: number; endHour: number; endMinutes: number }[];
    saturday: { startHour: number; startMinutes: number; endHour: number; endMinutes: number }[];
    sunday: { startHour: number; startMinutes: number; endHour: number; endMinutes: number }[];
  };
};

const editMember = async (payload: EditMemberPayload) => {
  const { data } = await restClient.post('/shift-groups/edit-member', payload);
  return data;
};

export const useEditMember = () =>
  useMutation({
    mutationFn: editMember,
  });