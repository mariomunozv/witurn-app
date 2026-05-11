import axios from 'axios'

type GooglePlaceAutocompleteParams = {
  input: string
  sessionToken?: string
  language?: string
  components?: string
  location?: string
  radius?: number
  strictbounds?: boolean
}

export type GooglePlaceAutocompleteSuggestion = {
  placePrediction?: {
    place: string
    placeId: string
    text: {
      text: string
      matches?: Array<{
        endOffset: number
      }>
    }
  }
  queryPrediction?: {
    text: {
      text: string
      matches?: Array<{
        endOffset: number
      }>
    }
  }
}

export type GooglePlaceAutocompleteResponse = {
  suggestions: GooglePlaceAutocompleteSuggestion[]
}

export type GooglePlaceDetailsResponse = {
  location?: {
    latitude: number
    longitude: number
  }
}

export type GooglePlaceLatLng = {
  latitude: number
  longitude: number
}

const GOOGLE_PLACES_BASE_URL = 'https://places.googleapis.com/v1/places:autocomplete'
const GOOGLE_MAPS_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY

function buildAutocompleteQuery(params: GooglePlaceAutocompleteParams) {
  const query = new URLSearchParams({
    input: params.input,
    key: GOOGLE_MAPS_API_KEY ?? '',
    language: params.language ?? 'es',
  })

  if (params.sessionToken) {
    query.append('sessiontoken', params.sessionToken)
  }

  if (params.components) {
    query.append('components', params.components)
  }

  if (params.location) {
    query.append('location', params.location)
  }

  if (typeof params.radius === 'number') {
    query.append('radius', String(params.radius))
  }

  if (params.strictbounds) {
    query.append('strictbounds', 'true')
  }

  return query.toString()
}

export async function getGooglePlaceAutocomplete(
  params: GooglePlaceAutocompleteParams,
): Promise<GooglePlaceAutocompleteResponse> {
  const trimmedInput = params.input.trim()

  if (!trimmedInput) {
    return {
      suggestions: [],
    }
  }

  if (!GOOGLE_MAPS_API_KEY) {
    throw new Error('GOOGLE_MAPS_API_KEY is not configured')
  }

  try {
    const response = await axios.post<GooglePlaceAutocompleteResponse>(
      GOOGLE_PLACES_BASE_URL,
      {
        input: trimmedInput,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': GOOGLE_MAPS_API_KEY,
         
        },
      },
    )

    return response.data
  } catch (error: any) {
    throw error
  }
}

export async function getGooglePlaceLatLng(
  placeId: string,
): Promise<GooglePlaceLatLng | null> {
  if (!placeId) return null

  if (!GOOGLE_MAPS_API_KEY) {
    throw new Error('GOOGLE_MAPS_API_KEY is not configured')
  }

  try {
    const response = await axios.get<GooglePlaceDetailsResponse>(
      `https://places.googleapis.com/v1/places/${placeId}`,
      {
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': GOOGLE_MAPS_API_KEY,
          'X-Goog-FieldMask': 'location',
        },
      },
    )

    const location = response.data?.location

    if (!location) return null

    return {
      latitude: location.latitude,
      longitude: location.longitude,
    }
  } catch (error: any) {
    throw error
  }
}
