import React from 'react';
import { Pressable, StyleSheet, View, type Insets, type PressableProps } from 'react-native';

import { AppMenuIcon } from '@/components/ui/icons/BrandIcons';
import { HEADER_ACTION_BUTTON_SIZE, HEADER_MENU_ICON_SIZE } from '@/constants/HeaderButtons';

type MenuButtonProps = Omit<PressableProps, 'style'> & {
  color?: string;
  iconSize?: number;
  buttonSize?: number;
  hitSlop?: Insets | number;
  style?: PressableProps['style'];
};

export default function MenuButton({
  color = '#38293A',
  iconSize,
  buttonSize,
  hitSlop = 20,
  style,
  ...props
}: MenuButtonProps) {
  const resolvedButtonSize = buttonSize ?? HEADER_ACTION_BUTTON_SIZE;
  const resolvedIconSize = iconSize ?? HEADER_MENU_ICON_SIZE;
  const sizeStyle = { width: resolvedButtonSize, height: resolvedButtonSize };
  const pressableStyle =
    typeof style === 'function'
      ? (state: any) => [style(state), styles.button, sizeStyle]
      : [style, styles.button, sizeStyle];

  return (
    <Pressable hitSlop={hitSlop} style={pressableStyle} {...props}>
      <View style={styles.iconOffset}>
        <AppMenuIcon color={color} size={resolvedIconSize} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 0,
    paddingRight: 0,
    paddingBottom: 0,
    paddingLeft: 0,
  },
  iconOffset: {
    transform: [{ translateX: 4 }, { translateY: 3 }],
  },
});
