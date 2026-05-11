export type UpdateAddressPayload = {
  userId?: string;
  familyGroupId?: string;
  type?: 'personal' | 'grupal' | 'group' | string;
  name?: string;
  street?: string;
  number?: string;
  city?: string;
  state?: string;
  queryBaseString?: string;
  latitude?: number | string;
  longitude?: number | string;
  // The app uses isDefault; backend returns/accepts `default`.
  isDefault?: boolean;
  default?: boolean;
  // allow extra keys without breaking
  [key: string]: any;
};
import { restClient } from './../restClient';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CONFIG } from '@/constants/Config';
import { jsonLog } from '@/helpers/logs';
import { extractPaginatedResults } from '@/utils/api';

const ADDRESSES = CONFIG.API_ENDPOINTS.ADDRESSES;
const ADDRESSES_QUERY_KEY = ['addresses-'] as const;

/* =========================
   TYPES
========================= */

export type CreateAddressPayload = {
  userId?: string;
  familyGroupId?: string;
  name: string;
  street: string;
  city: string;
  state: string;
  country?: string;
  zipCode?: string;
  number?: string;
  latitude: number | string;
  longitude: number | string;
  // The app uses isDefault; backend returns/accepts `default`.
  isDefault?: boolean;
  default?: boolean;
  // allow extra keys without breaking
  [key: string]: any;
};

export type AddressItem = {
  _id: any;
  userId?: string;
  queryBaseString?: string;
  name: string;
  default?: boolean;
  street?: string;
  number?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  latitude?: string | number;
  longitude?: string | number;
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
  [key: string]: any;
};

export type AddressesListResponse = {
  total: number;
  page: number;
  limit: number;
  results: AddressItem[];
  [key: string]: any;
};

export type GetAddressesParams = {
  page?: number;
  limit?: number;
  familyGroupId?: string;
};

/* =========================
   API CALLS
========================= */

function buildAddressesUrl({ page, limit, familyGroupId }: Required<GetAddressesParams>) {
  const query = [
    familyGroupId ? `familyGroupId=${encodeURIComponent(familyGroupId)}` : null,
    `page=${encodeURIComponent(String(page))}`,
    `limit=${encodeURIComponent(String(limit))}`,
  ].filter(Boolean).join('&');

  return `${ADDRESSES}?${query}`;
}

async function fetchAddresses(params: Required<GetAddressesParams>) {
  const { data } = await restClient.get(buildAddressesUrl(params));
  return extractPaginatedResults<AddressItem>(data);
}

function mergeAddresses(...lists: AddressItem[][]) {
  const seen = new Set<string>();
  const merged: AddressItem[] = [];

  lists.flat().forEach((address) => {
    const id = String(address?._id ?? address?.id ?? '').trim();

    if (id) {
      if (seen.has(id)) return;
      seen.add(id);
    }

    merged.push(address);
  });

  return merged;
}

/** GET /addresses and /addresses?familyGroupId={familyGroupId} merged by id */
export async function getAddresses(params?: GetAddressesParams) {
  try {
    const page = params?.page ?? 0;
    const limit = params?.limit ?? 100;
    const familyGroupId = String(params?.familyGroupId ?? '').trim();
    const baseParams = { page, limit, familyGroupId: '' };

    if (!familyGroupId) {
      return fetchAddresses(baseParams);
    }

    const [userAddresses, familyGroupAddresses] = await Promise.all([
      fetchAddresses(baseParams),
      fetchAddresses({ page, limit, familyGroupId }),
    ]);
    const mergedAddresses = mergeAddresses(userAddresses, familyGroupAddresses);

    return mergedAddresses;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || 'Error al obtener direcciones');
  }
}

/** POST /addresses */
export async function createAddress(payload: CreateAddressPayload) {
  try {
    const normalized = {
      ...payload,
      default: typeof payload.default === 'boolean' ? payload.default : Boolean(payload.isDefault),
    };
    delete (normalized as any).isDefault;

    const { data } = await restClient.post(ADDRESSES, normalized);
    jsonLog('Address created:', data);
    return data;
  } catch (error: any) {
    throw new Error(
      error?.response?.data?.message || 'Error al crear dirección'
    );
  }
}

/** PUT /addresses/{addressId} */
export async function updateAddress(addressId: string, payload: UpdateAddressPayload) {
  try {
    const normalized = {
      ...payload,
      default: typeof payload.default === 'boolean' ? payload.default : (typeof payload.isDefault === 'boolean' ? payload.isDefault : undefined),
    };

    // Avoid sending undefined fields (clean payload)
    Object.keys(normalized).forEach((k) => {
      if ((normalized as any)[k] === undefined) delete (normalized as any)[k];
    });

    delete (normalized as any).isDefault;

    const { data } = await restClient.put(`${ADDRESSES}/${addressId}`, normalized);
    jsonLog('Address updated:', data);
    return data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || 'Error al editar dirección');
  }
}

/** DELETE /addresses/{addressId} */
export async function deleteAddress(addressId: string) {
  try {
    const { data } = await restClient.delete(`${ADDRESSES}/${addressId}`);
    jsonLog('Address deleted:', data);
    return data;
  } catch (error: any) {
    throw new Error(
      error?.response?.data?.message || 'Error al eliminar dirección'
    );
  }
}

/* =========================
   REACT QUERY HOOKS
========================= */

export function useAddresses(
  params?: GetAddressesParams,
  options?: { enabled?: boolean }
) {
  const page = params?.page ?? 0;
  const limit = params?.limit ?? 100;
  const familyGroupId = String(params?.familyGroupId ?? '').trim();

  return useQuery({
    queryKey: [...ADDRESSES_QUERY_KEY, page, limit, familyGroupId || 'all'],
    queryFn: () => getAddresses({ page, limit, familyGroupId }),
    enabled: options?.enabled ?? true,
  });
}

export function useCreateAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAddress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADDRESSES_QUERY_KEY });
    },
  });
}

export function useDeleteAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAddress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADDRESSES_QUERY_KEY });
    },
  });
}

export function useUpdateAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ addressId, payload }: { addressId: string; payload: UpdateAddressPayload }) =>
      updateAddress(addressId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADDRESSES_QUERY_KEY });
    },
  });
}
