// Subscription types for AURA KBJU App

export type SubscriptionPlan = 'monthly' | 'yearly';
export type SubscriptionStatus = 'trial' | 'active' | 'expired' | 'cancelled';

export interface Subscription {
  id: string;
  userId: string;
  status: SubscriptionStatus;
  plan?: SubscriptionPlan;
  trialStartedAt?: Date;
  trialEndsAt?: Date;
  subscriptionStartedAt?: Date;
  subscriptionEndsAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Telegram Stars pricing
export const PRICING = {
  monthly: 199, // Stars per month
  yearly: 1999, // Stars per year (≈17% savings)
} as const;

export interface TelegramInvoiceResponse {
  id: string;
  status: 'pending' | 'paid' | 'failed' | 'cancelled';
  url?: string;
}

// Helper functions for subscription status checking

/**
 * Check if user can use camera (premium feature)
 * Returns true if user is in trial or has active subscription
 */
export function canUserUseCamera(subscription: Subscription | null): boolean {
  if (!subscription) return false;

  if (subscription.status === 'active') return true;

  if (subscription.status === 'trial' && subscription.trialEndsAt) {
    return new Date() < subscription.trialEndsAt;
  }

  return false;
}

/**
 * Get remaining trial days
 * Returns 0 if trial has ended or user doesn't have trial
 */
export function getTrialDaysRemaining(subscription: Subscription | null): number {
  if (!subscription || subscription.status !== 'trial' || !subscription.trialEndsAt) {
    return 0;
  }

  const now = new Date();
  const trialEnd = new Date(subscription.trialEndsAt);
  const diffMs = trialEnd.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  return Math.max(0, diffDays);
}

/**
 * Check if subscription is premium active
 */
export function isPremiumActive(subscription: Subscription | null): boolean {
  if (!subscription) return false;

  if (subscription.status === 'active') {
    if (subscription.subscriptionEndsAt) {
      return new Date() < subscription.subscriptionEndsAt;
    }
    return true; // Lifetime subscription
  }

  return false;
}

/**
 * Get trial end date (7 days from start)
 */
export function getTrialEndDate(): Date {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  return date;
}

/**
 * Get subscription end date based on plan
 */
export function getSubscriptionEndDate(plan: SubscriptionPlan): Date {
  const date = new Date();

  if (plan === 'monthly') {
    date.setMonth(date.getMonth() + 1);
  } else if (plan === 'yearly') {
    date.setFullYear(date.getFullYear() + 1);
  }

  return date;
}

/**
 * Format price with Stars symbol
 */
export function formatPrice(stars: number): string {
  return `${stars} ⭐`;
}

/**
 * Calculate savings percentage
 */
export function calculateSavings(): number {
  const monthlyCostYearly = PRICING.monthly * 12;
  const savings = monthlyCostYearly - PRICING.yearly;
  return Math.round((savings / monthlyCostYearly) * 100);
}
