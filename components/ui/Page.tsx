

import { BottomTabBarHeightContext } from '@react-navigation/bottom-tabs';
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props {
  children: React.ReactNode;
  backgroundColor?: string;
}

export default function Page({ children, backgroundColor }: Props) {
  const bottomTabHeight = React.useContext(BottomTabBarHeightContext) ?? 0;
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, bottomTabHeight > 0 ? bottomTabHeight - 20 : 0);

  return (
    <SafeAreaView
      edges={['bottom', 'left', 'right']}
      style={{...styles.safe, backgroundColor: backgroundColor || 'rgb(241,240,241)'}}
    >
      <View style={{ ...styles.container, paddingBottom: bottomPadding }}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
    width: '100%',
    minHeight: 0,
  },
});
