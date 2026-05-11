import {restClient} from '../restClient'
import { CONFIG } from '@/constants/Config';
import { useQuery } from '@tanstack/react-query'
import { useMutation } from '@tanstack/react-query';

const SHIFT_GROUPS = CONFIG.API_ENDPOINTS.SHIFT_GROUPS;

export const getShiftGroup = async (_id: string) => {
  try {
    const { data } = await restClient.get(`${SHIFT_GROUPS}/${_id}?populate=true`);
    return data.data
  } catch (error) {
    throw error
  }
}

export const getShiftGroups = async () => {
  try {
    const { data } = await restClient.get(`${SHIFT_GROUPS}?populate=true`);
    return data.data.results;
  } catch (error) {
    throw error;
  }
}

export const useShiftGroup = (_id: string) => {
  return useQuery({
    queryKey: ['shiftGroup', _id],
    queryFn: () => getShiftGroup(_id),
    enabled: !!_id
  });
}

export const useShiftGroups = () => {
  return useQuery({
    queryKey: ['shiftGroups'],
    queryFn: getShiftGroups,
  });
}

export const getDataForCreateShiftGroup = async () => {
  try {
    const { data } = await restClient.get(`${SHIFT_GROUPS}/create?populate=true`);
    return data.data;
  } catch (error) {
    throw error;
  }
}

export const useDataForCreateShiftGroup = () => {
  return useQuery({
    queryKey: ['shiftGroups', 'create'],
    queryFn: getDataForCreateShiftGroup,
  });
}

export const createShiftGroup = async (payload: any) => {
  try {
    const { data } = await restClient.post(`${SHIFT_GROUPS}`, payload);
    return data.data;
  } catch (error) {
    throw error;
  }
}

export const useCreateShiftGroup = () => {
  return useMutation({
    mutationFn: createShiftGroup,
  });
}

// -------- UPDATE SHIFT GROUP --------

export type UpdateShiftGroupPayload = {
  name?: string
  description?: string
  addressId?: string
  startDate?: string
  endDate?: string
  isActive?: boolean
  schedule?: {
    sunday?: any[]
    monday?: any[]
    tuesday?: any[]
    wednesday?: any[]
    thursday?: any[]
    friday?: any[]
    saturday?: any[]
  }
}

export const updateShiftGroup = async (
  shiftGroupId: string,
  payload: UpdateShiftGroupPayload
) => {
  try {
    const { data } = await restClient.put(
      `${SHIFT_GROUPS}/${shiftGroupId}`,
      payload
    )
    return data.data
  } catch (error) {
    throw error
  }
}

export const useUpdateShiftGroup = () => {
  return useMutation({
    mutationFn: ({
      shiftGroupId,
      payload,
    }: {
      shiftGroupId: string
      payload: UpdateShiftGroupPayload
    }) => updateShiftGroup(shiftGroupId, payload),
  })
}
