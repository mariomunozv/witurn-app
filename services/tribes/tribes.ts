import { restClient } from './../restClient';
import { useQuery } from '@tanstack/react-query';
import { CONFIG } from '@/constants/Config';
import { jsonLog } from '@/helpers/logs';

const FAMILY_GROUPS = CONFIG.API_ENDPOINTS.FAMILY_GROUPS;

/**
 * GET family-groups/my-tribe
 */
export async function getMyTribe() {
  try {
    const { data } = await restClient.get(`${FAMILY_GROUPS}/my-tribe?populate=true`);
    return data?.data;
  } catch (error: any) {
    jsonLog('Error fetching my tribe:', error);
    throw new Error(
      error?.response?.data?.message || 'Error al obtener mi tribu'
    );
  }
}

/**
 * React Query hook for My Tribe
 */
export function useMyTribe() {
  return useQuery({
    queryKey: ['tribes', 'my-tribe='],
    queryFn: getMyTribe,
  });
}