import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * GovIntel Auth Store — persists user session across page reloads
 */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,

      setUser: (user) => set({ user, isAuthenticated: !!user }),
      clearUser: () => set({ user: null, isAuthenticated: false }),
      updateProfile: (profile) =>
        set((state) => ({
          user: state.user ? { ...state.user, profile: { ...state.user.profile, ...profile } } : null,
        })),
    }),
    { name: 'govintel-auth' }
  )
);

/**
 * GovIntel Chat Store — manages conversation state
 */
export const useChatStore = create((set, get) => ({
  messages: [],
  sessionId: null,
  profile: {},
  isLoading: false,

  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, { ...message, id: Date.now(), timestamp: new Date() }] })),

  setLoading: (isLoading) => set({ isLoading }),
  setSessionId: (sessionId) => set({ sessionId }),
  updateProfile: (profile) => set((state) => ({ profile: { ...state.profile, ...profile } })),
  clearChat: () => set({ messages: [], sessionId: null, profile: {} }),
}));
