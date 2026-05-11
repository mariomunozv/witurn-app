import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { View, Text, StyleSheet, LayoutChangeEvent } from 'react-native'
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'

type SliderToGoProps = {
  label?: string
  onSlideComplete: () => void
  disabled?: boolean
  /** 0..1, how far the thumb must be slid to trigger */
  threshold?: number
  /** ms to wait before resetting after completion */
  autoResetMs?: number
}

const THUMB_W = 52

const clamp = (v: number, min: number, max: number) => {
  'worklet'
  return Math.max(min, Math.min(max, v))
}

export default function SliderToGo({
  label = 'Desliza para GO',
  onSlideComplete,
  disabled = false,
  threshold = 0.8,
  autoResetMs = 500,
}: SliderToGoProps) {
  const [trackW, setTrackW] = useState(0)

  const maxX = Math.max(0, trackW - THUMB_W)
  const x = useSharedValue(0)
  const startX = useSharedValue(0)
  const completed = useSharedValue(false)
  const hint = useSharedValue(0)
  const trackWsv = useSharedValue(0)

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width
    setTrackW(w)
    trackWsv.value = w
  }, [trackWsv])

  const reset = useCallback(() => {
    // Reset happens on JS side by updating shared values.
    // We keep it simple: animate back to 0.
    completed.value = false
    x.value = withTiming(0, { duration: 180 })
  }, [completed, x])

  const scheduleReset = useCallback(
    (ms: number) => {
      setTimeout(() => {
        reset()
      }, ms)
    },
    [reset]
  )

  const safeThreshold = useMemo(() => {
    const t = Number(threshold)
    if (!Number.isFinite(t)) return 0.8
    return Math.max(0.1, Math.min(0.99, t))
  }, [threshold])

  useEffect(() => {
    if (disabled) {
      hint.value = 0
      return
    }

    // Traveling + pulsing hint: repeatedly moves to the right then resets.
    hint.value = withRepeat(withTiming(1, { duration: 1800 }), -1, false)

    return () => {
      hint.value = 0
    }
  }, [disabled, hint])

  const pan = useMemo(() => {
    return Gesture.Pan()
      .enabled(!disabled)
      .onBegin(() => {
        if (completed.value) return
        startX.value = x.value
        hint.value = 0
      })
      .onUpdate((evt) => {
        if (completed.value) return
        const next = clamp(startX.value + evt.translationX, 0, maxX)
        x.value = next
        hint.value = 0
      })
      .onEnd(() => {
        if (completed.value) return
        if (maxX <= 0) {
          x.value = withSpring(0)
          return
        }

        const progress = x.value / maxX
        const hit = progress >= safeThreshold

        if (hit) {
          completed.value = true
          x.value = withTiming(maxX, { duration: 120 }, (finished) => {
            if (!finished) return
            runOnJS(onSlideComplete)()
            // reset later for repeated use (schedule on JS thread)
            runOnJS(scheduleReset)(autoResetMs)
          })
        } else {
          x.value = withSpring(0, { damping: 16, stiffness: 180 })
          // Restart hint after returning
          hint.value = withRepeat(withTiming(1, { duration: 1800 }), -1, false)
        }
      })
  }, [autoResetMs, disabled, maxX, onSlideComplete, reset, safeThreshold, completed, startX, x, scheduleReset, hint])

  const thumbStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: x.value }],
    }
  })

  const progressStyle = useAnimatedStyle(() => {
    // Fill from the left edge up to the center of the thumb
    const w = Math.max(0, x.value + THUMB_W / 2)
    return {
      width: w,
      opacity: disabled ? 0.3 : 1,
    }
  })

  const hintStyle = useAnimatedStyle(() => {
    // Travel space from just after the thumb to near the right edge.
    const baseLeft = THUMB_W + 24
    const travel = Math.max(0, trackWsv.value - baseLeft - 32)

    // hint.value goes 0..1 repeatedly (no reverse)
    const translateX = hint.value * travel

    // Pulse opacity: strongest mid-way
    const t = hint.value
    const pulse = 1 - Math.abs(t - 0.5) * 2 // 0..1..0
    const opacity = 0.25 + pulse * 0.65

    // Slight scale pulse for "tap-me" feel
    const scale = 0.95 + pulse * 0.12

    return {
      transform: [{ translateX }, { scale }],
      opacity,
    }
  })

  return (
    <View
      style={[styles.track, disabled && styles.disabled]}
      onLayout={onLayout}
    >
      <Animated.View style={[styles.progress, progressStyle]} pointerEvents="none" />
      <View style={styles.labelWrap} pointerEvents="none">
        <Text style={styles.label} numberOfLines={1}>
          {label}
        </Text>
      </View>

      <Animated.View style={[styles.hint, hintStyle]} pointerEvents="none">
        <Text style={styles.hintText}>›››</Text>
      </Animated.View>

      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.thumb, thumbStyle]}>
          <Text style={styles.thumbText}>›</Text>
        </Animated.View>
      </GestureDetector>
    </View>
  )
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    height: 52,
    borderRadius: 999,
    backgroundColor: '#2A2230',
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  disabled: {
    opacity: 0.6,
  },
  progress: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: '100%',
    borderRadius: 999,
    backgroundColor: 'rgba(46,167,255,0.22)',
  },
  labelWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: THUMB_W + 12,
    paddingRight: 18,
    transform: [{ translateX: -20 }],
  },
  label: {
    fontSize: 14,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.9)',
    flexShrink: 1,
    textAlign: 'center',
  },
  thumb: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: THUMB_W,
    height: 52,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.88)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbText: {
    fontSize: 24,
    fontWeight: '900',
    color: '#2A2230',
    marginTop: -2,
  },
  hint: {
    position: 'absolute',
    left: THUMB_W + 24,
    top: 0,
    height: '100%',
    justifyContent: 'center',
  },
  hintText: {
    fontSize: 18,
    fontWeight: '900',
    color: 'rgba(255,255,255,0.65)',
    letterSpacing: 2,
  },
})