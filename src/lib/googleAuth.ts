import {
  GoogleSignin,
  isSuccessResponse,
  isErrorWithCode,
  statusCodes,
} from '@react-native-google-signin/google-signin';

// Configura Google Auth al iniciar la app
export function configureGoogleAuth() {
  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

  GoogleSignin.configure({
    webClientId,
    iosClientId,
  });
}

// Login con Google
export async function signInWithGoogle({
  forceAccountPicker = true,
}: {
  forceAccountPicker?: boolean;
} = {}) {
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  } catch (error) {
    return {
      success: false,
      error,
    };
  }

  try {
    // Fuerza mostrar selector de cuentas
    if (forceAccountPicker) {
      try {
        await GoogleSignin.signOut();
      } catch (e) {
        // ignore
      }
    }
    const result = await GoogleSignin.signIn();

    if (!isSuccessResponse(result)) {
      return {
        success: false,
        error: 'El usuario canceló el inicio de sesión',
      };
    }

    const { user, idToken } = result.data;

    if (!idToken) {
      return {
        success: false,
        error: 'No se pudo obtener el idToken',
      };
    }

    return {
      success: true,
      user,
      idToken,
    };
  } catch (error: any) {
    if (isErrorWithCode(error)) {
      switch (error.code) {
        case statusCodes.IN_PROGRESS:
          return {
            success: false,
            error: 'Ya hay un inicio de sesión en progreso',
          };
        case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
          return {
            success: false,
            error: 'Google Play Services no está disponible o está desactualizado',
          };
        case statusCodes.SIGN_IN_CANCELLED:
          return {
            success: false,
            error: 'El usuario canceló el inicio de sesión',
          };
        default:
          return {
            success: false,
            error: error?.message || `Google Sign-In error: ${error.code}`,
          };
      }
    }

    return {
      success: false,
      error: error?.message || error,
    };
  }
}

// Logout Google
export async function signOutGoogle() {
  try {
    await GoogleSignin.signOut();
  } catch (error) {
    throw error;
  }
}
