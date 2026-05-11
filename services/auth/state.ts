import { queryClient } from '@/services/queryClient';
import { useAuthStore } from '@/stores/authStore';

let clearAuthStatePromise: Promise<void> | null = null;

export async function clearAuthState(reason: string) {
  if (clearAuthStatePromise) {
    return clearAuthStatePromise;
  }

  clearAuthStatePromise = (async () => {
    useAuthStore.getState().clearAuth(reason);
    await queryClient.cancelQueries();
    queryClient.clear();
    await useAuthStore.persist.clearStorage();
  })().finally(() => {
    clearAuthStatePromise = null;
  });

  return clearAuthStatePromise;
}

export async function clearAuthStateFromUnauthorized(source: string) {
  if (!useAuthStore.getState().token) {
    return;
  }

  await clearAuthState(`unauthorized:${source}`);
}
