// Telegram Stars Payment Service

import { PRICING, formatPrice } from '../types/subscription';
import type { SubscriptionPlan } from '../types/subscription';

// Telegram WebApp type declaration
declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        showPopup: (params: {
          title: string;
          message: string;
          buttons: Array<{ id: string; type: string; text: string }>;
        }) => void;
        openInvoice: (url: string, callback: (status: string) => void) => void;
        initDataUnsafe: {
          user?: {
            id: number;
            first_name: string;
            last_name?: string;
            username?: string;
            language_code?: string;
          };
          start_param?: string;
        };
      };
    };
  }
}

export interface PaymentResult {
  success: boolean;
  invoiceId?: string;
  error?: string;
}

/**
 * Initiate subscription payment via Telegram Stars
 * @param plan - Subscription plan ('monthly' | 'yearly')
 * @param userId - User ID for tracking
 * @returns Promise<PaymentResult>
 */
export async function initiateSubscriptionPayment(
  plan: SubscriptionPlan,
  userId: string
): Promise<PaymentResult> {
  try {
    // For development/testing, we'll use a mock implementation
    // In production, this would call your backend API

    const amount = plan === 'monthly' ? PRICING.monthly : PRICING.yearly;

    // Mock invoice creation
    const mockInvoiceId = `inv_${Date.now()}_${userId}`;

    // In production, you would:
    // 1. Call your backend: POST /api/subscription/create-invoice
    // 2. Backend creates invoice via Telegram Bot API
    // 3. Return invoice URL

    console.log(`[Payment] Creating invoice for plan: ${plan}, amount: ${amount} Stars`);

    return {
      success: true,
      invoiceId: mockInvoiceId,
    };
  } catch (error) {
    console.error('[Payment] Error initiating payment:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to initiate payment',
    };
  }
}

/**
 * Check payment status
 * @param invoiceId - Invoice ID to check
 * @returns Promise<boolean> - true if paid
 */
export async function checkPaymentStatus(invoiceId: string): Promise<boolean> {
  try {
    // In production, call: GET /api/subscription/status/:invoiceId
    console.log(`[Payment] Checking status for invoice: ${invoiceId}`);

    // Mock implementation - always return true for testing
    return true;
  } catch (error) {
    console.error('[Payment] Error checking status:', error);
    return false;
  }
}

/**
 * Format price for display
 * @param stars - Number of Stars
 * @returns Formatted string (e.g., "199 ⭐")
 */
export function formatPriceForDisplay(stars: number): string {
  return formatPrice(stars);
}

/**
 * Get monthly price breakdown
 * @param plan - Subscription plan
 * @returns Monthly price (for yearly plan, this returns the average monthly cost)
 */
export function getMonthlyPrice(plan: SubscriptionPlan): number {
  if (plan === 'yearly') {
    return Math.round(PRICING.yearly / 12);
  }
  return PRICING.monthly;
}

/**
 * Open Telegram native invoice
 * @param invoiceUrl - URL of the invoice
 * @returns Promise<string> - Payment status ('paid', 'failed', 'cancelled', 'pending')
 */
export function openTelegramInvoice(invoiceUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    if (window.Telegram?.WebApp?.openInvoice) {
      window.Telegram.WebApp.openInvoice(invoiceUrl, (status) => {
        resolve(status);
      });
    } else {
      // Fallback for non-Telegram environment
      console.warn('[Payment] Telegram WebApp not available, opening in new tab');
      window.open(invoiceUrl, '_blank');
      resolve('pending');
    }
  });
}

/**
 * Calculate savings percentage for yearly plan
 */
export function calculateSavingsPercentage(): number {
  const monthlyCostYearly = PRICING.monthly * 12;
  const savings = monthlyCostYearly - PRICING.yearly;
  return Math.round((savings / monthlyCostYearly) * 100);
}

/**
 * Validate payment data
 * @param plan - Subscription plan
 * @returns boolean - true if valid
 */
export function validatePaymentData(plan: SubscriptionPlan): boolean {
  return plan === 'monthly' || plan === 'yearly';
}

/**
 * Get subscription plan display name
 */
export function getPlanDisplayName(plan: SubscriptionPlan, lang: string = 'ru'): string {
  if (lang === 'en') {
    return plan === 'monthly' ? 'Monthly' : 'Yearly';
  }
  return plan === 'monthly' ? 'Месячная' : 'Годовая';
}

/**
 * Mock payment flow for development
 * This simulates the payment process without actual Telegram integration
 */
export function mockPaymentFlow(plan: SubscriptionPlan): Promise<PaymentResult> {
  return new Promise((resolve) => {
    console.log(`[Mock Payment] Starting payment flow for ${plan} plan`);

    // Simulate processing delay
    setTimeout(() => {
      resolve({
        success: true,
        invoiceId: `mock_inv_${Date.now()}`,
      });
    }, 1500);
  });
}

/**
 * Handle payment success
 * Call this after successful payment to activate subscription
 */
export function handlePaymentSuccess(
  plan: SubscriptionPlan,
  userId: string
): { success: boolean; subscriptionId?: string } {
  try {
    const subscriptionId = `sub_${Date.now()}_${userId}`;
    console.log(`[Payment] Payment successful for user ${userId}, plan: ${plan}`);

    return {
      success: true,
      subscriptionId,
    };
  } catch (error) {
    console.error('[Payment] Error handling payment success:', error);
    return { success: false };
  }
}
