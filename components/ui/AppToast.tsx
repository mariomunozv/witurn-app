import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Toast from 'react-native-toast-message'
import { APP_FONT_MEDIUM, APP_FONT_SEMIBOLD } from '@/constants/Typography'

type AppToastType = 'success' | 'error' | 'info'

type AppToastProps = {
  type: AppToastType
  text1?: string
  text2?: string
}

type ShowAppToastParams = {
  type?: AppToastType
  title: string
  message?: string
  visibilityTime?: number
}

const toastTheme = {
  success: {
    accent: '#22C55E',
    surface: '#F5F3F4',
    icon: '✓',
  },
  error: {
    accent: '#38293A',
    surface: '#F5F3F4',
    icon: '!',
  },
  info: {
    accent: '#22B3FF',
    surface: '#F5F3F4',
    icon: 'i',
  },
}

function AppToast({ type, text1, text2 }: AppToastProps) {
  const theme = toastTheme[type]

  return (
    <View style={[styles.card, { borderColor: theme.accent, backgroundColor: theme.surface }]}>
      <View style={[styles.iconWrap, { backgroundColor: theme.accent }]}>
        <Text style={styles.icon}>{theme.icon}</Text>
      </View>

      <View style={styles.copy}>
        {text1 ? <Text style={styles.title} numberOfLines={2}>{text1}</Text> : null}
        {text2 ? <Text style={styles.message} numberOfLines={3}>{text2}</Text> : null}
      </View>
    </View>
  )
}

export const appToastConfig = {
  success: ({ text1, text2 }: any) => <AppToast type="success" text1={text1} text2={text2} />,
  error: ({ text1, text2 }: any) => <AppToast type="error" text1={text1} text2={text2} />,
  info: ({ text1, text2 }: any) => <AppToast type="info" text1={text1} text2={text2} />,
}

export function showAppToast({
  type = 'info',
  title,
  message,
  visibilityTime = 3500,
}: ShowAppToastParams) {
  Toast.show({
    type,
    text1: title,
    text2: message,
    position: 'top',
    visibilityTime,
    topOffset: 58,
  })
}

const styles = StyleSheet.create({
  card: {
    width: '88%',
    minHeight: 72,
    borderRadius: 24,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#38293A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 8,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  icon: {
    color: '#FFFFFF',
    fontFamily: APP_FONT_SEMIBOLD,
    fontSize: 18,
    lineHeight: 21,
  },
  copy: {
    flex: 1,
  },
  title: {
    color: '#38293A',
    fontFamily: APP_FONT_SEMIBOLD,
    fontSize: 15,
    lineHeight: 19,
  },
  message: {
    color: '#7A7285',
    fontFamily: APP_FONT_MEDIUM,
    fontSize: 13,
    lineHeight: 17,
    marginTop: 2,
  },
})
