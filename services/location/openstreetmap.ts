import { useQuery } from '@tanstack/react-query';

export interface Coordinates {
  address: string;
  lat: number | null;
  lon: number | null;
}

export interface AddressSuggestion {
  place_id: number
  display_name: string
  lat: string
  lon: string
  address?: {
    house_number?: string
    road?: string
    neighbourhood?: string
    suburb?: string
    city?: string
    town?: string
    village?: string
    state?: string
    postcode?: string
    country?: string
    country_code?: string
  }
}

export const getCoordinatesFromAddress = async (address: string | string[], countryCode?: string): Promise<Coordinates[]> => {
  const fetchCoords = async (addr: string): Promise<Coordinates> => {
    let url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
      addr
    )}&limit=5&addressdetails=1&namedetails=1&extratags=1&dedupe=1`;
    if (countryCode) {
      url += `&countrycodes=${encodeURIComponent(countryCode)}`;
    }
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'TurnoApp/1.0 (support@turnoapp.cl)',
        'Accept-Language': 'es-CL,es;q=0.9,en;q=0.8',
      },
    });
    if (!res.ok) {
      throw new Error(`Error fetching coordinates: ${res.statusText}`);
    }
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) {
      return { address: addr, lat: null, lon: null };
    }

    // Prefer results that include a house number when the query has digits.
    const queryHasNumber = /\d/.test(addr)
    const pickBest = (arr: any[]) => {
      if (!queryHasNumber) return arr[0]

      const withHouseNumber = arr.find((r) => r?.address?.house_number)
      if (withHouseNumber) return withHouseNumber

      const withDigitsInDisplay = arr.find((r) => /\d/.test(String(r?.display_name ?? '')))
      if (withDigitsInDisplay) return withDigitsInDisplay

      return arr[0]
    }

    const best = pickBest(data)

    const lat = Number.parseFloat(best?.lat)
    const lon = Number.parseFloat(best?.lon)

    return {
      address: addr,
      lat: Number.isFinite(lat) ? lat : null,
      lon: Number.isFinite(lon) ? lon : null,
    };
  };

  if (Array.isArray(address)) {
    return Promise.all(address.map((addr) => fetchCoords(addr)));
  } else {
    return Promise.all([fetchCoords(address)]);
  }
};

export const getAddressAutocomplete = async (
  query: string,
  countryCode?: string,
  limit = 5
): Promise<AddressSuggestion[]> => {
  const q = (query ?? '').trim()
  if (q.length < 3) return []

  let url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
    q
  )}&limit=${encodeURIComponent(String(limit))}&addressdetails=1&namedetails=0&extratags=0&dedupe=1`

  if (countryCode) {
    url += `&countrycodes=${encodeURIComponent(countryCode)}`
  }

  const res = await fetch(url, {
    headers: {
      'User-Agent': 'TurnoApp/1.0 (support@turnoapp.cl)',
      'Accept-Language': 'es-CL,es;q=0.9,en;q=0.8',
    },
  })

  if (!res.ok) {
    throw new Error(`Error fetching autocomplete: ${res.statusText}`)
  }

  const data = await res.json()
  return Array.isArray(data) ? (data as AddressSuggestion[]) : []
}

export const useGetCoordinatesFromAddress = (
  address: string | string[],
  countryCode?: 'CL',
  options?: Record<string, unknown>
) => {
  return useQuery({
    queryKey: ['coordinates', address, countryCode],
    queryFn: () => getCoordinatesFromAddress(address, countryCode),
    enabled: Array.isArray(address) ? address.length > 0 : !!address,
    staleTime: 1000 * 60 * 5,
    retry: false,
    ...options,
  });
};

export const useAddressAutocomplete = (
  query: string,
  countryCode?: 'CL',
  options?: Record<string, unknown>
) => {
  const q = (query ?? '').trim()

  return useQuery({
    queryKey: ['address-autocomplete', q, countryCode],
    queryFn: () => getAddressAutocomplete(q, countryCode, 5),
    enabled: q.length >= 3,
    staleTime: 1000 * 60 * 10,
    retry: false,
    ...options,
  })
}