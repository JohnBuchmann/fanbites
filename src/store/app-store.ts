import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const FREE_TEAM_LIMIT = 10;
export const MAX_TEAM_LIMIT = 29;

interface AppState {
  selectedTeamIds: string[];
  hasCompletedOnboarding: boolean;
  morningRemindersEnabled: boolean;
  claimedPromoIds: string[];
  isPro: boolean;
  hasRequestedNotifications: boolean;
  selectedMarket: string | null;
  _hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  toggleTeam: (teamId: string) => void;
  completeOnboarding: () => void;
  setMorningReminders: (enabled: boolean) => void;
  markClaimed: (promoId: string) => void;
  unmarkClaimed: (promoId: string) => void;
  setPro: (isPro: boolean) => void;
  setHasRequestedNotifications: (requested: boolean) => void;
  setSelectedMarket: (market: string | null) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      selectedTeamIds: [],
      hasCompletedOnboarding: false,
      morningRemindersEnabled: false,
      claimedPromoIds: [],
      isPro: false,
      hasRequestedNotifications: false,
      selectedMarket: null,
      _hasHydrated: false,
      setHasHydrated: (hydrated) => set({ _hasHydrated: hydrated }),
      toggleTeam: (teamId) =>
        set((state) => {
          if (state.selectedTeamIds.includes(teamId)) {
            return {
              selectedTeamIds: state.selectedTeamIds.filter(
                (id) => id !== teamId,
              ),
            };
          }
          if (state.selectedTeamIds.length >= MAX_TEAM_LIMIT) return {};
          return { selectedTeamIds: [...state.selectedTeamIds, teamId] };
        }),
      completeOnboarding: () => set({ hasCompletedOnboarding: true }),
      setMorningReminders: (enabled) =>
        set({ morningRemindersEnabled: enabled }),
      markClaimed: (promoId) =>
        set((state) => ({
          claimedPromoIds: state.claimedPromoIds.includes(promoId)
            ? state.claimedPromoIds
            : [...state.claimedPromoIds, promoId],
        })),
      unmarkClaimed: (promoId) =>
        set((state) => ({
          claimedPromoIds: state.claimedPromoIds.filter((id) => id !== promoId),
        })),
      setPro: (isPro) => set({ isPro }),
      setHasRequestedNotifications: (requested) =>
        set({ hasRequestedNotifications: requested }),
      setSelectedMarket: (market) => set({ selectedMarket: market }),
    }),
    {
      name: "fanbites-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        selectedTeamIds: state.selectedTeamIds,
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        morningRemindersEnabled: state.morningRemindersEnabled,
        claimedPromoIds: state.claimedPromoIds,
        isPro: state.isPro,
        hasRequestedNotifications: state.hasRequestedNotifications,
        selectedMarket: state.selectedMarket,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
