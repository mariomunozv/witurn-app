import { useCallback, useEffect, useMemo, useRef } from 'react'
import { Animated, PanResponder } from 'react-native'
import { heightPercentageToDP as hp } from 'react-native-responsive-screen'

export const useRouteSheet = ({
  isExpandedByDefault = false,
}: UseRouteSheetParams = {}) => {
  const expandedOffset = 0
  const collapsedOffset = useMemo(() => hp('24%'), [])

  const initialOffset = isExpandedByDefault ? expandedOffset : collapsedOffset

  const sheetTranslateY = useRef(new Animated.Value(initialOffset)).current
  const currentSheetOffsetRef = useRef(initialOffset)
  const dragStartOffsetRef = useRef(initialOffset)

  useEffect(() => {
    sheetTranslateY.setValue(initialOffset)
    currentSheetOffsetRef.current = initialOffset
    dragStartOffsetRef.current = initialOffset
  }, [initialOffset, sheetTranslateY])

  const snapSheet = useCallback((target: SnapTarget) => {
    const toValue = target === 'expanded' ? expandedOffset : collapsedOffset

    sheetTranslateY.stopAnimation(() => {
      Animated.timing(sheetTranslateY, {
        toValue,
        duration: 220,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (!finished) return

        sheetTranslateY.setValue(toValue)
        currentSheetOffsetRef.current = toValue
        dragStartOffsetRef.current = toValue
      })
    })

    currentSheetOffsetRef.current = toValue
    dragStartOffsetRef.current = toValue
  }, [collapsedOffset, expandedOffset, sheetTranslateY])

  const toggleSheet = useCallback(() => {
    const isCurrentlyCollapsed = currentSheetOffsetRef.current >= collapsedOffset - 4
    snapSheet(isCurrentlyCollapsed ? 'expanded' : 'collapsed')
  }, [collapsedOffset, snapSheet])

  const sheetPanResponder = useMemo(() => {
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_evt, gestureState) => {
        return Math.abs(gestureState.dy) > 6
      },
      onPanResponderGrant: () => {
        dragStartOffsetRef.current = currentSheetOffsetRef.current
      },
      onPanResponderMove: (_evt, gestureState) => {
        const nextValue = dragStartOffsetRef.current + gestureState.dy
        const clampedValue = Math.max(expandedOffset, Math.min(collapsedOffset, nextValue))
        currentSheetOffsetRef.current = clampedValue
        sheetTranslateY.setValue(clampedValue)
      },
      onPanResponderRelease: (_evt, gestureState) => {
        const releaseOffset = dragStartOffsetRef.current + gestureState.dy
        const clampedOffset = Math.max(expandedOffset, Math.min(collapsedOffset, releaseOffset))
        const midpoint = (collapsedOffset - expandedOffset) / 2
        const shouldExpand = gestureState.vy < -0.35 || clampedOffset <= midpoint

        snapSheet(shouldExpand ? 'expanded' : 'collapsed')
      },
      onPanResponderTerminate: () => {
        const midpoint = (collapsedOffset - expandedOffset) / 2
        const shouldExpand = currentSheetOffsetRef.current <= midpoint
        snapSheet(shouldExpand ? 'expanded' : 'collapsed')
      },
    })
  }, [collapsedOffset, expandedOffset, sheetTranslateY, snapSheet])

  return {
    sheetTranslateY,
    collapsedOffset,
    expandedOffset,
    toggleSheet,
    snapSheet,
    sheetPanResponder,
  }
}

export default useRouteSheet


type UseRouteSheetParams = {
  isExpandedByDefault?: boolean
}

type SnapTarget = 'collapsed' | 'expanded'