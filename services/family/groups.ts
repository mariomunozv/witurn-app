import { restClient } from '../restClient'
import { CONFIG } from '@/constants/Config';
import { useQuery, useMutation } from '@tanstack/react-query'

const FAMILY = CONFIG.API_ENDPOINTS.FAMILY_GROUPS;
export const createFamilyGroup = async (groupData: any) => {
  try {
    const { data } = await restClient.post(`${FAMILY}`, groupData);
    return data;
  } catch (error) {
    throw error;
  }
}


export const getFamilyGroup = async (_id: string) => {
  try {
    const { data } = await restClient.get(`${FAMILY}/${_id}`);
    return data.data
  } catch (error) {
    throw error
  }
}

export const getFamilyGroups = async () => {
  try {
    const { data } = await restClient.get(`${FAMILY}`);
    return data.data;
  } catch (error) {
    throw error;
  }
}

export const useFamilyGroup = (_id: string) => {
  return useQuery({
    queryKey: ['familyGroup', _id],
    queryFn: () => getFamilyGroup(_id),
    enabled: !!_id,
  });
}

export const useFamilyGroups = () => {
  return useQuery({
    queryKey: ['familyGroups-list'],
    queryFn: getFamilyGroups,
  });
}

export const useCreateFamilyGroup = () => {
  return useMutation({
    mutationFn: createFamilyGroup,
  });
}
