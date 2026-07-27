import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { removeCookie, setCookie } from '@/lib/cookies';
import type { AuthResponse, PermissionMatrix, User } from '@/types';

const AUTH_COOKIE = 'upes_token';

interface AuthState {
  user: User | null;
  permissions: PermissionMatrix | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  // True once the persisted store has finished reading localStorage. Consumers
  // (e.g. the dashboard layout's auth guard) must wait for this before treating
  // a null accessToken as "logged out" — otherwise every hard refresh / direct
  // deep link bounces straight back to /dashboard: the guard's first render
  // sees the pre-hydration default (accessToken: null), redirects to /login,
  // and the middleware immediately redirects a valid-cookie visit to /login
  // back to /dashboard, discarding the original route.
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  setSession: (auth: AuthResponse) => void;
  setUser: (user: User) => void;
  setPermissions: (permissions: PermissionMatrix) => void;
  setAccessToken: (accessToken: string) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      permissions: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      hasHydrated: false,

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      setSession: (auth) => {
        setCookie(AUTH_COOKIE, auth.access_token);
        set({
          user: auth.user,
          permissions: auth.permissions,
          accessToken: auth.access_token,
          refreshToken: auth.refresh_token,
          isAuthenticated: true,
        });
      },

      setUser: (user) => set({ user }),

      setPermissions: (permissions) => set({ permissions }),

      setAccessToken: (accessToken) => {
        setCookie(AUTH_COOKIE, accessToken);
        set({ accessToken });
      },

      clearSession: () => {
        removeCookie(AUTH_COOKIE);
        set({ user: null, permissions: null, accessToken: null, refreshToken: null, isAuthenticated: false });
      },
    }),
    {
      name: 'upes-auth-storage',
      storage: createJSONStorage(() => localStorage),
      // Calls the setter on the rehydrated `state` object itself rather than
      // closing over `useAuthStore` — referencing the store being defined by
      // this very `create(...)` call from inside its own config can throw
      // "Cannot access '<name>' before initialization" if hydration (which
      // reads localStorage synchronously) resolves before the `const
      // useAuthStore = ...` assignment finishes, silently leaving
      // hasHydrated stuck at false forever on some page loads.
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
