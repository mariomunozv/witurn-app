import axios from 'axios';

import { CONFIG, getApiUrl } from '@/constants/Config';
import { clearAuthState } from '@/services/auth/state';
import { googleLoginRequest, loginRequest } from '@/services/authService';
import { type AuthProvider, type User, useAuthStore } from '@/stores/authStore';
import { signInWithGoogle, signOutGoogle } from '@/src/lib/googleAuth';

type Credentials = {
  email: string;
  password: string;
};

type SessionResult = {
  token: string;
  user: User | null;
  authProvider: Exclude<AuthProvider, null>;
};

export class AuthFlowError extends Error {
  source: 'google' | 'api';
  step: string;
  status: number | null;

  constructor({
    message,
    source,
    step,
    status = null,
  }: {
    message: string;
    source: 'google' | 'api';
    step: string;
    status?: number | null;
  }) {
    super(message);
    this.name = 'AuthFlowError';
    this.source = source;
    this.step = step;
    this.status = status;
  }
}

function getErrorMessage(error: unknown, fallback: string) {
  if (typeof error === 'string') return error;

  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (typeof error === 'object' && error !== null) {
    const message = 'message' in error ? error.message : null;
    if (typeof message === 'string' && message.length > 0) {
      return message;
    }
  }

  return fallback;
}

function getAxiosStatus(error: unknown) {
  if (typeof error === 'object' && error !== null) {
    const response = 'response' in error ? error.response : null;
    if (typeof response === 'object' && response !== null) {
      const status = 'status' in response ? response.status : null;
      if (typeof status === 'number') {
        return status;
      }
    }
  }

  return null;
}

function isUnauthorizedStatus(status: number | null) {
  return status === 401 || status === 403;
}

async function fetchCurrentUser(token: string) {
  const endpoint = `${CONFIG.API_ENDPOINTS.USERS}/me`;

  try {
    const response = await axios.get<{ data: User }>(
      getApiUrl(endpoint),
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data.data;
  } catch (error) {
    const status = getAxiosStatus(error);

    throw new AuthFlowError({
      source: 'api',
      step: endpoint,
      status,
      message:
        status === 404
          ? 'Google OK y /auth/google OK, pero la API no encontró /users/me (404).'
          : getErrorMessage(error, 'Error al obtener el perfil del usuario'),
    });
  }
}

async function finalizeSession(
  token: string,
  authProvider: Exclude<AuthProvider, null>
): Promise<SessionResult> {
  let user: User | null = null;

  try {
    user = await fetchCurrentUser(token);
  } catch (error) {
    const status =
      error instanceof AuthFlowError ? error.status : getAxiosStatus(error);

    if (isUnauthorizedStatus(status)) {
      throw error;
    }
  }

  useAuthStore.getState().setSession({
    token,
    user,
    authProvider,
  });

  return {
    token,
    user,
    authProvider,
  };
}

export async function signInWithEmailSession({
  email,
  password,
}: Credentials): Promise<SessionResult> {
  const result = await loginRequest(email, password);

  if (!result?.success || !result.token) {
    throw new AuthFlowError({
      source: 'api',
      step: result?.endpoint || `${CONFIG.API_ENDPOINTS.AUTH}/login`,
      status: result?.status ?? null,
      message: result?.message || 'Error al iniciar sesión',
    });
  }

  return finalizeSession(result.token, 'email');
}

export async function signInWithGoogleSession(): Promise<SessionResult> {
  const googleResult = await signInWithGoogle({ forceAccountPicker: true });

  if (!googleResult?.success || !googleResult.idToken) {
    throw new AuthFlowError({
      source: 'google',
      step: 'google-native-sign-in',
      message: getErrorMessage(
        googleResult?.error ?? googleResult,
        'No se pudo iniciar sesión con Google'
      ),
    });
  }

  const apiResult = await googleLoginRequest({ idToken: googleResult.idToken });

  if (!apiResult?.success || !apiResult.token) {
    throw new AuthFlowError({
      source: 'api',
      step: apiResult?.endpoint || `${CONFIG.API_ENDPOINTS.AUTH}/google`,
      status: apiResult?.status ?? null,
      message: apiResult?.message || 'Error al iniciar sesión con Google',
    });
  }

  return finalizeSession(apiResult.token, 'google');
}

export async function logoutSession() {
  const { authProvider } = useAuthStore.getState();
  let signOutError: unknown = null;

  if (authProvider === 'google') {
    try {
      await signOutGoogle();
    } catch (error) {
      signOutError = error;
    }
  }

  await clearAuthState('manual-logout');

  if (signOutError) {
    throw signOutError;
  }
}
