import { useQuery, UseQueryOptions, useMutation, UseMutationOptions } from '@tanstack/react-query';
import { restClient } from '../restClient';

export const getShifts = async (
  params: Partial<GetShiftsParams> = { populate: true, page: 1, limit: 100 }
): Promise<Shift[]> => {
  const { _id, populate = true, page = 1, limit = 100 } = params;

  // Si viene _id usamos el endpoint /shifts/{id}
  if (_id) {
    const { data } = await restClient.get(`/shifts/${_id}`, {
      params: { populate: Boolean(populate) },
    });

    // Normalizamos por si la API devuelve data directo o data.data
    const result = data?.data ?? data;

    // mantenemos el contrato de retorno como array
    return Array.isArray(result) ? result : [result];
  }

  // Caso listado normal
  const normalized = {
    populate: Boolean(populate),
    page: Number(page ?? 1),
    limit: Number(limit ?? 100),
  };

  const { data } = await restClient.get('/shifts', { params: normalized });
  return data.data.results;
};

export const getActiveShifts = async (): Promise<Shift[]> => {
  const { data } = await restClient.get('/shifts/active');
  // Normalizamos por si la API devuelve data directo o data.data
  return (data?.data ?? data) as Shift[];
};

export interface CreateShiftChild {
  childId: string;
  address: string;
  order: number;
}

export interface CreateShiftPayload {
  shiftGroupId: string;
  children: CreateShiftChild[];
  scheduledTime: string; // ISO string
}

export const createShift = async (payload: CreateShiftPayload): Promise<Shift> => {
  const { data } = await restClient.post('/shifts', payload );
  return data.data;
};

export const useCreateShift = (
  options?: UseMutationOptions<Shift, unknown, CreateShiftPayload, unknown>
) => {
  return useMutation<Shift, unknown, CreateShiftPayload, unknown>({
    mutationFn: (payload: CreateShiftPayload) => createShift(payload),
    ...(options ?? {}),
  });
};

export const useGetShifts = (
  params: Partial<GetShiftsParams> = {},
  options?: UseQueryOptions<Shift[], unknown, Shift[], [string, Partial<GetShiftsParams>]>
) => {
  return useQuery({
    queryKey: ['shifts+', params],
    queryFn: () => getShifts(params),
    // permite deshabilitar o personalizar desde afuera
    ...(options ?? {}),
  });
};

export const useGetActiveShifts = (
  options?: UseQueryOptions<Shift[], unknown, Shift[], ['shifts-active']>
) => {
  return useQuery({
    queryKey: ['shifts-active'],
    queryFn: getActiveShifts,
    ...(options ?? {}),
  });
};

export const finishShift = async ({ id }: FinishShiftParams): Promise<Shift> => {
  const { data } = await restClient.patch(`/shifts/${id}/finish`);
  return data;
};

export const useFinishShift = (
  options?: UseMutationOptions<Shift, unknown, FinishShiftParams, unknown>
) => {
  return useMutation<Shift, unknown, FinishShiftParams, unknown>({
    mutationFn: (params: FinishShiftParams) => finishShift(params),
    ...(options ?? {}),
  });
};

export interface UpdateLastPositionParams {
  id: string;
  latitude: number;
  longitude: number;
}

export const updateLastPosition = async (
  { id, latitude, longitude }: UpdateLastPositionParams
): Promise<Shift> => {
  const { data } = await restClient.patch(`/shifts/${id}/last-position`, {
    latitude,
    longitude,
  });
  // Algunas APIs devuelven `{ data: Shift }` y otras el objeto directo
  return (data?.data ?? data) as Shift;
};

export const useUpdateLastPosition = (
  options?: UseMutationOptions<
    Shift,
    unknown,
    UpdateLastPositionParams,
    unknown
  >
) => {
  return useMutation<Shift, unknown, UpdateLastPositionParams, unknown>({
    mutationFn: (params: UpdateLastPositionParams) => updateLastPosition(params),
    ...(options ?? {}),
  });
};

export interface FinishShiftParams {
  id: string;
}

export interface Shift {
  _id?: string;
  id?: string;
  userId?: string;
  name?: string;
  startTime?: string;
  finishTime?: string;
  endTime?: string;
  scheduledTime?: string;
  status?: string;
  isDeleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
  children?: Array<any>;
  shiftGroupId?: string;
  shiftGroup?: {
    _id?: string;
    id?: string;
    name?: string;
    address?: any;
    [key: string]: any;
  };
  lastPosition?: {
    latitude?: number;
    longitude?: number;
    updatedAt?: string;
    [key: string]: any;
  };
  actionType?: 'pickup' | 'dropoff' | string;
  [key: string]: any;
}

export type ShiftStatus = 'active' | 'completed' | 'cancelled';
export type SortOrder = 'ASC' | 'DESC';

export interface GetShiftsParams {
  /** Filtro por _id específico */
  _id?: string;
  /** Límite de resultados por página (API lo marca como string). */
  limit: number | string;
  /** Página a consultar */
  page: number;
  /** Campo por el que ordenar */
  sort: string;
  /** Dirección de orden */
  order: SortOrder;
  /** Incluir eliminados */
  isDeleted: boolean;
  /** Incluir populate de relaciones */
  populate: boolean;
  /** Estado del turno */
  status?: ShiftStatus;
  /** Filtrar por grupo de turnos */
  shiftGroupId?: string;
}
