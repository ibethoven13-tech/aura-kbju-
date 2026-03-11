import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Subscription, SubscriptionPlan, SubscriptionStatus } from '../types/subscription';
import {
  getTrialEndDate,
  getSubscriptionEndDate,
  canUserUseCamera,
  getTrialDaysRemaining,
  isPremiumActive,
} from '../types/subscription';

interface SubscriptionStore {
  subscription: Subscription | null;
  isLoading: boolean;

  // Actions
  startTrial: (userId: string) => void;
  activateSubscription: (userId: string, plan: SubscriptionPlan) => void;
  cancelSubscription: () => void;
  reset: () => void;

  // Getters
  canUseCamera: () => boolean;
  getTrialDaysRemaining: () => number;
  isPremiumActive: () => boolean;
  getStatus: () => SubscriptionStatus | null;
}

// Custom storage to handle Date serialization
const customStorage = {
  getItem: (name: string) => {
    const str = localStorage.getItem(name);
    if (!str) return null;
    const data = JSON.parse(str);
    // Convert date strings back to Date objects
    if (data.state.subscription) {
      if (data.state.subscription.trialStartedAt) {
        data.state.subscription.trialStartedAt = new Date(data.state.subscription.trialStartedAt);
      }
      if (data.state.subscription.trialEndsAt) {
        data.state.subscription.trialEndsAt = new Date(data.state.subscription.trialEndsAt);
      }
      if (data.state.subscription.subscriptionStartedAt) {
        data.state.subscription.subscriptionStartedAt = new Date(data.state.subscription.subscriptionStartedAt);
      }
      if (data.state.subscription.subscriptionEndsAt) {
        data.state.subscription.subscriptionEndsAt = new Date(data.state.subscription.subscriptionEndsAt);
      }
      if (data.state.subscription.createdAt) {
        data.state.subscription.createdAt = new Date(data.state.subscription.createdAt);
      }
      if (data.state.subscription.updatedAt) {
        data.state.subscription.updatedAt = new Date(data.state.subscription.updatedAt);
      }
    }
    return data;
  },
  setItem: (name: string, value: any) => {
    localStorage.setItem(name, JSON.stringify(value));
  },
  removeItem: (name: string) => {
    localStorage.removeItem(name);
  },
};

export const useSubscriptionStore = create<SubscriptionStore>()(
  persist(
    (set, get) => ({
      subscription: null,
      isLoading: false,

      startTrial: (userId: string) => {
        const trialStart = new Date();
        const trialEnd = getTrialEndDate();

        const subscription: Subscription = {
          id: crypto.randomUUID(),
          userId,
          status: 'trial',
          trialStartedAt: trialStart,
          trialEndsAt: trialEnd,
          createdAt: trialStart,
          updatedAt: new Date(),
        };

        set({ subscription });
      },

      activateSubscription: (userId: string, plan: SubscriptionPlan) => {
        const now = new Date();
        const subscriptionEnd = getSubscriptionEndDate(plan);

        const subscription: Subscription = {
          id: crypto.randomUUID(),
          userId,
          status: 'active',
          plan,
          subscriptionStartedAt: now,
          subscriptionEndsAt: subscriptionEnd,
          createdAt: now,
          updatedAt: now,
        };

        set({ subscription });
      },

      cancelSubscription: () => {
        set((state) => ({
          subscription: state.subscription
            ? {
                ...state.subscription,
                status: 'cancelled',
                updatedAt: new Date(),
              }
            : null,
        }));
      },

      reset: () => {
        set({ subscription: null });
      },

      canUseCamera: () => {
        const state = get();
        return canUserUseCamera(state.subscription);
      },

      getTrialDaysRemaining: () => {
        const state = get();
        return getTrialDaysRemaining(state.subscription);
      },

      isPremiumActive: () => {
        const state = get();
        return isPremiumActive(state.subscription);
      },

      getStatus: () => {
        const state = get();
        return state.subscription?.status ?? null;
      },
    }),
    {
      name: 'kbju-subscription-storage',
      storage: customStorage,
    }
  )
);
