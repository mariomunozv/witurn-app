import React from 'react';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Redirect, Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { enableScreens } from 'react-native-screens';
import { useColorScheme } from '@/hooks/useColorScheme';
import { AuthProvider } from '@/contexts/AuthContext';
import { ActivityIndicator, View } from 'react-native';
import { QueryClientProvider, focusManager } from '@tanstack/react-query';
import { AppState, AppStateStatus } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import Toast from 'react-native-toast-message';
import AppSplash from '@/components/ui/AppSplash';
import { appToastConfig } from '@/components/ui/AppToast';

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { configureAxiosAuthInterceptor } from '@/services/restClient';
import { useAuthStore } from '@/stores/authStore';
import { queryClient } from '@/services/queryClient';
import { configureGoogleAuth } from '@/src/lib/googleAuth';
import { NOTIFICATIONS_QUERY_KEY } from '@/services/notifications/index';

configureAxiosAuthInterceptor();

// Keep push registration opt-in until the token is actually persisted in backend.
const ENABLE_PUSH_REGISTRATION = process.env.EXPO_PUBLIC_ENABLE_PUSH_REGISTRATION === 'true';

SplashScreen.preventAutoHideAsync().catch(() => {
  // evita unhandled promise si ya está prevenido o falla en algún estado
});

// Mitigación: evita crashes de mounting en algunos dispositivos con Fabric + screens
// (degrada performance, pero estabiliza mientras se identifica el componente culpable)
enableScreens(false);

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    // Cross-platform behavior
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,

    // iOS-specific fields required by current NotificationBehavior typing
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

async function registerForPushNotificationsAsync(): Promise<string | null> {
  if (!Device.isDevice) return null; // iOS simulador no recibe push

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') return null;

  const { data: token } = await Notifications.getExpoPushTokenAsync();

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  return token;
}

function RootLayoutNav() {
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const token = useAuthStore((state) => state.token);
  const setToken_cfm = useAuthStore((state) => state.setToken_cfm);
  const router = useRouter();
  const segments = useSegments();

  const notificationListener = React.useRef<Notifications.EventSubscription | null>(null);
  const responseListener = React.useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    if (ENABLE_PUSH_REGISTRATION) {
      (async () => {
        const token = await registerForPushNotificationsAsync();
        if (token) {
          setToken_cfm(token);
          // TODO: enviar token a tu backend y asociarlo al usuario autenticado
          // await api.savePushToken({ userId, token })
        }
      })();
    }

    notificationListener.current = Notifications.addNotificationReceivedListener(() => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    });

    responseListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
      const data = response.notification.request.content.data as any;

      if (data?.route) {
        router.push(data.route as any);
      }
    });

    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove()
      }
      if (responseListener.current) {
        responseListener.current.remove()
      }
    };
  }, [router, setToken_cfm]);

  if (!hasHydrated) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="rgb(56, 41, 58)" />
      </View>
    );
  }

  const isAuthenticated = Boolean(token);
  const inAuthGroup = segments[0] === '(auth)';

  if (!isAuthenticated && !inAuthGroup) {
    return <Redirect href="/(auth)/login" />;
  }

  if (isAuthenticated && inAuthGroup) {
    return <Redirect href="/(app)/(drawer)/(tabs)" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(app)" />
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const [loaded] = useFonts({
    SpaceMono: require('@assets/fonts/SpaceMono-Regular.ttf'),
    'Roobert-Medium': require('@assets/fonts/Roobert-Medium.otf'),
    'Roobert-SemiBold': require('@assets/fonts/Roobert-SemiBold.otf'),
  });
  const [minimumSplashElapsed, setMinimumSplashElapsed] = React.useState(false);
  const [hasDismissedAppSplash, setHasDismissedAppSplash] = React.useState(false);

  useEffect(() => {
    configureGoogleAuth();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMinimumSplashElapsed(true);
    }, 1400);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!loaded) return;

    SplashScreen.hideAsync().catch(() => {
      // no-op: evita unhandled promise
    });
  }, [loaded]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state: AppStateStatus) => {
      focusManager.setFocused(state === 'active');
    });

    return () => subscription.remove();
  }, []);

  if (!loaded) {
    return null;
  }

  const shouldKeepAnimatedSplashVisible = !hasHydrated || !minimumSplashElapsed;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <BottomSheetModalProvider>
            <AuthProvider>
              <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
                  <RootLayoutNav />
                  <StatusBar style="auto" />
                  <Toast config={appToastConfig} />
                  {!hasDismissedAppSplash ? (
                    <AppSplash
                      visible={shouldKeepAnimatedSplashVisible}
                      onHidden={() => setHasDismissedAppSplash(true)}
                    />
                  ) : null}
              </ThemeProvider>
            </AuthProvider>
        </BottomSheetModalProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
