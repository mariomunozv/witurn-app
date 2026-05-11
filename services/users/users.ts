import { restClient } from './../restClient';
import { useQuery } from '@tanstack/react-query';
import { CONFIG } from '@/constants/Config';
import { useAuthStore } from '@/stores/authStore';
import { jsonLog } from '@/helpers/logs';

const USERS = CONFIG.API_ENDPOINTS.USERS

export async function getUsers(username?: string) {
  try {
    const url = username ? `${USERS}?username=${encodeURIComponent(username)}` : USERS;
    const { data: response } = await restClient.get(url);
    return response;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || 'Error al obtener usuarios');
  }
}

export function useUsers(username?: string) {
  return useQuery({
    queryKey: ['users', username],
    queryFn: () => getUsers(username),
  });
}
export async function getMe() {
  try {
    const { data } = await restClient.get(`${USERS}/me`);
    useAuthStore.getState().setUser(data.data);
    return data?.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || 'Error al obtener el usuario actual');
  }
}

export async function getWeeklyAgenda() {
  try {
    const { data } = await restClient.get(`${USERS}/me/weekly-agenda`);
    return data?.data ?? data;
  } catch (error: any) {
    throw new Error(
      error?.response?.data?.message || 'Error al obtener la agenda semanal'
    );
  }
}

export function useWeeklyAgenda() {
  return useQuery({
    queryKey: ['weekly-agenda'],
    queryFn: getWeeklyAgenda,
    refetchInterval: 60000,
  });
}

export function useMe() {
  return useQuery({
    queryKey: ['me'],
    queryFn: getMe,
  });
}