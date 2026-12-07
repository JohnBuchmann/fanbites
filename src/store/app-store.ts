import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const FREE_TEAM_LIMIT = 1;
export const MAX_TEAM_LIMIT = 29;

interface AppState {
  selectedTeamIds: string[];
  hasCompletedOnboarding: boolean;
  morningRemindersEnabled: boolean;
  claimedDealIds: string[];
  isPro: boolean;
  hasRequestedNotifications: boolean;
  selectedMarket: string | null;
  _hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  toggleTeam: (teamId: string) => void;
  completeOnboarding: () => void;
  setMorningReminders: (enabled: boolean) => void;
  markClaimed: (dealId: string) => void;
  unmarkClaimed: (dealId: string) => void;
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
      claimedDealIds: [],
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
      markClaimed: (dealId) =>
        set((state) => ({
          claimedDealIds: state.claimedDealIds.includes(dealId)
            ? state.claimedDealIds
            : [...state.claimedDealIds, dealId],
        })),
      unmarkClaimed: (dealId) =>
        set((state) => ({
          claimedDealIds: state.claimedDealIds.filter((id) => id !== dealId),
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
        claimedDealIds: state.claimedDealIds,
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
