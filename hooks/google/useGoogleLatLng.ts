

import { useMutation } from '@tanstack/react-query'
import { getGooglePlaceLatLng } from '@/services/google/google'

export function useGoogleLatLng() {
   return useMutation({
    mutationFn: async (placeId: string) => {
      if (!placeId) throw new Error('placeId is required')
      return getGooglePlaceLatLng(placeId)
    },
  })
}