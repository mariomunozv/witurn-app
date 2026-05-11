import React from 'react';
import type { SvgProps } from 'react-native-svg';

import BellSvg from '@assets/icons/bell.svg';
import CalendarSvg from '@assets/icons/calendar.svg';
import CarSvg from '@assets/icons/car.svg';
import EyeSvg from '@assets/icons/eye.svg';
import MenuSvg from '@assets/icons/menu.svg';
import PenSvg from '@assets/icons/pen.svg';
import PlusSvg from '@assets/icons/plus.svg';
import ProfileSvg from '@assets/icons/profile.svg';
import TrashSvg from '@assets/icons/trash.svg';
import WarningSvg from '@assets/icons/warning.svg';

type BrandIconProps = SvgProps & {
  size?: number | string;
};

const resolveDimension = (
  explicitValue: number | string | undefined,
  size: number | string,
  aspectRatio = 1,
) => {
  if (explicitValue != null) return explicitValue;
  if (typeof size === 'number') return size * aspectRatio;
  return size;
};

const createBrandIcon = (
  SvgComponent: React.FC<SvgProps>,
  aspectRatio = 1,
) => {
  const BrandIcon = ({
    size = 24,
    width,
    height,
    color = '#38293A',
    ...props
  }: BrandIconProps) => (
    <SvgComponent
      width={resolveDimension(width, size)}
      height={resolveDimension(height, size, aspectRatio)}
      color={color}
      fill={color}
      {...props}
    />
  );

  return BrandIcon;
};

export const AppMenuIcon = createBrandIcon(MenuSvg, 18 / 24);
export const AppBellIcon = createBrandIcon(BellSvg);
export const AppCalendarIcon = createBrandIcon(CalendarSvg);
export const AppCarIcon = createBrandIcon(CarSvg);
export const AppEyeIcon = createBrandIcon(EyeSvg);
export const AppPenIcon = createBrandIcon(PenSvg);
export const AppPlusIcon = createBrandIcon(PlusSvg);
export const AppProfileIcon = createBrandIcon(ProfileSvg);
export const AppTrashIcon = createBrandIcon(TrashSvg);
export const AppWarningIcon = createBrandIcon(WarningSvg);
