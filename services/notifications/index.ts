import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { restClient } from '../restClient';
import type {
  AppNotification,
  NotificationsPage,
  NotificationsQueryParams,
} from '@/types/notifications';

export const NOTIFICATIONS_QUERY_KEY = ['notifications'] as const;

function normalizeNotificationsResponse(response: any): NotificationsPage {
  const payload = response?.data?.results
    ? response.data
    : response?.results
      ? response
      : Array.isArray(response?.data)
        ? { results: response.data }
        : response;

  if (Array.isArray(payload)) {
    return { results: payload };
  }

  if (Array.isArray(payload?.results)) {
    return payload;
  }

  return { results: [] };
}

export const getNotifications = async (
  params: NotificationsQueryParams = {}
): Promise<AppNotification[]> => {
  const { data } = await restClient.get('/notifications', { params });
  return normalizeNotificationsResponse(data).results;
};

export const useNotifications = (params: NotificationsQueryParams = {}) => {
  return useQuery({
    queryKey: [...NOTIFICATIONS_QUERY_KEY, params],
    queryFn: () => getNotifications(params),
    staleTime: 0,
  });
};

type ReadNotificationPayload = {
  id: string;
};

export const readNotification = async ({ id }: ReadNotificationPayload) => {
  const { data } = await restClient.patch(`/notifications/${id}/read`);
  return data;
};

export const useReadNotification = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: readNotification,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    },
  });
};
