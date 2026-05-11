import { useQuery } from '@tanstack/react-query'
import { getGooglePlaceAutocomplete } from '@/services/google/google'

type UseGoogleAutocompleteParams = {
  input: string
  enabled?: boolean
}

export function useGoogleAutocomplete({
  input,
  enabled = true,
}: UseGoogleAutocompleteParams) {
  const trimmedInput = input.trim()

  return useQuery({
    queryKey: ['google-autocomplete', trimmedInput],
    queryFn: () =>
      getGooglePlaceAutocomplete({
        input: trimmedInput,
        components: 'country:cl',
        language: 'es',
      }),
    enabled: enabled && trimmedInput.length > 0,
    retry: 2,
  })
}