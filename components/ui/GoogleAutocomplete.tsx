import React, { useEffect, useMemo, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen'
import { useGoogleAutocomplete } from '@/hooks/google/useGoogleAutocomplete'
import EmptyList from '@/components/ui/EmptyList'

export default function GoogleAutocomplete({
  value,
  onChangeText,
  onSelectPrediction,
  placeholder = 'Busca una dirección',
  debounceMs = 400,
  enabled = true,
}: GoogleAutocompleteProps) {
  const [debouncedValue, setDebouncedValue] = useState(value)
  const [isFocused, setIsFocused] = useState(false)

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedValue(value)
    }, debounceMs)

    return () => clearTimeout(timeout)
  }, [value, debounceMs])

  const {
    data,
    isLoading,
    isFetching,
    error,
  } = useGoogleAutocomplete({
    input: debouncedValue,
    enabled,
  })

  const predictions = useMemo(
    () => data?.suggestions?.map((item: any) => item?.placePrediction).filter(Boolean) ?? [],
    [data?.suggestions]
  )
  const shouldShowList = isFocused && debouncedValue.trim().length > 0

  return (
    <View style={styles.wrapper}>
      <View style={styles.inputContainer}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#8E858C"
          style={styles.input}
          onFocus={() => setIsFocused(true)}
          autoCorrect={false}
          autoCapitalize="none"
        />

        {(isLoading || isFetching) && (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="small" color="#38293A" />
          </View>
        )}
      </View>

      {shouldShowList && (
        <View style={styles.listContainer}>
          {!!error && (
            <Text style={styles.messageText}>No se pudieron cargar sugerencias.</Text>
          )}

          <FlatList
            keyboardShouldPersistTaps="handled"
            data={predictions}
            keyExtractor={(item) => item.placeId}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              !error && !isLoading && !isFetching ? (
                <EmptyList
                  compact
                  title="Sin resultados"
                  message="Intenta buscar con otra dirección."
                />
              ) : null
            }
            renderItem={({ item }) => (
              <Pressable
                style={styles.optionButton}
                onPress={() => {
                  onChangeText(item?.text?.text ?? '')
                  setIsFocused(false)
                  onSelectPrediction?.(item)
                }}
              >
                <Text style={styles.optionTitle} numberOfLines={1}>
                  {item?.structuredFormat?.mainText?.text ?? item?.text?.text ?? ''}
                </Text>
                {!!item?.structuredFormat?.secondaryText?.text && (
                  <Text style={styles.optionSubtitle} numberOfLines={1}>
                    {item.structuredFormat.secondaryText.text}
                  </Text>
                )}
                {!item?.structuredFormat?.secondaryText?.text && (
                  <Text style={styles.optionSubtitle} numberOfLines={1}>
                    {item?.text?.text ?? ''}
                  </Text>
                )}
              </Pressable>
            )}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  inputContainer: {
    position: 'relative',
  },
  input: {
    height: hp('6.2%'),
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: wp('6%'),
    fontSize: hp('1.65%'),
    color: '#38293A',
    paddingRight: wp('14%'),
  },
  loaderWrap: {
    position: 'absolute',
    right: wp('4%'),
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  listContainer: {
    marginTop: hp('0.8%'),
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    maxHeight: hp('28%'),
    overflow: 'hidden',
    paddingVertical: hp('0.6%'),
  },
  optionButton: {
    paddingHorizontal: wp('5%'),
    paddingVertical: hp('1.15%'),
  },
  optionTitle: {
    fontSize: hp('1.65%'),
    color: '#38293A',
    fontWeight: '600',
  },
  optionSubtitle: {
    marginTop: hp('0.2%'),
    fontSize: hp('1.45%'),
    color: '#8E858C',
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E8E3E6',
    marginHorizontal: wp('5%'),
  },
  messageText: {
    paddingHorizontal: wp('5%'),
    paddingVertical: hp('1.4%'),
    fontSize: hp('1.5%'),
    color: '#8E858C',
  },
})

type GoogleAutocompleteProps = {
  value: string
  onChangeText: (text: string) => void
  onSelectPrediction?: (prediction: GooglePlacePrediction) => void
  placeholder?: string
  debounceMs?: number
  enabled?: boolean
}

type GooglePlacePrediction = {
  place?: string
  placeId: string
  text?: {
    text?: string
  }
  structuredFormat?: {
    mainText?: {
      text?: string
    }
    secondaryText?: {
      text?: string
    }
  }
  types?: string[]
}
