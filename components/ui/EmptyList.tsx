import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';

type EmptyListProps = {
  title?: string;
  message?: string;
  canRefresh?: boolean;
  onRefresh?: () => void;
  actionLabel?: string;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function EmptyList({
  title = 'No hay datos para mostrar',
  message,
  canRefresh = false,
  onRefresh,
  actionLabel = 'Recargar ahora',
  compact = false,
  style,
}: EmptyListProps) {
  return (
    <View style={[styles.container, compact && styles.containerCompact, style]}>
      <Text allowFontScaling={false} style={styles.title}>
        {title}
      </Text>

      {message ? (
        <Text allowFontScaling={false} style={styles.message}>
          {message}
        </Text>
      ) : null}

      {canRefresh ? (
        <Text allowFontScaling={false} style={styles.refreshHint}>
          Arrastra hacia abajo para recargar.
        </Text>
      ) : null}

      {onRefresh ? (
        <Pressable onPress={onRefresh} style={styles.refreshButton} hitSlop={10}>
          <Ionicons name="refresh" size={hp('1.8%')} color="#FFFFFF" />
          <Text allowFontScaling={false} style={styles.refreshButtonText}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: hp('18%'),
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp('7%'),
    paddingVertical: hp('4%'),
  },
  containerCompact: {
    minHeight: hp('8%'),
    paddingVertical: hp('1.6%'),
  },
  title: {
    color: 'rgb(56, 41, 58)',
    fontFamily: 'Roobert-SemiBold',
    fontSize: hp('1.8%'),
    textAlign: 'center',
  },
  message: {
    marginTop: hp('0.7%'),
    color: 'rgba(56, 41, 58, 0.68)',
    fontFamily: 'Roobert-Medium',
    fontSize: hp('1.5%'),
    lineHeight: hp('2%'),
    textAlign: 'center',
  },
  refreshHint: {
    marginTop: hp('0.8%'),
    color: 'rgb(78, 172, 248)',
    fontFamily: 'Roobert-Medium',
    fontSize: hp('1.45%'),
    textAlign: 'center',
  },
  refreshButton: {
    marginTop: hp('1.4%'),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp('1.4%'),
    backgroundColor: 'rgb(56, 41, 58)',
    borderRadius: hp('3%'),
    paddingHorizontal: wp('4%'),
    paddingVertical: hp('0.9%'),
  },
  refreshButtonText: {
    color: '#FFFFFF',
    fontFamily: 'Roobert-Medium',
    fontSize: hp('1.45%'),
  },
});
