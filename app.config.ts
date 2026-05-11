import 'dotenv/config'

export default {
  expo: {
    name: "Witurn",
    slug: "witurn",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: "myapp",
    userInterfaceStyle: "automatic",
    newArchEnabled: true,
    ios: {
      supportsTablet: true,
      bundleIdentifier: "cl.witurn.witurn",
      googleServicesFile: "./ios/GoogleService-Info.plist",
      config: {
        googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || ''
      },
      infoPlist: {
        NSLocationWhenInUseUsageDescription: "Usamos tu ubicación para mostrar tu posición actual en el mapa durante el turno.",
        NSUserNotificationUsageDescription: "Turnoapp usará notificaciones para avisarte de cambios en tus turnos."
      }
    },
    android: {
      package: "cl.witurn.witurn",
      versionCode: 8,
      googleServicesFile: "./google-services.json",
      adaptiveIcon: {
        foregroundImage: "./assets/images/adaptive-icon.png",
        backgroundColor: "#3b283b"
      },
      notification: {
        icon: "./assets/images/notification-icon.png",
        color: "#0A7EA4"
      },
      permissions: [
        "ACCESS_FINE_LOCATION",
        "ACCESS_COARSE_LOCATION",
        "POST_NOTIFICATIONS"
      ],
      blockedPermissions: [
        "android.permission.READ_EXTERNAL_STORAGE",
        "android.permission.WRITE_EXTERNAL_STORAGE",
        "android.permission.SYSTEM_ALERT_WINDOW"
      ],
      config: {
        googleMaps: {
          apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || ''
        }
      }
    },
    web: {
      bundler: "metro",
      output: "static",
      favicon: "./assets/images/favicon.png"
    },
    plugins: [
      "expo-router",
      [
        "expo-splash-screen",
        {
          image: "./assets/images/splash-icon.png",
          imageWidth: 200,
          resizeMode: "contain",
          backgroundColor: "#3b283b"
        }
      ],
      "expo-notifications",
      "@react-native-google-signin/google-signin"
    ],
    updates: {
      url: "https://u.expo.dev/6374240e-6699-4bdc-a18f-e4ff3a66e9fe",
      checkAutomatically: "ON_ERROR_RECOVERY"
    },
    experiments: {
      typedRoutes: true
    },
    extra: {
      router: {},
      eas: {
        projectId: "6374240e-6699-4bdc-a18f-e4ff3a66e9fe"
      }
    },
    runtimeVersion: "1.0.0"
  }
}
