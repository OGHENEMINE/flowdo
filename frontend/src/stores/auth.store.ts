import { clearPostLoginRedirect } from '@/lib/post-login-redirect';
import type { User } from '@/services/auth/auth.type';
import { createClearable } from '@/utils/clear-store';
import { encryptedStorage } from '@/utils/encrypted-storage';
import { createJSONStorage, persist } from 'zustand/middleware';

interface UserStoreInterface {
  user: User | null;
  setUser: (user: User) => void;
  updateUser: (user: Partial<User>) => void;
  accessToken: string | null;
  setAccessToken: (accessToken: string) => void;
  /** Id of the workspace the user is currently acting in. */
  activeWorkspaceId: string | null;
  setActiveWorkspaceId: (activeWorkspaceId: string) => void;
  clearAuth: () => void;
}

const initialState = {
  user: null,
  accessToken: null,
  activeWorkspaceId: null,
};
type AuthPersistedState = Pick<
  UserStoreInterface,
  'user' | 'activeWorkspaceId'
>;

export const useAuthStore = createClearable(['auth', 'all'])(
  persist<UserStoreInterface, [], [], AuthPersistedState>(
    (set) => ({
      ...initialState,
      setUser: (user) => set({ user }),
      updateUser: (user) =>
        set((state) => ({
          user: { ...state.user!, ...user },
        })),
      setAccessToken: (accessToken: string) => set({ accessToken }),
      setActiveWorkspaceId: (activeWorkspaceId) => set({ activeWorkspaceId }),
      clearAuth: () => {
        set(initialState);
        useAuthStore.persist.clearStorage();
        clearPostLoginRedirect();
      },
    }),
    {
      name: 'flowdo-auth',
      storage: createJSONStorage(() => encryptedStorage),
      partialize: (state) => ({
        user: state.user,
        activeWorkspaceId: state.activeWorkspaceId,
      }),
    }
  )
);
