import { useMutation } from '@tanstack/react-query';
import { CONFIG } from '@/constants/Config';
import { restClient } from './restClient';

const API_ENDPOINTS = CONFIG.API_ENDPOINTS;

type SignupPayload = {
  username: string;
  password: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  identificationNumber?: string;
};

type ForgotPasswordPayload = {
  email: string;
};

type GoogleAuthPayload = {
  idToken: string;
};

export async function loginRequest(username: string, password: string) {
  try {
    const response = await restClient.post(`${API_ENDPOINTS.AUTH}/login`, {
      username,
      password,
    });

    const { accessToken } = response.data.data;
    return { success: true, token: accessToken };
  } catch (error: any) {
    return {
      success: false,
      status: error?.response?.status ?? null,
      endpoint: `${API_ENDPOINTS.AUTH}/login`,
      message: error?.response?.data?.message || 'Credenciales inválidas',
    };
  }
}

export async function googleLoginRequest(payload: GoogleAuthPayload) {
  try {
    const response = await restClient.post(`${API_ENDPOINTS.AUTH}/google`, payload);

    const { accessToken } = response.data.data;
    return { success: true, token: accessToken };
  } catch (error: any) {
    return {
      success: false,
      status: error?.response?.status ?? null,
      endpoint: `${API_ENDPOINTS.AUTH}/google`,
      message: error?.response?.data?.message || 'Error al iniciar sesión con Google',
    };
  }
}

export async function signupRequest(payload: SignupPayload) {
  try {
    const response = await restClient.post(`${API_ENDPOINTS.AUTH}/signup`, payload);

    return { success: true, data: response.data };
  } catch (error: any) {
    return {
      success: false,
      message: error?.response?.data?.message || 'Error al registrar usuario',
    };
  }
}

export async function forgotPasswordRequest(payload: ForgotPasswordPayload) {
  const endpoint = `${API_ENDPOINTS.AUTH}/forgot-password`;

  try {
    const response = await restClient.post(endpoint, {
      email: payload.email.trim().toLowerCase(),
    });

    return { success: true, data: response.data, endpoint };
  } catch (error: any) {
    return {
      success: false,
      status: error?.response?.status ?? null,
      endpoint,
      message:
        error?.response?.data?.message ||
        'No se pudo procesar la recuperación de contraseña',
    };
  }
}

export function useLogin() {
  return useMutation({
    mutationFn: ({ username, password }: { username: string; password: string }) =>
      loginRequest(username, password),
  });
}

export function useGoogleLogin() {
  return useMutation({
    mutationFn: (payload: GoogleAuthPayload) => googleLoginRequest(payload),
  });
}

export function useSignup() {
  return useMutation({
    mutationFn: (payload: SignupPayload) => signupRequest(payload),
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (payload: ForgotPasswordPayload) => forgotPasswordRequest(payload),
  });
}
