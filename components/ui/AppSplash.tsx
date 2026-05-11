import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  View,
} from 'react-native';

import BrandLogo from '@assets/logo/blue/cmyk.svg';

type AppSplashProps = {
  visible: boolean;
  onHidden?: () => void;
};

const BACKGROUND = 'rgb(56, 41, 58)';
const ACCENT = 'rgb(78, 173, 249)';
const ACCENT_SOFT = 'rgba(78, 173, 249, 0.18)';
const ACCENT_LIGHT = 'rgba(255,255,255,0.92)';

export default function AppSplash({ visible, onHidden }: AppSplashProps) {
  const [shouldRender, setShouldRender] = useState(true);
  const overlayOpacity = useRef(new Animated.Value(1)).current;
  const logoScale = useRef(new Animated.Value(0.94)).current;
  const logoTranslateY = useRef(new Animated.Value(4)).current;
  const haloScale = useRef(new Animated.Value(0.92)).current;
  const haloOpacity = useRef(new Animated.Value(0.2)).current;
  const dotsProgress = useRef(new Animated.Value(0)).current;

  const animations = useMemo(() => {
    const logoLoop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(logoScale, {
            toValue: 1,
            duration: 900,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(logoTranslateY, {
            toValue: -6,
            duration: 1200,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(haloScale, {
            toValue: 1.08,
            duration: 1200,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(haloOpacity, {
            toValue: 0.32,
            duration: 1200,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(logoScale, {
            toValue: 0.97,
            duration: 900,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(logoTranslateY, {
            toValue: 4,
            duration: 1200,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(haloScale, {
            toValue: 0.95,
            duration: 1200,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(haloOpacity, {
            toValue: 0.18,
            duration: 1200,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
      ]),
    );

    const dotsLoop = Animated.loop(
      Animated.timing(dotsProgress, {
        toValue: 1,
        duration: 900,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    return { logoLoop, dotsLoop };
  }, [dotsProgress, haloOpacity, haloScale, logoScale, logoTranslateY]);

  useEffect(() => {
    animations.logoLoop.start();
    animations.dotsLoop.start();

    return () => {
      animations.logoLoop.stop();
      animations.dotsLoop.stop();
    };
  }, [animations]);

  useEffect(() => {
    if (visible) {
      overlayOpacity.stopAnimation();
      overlayOpacity.setValue(1);
      return;
    }

    Animated.timing(overlayOpacity, {
      toValue: 0,
      duration: 360,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished) return;
      setShouldRender(false);
      onHidden?.();
    });
  }, [onHidden, overlayOpacity, visible]);

  if (!shouldRender) {
    return null;
  }

  const dotOneOpacity = dotsProgress.interpolate({
    inputRange: [0, 0.33, 0.66, 1],
    outputRange: [0.35, 1, 0.35, 0.35],
  });

  const dotTwoOpacity = dotsProgress.interpolate({
    inputRange: [0, 0.2, 0.53, 0.86, 1],
    outputRange: [0.35, 0.35, 1, 0.35, 0.35],
  });

  const dotThreeOpacity = dotsProgress.interpolate({
    inputRange: [0, 0.4, 0.73, 1],
    outputRange: [0.35, 0.35, 1, 0.35],
  });

  return (
    <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
      <View style={styles.content}>
        <Animated.View
          style={[
            styles.halo,
            {
              opacity: haloOpacity,
              transform: [{ scale: haloScale }],
            },
          ]}
        />

        <Animated.View
          style={[
            styles.logoWrap,
            {
              transform: [{ translateY: logoTranslateY }, { scale: logoScale }],
            },
          ]}
        >
          <BrandLogo width={210} height={68} />
        </Animated.View>

        <View style={styles.dotsRow}>
          <Animated.View style={[styles.dot, styles.dotPrimary, { opacity: dotOneOpacity }]} />
          <Animated.View style={[styles.dot, styles.dotLight, { opacity: dotTwoOpacity }]} />
          <Animated.View style={[styles.dot, styles.dotPrimary, { opacity: dotThreeOpacity }]} />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: BACKGROUND,
    zIndex: 999,
    elevation: 999,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  halo: {
    position: 'absolute',
    width: 188,
    height: 188,
    borderRadius: 94,
    backgroundColor: ACCENT_SOFT,
  },
  logoWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 36,
    gap: 10,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  dotPrimary: {
    backgroundColor: ACCENT,
  },
  dotLight: {
    backgroundColor: ACCENT_LIGHT,
  },
});
