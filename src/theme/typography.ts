import { Dimensions, PixelRatio, Platform } from 'react-native';

const { width } = Dimensions.get('window');
const guidelineBaseWidth = 390;

export const scaleFont = (size: number) => {
  const scale = width / guidelineBaseWidth;
  const newSize = size * scale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

const primaryFamily = Platform.select({
  android: 'Poppins-Regular',
  ios: 'Poppins-Regular',
  default: 'Poppins-Regular',
});

const primaryMediumFamily = Platform.select({
  android: 'Poppins-Medium',
  ios: 'Poppins-Medium',
  default: 'Poppins-Medium',
});

const primarySemiBoldFamily = Platform.select({
  android: 'Poppins-SemiBold',
  ios: 'Poppins-SemiBold',
  default: 'Poppins-SemiBold',
});

const primaryBoldFamily = Platform.select({
  android: 'Poppins-Bold',
  ios: 'Poppins-Bold',
  default: 'Poppins-Bold',
});

const secondaryFamily = Platform.select({
  android: 'Roboto-Regular',
  ios: 'Roboto-Regular',
  default: 'Roboto-Regular',
});

const secondaryMediumFamily = Platform.select({
  android: 'Roboto-Medium',
  ios: 'Roboto-Medium',
  default: 'Roboto-Medium',
});

export const Fonts = {
  primary: primaryFamily,
  primaryMedium: primaryMediumFamily,
  primarySemiBold: primarySemiBoldFamily,
  primaryBold: primaryBoldFamily,
  secondary: secondaryFamily,
  secondaryMedium: secondaryMediumFamily,
};

export const TextColors = {
  primary: '#050709',
  secondary: '#343A45',
  accent: '#2E7D32',
  disabled: '#8A94A6',
};
